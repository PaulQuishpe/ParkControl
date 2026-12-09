
import { ApiError } from '@/core/api/ApiError';
import { peticion } from '@/core/api/httpClient';
import { tokens } from '@/core/api/tokens';

import type { NuevoUsuario, Usuario } from '../../domain/entities/Usuario';
import type { AuthRepository } from '../../domain/ports/AuthRepository';

type RespuestaLogin = { access: string; refresh: string };

export class ApiAuthRepository implements AuthRepository {
  async iniciarSesion(username: string, password: string): Promise<void> {
    const respuesta = await peticion<RespuestaLogin>('/api/auth/login/', {
      metodo: 'POST',
      cuerpo: { username, password },
      autenticado: false,
    });
    await tokens.guardar(respuesta.access, respuesta.refresh);
  }

  async registrar(datos: NuevoUsuario): Promise<void> {
    await peticion('/api/auth/registro/', {
      metodo: 'POST',
      cuerpo: datos,
      autenticado: false,
    });
  }

  async usuarioActual(): Promise<Usuario | null> {
    if (!(await tokens.obtenerAcceso())) return null;
    try {
      return await peticion<Usuario>('/api/auth/yo/');
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null;
      throw error;
    }
  }

  async cerrarSesion(): Promise<void> {
    await tokens.borrar();
  }
}
