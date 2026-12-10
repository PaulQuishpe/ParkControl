
/** ADAPTADOR: acelerómetro con expo-sensors. */
import { Accelerometer } from 'expo-sensors';

import type { MuestraMovimiento, ProveedorMovimiento } from '../contratos';

export class MovimientoExpo implements ProveedorMovimiento {
  escuchar(alMedir: (muestra: MuestraMovimiento) => void): () => void {
    // 10 mediciones por segundo bastan para detectar una sacudida.
    Accelerometer.setUpdateInterval(100);
    const suscripcion = Accelerometer.addListener(alMedir);
    // Devolver la limpieza: al salir de la pantalla el sensor se apaga (ahorra batería).
    return () => suscripcion.remove();
  }
}
