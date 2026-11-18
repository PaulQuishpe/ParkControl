
import type { NuevoVehiculo } from '../entities/Vehiculo';

export function validarVehiculo(datos: NuevoVehiculo): boolean {
  return (
    datos.placa.trim().length > 0 &&
    datos.marca.trim().length > 0 &&
    datos.modelo.trim().length > 0 &&
    datos.color.trim().length > 0 &&
    datos.propietario.trim().length > 0 &&
    datos.id_tipo.trim().length > 0
  );
}
