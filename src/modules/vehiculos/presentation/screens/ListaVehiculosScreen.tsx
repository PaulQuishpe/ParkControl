
/**
 * PANTALLA: lista de vehículos.
 * Búsqueda (con debounce), filtro por tipo, paginación al bajar, deslizar para recargar,
 * sacudir para recargar, escáner QR/barras, compartir y eliminar.
 */
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Boton } from '@/core/ui/Boton';
import { confirmar, mostrarMensaje } from '@/core/ui/dialogos';
import { useSesion } from '@/modules/cuentas/presentation/SesionProvider';
import { haptico, servicioCompartir } from '@/modules/perifericos/contenedor';
import { useSacudida } from '@/modules/perifericos/hooks/useSacudida';

import type { Vehiculo } from '../../domain/entities/Vehiculo';
import { TarjetaVehiculo } from '../components/TarjetaVehiculo';
import { useListaVehiculos } from '../hooks/useListaVehiculos';

export default function ListaVehiculosScreen() {
  const { usuario, cerrarSesion } = useSesion();
  const { buscar } = useLocalSearchParams<{ buscar?: string }>();
  const lista = useListaVehiculos();
  const { setTexto, recargar } = lista;
  const [eliminando, setEliminando] = useState<string | null>(null);

  // Un código escaneado llega como ?buscar=... y se pone en el buscador.
  useEffect(() => {
    if (buscar) setTexto(buscar);
  }, [buscar, setTexto]);

  // Al volver del formulario se recarga (la primera vez ya cargó el hook).
  const primeraVez = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (primeraVez.current) {
        primeraVez.current = false;
        return;
      }
      recargar();
    }, [recargar])
  );

  // Sacudir el teléfono: vibra y recarga.
  useSacudida(() => {
    void haptico.toque();
    recargar();
  });

  const nombreTipo = (id: string) => lista.tipos.find((t) => t.id_tipo === id)?.nombre ?? 'Sin tipo';

  async function eliminar(vehiculo: Vehiculo) {
    if (!(await confirmar('Eliminar vehículo', `¿Deseas eliminar el vehículo ${vehiculo.placa}?`, 'Eliminar'))) {
      return;
    }
    setEliminando(vehiculo.id_vehiculo);
    try {
      await lista.eliminar(vehiculo.id_vehiculo);
      void haptico.exito();
    } catch (fallo) {
      void haptico.error();
      mostrarMensaje('Error', (fallo as Error).message);
    } finally {
      setEliminando(null);
    }
  }

  async function salir() {
    if (await confirmar('Cerrar sesión', '¿Deseas cerrar la sesión?', 'Salir')) {
      await cerrarSesion();
    }
  }

  return (
    <View style={styles.pantalla}>
      <View style={styles.encabezado}>
        <View>
          <Text style={styles.titulo}>ParkControl</Text>
          <Text style={styles.usuario}>Usuario: {usuario?.username ?? '...'}</Text>
        </View>
        <Pressable onPress={() => void salir()}>
          <Text style={styles.salir}>Salir</Text>
        </Pressable>
      </View>

      <View style={styles.acciones}>
        <View style={styles.accion}>
          <Boton titulo="Nuevo vehículo" alPresionar={() => router.push('/vehiculo/nuevo')} />
        </View>
        <View style={styles.accion}>
          <Boton titulo="Escanear QR / barras" secundario alPresionar={() => router.push('/escaner')} />
        </View>
      </View>

      <TextInput
        style={styles.buscador}
        placeholder="Buscar por placa, marca, modelo o propietario"
        value={lista.texto}
        onChangeText={lista.setTexto}
        autoCapitalize="none"
        clearButtonMode="while-editing"
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtros} contentContainerStyle={styles.filtrosContenido}>
        <Chip texto="Todos" activo={!lista.tipo} alPresionar={() => lista.setTipo(undefined)} />
        {lista.tipos.map((tipo) => (
          <Chip key={tipo.id_tipo} texto={tipo.nombre} activo={lista.tipo === tipo.id_tipo} alPresionar={() => lista.setTipo(tipo.id_tipo)} />
        ))}
      </ScrollView>

      {lista.cargando ? (
        <ActivityIndicator size="large" style={styles.centro} />
      ) : lista.error ? (
        <View style={styles.centro}>
          <Text style={styles.error}>{lista.error}</Text>
          <Boton titulo="Reintentar" alPresionar={recargar} />
        </View>
      ) : (
        <FlatList
          data={lista.vehiculos}
          keyExtractor={(item) => item.id_vehiculo}
          refreshControl={<RefreshControl refreshing={lista.refrescando} onRefresh={recargar} />}
          onEndReached={lista.cargarMas}
          onEndReachedThreshold={0.3}
          ListHeaderComponent={<Text style={styles.total}>{lista.total} vehículo(s) · sacude el teléfono para recargar</Text>}
          ListFooterComponent={lista.cargandoMas ? <ActivityIndicator style={styles.pie} /> : undefined}
          ListEmptyComponent={<Text style={styles.vacio}>No hay vehículos que coincidan.</Text>}
          renderItem={({ item }) => (
            <TarjetaVehiculo
              vehiculo={item}
              nombreTipo={nombreTipo(item.id_tipo)}
              eliminando={eliminando === item.id_vehiculo}
              alEditar={() => router.push({ pathname: '/vehiculo/[id]', params: { id: item.id_vehiculo } })}
              alCompartir={() => void servicioCompartir.compartirVehiculo(item)}
              alEliminar={() => void eliminar(item)}
            />
          )}
        />
      )}
    </View>
  );
}

function Chip({ texto, activo, alPresionar }: { texto: string; activo: boolean; alPresionar: () => void }) {
  return (
    <Pressable onPress={alPresionar} style={[styles.chip, activo && styles.chipActivo]}>
      <Text style={[styles.chipTexto, activo && styles.chipTextoActivo]}>{texto}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, padding: 16, paddingTop: 48, backgroundColor: '#F5F7FA' },
  encabezado: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  titulo: { fontSize: 26, fontWeight: 'bold', color: '#1565C0' },
  usuario: { color: '#60646C' },
  salir: { color: '#C62828', fontWeight: '600', fontSize: 16 },
  acciones: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  accion: { flex: 1 },
  buscador: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#CCCCCC', borderRadius: 8, padding: 10, fontSize: 15 },
  filtros: { flexGrow: 0, marginTop: 8 },
  filtrosContenido: { gap: 8, paddingVertical: 4 },
  chip: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, backgroundColor: '#E3F2FD' },
  chipActivo: { backgroundColor: '#1565C0' },
  chipTexto: { color: '#1565C0' },
  chipTextoActivo: { color: '#FFFFFF' },
  total: { color: '#60646C', marginTop: 8 },
  centro: { marginTop: 32, gap: 12 },
  error: { color: '#C62828', textAlign: 'center' },
  vacio: { textAlign: 'center', marginTop: 30, color: '#666666' },
  pie: { marginVertical: 16 },
});
