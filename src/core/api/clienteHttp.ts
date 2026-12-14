
/**
 * CLIENTE HTTP COMPARTIDO
 * Es el único archivo de la app que usa "fetch". Añade el token, pone un tiempo límite,
 * interpreta las respuestas y convierte los fallos en errores fáciles de mostrar.
 *
 * FLUJO JWT:
 * 1. Cada petición privada lleva "Authorization: Bearer <access>".
 * 2. Si el servidor responde 401 (access vencido), se pide UN access nuevo con el refresh
 *    y se REPITE la petición una sola vez.
 * 3. Si la renovación también falla, la sesión terminó: se avisa para volver al login.
 *
 * Este archivo NO conoce el módulo de cuentas: recibe un "proveedor de autorización"
 * desde fuera (principio D de SOLID). Así no hay dependencias circulares.
 */
import { obtenerUrlApi } from './configuracionApi';

// Tiempo máximo de espera antes de dar por perdida una petición.
const ESPERA_MAXIMA_MS = 10000;

/** Error que reciben las capas superiores cuando una operación falla. */
export class ErrorApi extends Error {
  /** Código HTTP (400, 401, 404, 409, 429, 503...). null si no hubo conexión. */
  estado: number | null;
  /** Mensajes de validación por campo, para pintarlos junto a cada casilla. */
  campos: Record<string, string>;

  constructor(mensaje: string, estado: number | null, campos: Record<string, string> = {}) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
    this.campos = campos;
  }
}

/** Lo que el cliente necesita saber de la sesión; lo implementa el módulo de cuentas. */
export interface ProveedorAutorizacion {
  obtenerAcceso(): string | null;
  /** Intenta obtener un access nuevo con el refresh. true si lo logró. */
  renovar(): Promise<boolean>;
  /** La sesión ya no se puede recuperar (hay que volver al login). */
  alSesionExpirada(): void;
}

let proveedor: ProveedorAutorizacion | null = null;

/** Registra quién entrega los tokens. Se llama una vez, al iniciar la app. */
export function configurarAutorizacion(nuevo: ProveedorAutorizacion | null): void {
  proveedor = nuevo;
}

export interface OpcionesPeticion {
  metodo?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  /** Datos a enviar como JSON. */
  cuerpo?: unknown;
  /** Datos a enviar como formulario con archivos (subida de fotos). */
  formulario?: FormData;
  /** true = no enviar token (login, registro y renovación). */
  publica?: boolean;
}

/** { placa: ["..."], coordenada: { latitud: ["..."] } } -> { placa: "...", latitud: "..." } */
export function aplanarErrores(
  datos: object,
  resultado: Record<string, string> = {}
): Record<string, string> {
  for (const [campo, valor] of Object.entries(datos)) {
    if (Array.isArray(valor)) {
      resultado[campo] = valor.join(' ');
    } else if (typeof valor === 'string') {
      resultado[campo] = valor;
    } else if (valor && typeof valor === 'object') {
      aplanarErrores(valor, resultado);
    }
  }
  return resultado;
}

const MENSAJES_POR_ESTADO: Record<number, string> = {
  401: 'Tu sesión expiró. Inicia sesión de nuevo.',
  403: 'No tienes permiso para hacer esto.',
  404: 'No se encontró el registro.',
  429: 'Demasiados intentos. Espera un minuto.',
  503: 'La base de datos no responde. Intenta más tarde.',
};

/** Construye el ErrorApi adecuado a partir de una respuesta fallida del servidor. */
export function crearError(estado: number, datos: unknown): ErrorApi {
  if (datos && typeof datos === 'object') {
    // 401, 404, 409, 429 y 503: el backend envía el texto en "detail".
    if ('detail' in datos) {
      return new ErrorApi(String((datos as { detail: unknown }).detail), estado);
    }
    // 400: datos que no pasaron la validación.
    const campos = aplanarErrores(datos);
    const primero = Object.values(campos)[0];
    return new ErrorApi(primero ?? 'Datos no válidos.', estado, campos);
  }
  return new ErrorApi(
    MENSAJES_POR_ESTADO[estado] ?? `El servidor respondió con el código ${estado}.`,
    estado
  );
}

function leerJson(texto: string): unknown {
  try {
    return texto ? JSON.parse(texto) : undefined;
  } catch {
    return undefined;
  }
}

/** Respuesta mínima que necesita el cliente: código HTTP y cuerpo en texto. */
export interface RespuestaCruda {
  status: number;
  texto: string;
}

/** Arma la dirección completa de una ruta de la API. */
export function urlDe(ruta: string): string {
  return `${obtenerUrlApi()}${ruta}`;
}

/** Cabecera Authorization con el token de acceso (vacía si no hay sesión). */
export function cabeceraAutorizacion(acceso: string | null): Record<string, string> {
  return acceso ? { Authorization: `Bearer ${acceso}` } : {};
}

/**
 * Ejecuta un envío con la lógica de sesión común a TODAS las peticiones:
 * pone el token, ante un 401 renueva UNA vez y repite, y traduce los errores.
 * "enviar" puede usar fetch (JSON) o el subidor nativo de archivos (fotos).
 */
export async function enviarConSesion<T>(
  enviar: (acceso: string | null) => Promise<RespuestaCruda>,
  { publica = false }: { publica?: boolean } = {}
): Promise<T> {
  const acceso = publica ? null : (proveedor?.obtenerAcceso() ?? null);
  let respuesta = await enviar(acceso);

  // 401 en una petición privada: el access venció. Se renueva UNA vez y se repite.
  if (respuesta.status === 401 && !publica && acceso && proveedor) {
    if (await proveedor.renovar()) {
      respuesta = await enviar(proveedor.obtenerAcceso());
    } else {
      proveedor.alSesionExpirada();
      throw new ErrorApi(MENSAJES_POR_ESTADO[401], 401);
    }
  }

  const datos = leerJson(respuesta.texto);
  if (respuesta.status < 200 || respuesta.status >= 300) {
    throw crearError(respuesta.status, datos);
  }
  // En DELETE (204) no llega contenido.
  return datos as T;
}

/** Envía una petición JSON (o FormData en la web) a la API y devuelve la respuesta convertida. */
export function peticion<T>(ruta: string, opciones: OpcionesPeticion = {}): Promise<T> {
  const url = urlDe(ruta);

  return enviarConSesion<T>(
    async (acceso) => {
      // El controlador permite cancelar la petición si el servidor tarda demasiado.
      const control = new AbortController();
      const temporizador = setTimeout(() => control.abort(), ESPERA_MAXIMA_MS);
      const cabeceras: Record<string, string> = {
        Accept: 'application/json',
        ...cabeceraAutorizacion(acceso),
      };
      // Con FormData NO se escribe Content-Type: fetch lo calcula y añade el "boundary".
      if (!opciones.formulario) cabeceras['Content-Type'] = 'application/json';

      try {
        const respuesta = await fetch(url, {
          method: opciones.metodo ?? 'GET',
          headers: cabeceras,
          body:
            opciones.formulario ??
            (opciones.cuerpo !== undefined ? JSON.stringify(opciones.cuerpo) : undefined),
          signal: control.signal,
        });
        return { status: respuesta.status, texto: await respuesta.text() };
      } catch {
        throw new ErrorApi(
          control.signal.aborted
            ? 'El servidor tardó demasiado en responder.'
            : `No se pudo conectar con el servidor (${url}). Revisa que Django esté encendido y en la misma red.`,
          null
        );
      } finally {
        clearTimeout(temporizador);
      }
    },
    { publica: opciones.publica }
  );
}
