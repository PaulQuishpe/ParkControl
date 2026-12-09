
// Único lugar donde se decide qué implementación usa la app.
import { AuthUseCases } from '@/modules/cuentas/application/usecases/AuthUseCases';
import { ApiAuthRepository } from '@/modules/cuentas/infrastructure/repositories/ApiAuthRepository';
import { TipoVehiculoUseCases } from '@/modules/vehiculos/application/usecases/TipoVehiculoUseCases';
import { VehiculoUseCases } from '@/modules/vehiculos/application/usecases/VehiculoUseCases';
import { ApiTipoVehiculoRepository } from '@/modules/vehiculos/infrastructure/repositories/ApiTipoVehiculoRepository';
import { ApiVehiculoRepository } from '@/modules/vehiculos/infrastructure/repositories/ApiVehiculoRepository';

export const authUseCases = new AuthUseCases(new ApiAuthRepository());
export const vehiculoUseCases = new VehiculoUseCases(new ApiVehiculoRepository());
export const tipoVehiculoUseCases = new TipoVehiculoUseCases(new ApiTipoVehiculoRepository());
