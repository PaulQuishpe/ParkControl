
import type {
    NuevoVehiculo,
    Vehiculo,
} from '../entities/Vehiculo';

export interface VehiculoRepository {
  listar(): Promise<Vehiculo[]>;

  obtenerPorId(id: string): Promise<Vehiculo | null>;

  crear(datos: NuevoVehiculo): Promise<Vehiculo>;

  actualizar(
    id: string,
    datos: Partial<NuevoVehiculo>
  ): Promise<Vehiculo>;

  eliminar(id: string): Promise<void>;
}
