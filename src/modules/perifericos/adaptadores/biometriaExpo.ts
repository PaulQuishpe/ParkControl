
/** ADAPTADOR: huella o rostro con expo-local-authentication. */
import * as LocalAuthentication from 'expo-local-authentication';

import type { ProveedorBiometria } from '../contratos';

export class BiometriaExpo implements ProveedorBiometria {
  async disponible(): Promise<boolean> {
    const [hardware, registrado] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
    ]);
    return hardware && registrado;
  }

  async autenticar(motivo: string): Promise<boolean> {
    const resultado = await LocalAuthentication.authenticateAsync({
      promptMessage: motivo,
      cancelLabel: 'Cancelar',
      // Si la huella falla, el sistema ofrece el PIN o patrón del teléfono.
      disableDeviceFallback: false,
    });
    return resultado.success;
  }
}
