
/**
 * HOOK: ejecutar una acción cuando el usuario sacude el teléfono.
 * useEffect devuelve la limpieza que APAGA el acelerómetro al salir de la pantalla.
 * Olvidarla deja el sensor encendido gastando batería.
 */
import { useEffect, useRef } from 'react';

import { servicioMovimiento, type ServicioMovimientoContrato } from '../contenedor';

export function useSacudida(
  accion: () => void,
  activo = true,
  servicio: ServicioMovimientoContrato = servicioMovimiento
) {
  // Última versión de "accion" sin reiniciar el sensor en cada render.
  const accionActual = useRef(accion);
  accionActual.current = accion;

  useEffect(() => {
    if (!activo) return;
    const detener = servicio.alSacudir(() => accionActual.current());
    return detener;
  }, [activo, servicio]);
}
