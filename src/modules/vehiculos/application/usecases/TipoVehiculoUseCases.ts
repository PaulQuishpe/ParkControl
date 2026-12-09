
import type { TipoVehiculo } from '../../domain/entities/TipoVehiculo';
import type { TipoVehiculoRepository } from '../../domain/ports/TipoVehiculoRepository';

export class TipoVehiculoUseCases {
  constructor(private readonly repository: TipoVehiculoRepository) {}

  listar(): Promise<TipoVehiculo[]> {
    return this.repository.listar();
  }
}
