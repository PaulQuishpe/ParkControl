
import type { TipoVehiculo } from '../entities/TipoVehiculo';

export interface TipoVehiculoRepository {
  listar(): Promise<TipoVehiculo[]>;
}
