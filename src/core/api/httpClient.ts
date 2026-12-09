
// Cliente HTTP: agrega el token, pone un tiempo límite a cada petición y traduce los errores.
import { ApiError } from './ApiError';
import { tokens } from './tokens';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error('Falta la variable EXPO_PUBLIC_API_URL en el archivo .env');
}

const TIEMPO_LIMITE_MS = 10_000;

type Metodo = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type OpcionesPeticion = {
  metodo?: Metodo;
  cuerpo?: unknown;
  // false para login, registro y refresh (no llevan token)
  autenticado?: boolean;
};

// La app registra aquí qué hacer cuando la sesión ya no se puede renovar
let alExpirarSesion: (() => void) | null = null;

export function cuandoExpireLaSesion(accion: () => void): void {
  alExpirarSesion = accion;
}

async function enviar(
  ruta: string,
  { metodo = 'GET', cuerpo }: OpcionesPeticion,
  token: string | null
): Promise<Response> {
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), TIEMPO_LIMITE_MS);

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    return await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      signal: controlador.signal,
    });
  } catch {
    if (controlador.signal.aborted) {
      throw new ApiError('El servidor tardó demasiado en responder', 0);
    }
    throw new ApiError(
      'No se pudo conectar con el servidor. ¿Está encendido el backend?',
      0
    );
  } finally {
    clearTimeout(temporizador);
  }
}

// Pide un token de acceso nuevo con el refresh token. Devuelve null si no se pudo.
async function renovarAcceso(): Promise<string | null> {
  const renovacion = await tokens.obtenerRenovacion();
  if (!renovacion) return null;

  try {
    const respuesta = await enviar(
      '/api/auth/refresh/',
      { metodo: 'POST', cuerpo: { refresh: renovacion } },
      null
    );
    if (!respuesta.ok) return null;

    const datos = (await respuesta.json()) as { access: string; refresh?: string };
    await tokens.guardar(datos.access, datos.refresh ?? renovacion);
    return datos.access;
  } catch {
    return null;
  }
}

export async function peticion<T>(
  ruta: string,
  opciones: OpcionesPeticion = {}
): Promise<T> {
  const autenticado = opciones.autenticado ?? true;
  const token = autenticado ? await tokens.obtenerAcceso() : null;

  let respuesta = await enviar(ruta, opciones, token);

  // Token vencido: se renueva una vez y se repite la petición
  if (respuesta.status === 401 && autenticado && token) {
    const nuevoToken = await renovarAcceso();
    if (nuevoToken) {
      respuesta = await enviar(ruta, opciones, nuevoToken);
    } else {
      await tokens.borrar();
      alExpirarSesion?.();
    }
  }

  if (respuesta.status === 204) {
    return undefined as T;
  }

  const cuerpo: unknown = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    throw ApiError.desdeRespuesta(respuesta.status, cuerpo);
  }

  return cuerpo as T;
}
