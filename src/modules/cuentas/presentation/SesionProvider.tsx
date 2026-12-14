
/**
 * PROVEEDOR DE SESIÓN (React)
 * Comparte con toda la app: si hay sesión, quién es el usuario y las acciones de
 * entrar, registrarse y salir. Las pantallas lo usan con useSesion().
 */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { configurarAutorizacion } from '@/core/api/clienteHttp';
import { gestorSesion, repositorioCuentas } from '@/core/contenedor';

import type { GestorSesion } from '../application/GestorSesion';
import type { DatosRegistro, Usuario } from '../domain/entities/Usuario';
import type { AuthRepository } from '../domain/ports/AuthRepository';

interface ValorSesion {
  /** true mientras se revisa si había una sesión guardada (al abrir la app). */
  cargando: boolean;
  autenticado: boolean;
  usuario: Usuario | null;
  iniciarSesion(username: string, password: string): Promise<void>;
  registrar(datos: DatosRegistro): Promise<void>;
  cerrarSesion(): Promise<void>;
}

const Contexto = createContext<ValorSesion | null>(null);

export function SesionProvider({
  children,
  gestor = gestorSesion,
  cuentas = repositorioCuentas,
}: {
  children: ReactNode;
  gestor?: GestorSesion;
  cuentas?: AuthRepository;
}) {
  const [cargando, setCargando] = useState(true);
  const [autenticado, setAutenticado] = useState(false);
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  useEffect(() => {
    // 1. El cliente HTTP aprende de dónde sacar los tokens.
    configurarAutorizacion({
      obtenerAcceso: () => gestor.obtenerAcceso(),
      renovar: () => gestor.renovar(),
      // Sesión perdida: "autenticado" pasa a false y las rutas protegidas llevan al login.
      alSesionExpirada: () => void gestor.cerrar(),
    });
    // 2. React se entera de cada cambio de sesión.
    const dejarDeEscuchar = gestor.suscribir(setAutenticado);
    // 3. Se recupera la sesión guardada.
    void gestor.restaurar().finally(() => setCargando(false));
    return () => {
      dejarDeEscuchar();
      configurarAutorizacion(null);
    };
  }, [gestor]);

  // Con sesión se piden los datos del usuario (para mostrar su nombre).
  useEffect(() => {
    if (!autenticado) {
      setUsuario(null);
      return;
    }
    let vigente = true;
    cuentas
      .usuarioActual()
      .then((datos) => vigente && setUsuario(datos))
      .catch(() => undefined);
    return () => {
      vigente = false;
    };
  }, [autenticado, cuentas]);

  const valor = useMemo<ValorSesion>(
    () => ({
      cargando,
      autenticado,
      usuario,
      iniciarSesion: async (username, password) => {
        await gestor.iniciar(await cuentas.iniciarSesion(username.trim(), password));
      },
      registrar: async (datos) => {
        await cuentas.registrar(datos);
        // Tras registrarse se inicia sesión automáticamente.
        await gestor.iniciar(await cuentas.iniciarSesion(datos.username, datos.password));
      },
      cerrarSesion: () => gestor.cerrar(),
    }),
    [cargando, autenticado, usuario, gestor, cuentas]
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useSesion(): ValorSesion {
  const valor = useContext(Contexto);
  if (!valor) throw new Error('useSesion debe usarse dentro de <SesionProvider>.');
  return valor;
}
