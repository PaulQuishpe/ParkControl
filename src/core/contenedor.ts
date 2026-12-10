
/**
 * RAÍZ DE COMPOSICIÓN DE LA APP
 * Único lugar donde se decide qué implementación usa cada caso de uso.
 * Las pantallas importan desde aquí y nunca crean repositorios por su cuenta (principio D).
 */
import { GestorSesion } from '@/modules/cuentas/application/GestorSesion';
import { AlmacenSeguro } from '@/modules/cuentas/infrastructure/AlmacenSeguro';
import { ApiAuthRepository } from '@/modules/cuentas/infrastructure/repositories/ApiAuthRepository';
import { VehiculoUseCases } from '@/modules/vehiculos/application/usecases/VehiculoUseCases';
import { ApiTipoVehiculoRepository } from '@/modules/vehiculos/infrastructure/repositories/ApiTipoVehiculoRepository';
import { ApiVehiculoRepository } from '@/modules/vehiculos/infrastructure/repositories/ApiVehiculoRepository';

export const repositorioCuentas = new ApiAuthRepository();
export const gestorSesion = new GestorSesion(new AlmacenSeguro(), (refresh) =>
  repositorioCuentas.renovar(refresh)
);

export const vehiculoUseCases = new VehiculoUseCases(
  new ApiVehiculoRepository(),
  new ApiTipoVehiculoRepository()
);
