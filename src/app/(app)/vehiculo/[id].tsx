
import { useLocalSearchParams } from 'expo-router';

import FormularioVehiculoScreen from '@/modules/vehiculos/presentation/screens/FormularioVehiculoScreen';

export default function EditarVehiculo() {
  const { id } = useLocalSearchParams<{ id: string }>();
  // key: si se abre otro vehículo, el formulario empieza de cero.
  return <FormularioVehiculoScreen key={id} id={id} />;
}
