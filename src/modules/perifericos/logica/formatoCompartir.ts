
/** LÓGICA PURA: texto que se comparte de un vehículo (con enlace a Google Maps si hay ubicación). */
import type { NuevoVehiculo } from '@/modules/vehiculos/domain/entities/Vehiculo';

import type { MensajeCompartido } from '../contratos';

export function enlaceMapa(latitud: number, longitud: number): string {
  return `https://www.google.com/maps?q=${latitud},${longitud}`;
}

export function mensajeDeVehiculo(
  vehiculo: Pick<NuevoVehiculo, 'placa' | 'marca' | 'modelo' | 'color' | 'propietario' | 'coordenada'>
): MensajeCompartido {
  const { latitud, longitud } = vehiculo.coordenada;
  const lineas = [
    `Vehículo ${vehiculo.placa}: ${vehiculo.marca} ${vehiculo.modelo} (${vehiculo.color})`,
    `Propietario: ${vehiculo.propietario}`,
  ];
  if (latitud !== null && longitud !== null) {
    lineas.push(`Ubicación: ${enlaceMapa(latitud, longitud)}`);
  }
  return { titulo: `Vehículo ${vehiculo.placa}`, texto: lineas.join('\n') };
}
