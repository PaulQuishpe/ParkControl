const API_URL = process.env.EXPO_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error('Falta la variable EXPO_PUBLIC_API_URL en el archivo .env');
}

function mensajeDeError(cuerpo: unknown, status: number): string {
  if (cuerpo && typeof cuerpo === 'object' && 'detail' in cuerpo) {
    const detalle = (cuerpo as { detail: unknown }).detail;
    if (typeof detalle === 'string') return detalle;
    if (Array.isArray(detalle)) return 'Datos inválidos: revisa los campos';
  }
  return `Error del servidor (${status})`;
}

export async function peticion<T>(
  ruta: string,
  opciones: RequestInit = {}
): Promise<T> {
  let respuesta: Response;

  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      ...opciones,
      headers: {
        'Content-Type': 'application/json',
        ...opciones.headers,
      },
    });
  } catch {
    throw new Error(
      'No se pudo conectar con el servidor. ¿Está encendido el backend?'
    );
  }

  if (respuesta.status === 204) {
    return undefined as T;
  }

  const cuerpo: unknown = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    throw new Error(mensajeDeError(cuerpo, respuesta.status));
  }

  return cuerpo as T;
}