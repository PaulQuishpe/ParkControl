import { TipoVehiculoUseCases } from '@/modules/vehiculos/application/usecases/TipoVehiculoUseCases';
import { VehiculoUseCases } from '@/modules/vehiculos/application/usecases/VehiculoUseCases';
import { ApiTipoVehiculoRepository } from '@/modules/vehiculos/infrastructure/repositories/ApiTipoVehiculoRepository';
import { ApiVehiculoRepository } from '@/modules/vehiculos/infrastructure/repositories/ApiVehiculoRepository';

export const vehiculoUseCases = new VehiculoUseCases(new ApiVehiculoRepository());
export const tipoVehiculoUseCases = new TipoVehiculoUseCases(new ApiTipoVehiculoRepository());