
/**
 * LÓGICA PURA: ¿qué significa lo que leyó el escáner?
 * - QR: guarda mucho texto (un enlace, un id). Código de barras: un número corto.
 * La cámara entrega un TEXTO; aquí se decide qué hacer con él.
 *
 * 1. "parkcontrol://vehiculo/<uuid>" -> abrir ese vehículo.
 * 2. Un UUID suelto -> abrir ese vehículo.
 * 3. Cualquier otro texto o número (por ejemplo una placa) -> buscarlo en la lista.
 */
export type CodigoLeido =
  | { tipo: 'vehiculo'; id: string }
  | { tipo: 'busqueda'; texto: string }
  | { tipo: 'vacio' };

// 8-4-4-4-12 caracteres hexadecimales (así los genera Django).
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ENLACE_VEHICULO = /^parkcontrol:\/\/vehiculo\/([^/?#\s]+)\/?$/i;

export function interpretarCodigo(contenido: string): CodigoLeido {
  const texto = contenido.trim();
  if (!texto) return { tipo: 'vacio' };

  const enlace = ENLACE_VEHICULO.exec(texto);
  if (enlace && UUID.test(enlace[1])) return { tipo: 'vehiculo', id: enlace[1].toLowerCase() };
  if (UUID.test(texto)) return { tipo: 'vehiculo', id: texto.toLowerCase() };
  return { tipo: 'busqueda', texto };
}

/** Texto que debe contener el QR de un vehículo (para imprimirlo y pegarlo en el parabrisas). */
export function enlaceDeVehiculo(id: string): string {
  return `parkcontrol://vehiculo/${id}`;
}
