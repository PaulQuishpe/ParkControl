
/** HOOK: usar el GPS desde una pantalla. Guarda el estado (buscando, error); el servicio trabaja. */
import { useCallback, useState } from 'react';

import type { PuntoGps } from '../contratos';
import { ErrorPeriferico } from '../contratos/errores';
import { servicioUbicacion, type ServicioUbicacionContrato } from '../contenedor';

export function useUbicacion(servicio: ServicioUbicacionContrato = servicioUbicacion) {
  const [buscando, setBuscando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [irAAjustes, setIrAAjustes] = useState(false);

  /** La posición, o null si hubo un problema (el mensaje queda en "error"). */
  const obtener = useCallback(async (): Promise<PuntoGps | null> => {
    setBuscando(true);
    setError(null);
    setIrAAjustes(false);
    try {
      return await servicio.obtenerPosicionActual();
    } catch (fallo) {
      setError((fallo as Error).message);
      setIrAAjustes(fallo instanceof ErrorPeriferico && fallo.irAAjustes);
      return null;
    } finally {
      setBuscando(false);
    }
  }, [servicio]);

  return { buscando, error, irAAjustes, obtener };
}
