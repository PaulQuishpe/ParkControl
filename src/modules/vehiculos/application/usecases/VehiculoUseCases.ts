
import type { TipoVehiculo } from '../../domain/entities/TipoVehiculo';
import type {
  FiltrosVehiculos,
  FotoParaSubir,
  NuevoVehiculo,
  Pagina,
  Vehiculo,
} from '../../domain/entities/Vehiculo';
import type { TipoVehiculoRepository } from '../../domain/ports/TipoVehiculoRepository';
import type { VehiculoRepository } from '../../domain/ports/VehiculoRepository';
import { validarVehiculo } from '../../domain/rules/validarVehiculo';

/** Casos de uso: reciben los repositorios por constructor (inyección de dependencias). */
export class VehiculoUseCases {
  constructor(
    private readonly repository: VehiculoRepository,
    private readonly tipos: TipoVehiculoRepository
  ) {}

  listar(filtros?: FiltrosVehiculos): Promise<Pagina<Vehiculo>> {
    return this.repository.listar(filtros);
  }

  obtener(id: string): Promise<Vehiculo> {
    return this.repository.obtenerPorId(id);
  }

  async crear(datos: NuevoVehiculo): Promise<Vehiculo> {
    if (!validarVehiculo(datos)) {
      throw new Error('Completa todos los campos');
    }
    return this.repository.crear(datos);
  }

  async actualizar(id: string, datos: NuevoVehiculo): Promise<Vehiculo> {
    if (!validarVehiculo(datos)) {
      throw new Error('Completa todos los campos');
    }
    return this.repository.actualizar(id, datos);
  }

  eliminar(id: string): Promise<void> {
    return this.repository.eliminar(id);
  }

  subirFoto(id: string, foto: FotoParaSubir): Promise<Vehiculo> {
    return this.repository.subirFoto(id, foto);
  }

  listarTipos(): Promise<TipoVehiculo[]> {
    return this.tipos.listar();
  }
}
