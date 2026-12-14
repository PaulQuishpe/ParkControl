
/** Punto del mapa. Ambos null si el vehículo no tiene ubicación registrada. */
export interface Coordenada {
  latitud: number | null;
  longitud: number | null;
}

export interface Vehiculo {
  id_vehiculo: string;
  placa: string;
  marca: string;
  modelo: string;
  color: string;
  propietario: string;
  id_tipo: string;
  coordenada: Coordenada;
  /** URL de la foto en el servidor, o null. */
  foto: string | null;
}

/** Datos que la app envía al crear o editar (la foto va por otra petición). */
export type NuevoVehiculo = Omit<Vehiculo, 'id_vehiculo' | 'foto'>;

/** Respuesta paginada de Django REST Framework. */
export interface Pagina<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface FiltrosVehiculos {
  texto?: string;
  tipo?: string;
  pagina?: number;
}

/** Foto elegida en el teléfono, lista para subir. */
export interface FotoParaSubir {
  uri: string;
  nombre: string;
  tipo: string;
}
