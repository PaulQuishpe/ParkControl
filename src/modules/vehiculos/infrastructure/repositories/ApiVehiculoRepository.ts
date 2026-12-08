import { peticion } from '@/core/api/httpClient';

import type { NuevoVehiculo, Vehiculo } from '../../domain/entities/Vehiculo';
import type { VehiculoRepository } from '../../domain/ports/VehiculoRepository';

export class ApiVehiculoRepository implements VehiculoRepository {
  listar(): Promise<Vehiculo[]> {
    return peticion<Vehiculo[]>('/vehiculos');
  }

  async obtenerPorId(id: string): Promise<Vehiculo | null> {
    try {
      return await peticion<Vehiculo>(`/vehiculos/${encodeURIComponent(id)}`);
    } catch {
      return null;
    }
  }

  crear(datos: NuevoVehiculo): Promise<Vehiculo> {
    return peticion<Vehiculo>('/vehiculos', {
      method: 'POST',
      body: JSON.stringify(datos),
    });
  }

  actualizar(id: string, datos: Partial<NuevoVehiculo>): Promise<Vehiculo> {
    return peticion<Vehiculo>(`/vehiculos/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    });
  }

  async eliminar(id: string): Promise<void> {
    await peticion<void>(`/vehiculos/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  }
}