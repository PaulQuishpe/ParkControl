
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, Text } from 'react-native';

import { Boton } from '@/core/ui/Boton';
import { CampoTexto } from '@/core/ui/CampoTexto';
import { aplicarErrorServidor } from '@/core/ui/errores';

import { esquemaRegistro, type CamposRegistro } from '../esquemas';
import { useSesion } from '../SesionProvider';
import { styles } from './LoginScreen';

export default function RegistroScreen() {
  const { registrar } = useSesion();
  const [error, setErrorGeneral] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CamposRegistro>({
    resolver: zodResolver(esquemaRegistro),
    mode: 'onTouched',
    defaultValues: { username: '', email: '', password: '', confirmar: '' },
  });

  const crearCuenta = handleSubmit(async ({ username, email, password }) => {
    setErrorGeneral(null);
    try {
      await registrar({ username, email, password });
    } catch (fallo) {
      // Django puede responder errores en username, email y password al mismo tiempo.
      setErrorGeneral(aplicarErrorServidor(fallo, setError, ['username', 'email', 'password']));
    }
  });

  return (
    <KeyboardAvoidingView style={styles.pantalla} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.contenedor} keyboardShouldPersistTaps="handled">
        <Text style={styles.titulo}>ParkControl</Text>
        <Text style={styles.subtitulo}>Crea tu cuenta</Text>

        <CampoTexto control={control} name="username" placeholder="Usuario" autoCapitalize="none" autoCorrect={false} error={errors.username?.message} />
        <CampoTexto control={control} name="email" placeholder="Correo" autoCapitalize="none" keyboardType="email-address" error={errors.email?.message} />
        <CampoTexto control={control} name="password" placeholder="Contraseña (mínimo 8)" secureTextEntry error={errors.password?.message} />
        <CampoTexto control={control} name="confirmar" placeholder="Repite la contraseña" secureTextEntry error={errors.confirmar?.message} />

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Boton titulo="Crear cuenta" ocupado={isSubmitting} alPresionar={() => void crearCuenta()} />

        <Link href="/login" style={styles.enlace}>
          ¿Ya tienes cuenta? Inicia sesión
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
