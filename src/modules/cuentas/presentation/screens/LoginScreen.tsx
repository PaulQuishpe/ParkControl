
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';

import { Boton } from '@/core/ui/Boton';
import { CampoTexto } from '@/core/ui/CampoTexto';
import { aplicarErrorServidor } from '@/core/ui/errores';

import { esquemaLogin, type CamposLogin } from '../esquemas';
import { useSesion } from '../SesionProvider';

export default function LoginScreen() {
  const { iniciarSesion } = useSesion();
  const [error, setErrorGeneral] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CamposLogin>({
    resolver: zodResolver(esquemaLogin),
    mode: 'onTouched',
    defaultValues: { username: '', password: '' },
  });

  // Al entrar, Stack.Protected cambia solo a la lista: no hace falta navegar a mano.
  const entrar = handleSubmit(async ({ username, password }) => {
    setErrorGeneral(null);
    try {
      await iniciarSesion(username, password);
    } catch (fallo) {
      setErrorGeneral(aplicarErrorServidor(fallo, setError, ['username', 'password']));
    }
  });

  return (
    <KeyboardAvoidingView style={styles.pantalla} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.contenedor} keyboardShouldPersistTaps="handled">
        <Text style={styles.titulo}>ParkControl</Text>
        <Text style={styles.subtitulo}>Inicia sesión</Text>

        <CampoTexto control={control} name="username" placeholder="Usuario" autoCapitalize="none" autoCorrect={false} error={errors.username?.message} />
        <CampoTexto control={control} name="password" placeholder="Contraseña" secureTextEntry error={errors.password?.message} />

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Boton titulo="Entrar" ocupado={isSubmitting} alPresionar={() => void entrar()} />

        <Link href="/registro" style={styles.enlace}>
          ¿No tienes cuenta? Regístrate
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: '#F5F7FA' },
  contenedor: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 12 },
  titulo: { fontSize: 32, fontWeight: 'bold', color: '#1565C0', textAlign: 'center' },
  subtitulo: { fontSize: 18, textAlign: 'center', marginBottom: 12 },
  error: { color: '#C62828', textAlign: 'center' },
  enlace: { color: '#1565C0', textAlign: 'center', marginTop: 8 },
});
