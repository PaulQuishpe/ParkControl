
// Botón propio: igual en Android, iOS y web, con estado "ocupado" y variante de peligro.
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

type Props = {
  titulo: string;
  alPresionar: () => void;
  peligro?: boolean;
  secundario?: boolean;
  ocupado?: boolean;
  desactivado?: boolean;
};

export function Boton({ titulo, alPresionar, peligro, secundario, ocupado, desactivado }: Props) {
  const inactivo = Boolean(ocupado || desactivado);
  return (
    <Pressable
      accessibilityRole="button"
      disabled={inactivo}
      onPress={alPresionar}
      style={({ pressed }) => [
        styles.boton,
        peligro && styles.peligro,
        secundario && styles.secundario,
        (pressed || inactivo) && styles.apagado,
      ]}
    >
      {ocupado ? (
        <ActivityIndicator color={secundario ? '#1565C0' : '#FFFFFF'} />
      ) : (
        <Text style={[styles.texto, secundario && styles.textoSecundario]}>{titulo}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: {
    backgroundColor: '#1565C0',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  peligro: { backgroundColor: '#C62828' },
  secundario: { backgroundColor: '#E3F2FD' },
  apagado: { opacity: 0.6 },
  texto: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
  textoSecundario: { color: '#1565C0' },
});
