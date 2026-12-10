
/** ADAPTADOR: notificaciones locales con expo-notifications. */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { AvisoLocal, ProveedorNotificaciones } from '../contratos';

// Cómo se muestra un aviso con la app ABIERTA (sin esto el sistema no lo dibuja).
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export class NotificacionesExpo implements ProveedorNotificaciones {
  async pedirPermiso(): Promise<boolean> {
    // Android 8+ exige un "canal" para agrupar las notificaciones.
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('general', {
        name: 'Avisos generales',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }
    const actual = await Notifications.getPermissionsAsync();
    if (actual.granted) return true;
    return (await Notifications.requestPermissionsAsync()).granted;
  }

  async programar({ titulo, cuerpo, segundos }: AvisoLocal): Promise<void> {
    await Notifications.scheduleNotificationAsync({
      content: { title: titulo, body: cuerpo },
      // Con 0 segundos aparece de inmediato (trigger null).
      trigger:
        segundos > 0
          ? {
              type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
              seconds: segundos,
              channelId: 'general',
            }
          : null,
    });
  }
}
