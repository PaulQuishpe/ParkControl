
/**
 * CONTRATOS DE LOS PERIFÉRICOS (TypeScript puro, no importan ninguna librería)
 *
 * Un periférico es hardware del teléfono (GPS, cámara, acelerómetro, vibración, huella).
 * El sistema lo protege con permisos. Las pantallas y servicios solo conocen estos
 * contratos, nunca la librería de Expo que hay detrás:
 * - D: lo importante depende de abstracciones.
 * - I: cada contrato hace UNA cosa.
 * - L: un adaptador falso sustituye al real en las pruebas.
 * - O: otra librería = otro adaptador, sin tocar servicios ni pantallas.
 */

export type EstadoPermiso =
  | 'concedido' // El usuario aceptó.
  | 'denegado' // Rechazó esta vez; se puede volver a preguntar.
  | 'bloqueado'; // "No volver a preguntar": solo se cambia en Ajustes.

export interface PuntoGps {
  latitud: number;
  longitud: number;
}

/** CONTRATO 1 — GPS. */
export interface ProveedorUbicacion {
  pedirPermiso(): Promise<EstadoPermiso>;
  leerPosicion(): Promise<PuntoGps>;
}

export interface FotoElegida {
  uri: string;
  nombre: string;
  tipo: string;
  /** Tamaño en bytes (algunos sistemas no lo informan). */
  bytes?: number;
}

/** CONTRATO 2 — Cámara y galería. null si el usuario cancela. */
export interface ProveedorFotos {
  pedirPermisoCamara(): Promise<EstadoPermiso>;
  tomarFoto(): Promise<FotoElegida | null>;
  elegirDeGaleria(): Promise<FotoElegida | null>;
}

/** CONTRATO 3 — Vibración háptica. */
export interface ProveedorHaptico {
  toque(): Promise<void>;
  exito(): Promise<void>;
  error(): Promise<void>;
}

/** CONTRATO 4 — Huella o rostro. */
export interface ProveedorBiometria {
  /** true si hay lector Y el usuario registró al menos una huella o rostro. */
  disponible(): Promise<boolean>;
  autenticar(motivo: string): Promise<boolean>;
}

export interface AvisoLocal {
  titulo: string;
  cuerpo: string;
  /** Segundos que tarda en aparecer (0 = inmediato). */
  segundos: number;
}

/** CONTRATO 5 — Notificaciones locales (las crea la app, sin servidor). */
export interface ProveedorNotificaciones {
  pedirPermiso(): Promise<boolean>;
  programar(aviso: AvisoLocal): Promise<void>;
}

/** Fuerza en cada eje, en "g" (1 g = gravedad). */
export interface MuestraMovimiento {
  x: number;
  y: number;
  z: number;
}

/** CONTRATO 6 — Acelerómetro. Devuelve la función que detiene la escucha. */
export interface ProveedorMovimiento {
  escuchar(alMedir: (muestra: MuestraMovimiento) => void): () => void;
}

export interface MensajeCompartido {
  titulo: string;
  texto: string;
}

/** CONTRATO 7 — Menú "Compartir" del sistema. true si el usuario compartió. */
export interface Compartidor {
  compartir(mensaje: MensajeCompartido): Promise<boolean>;
}
