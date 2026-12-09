
// Guarda quién tiene la sesión abierta y la comparte con toda la app.
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { cuandoExpireLaSesion } from '@/core/api/httpClient';
import { authUseCases } from '@/core/container';

import type { NuevoUsuario, Usuario } from '../domain/entities/Usuario';

type ValorSesion = {
  usuario: Usuario | null;
  cargando: boolean;
  iniciarSesion: (username: string, password: string) => Promise<void>;
  registrarse: (datos: NuevoUsuario) => Promise<void>;
  cerrarSesion: () => Promise<void>;
};

const ContextoSesion = createContext<ValorSesion | null>(null);

export function SesionProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    // Si el refresh token también venció, se vuelve al login
    cuandoExpireLaSesion(() => setUsuario(null));

    authUseCases
      .usuarioActual()
      .then(setUsuario)
      .catch(() => setUsuario(null))
      .finally(() => setCargando(false));
  }, []);

  const iniciarSesion = useCallback(async (username: string, password: string) => {
    await authUseCases.iniciarSesion(username, password);
    setUsuario(await authUseCases.usuarioActual());
  }, []);

  const registrarse = useCallback(async (datos: NuevoUsuario) => {
    await authUseCases.registrarse(datos);
    setUsuario(await authUseCases.usuarioActual());
  }, []);

  const cerrarSesion = useCallback(async () => {
    await authUseCases.cerrarSesion();
    setUsuario(null);
  }, []);

  const valor = useMemo(
    () => ({ usuario, cargando, iniciarSesion, registrarse, cerrarSesion }),
    [usuario, cargando, iniciarSesion, registrarse, cerrarSesion]
  );

  return <ContextoSesion.Provider value={valor}>{children}</ContextoSesion.Provider>;
}

export function useSesion(): ValorSesion {
  const valor = useContext(ContextoSesion);
  if (!valor) {
    throw new Error('useSesion debe usarse dentro de <SesionProvider>');
  }
  return valor;
}
