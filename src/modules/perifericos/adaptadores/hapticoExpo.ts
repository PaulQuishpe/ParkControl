
/** ADAPTADOR: vibración con expo-haptics. Si el dispositivo no vibra (web), se ignora. */
import * as Haptics from 'expo-haptics';

import type { ProveedorHaptico } from '../contratos';

async function seguro(accion: () => Promise<void>): Promise<void> {
  try {
    await accion();
  } catch {
    // Sin motor de vibración: no debe romper la app.
  }
}

export class HapticoExpo implements ProveedorHaptico {
  toque() {
    return seguro(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
  }
  exito() {
    return seguro(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
  }
  error() {
    return seguro(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error));
  }
}
