
/** SERVICIO DE NOTIFICACIONES: una falla al notificar NUNCA impide guardar (devuelve false). */
import type { ProveedorNotificaciones } from '../contratos';

export class ServicioNotificaciones {
  constructor(private readonly proveedor: ProveedorNotificaciones) {}

  async avisar(titulo: string, cuerpo: string, segundos = 0): Promise<boolean> {
    try {
      if (!(await this.proveedor.pedirPermiso())) return false;
      await this.proveedor.programar({ titulo, cuerpo, segundos });
      return true;
    } catch {
      return false;
    }
  }
}
