
// Reparte los errores del servidor entre las casillas del formulario.
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';

import { ErrorApi } from '@/core/api/clienteHttp';

/** Pone cada error de campo en su casilla y devuelve el mensaje general (o null). */
export function aplicarErrorServidor<T extends FieldValues>(
  fallo: unknown,
  setError: UseFormSetError<T>,
  campos: readonly Path<T>[]
): string | null {
  if (fallo instanceof ErrorApi) {
    let alguno = false;
    for (const campo of campos) {
      const mensaje = fallo.campos[campo];
      if (mensaje) {
        setError(campo, { type: 'server', message: mensaje });
        alguno = true;
      }
    }
    // Si todo quedó junto a las casillas, no hace falta un mensaje general.
    return alguno ? null : fallo.message;
  }
  return fallo instanceof Error ? fallo.message : 'Ocurrió un error inesperado.';
}
