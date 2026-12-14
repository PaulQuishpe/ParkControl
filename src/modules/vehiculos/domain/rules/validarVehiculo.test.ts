
import type { NuevoVehiculo } from '../entities/Vehiculo';
import { validarVehiculo } from './validarVehiculo';

describe('Regla validarVehiculo', () => {
  const vehiculo: NuevoVehiculo = {
    placa: 'PBA1234',
    marca: 'Hyundai',
    modelo: 'Grand i10',
    color: 'Blanco',
    propietario: 'Usuario de prueba',
    id_tipo: 'tipo-1',
    coordenada: { latitud: null, longitud: null },
  };

  test('Acepta un vehículo completo', () => {
    expect(validarVehiculo(vehiculo)).toBe(true);
  });

  test('Rechaza un vehículo sin placa', () => {
    expect(validarVehiculo({ ...vehiculo, placa: '' })).toBe(false);
  });

  test('Rechaza campos con solo espacios', () => {
    expect(validarVehiculo({ ...vehiculo, marca: '   ' })).toBe(false);
  });

  test('Rechaza un vehículo sin tipo', () => {
    expect(validarVehiculo({ ...vehiculo, id_tipo: '' })).toBe(false);
  });
});
