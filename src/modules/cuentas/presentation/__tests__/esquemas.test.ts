
import { esquemaLogin, esquemaRegistro } from '../esquemas';

const valido = {
  username: 'paul',
  email: 'paul@correo.ec',
  password: 'ClaveSegura123',
  confirmar: 'ClaveSegura123',
};

describe('esquemas de cuentas', () => {
  test('login exige usuario y contraseña', () => {
    expect(esquemaLogin.safeParse({ username: '  ', password: '' }).success).toBe(false);
    expect(esquemaLogin.safeParse({ username: 'paul', password: 'x' }).success).toBe(true);
  });

  test('registro válido', () => {
    expect(esquemaRegistro.safeParse(valido).success).toBe(true);
  });

  test('las contraseñas deben coincidir (error en "confirmar")', () => {
    const r = esquemaRegistro.safeParse({ ...valido, confirmar: 'otra' });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].path).toEqual(['confirmar']);
  });

  test('rechaza correo inválido y contraseña corta', () => {
    expect(esquemaRegistro.safeParse({ ...valido, email: 'no-es-correo' }).success).toBe(false);
    expect(
      esquemaRegistro.safeParse({ ...valido, password: '1234', confirmar: '1234' }).success
    ).toBe(false);
  });
});
