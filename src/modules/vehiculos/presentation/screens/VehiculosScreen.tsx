
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Button,
    FlatList,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import {
  vehiculoUseCases as casosDeUso,
  tipoVehiculoUseCases,
} from '@/core/container';
import { confirmar, mostrarMensaje } from '@/core/ui/dialogos';
import { useSesion } from '@/modules/cuentas/presentation/SesionProvider';
import type { TipoVehiculo } from '../../domain/entities/TipoVehiculo';
import type { Vehiculo } from '../../domain/entities/Vehiculo';
import VehiculoForm from '../components/VehiculoForm';

export default function VehiculosScreen() {
  const { usuario, cerrarSesion } = useSesion();
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [tipos, setTipos] = useState<TipoVehiculo[]>([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [vehiculoEditar, setVehiculoEditar] = useState<Vehiculo | null>(null);
  const [cargando, setCargando] = useState(true);
  const [eliminando, setEliminando] = useState<string | null>(null);
  const [error, setError] = useState('');

  const cargarDatos = useCallback(async () => {
    try {
      setCargando(true);
      setError('');

      const [listaVehiculos, listaTipos] = await Promise.all([
        casosDeUso.listar(),
        tipoVehiculoUseCases.listar(),
      ]);

      setVehiculos(listaVehiculos);
      setTipos(listaTipos);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error al cargar datos'
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void cargarDatos();
    }, [cargarDatos])
  );

  function nuevoVehiculo() {
    setVehiculoEditar(null);
    setMostrarFormulario(true);
  }

  function editarVehiculo(vehiculo: Vehiculo) {
    setVehiculoEditar(vehiculo);
    setMostrarFormulario(true);
  }

  function cerrarFormulario() {
    setMostrarFormulario(false);
    setVehiculoEditar(null);
  }

  function formularioGuardado() {
    cerrarFormulario();
    void cargarDatos();
  }

  async function confirmarEliminar(vehiculo: Vehiculo) {
    const aceptado = await confirmar(
      'Eliminar vehículo',
      `¿Deseas eliminar el vehículo ${vehiculo.placa}?`,
      'Eliminar'
    );
    if (aceptado) {
      await eliminarVehiculo(vehiculo.id_vehiculo);
    }
  }

  async function salir() {
    if (await confirmar('Cerrar sesión', '¿Deseas cerrar la sesión?', 'Salir')) {
      await cerrarSesion();
    }
  }

  async function eliminarVehiculo(id: string) {
    try {
      setEliminando(id);
      await casosDeUso.eliminar(id);
      mostrarMensaje('Éxito', 'Vehículo eliminado correctamente');
      await cargarDatos();
    } catch (err) {
      mostrarMensaje(
        'Error',
        err instanceof Error ? err.message : 'No se pudo eliminar'
      );
    } finally {
      setEliminando(null);
    }
  }

  if (mostrarFormulario) {
    return (
      <View style={styles.container}>
        <Button
          title="Volver a la lista"
          onPress={cerrarFormulario}
        />
        <VehiculoForm
          key={vehiculoEditar?.id_vehiculo ?? 'nuevo'}
          tipos={tipos}
          vehiculo={vehiculoEditar}
          alGuardar={formularioGuardado}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>ParkControl</Text>
      <Text style={styles.subtitulo}>Gestión de Vehículos</Text>

      <View style={styles.sesion}>
        <Text style={styles.usuario}>Usuario: {usuario?.username}</Text>
        <Button title="Cerrar sesión" color="#546E7A" onPress={() => void salir()} />
      </View>

      <Button title="Nuevo vehículo" onPress={nuevoVehiculo} />

      <View style={styles.separacion}>
        <Button
          title="Actualizar lista"
          onPress={() => void cargarDatos()}
        />
      </View>

      {cargando ? (
        <ActivityIndicator size="large" />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <FlatList
          data={vehiculos}
          keyExtractor={(item) => item.id_vehiculo}
          ListEmptyComponent={
            <Text style={styles.vacio}>
              No hay vehículos registrados todavía.
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.tarjeta}>
              <Text style={styles.placa}>{item.placa}</Text>
              <Text>Marca: {item.marca}</Text>
              <Text>Modelo: {item.modelo}</Text>
              <Text>Color: {item.color}</Text>
              <Text>Propietario: {item.propietario}</Text>
              <Text>
                Tipo: {tipos.find(t => t.id_tipo === item.id_tipo)?.nombre ?? 'Sin tipo'}
              </Text>

              <View style={styles.botones}>
                <View style={styles.boton}>
                  <Button
                    title="Editar"
                    onPress={() => editarVehiculo(item)}
                  />
                </View>

                <View style={styles.boton}>
                  <Button
                    title={eliminando === item.id_vehiculo ? 'Eliminando...' : 'Eliminar'}
                    color="#C62828"
                    disabled={eliminando !== null}
                    onPress={() => void confirmarEliminar(item)}
                  />
                </View>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 50,
    backgroundColor: '#F5F7FA',
  },
  titulo: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#1565C0',
    textAlign: 'center',
  },
  subtitulo: {
    fontSize: 20,
    marginBottom: 20,
    textAlign: 'center',
  },
  sesion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  usuario: {
    fontSize: 15,
    color: '#333333',
  },
  separacion: {
    marginTop: 12,
    marginBottom: 12,
  },
  tarjeta: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 10,
    marginTop: 12,
  },
  placa: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  botones: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 15,
  },
  boton: {
    flex: 1,
  },
  vacio: {
    textAlign: 'center',
    marginTop: 30,
    color: '#666666',
  },
  error: {
    color: 'red',
    textAlign: 'center',
    marginTop: 20,
  },
});
