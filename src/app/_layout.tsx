
import { Stack } from 'expo-router';

import { SesionProvider } from '@/modules/cuentas/presentation/SesionProvider';

export default function RootLayout() {
  return (
    <SesionProvider>
      <Stack>
        <Stack.Screen
          name="index"
          options={{
            headerShown: false,
          }}
        />
      </Stack>
    </SesionProvider>
  );
}
