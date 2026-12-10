
/** ADAPTADOR: GPS con expo-location. ÚNICA clase que conoce esa librería (patrón Adapter). */
import * as Location from 'expo-location';

import type { EstadoPermiso, ProveedorUbicacion, PuntoGps } from '../contratos';

export class UbicacionExpo implements ProveedorUbicacion {
  async pedirPermiso(): Promise<EstadoPermiso> {
    // "Foreground" = solo mientras la app está abierta (no se rastrea en segundo plano).
    const respuesta = await Location.requestForegroundPermissionsAsync();
    if (respuesta.granted) return 'concedido';
    // canAskAgain=false: el usuario marcó "No volver a preguntar".
    return respuesta.canAskAgain ? 'denegado' : 'bloqueado';
  }

  async leerPosicion(): Promise<PuntoGps> {
    // Balanced: ~100 m de precisión con poco gasto de batería.
    const posicion = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return { latitud: posicion.coords.latitude, longitud: posicion.coords.longitude };
  }
}
