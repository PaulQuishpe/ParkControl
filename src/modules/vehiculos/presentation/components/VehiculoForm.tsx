
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  Button,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ApiError } from '@/core/api/ApiError';
import { vehiculoUseCases as casosDeUso } from '@/core/container';
import { CampoTexto } from '@/core/ui/CampoTexto';
import { mostrarMensaje } from '@/core/ui/dialogos';
import type { TipoVehiculo } from '../../domain/entities/TipoVehiculo';
import type { NuevoVehiculo, Vehiculo } from '../../domain/entities/Vehiculo';
import {
  CAMPOS_VEHICULO,
  esquemaVehiculo,
  type DatosFormularioVehiculo,
} from './esquemaVehiculo';

type Props = {
  tipos: TipoVehiculo[];
  alGuardar: () => void;
  vehiculo?: Vehiculo | null;
};

export default function VehiculoForm({ tipos, alGuardar, vehiculo }: Props) {
  const editando = Boolean(vehiculo);

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DatosFormularioVehiculo>({
    resolver: zodResolver(esquemaVehiculo),
    mode: 'onChange',
    defaultValues: {
      placa: vehiculo?.placa ?? '',
      marca: vehiculo?.marca ?? '',
      modelo: vehiculo?.modelo ?? '',
      color: vehiculo?.color ?? '',
      propietario: vehiculo?.propietario ?? '',
      id_tipo: vehiculo?.id_tipo ?? '',
    },
  });

  const guardar = handleSubmit(async (formulario) => {
    const datos: NuevoVehiculo = {
      ...formulario,
      placa: formulario.placa.replace(/\s/g, '').toUpperCase(),
    };

    try {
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
      // Los errores del serializador de Django se muestran debajo de su campo
      if (error instanceof ApiError) {
        for (const campo of CAMPOS_VEHICULO) {
          const mensaje = error.campos[campo];
          if (mensaje) setError(campo, { type: 'server', message: mensaje });
        }
      }
      mostrarMensaje(
        'Error',
        error instanceof Error ? error.message : 'No se pudo guardar el vehículo'
      );
    }
  });

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.titulo}>
        {editando ? 'Editar vehículo' : 'Nuevo vehículo'}
      </Text>

      <CampoTexto
        control={control}
        name="placa"
        placeholder="Placa"
        autoCapitalize="characters"
        error={errors.placa?.message}
      />
      <CampoTexto control={control} name="marca" placeholder="Marca" error={errors.marca?.message} />
      <CampoTexto control={control} name="modelo" placeholder="Modelo" error={errors.modelo?.message} />
      <CampoTexto control={control} name="color" placeholder="Color" error={errors.color?.message} />
      <CampoTexto
        control={control}
        name="propietario"
        placeholder="Propietario"
        error={errors.propietario?.message}
      />

      <Text style={styles.etiqueta}>Tipo de vehículo:</Text>

      <Controller
        control={control}
        name="id_tipo"
        render={({ field: { value, onChange } }) => (
          <View style={styles.tipos}>
            {tipos.map((tipo) => (
              <Pressable
                key={tipo.id_tipo}
                onPress={() => onChange(tipo.id_tipo)}
                style={[styles.tipo, value === tipo.id_tipo && styles.seleccionado]}
              >
                <Text>
                  {value === tipo.id_tipo ? '● ' : '○ '}
                  {tipo.nombre}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      />
      {errors.id_tipo ? <Text style={styles.error}>{errors.id_tipo.message}</Text> : null}

      {isSubmitting ? (
        <ActivityIndicator />
      ) : (
        <Button
          title={editando ? 'Actualizar vehículo' : 'Guardar vehículo'}
          onPress={() => void guardar()}
        />
      )}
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
  etiqueta: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  tipos: {
    gap: 8,
  },
  tipo: {
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
  },
  seleccionado: {
    backgroundColor: '#BBDEFB',
  },
  error: {
    color: '#C62828',
    fontSize: 13,
  },
});
