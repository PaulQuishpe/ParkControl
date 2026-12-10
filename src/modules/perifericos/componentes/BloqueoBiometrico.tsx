
/**
 * COMPONENTE: bloquea la app hasta que la persona se identifique con huella o rostro.
 * Va ALREDEDOR de las pantallas protegidas. Si el teléfono no tiene biometría, deja pasar.
 */
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Boton } from '@/core/ui/Boton';

import { servicioBiometria } from '../contenedor';
import type { ServicioBiometria } from '../servicios/servicioBiometria';

type Estado = 'verificando' | 'bloqueado' | 'abierto';

type Props = {
  children: ReactNode;
  /** Qué hacer si la persona no puede identificarse (cerrar la sesión). */
  alSalir: () => void;
  servicio?: Pick<ServicioBiometria, 'desbloquear'>;
};

export function BloqueoBiometrico({ children, alSalir, servicio = servicioBiometria }: Props) {
  const [estado, setEstado] = useState<Estado>('verificando');

  const verificar = useCallback(async () => {
    setEstado('verificando');
    const resultado = await servicio.desbloquear();
    setEstado(resultado === 'rechazado' ? 'bloqueado' : 'abierto');
  }, [servicio]);

  useEffect(() => {
    void verificar();
  }, [verificar]);

  if (estado === 'abierto') return <>{children}</>;

  return (
    <View style={styles.pantalla}>
      {estado === 'verificando' ? (
        <ActivityIndicator size="large" />
      ) : (
        <View style={styles.caja}>
          <Text style={styles.titulo}>App bloqueada</Text>
          <Text style={styles.texto}>Confirma tu identidad para continuar.</Text>
          <Boton titulo="Reintentar" alPresionar={() => void verificar()} />
          <Boton titulo="Cerrar sesión" peligro alPresionar={alSalir} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#F5F7FA' },
  caja: { gap: 12, width: '100%', maxWidth: 360 },
  titulo: { fontSize: 22, fontWeight: 'bold', textAlign: 'center' },
  texto: { color: '#60646C', textAlign: 'center' },
});
