
import { armarConsulta } from '../repositories/consultaVehiculos';

describe('armarConsulta', () => {
  test('sin filtros no agrega nada', () => {
    expect(armarConsulta()).toBe('');
  });

  test('combina búsqueda, tipo y página', () => {
    expect(armarConsulta({ texto: ' pba ', tipo: 'abc', pagina: 2 })).toBe('?search=pba&tipo=abc&page=2');
  });

  test('la página 1 no se envía', () => {
    expect(armarConsulta({ pagina: 1 })).toBe('');
  });
});
