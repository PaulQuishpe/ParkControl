
/** Pantallas con sesión. Antes de mostrarlas se pide huella o rostro (si el teléfono tiene). */
import { Stack } from 'expo-router';

import { useSesion } from '@/modules/cuentas/presentation/SesionProvider';
import { BloqueoBiometrico } from '@/modules/perifericos/componentes/BloqueoBiometrico';

export default function LayoutApp() {
  const { cerrarSesion } = useSesion();
  return (
    <BloqueoBiometrico alSalir={() => void cerrarSesion()}>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="vehiculo/nuevo" options={{ title: 'Nuevo vehículo' }} />
        <Stack.Screen name="vehiculo/[id]" options={{ title: 'Editar vehículo' }} />
        <Stack.Screen name="escaner" options={{ title: 'Escanear código' }} />
      </Stack>
    </BloqueoBiometrico>
  );
}
