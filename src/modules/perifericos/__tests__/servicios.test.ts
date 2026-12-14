
/** Servicios probados con proveedores FALSOS (principios L y D): sin teléfono. */
import type { EstadoPermiso, FotoElegida, ProveedorFotos, ProveedorUbicacion } from '../contratos';
import { ErrorPeriferico } from '../contratos/errores';
import { ServicioBiometria } from '../servicios/servicioBiometria';
import { ServicioFotos } from '../servicios/servicioFotos';
import { ServicioMovimiento } from '../servicios/servicioMovimiento';
import { ServicioNotificaciones } from '../servicios/servicioNotificaciones';
import { ServicioUbicacion } from '../servicios/servicioUbicacion';

const QUITO = { latitud: -0.2202, longitud: -78.5122 };

function gpsFalso(permiso: EstadoPermiso, falla = false): ProveedorUbicacion {
  return {
    pedirPermiso: async () => permiso,
    leerPosicion: async () => {
      if (falla) throw new Error('sin señal');
      return QUITO;
    },
  };
}

describe('ServicioUbicacion', () => {
  test('con permiso devuelve la posición', async () => {
    await expect(new ServicioUbicacion(gpsFalso('concedido')).obtenerPosicionActual()).resolves.toEqual(QUITO);
  });
  test('denegado: mensaje claro sin ir a Ajustes', async () => {
    const error = await new ServicioUbicacion(gpsFalso('denegado')).obtenerPosicionActual().catch((e) => e);
    expect(error).toBeInstanceOf(ErrorPeriferico);
    expect(error.irAAjustes).toBe(false);
  });
  test('bloqueado: indica ir a Ajustes', async () => {
    const error = await new ServicioUbicacion(gpsFalso('bloqueado')).obtenerPosicionActual().catch((e) => e);
    expect(error.irAAjustes).toBe(true);
  });
  test('GPS apagado: mensaje de GPS', async () => {
    await expect(new ServicioUbicacion(gpsFalso('concedido', true)).obtenerPosicionActual()).rejects.toThrow(/GPS/);
  });
});

describe('ServicioFotos', () => {
  const foto: FotoElegida = { uri: 'file://a.jpg', nombre: 'a.jpg', tipo: 'image/jpeg', bytes: 10 };
  const proveedor = (permiso: EstadoPermiso, elegida: FotoElegida | null): ProveedorFotos => ({
    pedirPermisoCamara: async () => permiso,
    tomarFoto: async () => elegida,
    elegirDeGaleria: async () => elegida,
  });

  test('devuelve la foto de la cámara', async () => {
    await expect(new ServicioFotos(proveedor('concedido', foto)).elegir('camara')).resolves.toEqual(foto);
  });
  test('cancelar devuelve null', async () => {
    await expect(new ServicioFotos(proveedor('concedido', null)).elegir('galeria')).resolves.toBeNull();
  });
  test('cámara bloqueada lanza error', async () => {
    await expect(new ServicioFotos(proveedor('bloqueado', foto)).elegir('camara')).rejects.toThrow(/Ajustes/);
  });
  test('rechaza un GIF', async () => {
    const gif = { ...foto, tipo: 'image/gif' };
    await expect(new ServicioFotos(proveedor('concedido', gif)).elegir('galeria')).rejects.toThrow(/JPG o PNG/);
  });
});

describe('ServicioBiometria', () => {
  test('sin biometría registrada deja pasar', async () => {
    const servicio = new ServicioBiometria({ disponible: async () => false, autenticar: jest.fn() });
    await expect(servicio.desbloquear()).resolves.toBe('omitido');
  });
  test('huella correcta e incorrecta', async () => {
    const ok = new ServicioBiometria({ disponible: async () => true, autenticar: async () => true });
    const mal = new ServicioBiometria({ disponible: async () => true, autenticar: async () => false });
    await expect(ok.desbloquear()).resolves.toBe('autenticado');
    await expect(mal.desbloquear()).resolves.toBe('rechazado');
  });
});

describe('ServicioNotificaciones', () => {
  test('una falla al notificar devuelve false sin lanzar', async () => {
    const servicio = new ServicioNotificaciones({
      pedirPermiso: async () => true,
      programar: async () => {
        throw new Error('sin canal');
      },
    });
    await expect(servicio.avisar('Hola', 'Mundo')).resolves.toBe(false);
  });
});

describe('ServicioMovimiento', () => {
  test('solo dispara ante una sacudida y devuelve la limpieza', () => {
    let emitir: (m: { x: number; y: number; z: number }) => void = () => undefined;
    const detener = jest.fn();
    const servicio = new ServicioMovimiento({
      escuchar: (alMedir) => {
        emitir = alMedir;
        return detener;
      },
    });
    const accion = jest.fn();
    const apagar = servicio.alSacudir(accion);
    emitir({ x: 0, y: 0, z: 1 });
    emitir({ x: 3, y: 0, z: 0 });
    expect(accion).toHaveBeenCalledTimes(1);
    apagar();
    expect(detener).toHaveBeenCalled();
  });
});
