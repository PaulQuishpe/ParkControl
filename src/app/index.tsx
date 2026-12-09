
import { ActivityIndicator, View } from 'react-native';

import { useSesion } from '@/modules/cuentas/presentation/SesionProvider';
import LoginScreen from '@/modules/cuentas/presentation/screens/LoginScreen';
import VehiculosScreen from '@/modules/vehiculos/presentation/screens/VehiculosScreen';

// Sin sesión se muestra el login; con sesión, la lista de vehículos
export default function Index() {
  const { usuario, cargando } = useSesion();

  if (cargando) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return usuario ? <VehiculosScreen /> : <LoginScreen />;
}
