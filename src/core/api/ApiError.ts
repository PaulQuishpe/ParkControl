
// Error de la API con el código HTTP y los mensajes por campo que manda Django REST Framework.
export class ApiError extends Error {
  readonly status: number;
  readonly campos: Record<string, string>;

  constructor(mensaje: string, status: number, campos: Record<string, string> = {}) {
    super(mensaje);
    this.name = 'ApiError';
    this.status = status;
    this.campos = campos;
  }

  // DRF responde {"detail": "..."} o {"placa": ["..."], "marca": ["..."]}
  static desdeRespuesta(status: number, cuerpo: unknown): ApiError {
    const campos: Record<string, string> = {};
    let mensaje = '';

    if (cuerpo && typeof cuerpo === 'object' && !Array.isArray(cuerpo)) {
      for (const [clave, valor] of Object.entries(cuerpo as Record<string, unknown>)) {
        const texto = Array.isArray(valor)
          ? String(valor[0])
          : typeof valor === 'string'
            ? valor
            : '';
        if (!texto) continue;

        if (clave === 'detail' || clave === 'non_field_errors') {
          mensaje = mensaje || texto;
        } else {
          campos[clave] = texto;
        }
      }
    }

    if (!mensaje) {
      mensaje = Object.values(campos)[0] ?? mensajePorEstado(status);
    }

    return new ApiError(mensaje, status, campos);
  }
}

function mensajePorEstado(status: number): string {
  if (status === 401) return 'Tu sesión expiró. Vuelve a iniciar sesión';
  if (status === 403) return 'No tienes permiso para hacer esto';
  if (status === 404) return 'No se encontró el registro';
  if (status === 429) return 'Demasiados intentos. Espera un momento';
  if (status >= 500) return 'Error en el servidor. Intenta más tarde';
  return `Error inesperado (${status})`;
}
