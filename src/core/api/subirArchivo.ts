
/**
 * SUBIDA DE ARCHIVOS DESDE EL CELULAR (multipart/form-data)
 *
 * En Expo SDK 58 el fetch global es el de Expo, que no acepta el archivo { uri, name, type }
 * de React Native dentro de un FormData. Por eso la foto se envía con el subidor NATIVO de
 * expo-file-system (File.upload), que arma la petición multipart desde el archivo del teléfono.
 * La sesión (token, 401 -> renovar -> repetir, errores) es la misma de clienteHttp.
 */
import { File, UploadType } from 'expo-file-system';

import { cabeceraAutorizacion, enviarConSesion, ErrorApi, urlDe } from './clienteHttp';

export interface ArchivoParaSubir {
  uri: string;
  nombre: string;
  tipo: string;
}

export function subirArchivo<T>(ruta: string, archivo: ArchivoParaSubir, campo = 'foto'): Promise<T> {
  const url = urlDe(ruta);

  return enviarConSesion<T>(async (acceso) => {
    try {
      const resultado = await new File(archivo.uri).upload(url, {
        httpMethod: 'POST',
        uploadType: UploadType.MULTIPART,
        fieldName: campo,
        mimeType: archivo.tipo,
        headers: { Accept: 'application/json', ...cabeceraAutorizacion(acceso) },
      });
      return { status: resultado.status, texto: resultado.body };
    } catch (fallo) {
      throw new ErrorApi(
        `No se pudo subir la foto a ${url}: ${(fallo as Error).message}`,
        null
      );
    }
  });
}
