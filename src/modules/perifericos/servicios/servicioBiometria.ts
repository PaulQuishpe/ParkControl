
/** SERVICIO DE BIOMETRÍA: no reemplaza el login; es una capa extra al abrir la app. */
import type { ProveedorBiometria } from '../contratos';

export type ResultadoDesbloqueo = 'omitido' | 'autenticado' | 'rechazado';

export class ServicioBiometria {
  constructor(private readonly proveedor: ProveedorBiometria) {}

  async desbloquear(): Promise<ResultadoDesbloqueo> {
    try {
      // Sin huella o rostro registrados no se puede exigir: se deja pasar.
      if (!(await this.proveedor.disponible())) return 'omitido';
      const ok = await this.proveedor.autenticar('Confirma tu identidad para abrir ParkControl');
      return ok ? 'autenticado' : 'rechazado';
    } catch {
      return 'omitido';
    }
  }
}
