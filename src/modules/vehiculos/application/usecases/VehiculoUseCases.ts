
import type {
    NuevoVehiculo,
    Vehiculo,
} from '../../domain/entities/Vehiculo';

import type {
    VehiculoRepository,
} from '../../domain/ports/VehiculoRepository';

import { validarVehiculo } from '../../domain/rules/validarVehiculo';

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
    if (!validarVehiculo(datos)) {
      throw new Error('Completa todos los campos');
    }
    return this.repository.crear(datos);
  }

  async actualizar(
    id: string,
    datos: Partial<NuevoVehiculo>
  ): Promise<Vehiculo> {
    const vacio = Object.values(datos).some(
      (valor) => typeof valor === 'string' && !valor.trim()
    );
    if (vacio) {
      throw new Error('Los campos no pueden estar vacíos');
    }
    return this.repository.actualizar(id, datos);
  }

  async eliminar(id: string): Promise<void> {
    return this.repository.eliminar(id);
  }
}
