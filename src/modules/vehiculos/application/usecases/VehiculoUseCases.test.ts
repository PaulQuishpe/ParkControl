
import type { NuevoVehiculo, Vehiculo } from '../../domain/entities/Vehiculo';
import type { VehiculoRepository } from '../../domain/ports/VehiculoRepository';
import { VehiculoUseCases } from './VehiculoUseCases';

describe('Casos de uso de vehículos', () => {
  const vehiculo: Vehiculo = {
    id_vehiculo: 'vehiculo-1',
    placa: 'PBA1234',
    marca: 'Hyundai',
    modelo: 'Grand i10',
    color: 'Blanco',
    propietario: 'Usuario de prueba',
    id_tipo: 'tipo-1',
  };

  const nuevoVehiculo: NuevoVehiculo = {
    placa: vehiculo.placa,
    marca: vehiculo.marca,
    modelo: vehiculo.modelo,
    color: vehiculo.color,
    propietario: vehiculo.propietario,
    id_tipo: vehiculo.id_tipo,
  };

  let repositorio: jest.Mocked<VehiculoRepository>;
  let casosDeUso: VehiculoUseCases;

  beforeEach(() => {
    repositorio = {
      listar: jest.fn(),
      obtenerPorId: jest.fn(),
      crear: jest.fn(),
      actualizar: jest.fn(),
      eliminar: jest.fn(),
    };

    casosDeUso = new VehiculoUseCases(repositorio);
  });

  test('Consulta la lista de vehículos', async () => {
    repositorio.listar.mockResolvedValue([vehiculo]);

    const resultado = await casosDeUso.listar();

    expect(resultado).toEqual([vehiculo]);
    expect(repositorio.listar).toHaveBeenCalledTimes(1);
  });

  test('Consulta un vehículo por su ID', async () => {
    repositorio.obtenerPorId.mockResolvedValue(vehiculo);

    const resultado = await casosDeUso.obtenerPorId('vehiculo-1');

    expect(resultado).toEqual(vehiculo);
    expect(repositorio.obtenerPorId).toHaveBeenCalledWith('vehiculo-1');
  });

  test('Crea un vehículo', async () => {
    repositorio.crear.mockResolvedValue(vehiculo);

    const resultado = await casosDeUso.crear(nuevoVehiculo);

    expect(resultado).toEqual(vehiculo);
    expect(repositorio.crear).toHaveBeenCalledWith(nuevoVehiculo);
  });

  test('No crea un vehículo con campos vacíos', async () => {
    await expect(
      casosDeUso.crear({ ...nuevoVehiculo, placa: '  ' })
    ).rejects.toThrow('Completa todos los campos');
    expect(repositorio.crear).not.toHaveBeenCalled();
  });

  test('Actualiza un vehículo', async () => {
    const actualizado = { ...vehiculo, color: 'Negro' };
    repositorio.actualizar.mockResolvedValue(actualizado);

    const resultado = await casosDeUso.actualizar(
      'vehiculo-1',
      { color: 'Negro' }
    );

    expect(resultado.color).toBe('Negro');
    expect(repositorio.actualizar).toHaveBeenCalledWith(
      'vehiculo-1',
      { color: 'Negro' }
    );
  });

  test('Elimina un vehículo', async () => {
    repositorio.eliminar.mockResolvedValue(undefined);

    await casosDeUso.eliminar('vehiculo-1');

    expect(repositorio.eliminar).toHaveBeenCalledWith('vehiculo-1');
    expect(repositorio.eliminar).toHaveBeenCalledTimes(1);
  });
});
