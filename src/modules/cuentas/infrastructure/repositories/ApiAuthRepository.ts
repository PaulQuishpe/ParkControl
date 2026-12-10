
import { peticion } from '@/core/api/clienteHttp';

import type { DatosRegistro, Tokens, Usuario } from '../../domain/entities/Usuario';
import type { AuthRepository } from '../../domain/ports/AuthRepository';

export class ApiAuthRepository implements AuthRepository {
  iniciarSesion(username: string, password: string): Promise<Tokens> {
    return peticion<Tokens>('/auth/token/', {
      metodo: 'POST',
      cuerpo: { username, password },
      publica: true,
    });
  }

  registrar(datos: DatosRegistro): Promise<Usuario> {
    return peticion<Usuario>('/auth/registro/', { metodo: 'POST', cuerpo: datos, publica: true });
  }

  renovar(refresh: string): Promise<Tokens> {
    return peticion<Tokens>('/auth/token/refrescar/', {
      metodo: 'POST',
      cuerpo: { refresh },
      publica: true,
    });
  }

  usuarioActual(): Promise<Usuario> {
    return peticion<Usuario>('/auth/yo/');
  }
}
