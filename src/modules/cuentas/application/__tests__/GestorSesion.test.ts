
import type { Tokens } from '../../domain/entities/Usuario';
import type { AlmacenTokens } from '../../domain/ports/AlmacenTokens';
import { GestorSesion } from '../GestorSesion';

class AlmacenMemoria implements AlmacenTokens {
  guardado: Tokens | null = null;
  async leer() {
    return this.guardado;
  }
  async guardar(tokens: Tokens) {
    this.guardado = tokens;
  }
  async borrar() {
    this.guardado = null;
  }
}

describe('GestorSesion', () => {
  test('restaura la sesión guardada y avisa a los oyentes', async () => {
    const almacen = new AlmacenMemoria();
    almacen.guardado = { access: 'a', refresh: 'r' };
    const gestor = new GestorSesion(almacen, jest.fn());
    const oyente = jest.fn();
    gestor.suscribir(oyente);
    await expect(gestor.restaurar()).resolves.toBe(true);
    expect(oyente).toHaveBeenCalledWith(true);
    expect(gestor.obtenerAcceso()).toBe('a');
  });

  test('varias renovaciones simultáneas hacen UNA sola llamada al servidor', async () => {
    const renovarRemoto = jest.fn(async () => ({ access: 'a2', refresh: 'r2' }));
    const gestor = new GestorSesion(new AlmacenMemoria(), renovarRemoto);
    await gestor.iniciar({ access: 'a1', refresh: 'r1' });
    const resultados = await Promise.all([gestor.renovar(), gestor.renovar(), gestor.renovar()]);
    expect(resultados).toEqual([true, true, true]);
    expect(renovarRemoto).toHaveBeenCalledTimes(1);
    expect(gestor.obtenerAcceso()).toBe('a2');
  });

  test('si la renovación falla devuelve false', async () => {
    const gestor = new GestorSesion(new AlmacenMemoria(), async () => {
      throw new Error('refresh vencido');
    });
    await gestor.iniciar({ access: 'a1', refresh: 'r1' });
    await expect(gestor.renovar()).resolves.toBe(false);
  });

  test('cerrar borra los tokens del almacén', async () => {
    const almacen = new AlmacenMemoria();
    const gestor = new GestorSesion(almacen, jest.fn());
    await gestor.iniciar({ access: 'a', refresh: 'r' });
    await gestor.cerrar();
    expect(almacen.guardado).toBeNull();
    expect(gestor.obtenerAcceso()).toBeNull();
  });
});
