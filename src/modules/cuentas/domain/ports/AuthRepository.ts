
import type { NuevoUsuario, Usuario } from '../entities/Usuario';

export interface AuthRepository {
  iniciarSesion(username: string, password: string): Promise<void>;
  registrar(datos: NuevoUsuario): Promise<void>;
  usuarioActual(): Promise<Usuario | null>;
  cerrarSesion(): Promise<void>;
}
