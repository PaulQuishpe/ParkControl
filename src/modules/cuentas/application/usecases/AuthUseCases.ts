
import type { NuevoUsuario, Usuario } from '../../domain/entities/Usuario';
import type { AuthRepository } from '../../domain/ports/AuthRepository';

export class AuthUseCases {
  constructor(private readonly repository: AuthRepository) {}

  async iniciarSesion(username: string, password: string): Promise<void> {
    if (!username.trim() || !password) {
      throw new Error('Ingresa tu usuario y contraseña');
    }
    await this.repository.iniciarSesion(username.trim(), password);
  }

  // Crea la cuenta y entra directamente
  async registrarse(datos: NuevoUsuario): Promise<void> {
    const limpios = { ...datos, username: datos.username.trim(), email: datos.email.trim() };
    await this.repository.registrar(limpios);
    await this.repository.iniciarSesion(limpios.username, limpios.password);
  }

  usuarioActual(): Promise<Usuario | null> {
    return this.repository.usuarioActual();
  }

  cerrarSesion(): Promise<void> {
    return this.repository.cerrarSesion();
  }
}
