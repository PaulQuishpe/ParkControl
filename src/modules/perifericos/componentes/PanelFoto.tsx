
/**
 * COMPONENTE: foto del vehículo. Muestra la actual (del servidor) o la recién elegida,
 * con botones de cámara y galería. La foto NO se sube aquí: queda pendiente hasta "Guardar".
 */
import { useState } from 'react';
import { Image, Linking, StyleSheet, Text, View } from 'react-native';

import { Boton } from '@/core/ui/Boton';

import type { FotoElegida } from '../contratos';
import { ErrorPeriferico } from '../contratos/errores';
import { servicioFotos, type ServicioFotosContrato } from '../contenedor';
import type { OrigenFoto } from '../servicios/servicioFotos';

type Props = {
  fotoActual: string | null;
  fotoPendiente: FotoElegida | null;
  alElegir: (foto: FotoElegida) => void;
  servicio?: ServicioFotosContrato;
};

export function PanelFoto({ fotoActual, fotoPendiente, alElegir, servicio = servicioFotos }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [irAAjustes, setIrAAjustes] = useState(false);
  const [ocupado, setOcupado] = useState<OrigenFoto | null>(null);

  async function elegir(origen: OrigenFoto) {
    setError(null);
    setIrAAjustes(false);
    setOcupado(origen);
    try {
      const foto = await servicio.elegir(origen);
      if (foto) alElegir(foto);
    } catch (fallo) {
      setError((fallo as Error).message);
      setIrAAjustes(fallo instanceof ErrorPeriferico && fallo.irAAjustes);
    } finally {
      setOcupado(null);
    }
  }

  const vista = fotoPendiente?.uri ?? fotoActual;

  return (
    <View style={styles.panel}>
      <Text style={styles.etiqueta}>Foto del vehículo</Text>
      {vista ? (
        <Image source={{ uri: vista }} style={styles.foto} resizeMode="cover" />
      ) : (
        <View style={[styles.foto, styles.vacia]}>
          <Text style={styles.textoVacio}>Sin foto</Text>
        </View>
      )}
      {fotoPendiente ? <Text style={styles.nota}>Foto nueva: se subirá al guardar.</Text> : null}
      <View style={styles.fila}>
        <View style={styles.columna}>
          <Boton titulo="Cámara" secundario ocupado={ocupado === 'camara'} alPresionar={() => void elegir('camara')} />
        </View>
        <View style={styles.columna}>
          <Boton titulo="Galería" secundario ocupado={ocupado === 'galeria'} alPresionar={() => void elegir('galeria')} />
        </View>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {irAAjustes ? <Boton titulo="Abrir Ajustes" secundario alPresionar={() => void Linking.openSettings()} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { gap: 8 },
  etiqueta: { fontSize: 16, fontWeight: 'bold' },
  foto: { width: '100%', height: 180, borderRadius: 8, backgroundColor: '#E0E0E0' },
  vacia: { justifyContent: 'center', alignItems: 'center' },
  textoVacio: { color: '#757575' },
  nota: { color: '#1565C0', fontSize: 13 },
  fila: { flexDirection: 'row', gap: 12 },
  columna: { flex: 1 },
  error: { color: '#C62828', fontSize: 13 },
});
