
import type { AuthRepository } from '../../domain/ports/AuthRepository';
import { AuthUseCases } from './AuthUseCases';

describe('Casos de uso de cuentas', () => {
  let repositorio: jest.Mocked<AuthRepository>;
  let casosDeUso: AuthUseCases;

  beforeEach(() => {
    repositorio = {
      iniciarSesion: jest.fn().mockResolvedValue(undefined),
      registrar: jest.fn().mockResolvedValue(undefined),
      usuarioActual: jest.fn(),
      cerrarSesion: jest.fn().mockResolvedValue(undefined),
    };
    casosDeUso = new AuthUseCases(repositorio);
  });

  test('Inicia sesión limpiando espacios del usuario', async () => {
    await casosDeUso.iniciarSesion('  paul ', 'ClaveSegura123');
    expect(repositorio.iniciarSesion).toHaveBeenCalledWith('paul', 'ClaveSegura123');
  });

  test('No llama al servidor si faltan datos', async () => {
    await expect(casosDeUso.iniciarSesion('', '')).rejects.toThrow();
    expect(repositorio.iniciarSesion).not.toHaveBeenCalled();
  });

  test('Al registrarse crea la cuenta y luego inicia sesión', async () => {
    await casosDeUso.registrarse({ username: 'nuevo', email: '', password: 'OtraClave456' });
    expect(repositorio.registrar).toHaveBeenCalledTimes(1);
    expect(repositorio.iniciarSesion).toHaveBeenCalledWith('nuevo', 'OtraClave456');
  });
});
