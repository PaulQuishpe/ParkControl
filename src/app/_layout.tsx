
/**
 * LAYOUT RAÍZ: decide qué pantallas puede ver la persona según tenga sesión o no.
 *
 * <Stack.Protected guard={condición}> registra sus pantallas SOLO si la condición es
 * verdadera. Al cerrar sesión, Expo Router saca a la persona de las pantallas que ya no
 * puede ver y la lleva al login. No hace falta ningún router.replace('/login').
 */
import { Stack } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { SesionProvider, useSesion } from '@/modules/cuentas/presentation/SesionProvider';

function Rutas() {
  const { cargando, autenticado } = useSesion();

  // Mientras se revisa la sesión guardada se muestra una ruedita.
  if (cargando) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Con sesión: la app, dentro del grupo (app). */}
      <Stack.Protected guard={autenticado}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      {/* Sin sesión: solo login y registro. */}
      <Stack.Protected guard={!autenticado}>
        <Stack.Screen name="login" />
        <Stack.Screen name="registro" />
      </Stack.Protected>
    </Stack>
  );
}

export default function LayoutRaiz() {
  return (
    <SesionProvider>
      <Rutas />
    </SesionProvider>
  );
}
