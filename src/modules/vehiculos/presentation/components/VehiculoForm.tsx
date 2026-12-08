import { useState } from 'react';
import {
  Button,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native';

import { vehiculoUseCases as casosDeUso } from '@/core/container';
import { mostrarMensaje } from '@/core/ui/dialogos';
import type { TipoVehiculo } from '../../domain/entities/TipoVehiculo';
import type { NuevoVehiculo, Vehiculo } from '../../domain/entities/Vehiculo';
import { validarVehiculo } from '../../domain/rules/validarVehiculo';

type Props = {
  tipos: TipoVehiculo[];
  alGuardar: () => void;
  vehiculo?: Vehiculo | null;
};

export default function VehiculoForm({ tipos, alGuardar, vehiculo }: Props) {
  const [placa, setPlaca] = useState(vehiculo?.placa ?? '');
  const [marca, setMarca] = useState(vehiculo?.marca ?? '');
  const [modelo, setModelo] = useState(vehiculo?.modelo ?? '');
  const [color, setColor] = useState(vehiculo?.color ?? '');
  const [propietario, setPropietario] = useState(vehiculo?.propietario ?? '');
  const [idTipo, setIdTipo] = useState(vehiculo?.id_tipo ?? '');
  const [guardando, setGuardando] = useState(false);

  const editando = Boolean(vehiculo);

  async function guardar() {
    const datos: NuevoVehiculo = {
      placa: placa.trim().toUpperCase(),
      marca: marca.trim(),
      modelo: modelo.trim(),
      color: color.trim(),
      propietario: propietario.trim(),
      id_tipo: idTipo,
    };

    if (!validarVehiculo(datos)) {
      mostrarMensaje('Atención', 'Completa todos los campos');
      return;
    }

    try {
      setGuardando(true);

      if (vehiculo) {
        await casosDeUso.actualizar(vehiculo.id_vehiculo, datos);
      } else {
        await casosDeUso.crear(datos);
      }

      mostrarMensaje(
        'Éxito',
        editando
          ? 'Vehículo actualizado correctamente'
          : 'Vehículo registrado correctamente'
      );

      alGuardar();
    } catch (error) {
      mostrarMensaje(
        'Error',
        error instanceof Error ? error.message : 'No se pudo guardar el vehículo'
      );
    } finally {
      setGuardando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.titulo}>
        {editando ? 'Editar vehículo' : 'Nuevo vehículo'}
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Placa"
        value={placa}
        onChangeText={setPlaca}
        autoCapitalize="characters"
      />

      <TextInput
        style={styles.input}
        placeholder="Marca"
        value={marca}
        onChangeText={setMarca}
      />

      <TextInput
        style={styles.input}
        placeholder="Modelo"
        value={modelo}
        onChangeText={setModelo}
      />

      <TextInput
        style={styles.input}
        placeholder="Color"
        value={color}
        onChangeText={setColor}
      />

      <TextInput
        style={styles.input}
        placeholder="Propietario"
        value={propietario}
        onChangeText={setPropietario}
      />

      <Text style={styles.etiqueta}>Tipo de vehículo:</Text>

      {tipos.map((tipo) => (
        <Pressable
          key={tipo.id_tipo}
          onPress={() => setIdTipo(tipo.id_tipo)}
          style={[styles.tipo, idTipo === tipo.id_tipo && styles.seleccionado]}
        >
          <Text>
            {idTipo === tipo.id_tipo ? '● ' : '○ '}
            {tipo.nombre}
          </Text>
        </Pressable>
      ))}

      <Button
        title={
          guardando
            ? 'Guardando...'
            : editando
              ? 'Actualizar vehículo'
              : 'Guardar vehículo'
        }
        onPress={() => void guardar()}
        disabled={guardando}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 12,
    backgroundColor: '#F5F7FA',
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1565C0',
    marginBottom: 10,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  etiqueta: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  tipo: {
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
  },
  seleccionado: {
    backgroundColor: '#BBDEFB',
  },
});