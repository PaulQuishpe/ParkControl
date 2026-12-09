
import { ApiError } from '@/core/api/ApiError';
import { peticion } from '@/core/api/httpClient';

import type { NuevoVehiculo, Vehiculo } from '../../domain/entities/Vehiculo';
import type { VehiculoRepository } from '../../domain/ports/VehiculoRepository';

// Traduce el dominio de la app <-> JSON de la API de Django
const RUTA = '/api/vehiculos/';
const rutaDe = (id: string) => `${RUTA}${encodeURIComponent(id)}/`;

export class ApiVehiculoRepository implements VehiculoRepository {
  listar(): Promise<Vehiculo[]> {
    return peticion<Vehiculo[]>(RUTA);
  }

  async obtenerPorId(id: string): Promise<Vehiculo | null> {
    try {
      return await peticion<Vehiculo>(rutaDe(id));
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    }
  }

  crear(datos: NuevoVehiculo): Promise<Vehiculo> {
    return peticion<Vehiculo>(RUTA, { metodo: 'POST', cuerpo: datos });
  }

  actualizar(id: string, datos: Partial<NuevoVehiculo>): Promise<Vehiculo> {
    return peticion<Vehiculo>(rutaDe(id), { metodo: 'PATCH', cuerpo: datos });
  }

  async eliminar(id: string): Promise<void> {
    await peticion<void>(rutaDe(id), { metodo: 'DELETE' });
  }
}
