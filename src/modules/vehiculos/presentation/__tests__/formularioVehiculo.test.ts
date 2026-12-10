
import { camposADatos, esquemaVehiculo, FORMULARIO_VACIO, vehiculoAFormulario } from '../formularioVehiculo';

const valido = {
  ...FORMULARIO_VACIO,
  placa: 'pba 1234',
  marca: 'Kia',
  modelo: 'Rio',
  color: 'Azul',
  propietario: 'Juan',
  id_tipo: 'tipo-1',
};

describe('formulario de vehículos', () => {
  test('acepta un vehículo sin ubicación', () => {
    expect(esquemaVehiculo.safeParse(valido).success).toBe(true);
  });

  test('exige los campos obligatorios', () => {
    const r = esquemaVehiculo.safeParse({ ...valido, marca: '   ', id_tipo: '' });
    expect(r.success).toBe(false);
    const campos = r.error?.issues.map((issue) => issue.path[0]);
    expect(campos).toEqual(expect.arrayContaining(['marca', 'id_tipo']));
  });

  test('latitud fuera de rango', () => {
    const r = esquemaVehiculo.safeParse({ ...valido, latitud: '120', longitud: '0' });
    expect(r.success).toBe(false);
  });

  test('latitud sin longitud marca el error en longitud', () => {
    const r = esquemaVehiculo.safeParse({ ...valido, latitud: '-0.22' });
    expect(r.error?.issues[0].path).toEqual(['longitud']);
  });

  test('convierte a datos del dominio y de vuelta', () => {
    const datos = camposADatos({ ...valido, latitud: '-0.22', longitud: '-78.51' });
    expect(datos.placa).toBe('PBA1234');
    expect(datos.coordenada).toEqual({ latitud: -0.22, longitud: -78.51 });
    const formulario = vehiculoAFormulario({ ...datos, id_vehiculo: 'v1', foto: null });
    expect(formulario.latitud).toBe('-0.22');
  });

  test('sin ubicación envía null', () => {
    expect(camposADatos(valido).coordenada).toEqual({ latitud: null, longitud: null });
  });
});
