
import { Image, StyleSheet, Text, View } from 'react-native';

import { Boton } from '@/core/ui/Boton';

import type { Vehiculo } from '../../domain/entities/Vehiculo';

type Props = {
  vehiculo: Vehiculo;
  nombreTipo: string;
  eliminando: boolean;
  alEditar: () => void;
  alCompartir: () => void;
  alEliminar: () => void;
};

export function TarjetaVehiculo({ vehiculo, nombreTipo, eliminando, alEditar, alCompartir, alEliminar }: Props) {
  const { latitud, longitud } = vehiculo.coordenada;
  return (
    <View style={styles.tarjeta}>
      <View style={styles.cabecera}>
        {vehiculo.foto ? (
          <Image source={{ uri: vehiculo.foto }} style={styles.miniatura} />
        ) : (
          <View style={[styles.miniatura, styles.sinFoto]}>
            <Text style={styles.textoSinFoto}>Sin foto</Text>
          </View>
        )}
        <View style={styles.datos}>
          <Text style={styles.placa}>{vehiculo.placa}</Text>
          <Text>
            {vehiculo.marca} {vehiculo.modelo} · {vehiculo.color}
          </Text>
          <Text>Propietario: {vehiculo.propietario}</Text>
          <Text>Tipo: {nombreTipo}</Text>
          {latitud !== null && longitud !== null ? (
            <Text style={styles.ubicacion}>
              Ubicación: {latitud.toFixed(5)}, {longitud.toFixed(5)}
            </Text>
          ) : null}
        </View>
      </View>
      <View style={styles.botones}>
        <View style={styles.boton}>
          <Boton titulo="Editar" alPresionar={alEditar} />
        </View>
        <View style={styles.boton}>
          <Boton titulo="Compartir" secundario alPresionar={alCompartir} />
        </View>
        <View style={styles.boton}>
          <Boton titulo="Eliminar" peligro ocupado={eliminando} alPresionar={alEliminar} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: { backgroundColor: '#FFFFFF', padding: 14, borderRadius: 10, marginTop: 12, gap: 12 },
  cabecera: { flexDirection: 'row', gap: 12 },
  miniatura: { width: 72, height: 72, borderRadius: 8, backgroundColor: '#E0E0E0' },
  sinFoto: { justifyContent: 'center', alignItems: 'center' },
  textoSinFoto: { fontSize: 11, color: '#757575' },
  datos: { flex: 1, gap: 2 },
  placa: { fontSize: 18, fontWeight: 'bold' },
  ubicacion: { color: '#60646C', fontSize: 12 },
  botones: { flexDirection: 'row', gap: 8 },
  boton: { flex: 1 },
});
