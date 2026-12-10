
/**
 * PANTALLA: crear o editar un vehículo.
 * Formulario validado mientras se escribe, botón "Usar mi ubicación" (GPS), foto con
 * cámara o galería, y al guardar: vibración de éxito + notificación local.
 */
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Controller } from 'react-hook-form';

import { vehiculoUseCases } from '@/core/contenedor';
import { Boton } from '@/core/ui/Boton';
import { CampoTexto } from '@/core/ui/CampoTexto';
import { PanelFoto } from '@/modules/perifericos/componentes/PanelFoto';
import { haptico, servicioNotificaciones } from '@/modules/perifericos/contenedor';
import { useUbicacion } from '@/modules/perifericos/hooks/useUbicacion';
import { enlaceDeVehiculo } from '@/modules/perifericos/logica/interpretarCodigo';

import type { TipoVehiculo } from '../../domain/entities/TipoVehiculo';
import { useFormularioVehiculo } from '../hooks/useFormularioVehiculo';

export default function FormularioVehiculoScreen({ id }: { id?: string }) {
  const [tipos, setTipos] = useState<TipoVehiculo[]>([]);
  const gps = useUbicacion();

  const formulario = useFormularioVehiculo(id, {
    alGuardar: (vehiculo, esNuevo) => {
      void haptico.exito();
      void servicioNotificaciones.avisar(
        esNuevo ? 'Vehículo registrado' : 'Vehículo actualizado',
        `${vehiculo.placa} quedó guardado en ParkControl.`
      );
      router.back();
    },
  });
  const {
    control,
    setValue,
    formState: { errors, isDirty, isSubmitting },
  } = formulario;

  useEffect(() => {
    vehiculoUseCases.listarTipos().then(setTipos).catch(() => undefined);
  }, []);

  async function usarMiUbicacion() {
    const punto = await gps.obtener();
    if (!punto) return;
    void haptico.toque();
    // shouldDirty activa "Guardar"; shouldValidate quita el error de la casilla.
    setValue('latitud', punto.latitud.toFixed(6), { shouldDirty: true, shouldValidate: true });
    setValue('longitud', punto.longitud.toFixed(6), { shouldDirty: true, shouldValidate: true });
  }

  if (formulario.cargando) {
    return <ActivityIndicator size="large" style={styles.cargando} />;
  }

  const sinCambios = Boolean(id) && !isDirty && !formulario.hayFotoNueva;

  return (
    <ScrollView contentContainerStyle={styles.contenedor} keyboardShouldPersistTaps="handled">
      <Text style={styles.titulo}>{id ? 'Editar vehículo' : 'Nuevo vehículo'}</Text>

      <CampoTexto control={control} name="placa" placeholder="Placa" autoCapitalize="characters" error={errors.placa?.message} />
      <CampoTexto control={control} name="marca" placeholder="Marca" error={errors.marca?.message} />
      <CampoTexto control={control} name="modelo" placeholder="Modelo" error={errors.modelo?.message} />
      <CampoTexto control={control} name="color" placeholder="Color" error={errors.color?.message} />
      <CampoTexto control={control} name="propietario" placeholder="Propietario" error={errors.propietario?.message} />

      <Text style={styles.etiqueta}>Tipo de vehículo</Text>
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

      <Text style={styles.etiqueta}>Ubicación (opcional)</Text>
      <View style={styles.fila}>
        <View style={styles.columna}>
          <CampoTexto control={control} name="latitud" placeholder="Latitud" keyboardType="numbers-and-punctuation" error={errors.latitud?.message} />
        </View>
        <View style={styles.columna}>
          <CampoTexto control={control} name="longitud" placeholder="Longitud" keyboardType="numbers-and-punctuation" error={errors.longitud?.message} />
        </View>
      </View>
      <Boton titulo="Usar mi ubicación" secundario ocupado={gps.buscando} alPresionar={() => void usarMiUbicacion()} />
      {gps.error ? <Text style={styles.error}>{gps.error}</Text> : null}
      {gps.irAAjustes ? <Boton titulo="Abrir Ajustes" secundario alPresionar={() => void Linking.openSettings()} /> : null}

      <PanelFoto
        fotoActual={formulario.fotoActual}
        fotoPendiente={formulario.fotoPendiente}
        alElegir={formulario.setFotoPendiente}
      />

      {formulario.error ? <Text style={styles.error}>{formulario.error}</Text> : null}

      <Boton
        titulo={id ? 'Guardar cambios' : 'Guardar vehículo'}
        ocupado={isSubmitting}
        desactivado={!formulario.listo || sinCambios}
        alPresionar={() => void formulario.guardar().then((ok) => !ok && void haptico.error())}
      />
      <Boton titulo="Cancelar" secundario alPresionar={() => router.back()} />

      {id ? (
        <Text style={styles.qr} selectable>
          Texto para el QR de este vehículo: {enlaceDeVehiculo(id)}
        </Text>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  cargando: { marginTop: 48 },
  contenedor: { padding: 20, gap: 12, backgroundColor: '#F5F7FA' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#1565C0' },
  etiqueta: { fontSize: 16, fontWeight: 'bold', marginTop: 4 },
  tipos: { gap: 8 },
  tipo: { padding: 12, backgroundColor: '#FFFFFF', borderRadius: 8 },
  seleccionado: { backgroundColor: '#BBDEFB' },
  fila: { flexDirection: 'row', gap: 12 },
  columna: { flex: 1 },
  error: { color: '#C62828', fontSize: 13 },
  qr: { color: '#60646C', fontSize: 12, marginTop: 8 },
});
