
import type { NuevoVehiculo } from '../entities/Vehiculo';
import { validarVehiculo } from './validarVehiculo';

describe('Validación de vehículos', () => {
  const vehiculo: NuevoVehiculo = {
    placa: 'PBA1234',
    marca: 'Hyundai',
    modelo: 'Grand i10',
    color: 'Blanco',
    propietario: 'Usuario de prueba',
    id_tipo: 'tipo-prueba',
  };

  test('Acepta un vehículo con todos los campos completos', () => {
    expect(validarVehiculo(vehiculo)).toBe(true);
  });

  test('Rechaza un vehículo sin placa', () => {
    const datos = { ...vehiculo, placa: '' };

    expect(validarVehiculo(datos)).toBe(false);
  });

  test('Rechaza un vehículo sin propietario', () => {
    const datos = { ...vehiculo, propietario: '' };

    expect(validarVehiculo(datos)).toBe(false);
  });

  test('Rechaza campos que contienen solo espacios', () => {
    const datos = { ...vehiculo, marca: '   ' };

    expect(validarVehiculo(datos)).toBe(false);
  });

  test('Rechaza un vehículo sin tipo', () => {
    const datos = { ...vehiculo, id_tipo: '' };

    expect(validarVehiculo(datos)).toBe(false);
  });
});
