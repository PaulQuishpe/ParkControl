
/**
 * LÓGICA PURA: detectar que el usuario SACUDE el teléfono.
 * Quieto: magnitud ≈ 1 g (gravedad). Sacudida: 2 g o más.
 * Magnitud = √(x² + y² + z²): la fuerza total sin importar la orientación.
 * El "enfriamiento" evita que una sola sacudida dispare diez acciones.
 */
import type { MuestraMovimiento } from '../contratos';

export function magnitud({ x, y, z }: MuestraMovimiento): number {
  return Math.sqrt(x * x + y * y + z * z);
}

export interface OpcionesSacudida {
  /** Fuerza mínima, en g. */
  umbral?: number;
  /** Milisegundos en que se ignora el sensor tras una sacudida. */
  enfriamientoMs?: number;
  /** Reloj inyectable: las pruebas lo reemplazan para controlar el tiempo. */
  ahora?: () => number;
}

/** Devuelve una función que recibe mediciones y da true SOLO ante una sacudida nueva. */
export function crearDetectorSacudida({
  umbral = 2.3,
  enfriamientoMs = 1000,
  ahora = Date.now,
}: OpcionesSacudida = {}) {
  let ultima = Number.NEGATIVE_INFINITY;
  return (muestra: MuestraMovimiento): boolean => {
    if (magnitud(muestra) < umbral) return false;
    const instante = ahora();
    if (instante - ultima < enfriamientoMs) return false;
    ultima = instante;
    return true;
  };
}
