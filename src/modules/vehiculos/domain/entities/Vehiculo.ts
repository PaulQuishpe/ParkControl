
export interface Vehiculo {
  id_vehiculo: string;
  placa: string;
  marca: string;
  modelo: string;
  color: string;
  propietario: string;
  id_tipo: string;
}

export type NuevoVehiculo = Omit<Vehiculo, 'id_vehiculo'>;
