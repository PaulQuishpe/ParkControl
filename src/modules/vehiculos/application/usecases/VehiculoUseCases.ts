
import type {
    NuevoVehiculo,
    Vehiculo,
} from '../../domain/entities/Vehiculo';

import type {
    VehiculoRepository,
} from '../../domain/ports/VehiculoRepository';

export class VehiculoUseCases {
  constructor(
    private readonly repository: VehiculoRepository
  ) {}

  async listar(): Promise<Vehiculo[]> {
    return this.repository.listar();
  }

  async obtenerPorId(
    id: string
  ): Promise<Vehiculo | null> {
    return this.repository.obtenerPorId(id);
  }

  async crear(
    datos: NuevoVehiculo
  ): Promise<Vehiculo> {
    return this.repository.crear(datos);
  }

  async actualizar(
    id: string,
    datos: Partial<NuevoVehiculo>
  ): Promise<Vehiculo> {
    return this.repository.actualizar(id, datos);
  }

  async eliminar(id: string): Promise<void> {
    return this.repository.eliminar(id);
  }
}
