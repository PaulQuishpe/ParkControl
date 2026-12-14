
import type { NuevoVehiculo, Vehiculo } from '../../domain/entities/Vehiculo';
import type { TipoVehiculoRepository } from '../../domain/ports/TipoVehiculoRepository';
import type { VehiculoRepository } from '../../domain/ports/VehiculoRepository';
import { VehiculoUseCases } from './VehiculoUseCases';

describe('Casos de uso de vehículos', () => {
  const nuevoVehiculo: NuevoVehiculo = {
    placa: 'PBA1234',
    marca: 'Hyundai',
    modelo: 'Grand i10',
    color: 'Blanco',
    propietario: 'Usuario de prueba',
    id_tipo: 'tipo-1',
    coordenada: { latitud: -0.22, longitud: -78.51 },
  };
  const vehiculo: Vehiculo = { ...nuevoVehiculo, id_vehiculo: 'vehiculo-1', foto: null };

  let repositorio: jest.Mocked<VehiculoRepository>;
  let tipos: jest.Mocked<TipoVehiculoRepository>;
  let casosDeUso: VehiculoUseCases;

  beforeEach(() => {
    repositorio = {
      listar: jest.fn(),
      obtenerPorId: jest.fn(),
      crear: jest.fn(),
      actualizar: jest.fn(),
      eliminar: jest.fn(),
      subirFoto: jest.fn(),
    };
    tipos = { listar: jest.fn().mockResolvedValue([]) };
    casosDeUso = new VehiculoUseCases(repositorio, tipos);
  });

  test('Lista con filtros', async () => {
    repositorio.listar.mockResolvedValue({ count: 1, next: null, previous: null, results: [vehiculo] });
    const pagina = await casosDeUso.listar({ texto: 'pba' });
    expect(repositorio.listar).toHaveBeenCalledWith({ texto: 'pba' });
    expect(pagina.results).toEqual([vehiculo]);
  });

  test('Crea un vehículo válido', async () => {
    repositorio.crear.mockResolvedValue(vehiculo);
    await expect(casosDeUso.crear(nuevoVehiculo)).resolves.toEqual(vehiculo);
  });

  test('No crea un vehículo con campos vacíos', async () => {
    await expect(casosDeUso.crear({ ...nuevoVehiculo, placa: '  ' })).rejects.toThrow(
      'Completa todos los campos'
    );
    expect(repositorio.crear).not.toHaveBeenCalled();
  });

  test('Actualiza, elimina y sube foto delegando al repositorio', async () => {
    repositorio.actualizar.mockResolvedValue(vehiculo);
    repositorio.subirFoto.mockResolvedValue({ ...vehiculo, foto: 'http://x/foto.jpg' });
    await casosDeUso.actualizar('vehiculo-1', nuevoVehiculo);
    await casosDeUso.eliminar('vehiculo-1');
    const conFoto = await casosDeUso.subirFoto('vehiculo-1', { uri: 'file://a.jpg', nombre: 'a.jpg', tipo: 'image/jpeg' });
    expect(repositorio.eliminar).toHaveBeenCalledWith('vehiculo-1');
    expect(conFoto.foto).toBe('http://x/foto.jpg');
  });
});
