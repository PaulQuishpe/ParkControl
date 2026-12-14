
/** SERVICIO DE UBICACIÓN: pide permiso y entrega la posición con mensajes claros (S de SOLID). */
import { ErrorPeriferico } from '../contratos/errores';
import type { ProveedorUbicacion, PuntoGps } from '../contratos';

export class ServicioUbicacion {
  constructor(private readonly proveedor: ProveedorUbicacion) {}

  async obtenerPosicionActual(): Promise<PuntoGps> {
    const permiso = await this.proveedor.pedirPermiso();
    if (permiso === 'bloqueado') {
      throw new ErrorPeriferico(
        'El permiso de ubicación está bloqueado. Actívalo en los Ajustes del teléfono.',
        true
      );
    }
    if (permiso === 'denegado') {
      throw new ErrorPeriferico('Necesitamos el permiso de ubicación para usar tu posición.');
    }
    try {
      return await this.proveedor.leerPosicion();
    } catch {
      throw new ErrorPeriferico('No se pudo leer el GPS. Revisa que la ubicación esté encendida.');
    }
  }
}
