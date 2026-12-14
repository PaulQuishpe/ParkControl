
import type { DatosRegistro, Tokens, Usuario } from '../entities/Usuario';

/** Contrato de la API de cuentas. La implementación real habla con Django. */
export interface AuthRepository {
  iniciarSesion(username: string, password: string): Promise<Tokens>;
  registrar(datos: DatosRegistro): Promise<Usuario>;
  renovar(refresh: string): Promise<Tokens>;
  usuarioActual(): Promise<Usuario>;
}
