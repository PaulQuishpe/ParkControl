
import type {
  FiltrosVehiculos,
  FotoParaSubir,
  NuevoVehiculo,
  Pagina,
  Vehiculo,
} from '../entities/Vehiculo';

/** Contrato del CRUD de vehículos. La implementación real llama a la API de Django. */
export interface VehiculoRepository {
  listar(filtros?: FiltrosVehiculos): Promise<Pagina<Vehiculo>>;
  obtenerPorId(id: string): Promise<Vehiculo>;
  crear(datos: NuevoVehiculo): Promise<Vehiculo>;
  actualizar(id: string, datos: Partial<NuevoVehiculo>): Promise<Vehiculo>;
  eliminar(id: string): Promise<void>;
  subirFoto(id: string, foto: FotoParaSubir): Promise<Vehiculo>;
}
