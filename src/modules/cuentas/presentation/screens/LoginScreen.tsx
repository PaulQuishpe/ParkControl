
// Pantalla de inicio de sesión y registro. Valida mientras se escribe (react-hook-form + zod);
// el servidor vuelve a validar y sus errores se muestran en el campo que corresponde.
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, type FieldValues, type UseFormSetError } from 'react-hook-form';
import {
  ActivityIndicator,
  Button,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
} from 'react-native';
import { z } from 'zod';

import { ApiError } from '@/core/api/ApiError';
import { CampoTexto } from '@/core/ui/CampoTexto';

import { useSesion } from '../SesionProvider';

const esquemaLogin = z.object({
  username: z.string().trim().min(1, 'Ingresa tu usuario'),
  password: z.string().min(1, 'Ingresa tu contraseña'),
});

const esquemaRegistro = z.object({
  username: z.string().trim().min(3, 'Mínimo 3 caracteres'),
  email: z
    .string()
    .trim()
    .refine((valor: string) => valor === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor), 'Correo no válido'),
  password: z.string().min(8, 'Mínimo 8 caracteres'),
});

type DatosLogin = z.infer<typeof esquemaLogin>;
type DatosRegistro = z.infer<typeof esquemaRegistro>;

// Pone los errores del servidor en sus campos; devuelve el mensaje general
function aplicarErroresDelServidor<T extends FieldValues>(
  error: unknown,
  campos: (keyof T & string)[],
  setError: UseFormSetError<T>
): string {
  if (error instanceof ApiError) {
    for (const campo of campos) {
      const mensaje = error.campos[campo];
      if (mensaje) setError(campo as never, { type: 'server', message: mensaje });
    }
    return error.message;
  }
  return error instanceof Error ? error.message : 'Ocurrió un error inesperado';
}

function FormularioLogin() {
  const { iniciarSesion } = useSesion();
  const [mensaje, setMensaje] = useState('');
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DatosLogin>({
    resolver: zodResolver(esquemaLogin),
    mode: 'onChange',
    defaultValues: { username: '', password: '' },
  });

  const enviar = handleSubmit(async (datos) => {
    setMensaje('');
    try {
      await iniciarSesion(datos.username, datos.password);
    } catch (error) {
      setMensaje(aplicarErroresDelServidor(error, ['username', 'password'], setError));
    }
  });

  return (
    <>
      <CampoTexto
        control={control}
        name="username"
        placeholder="Usuario"
        autoCapitalize="none"
        autoCorrect={false}
        error={errors.username?.message}
      />
      <CampoTexto
        control={control}
        name="password"
        placeholder="Contraseña"
        secureTextEntry
        error={errors.password?.message}
      />
      {mensaje ? <Text style={styles.error}>{mensaje}</Text> : null}
      {isSubmitting ? (
        <ActivityIndicator />
      ) : (
        <Button title="Iniciar sesión" onPress={() => void enviar()} />
      )}
    </>
  );
}

function FormularioRegistro() {
  const { registrarse } = useSesion();
  const [mensaje, setMensaje] = useState('');
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DatosRegistro>({
    resolver: zodResolver(esquemaRegistro),
    mode: 'onChange',
    defaultValues: { username: '', email: '', password: '' },
  });

  const enviar = handleSubmit(async (datos) => {
    setMensaje('');
    try {
      await registrarse(datos);
    } catch (error) {
      setMensaje(
        aplicarErroresDelServidor(error, ['username', 'email', 'password'], setError)
      );
    }
  });

  return (
    <>
      <CampoTexto
        control={control}
        name="username"
        placeholder="Usuario"
        autoCapitalize="none"
        autoCorrect={false}
        error={errors.username?.message}
      />
      <CampoTexto
        control={control}
        name="email"
        placeholder="Correo (opcional)"
        autoCapitalize="none"
        keyboardType="email-address"
        error={errors.email?.message}
      />
      <CampoTexto
        control={control}
        name="password"
        placeholder="Contraseña (mínimo 8 caracteres)"
        secureTextEntry
        error={errors.password?.message}
      />
      {mensaje ? <Text style={styles.error}>{mensaje}</Text> : null}
      {isSubmitting ? (
        <ActivityIndicator />
      ) : (
        <Button title="Crear cuenta" onPress={() => void enviar()} />
      )}
    </>
  );
}

export default function LoginScreen() {
  const [modo, setModo] = useState<'login' | 'registro'>('login');

  return (
    <KeyboardAvoidingView
      style={styles.pantalla}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.contenedor} keyboardShouldPersistTaps="handled">
        <Text style={styles.titulo}>ParkControl</Text>
        <Text style={styles.subtitulo}>
          {modo === 'login' ? 'Inicia sesión' : 'Crea tu cuenta'}
        </Text>

        {modo === 'login' ? <FormularioLogin /> : <FormularioRegistro />}

        <Pressable onPress={() => setModo(modo === 'login' ? 'registro' : 'login')}>
          <Text style={styles.enlace}>
            {modo === 'login'
              ? '¿No tienes cuenta? Regístrate'
              : '¿Ya tienes cuenta? Inicia sesión'}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  contenedor: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  titulo: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1565C0',
    textAlign: 'center',
  },
  subtitulo: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 12,
  },
  error: {
    color: '#C62828',
    textAlign: 'center',
  },
  enlace: {
    color: '#1565C0',
    textAlign: 'center',
    marginTop: 8,
  },
});
