
/**
 * REPOSITORIO HTTP DE VEHÍCULOS
 * Traduce el dominio de la app <-> JSON de la API de Django. La app nunca se conecta
 * directamente a la base: el backend es quien guarda en Supabase. El token lo añade
 * el cliente HTTP compartido.
 */
import { Platform } from 'react-native';

import { peticion } from '@/core/api/clienteHttp';
import { subirArchivo } from '@/core/api/subirArchivo';

import type {
  FiltrosVehiculos,
  FotoParaSubir,
  NuevoVehiculo,
  Pagina,
  Vehiculo,
} from '../../domain/entities/Vehiculo';
import type { VehiculoRepository } from '../../domain/ports/VehiculoRepository';
import { armarConsulta } from './consultaVehiculos';

// Django exige la barra final.
const rutaDe = (id: string) => `/vehiculos/${encodeURIComponent(id)}/`;

export class ApiVehiculoRepository implements VehiculoRepository {
  listar(filtros?: FiltrosVehiculos): Promise<Pagina<Vehiculo>> {
    return peticion<Pagina<Vehiculo>>(`/vehiculos/${armarConsulta(filtros)}`);
  }

  obtenerPorId(id: string): Promise<Vehiculo> {
    return peticion<Vehiculo>(rutaDe(id));
  }

  crear(datos: NuevoVehiculo): Promise<Vehiculo> {
    return peticion<Vehiculo>('/vehiculos/', { metodo: 'POST', cuerpo: datos });
  }

  actualizar(id: string, datos: Partial<NuevoVehiculo>): Promise<Vehiculo> {
    return peticion<Vehiculo>(rutaDe(id), { metodo: 'PATCH', cuerpo: datos });
  }

  async eliminar(id: string): Promise<void> {
    await peticion<void>(rutaDe(id), { metodo: 'DELETE' });
  }

  /**
   * multipart/form-data: formato HTTP para enviar ARCHIVOS (el cuerpo va en "partes").
   * Celular: subidor nativo de expo-file-system. Web: FormData con un Blob real.
   */
  async subirFoto(id: string, foto: FotoParaSubir): Promise<Vehiculo> {
    const ruta = `${rutaDe(id)}foto/`;
    if (Platform.OS !== 'web') {
      return subirArchivo<Vehiculo>(ruta, foto);
    }
    const formulario = new FormData();
    const respuesta = await fetch(foto.uri);
    formulario.append('foto', await respuesta.blob(), foto.nombre);
    return peticion<Vehiculo>(ruta, { metodo: 'POST', formulario });
  }
}
