
/** LÓGICA PURA: la foto debe ser JPG o PNG de máximo 2 MB (el servidor vuelve a validar). */
import type { FotoElegida } from '../contratos';

export const FOTO_MAX_BYTES = 2 * 1024 * 1024;
const TIPOS_PERMITIDOS = ['image/jpeg', 'image/jpg', 'image/png'];

/** Devuelve el problema encontrado, o null si la foto sirve. */
export function validarFoto(foto: FotoElegida): string | null {
  if (!TIPOS_PERMITIDOS.includes(foto.tipo.toLowerCase())) {
    return 'Solo se aceptan fotos JPG o PNG.';
  }
  // Si el sistema no informa el peso, no se rechaza: el servidor lo revisará.
  if (foto.bytes !== undefined && foto.bytes > FOTO_MAX_BYTES) {
    return 'La foto no puede superar 2 MB.';
  }
  return null;
}
