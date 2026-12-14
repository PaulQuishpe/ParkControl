
/**
 * PANTALLA: escáner de códigos QR y de barras.
 * 1. Se pide permiso de cámara (useCameraPermissions).
 * 2. CameraView llama a onBarcodeScanned VARIAS veces por segundo con el mismo código:
 *    un "seguro" (useRef) procesa solo la primera lectura.
 * 3. interpretarCodigo (lógica pura) decide: abrir un vehículo o buscar el texto.
 */
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { router } from 'expo-router';
import { useRef } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { Boton } from '@/core/ui/Boton';

import { haptico } from '../contenedor';
import { interpretarCodigo } from '../logica/interpretarCodigo';

const TIPOS = ['qr', 'ean13', 'ean8', 'upc_a', 'code128', 'code39'] as const;

function volver() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export function PantallaEscaner() {
  const [permiso, pedirPermiso] = useCameraPermissions();
  // useRef (y no useState): el seguro cambia al instante, sin esperar un render.
  const leido = useRef(false);

  const alEscanear = ({ data }: BarcodeScanningResult) => {
    if (leido.current) return;
    const codigo = interpretarCodigo(data);
    if (codigo.tipo === 'vacio') return;
    leido.current = true;
    void haptico.exito();

    // replace: con "Atrás" no se vuelve al escáner.
    if (codigo.tipo === 'vehiculo') {
      router.replace({ pathname: '/vehiculo/[id]', params: { id: codigo.id } });
    } else {
      router.replace({ pathname: '/', params: { buscar: codigo.texto } });
    }
  };

  // Estado 1: todavía no se sabe si hay permiso.
  if (!permiso) return <View style={styles.centro} />;

  // Estado 2: sin permiso. Si está bloqueado, solo se arregla en Ajustes.
  if (!permiso.granted) {
    return (
      <View style={styles.centro}>
        <View style={styles.caja}>
          <Text style={styles.texto}>Necesitamos la cámara para escanear códigos QR y de barras.</Text>
          {permiso.canAskAgain ? (
            <Boton titulo="Permitir cámara" alPresionar={() => void pedirPermiso()} />
          ) : (
            <Boton titulo="Abrir Ajustes" alPresionar={() => void Linking.openSettings()} />
          )}
          <Boton titulo="Cancelar" secundario alPresionar={volver} />
        </View>
      </View>
    );
  }

  // Estado 3: con permiso, se muestra la cámara.
  return (
    <View style={styles.pantalla}>
      <CameraView
        style={styles.camara}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: [...TIPOS] }}
        onBarcodeScanned={alEscanear}
      />
      <View style={styles.pie}>
        <Text style={styles.texto}>Apunta al QR de un vehículo o a un código de barras.</Text>
        <Boton titulo="Cancelar" secundario alPresionar={volver} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: '#000000' },
  camara: { flex: 1 },
  pie: { padding: 16, gap: 8, backgroundColor: '#FFFFFF' },
  centro: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#F5F7FA' },
  caja: { gap: 12 },
  texto: { color: '#333333', textAlign: 'center' },
});
