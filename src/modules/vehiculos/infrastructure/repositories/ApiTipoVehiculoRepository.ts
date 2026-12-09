
import { peticion } from '@/core/api/httpClient';

import type { TipoVehiculo } from '../../domain/entities/TipoVehiculo';
import type { TipoVehiculoRepository } from '../../domain/ports/TipoVehiculoRepository';

export class ApiTipoVehiculoRepository implements TipoVehiculoRepository {
  listar(): Promise<TipoVehiculo[]> {
    return peticion<TipoVehiculo[]>('/api/tipos-vehiculo/');
  }
}
