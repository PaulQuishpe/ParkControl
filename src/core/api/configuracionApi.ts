
/**
 * Dirección del backend Django. Sale de EXPO_PUBLIC_API_URL (archivo .env o eas.json),
 * por ejemplo http://192.168.0.110:8000/api
 *
 * OJO: las variables EXPO_PUBLIC_* quedan DENTRO del APK. Nunca pongas secretos en ellas.
 */
export function obtenerUrlApi(): string {
  const url = process.env.EXPO_PUBLIC_API_URL;
  if (!url) {
    throw new Error('Falta EXPO_PUBLIC_API_URL en el archivo .env (ej. http://IP-DE-TU-PC:8000/api).');
  }
  // Sin barra final: las rutas ya empiezan con "/".
  return url.replace(/\/+$/, '');
}
