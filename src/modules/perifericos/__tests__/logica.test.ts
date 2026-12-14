
/** Pruebas de la LÓGICA PURA de periféricos (no usa cámara, GPS ni red). */
import { crearDetectorSacudida, magnitud } from '../logica/detectorSacudida';
import { mensajeDeVehiculo } from '../logica/formatoCompartir';
import { enlaceDeVehiculo, interpretarCodigo } from '../logica/interpretarCodigo';
import { FOTO_MAX_BYTES, validarFoto } from '../logica/validarFoto';

const ID = '3f2b8c1e-5a4d-4e6f-9a1b-0c2d3e4f5a6b';

describe('interpretarCodigo', () => {
  test('reconoce el enlace de un vehículo', () => {
    expect(interpretarCodigo(`parkcontrol://vehiculo/${ID}`)).toEqual({ tipo: 'vehiculo', id: ID });
  });
  test('acepta un UUID suelto y lo normaliza', () => {
    expect(interpretarCodigo(` ${ID.toUpperCase()} `)).toEqual({ tipo: 'vehiculo', id: ID });
  });
  test('una placa o un código de barras se usa como búsqueda', () => {
    expect(interpretarCodigo('PBA1234')).toEqual({ tipo: 'busqueda', texto: 'PBA1234' });
    expect(interpretarCodigo('7861001234567')).toEqual({ tipo: 'busqueda', texto: '7861001234567' });
  });
  test('un enlace con id inválido NO abre un vehículo', () => {
    expect(interpretarCodigo('parkcontrol://vehiculo/123').tipo).toBe('busqueda');
  });
  test('texto vacío no hace nada', () => {
    expect(interpretarCodigo('   ')).toEqual({ tipo: 'vacio' });
  });
  test('enlaceDeVehiculo e interpretarCodigo son inversos', () => {
    expect(interpretarCodigo(enlaceDeVehiculo(ID))).toEqual({ tipo: 'vehiculo', id: ID });
  });
});

describe('detector de sacudida', () => {
  test('en reposo (1 g) no hay sacudida', () => {
    expect(magnitud({ x: 0, y: 0, z: 1 })).toBeCloseTo(1);
    expect(crearDetectorSacudida()({ x: 0, y: 0, z: 1 })).toBe(false);
  });
  test('detecta una sacudida fuerte', () => {
    expect(crearDetectorSacudida()({ x: 2, y: 1.5, z: 1 })).toBe(true);
  });
  test('ignora sacudidas durante el enfriamiento', () => {
    let reloj = 0;
    const hubo = crearDetectorSacudida({ ahora: () => reloj, enfriamientoMs: 1000 });
    const fuerte = { x: 3, y: 0, z: 0 };
    expect(hubo(fuerte)).toBe(true);
    reloj = 500;
    expect(hubo(fuerte)).toBe(false);
    reloj = 1500;
    expect(hubo(fuerte)).toBe(true);
  });
  test('el umbral es configurable', () => {
    expect(crearDetectorSacudida({ umbral: 3 })({ x: 2.5, y: 0, z: 0 })).toBe(false);
  });
});

describe('validarFoto', () => {
  const foto = { uri: 'file://a.jpg', nombre: 'a.jpg', tipo: 'image/jpeg', bytes: 1000 };
  test('acepta JPG pequeño', () => expect(validarFoto(foto)).toBeNull());
  test('rechaza GIF', () => expect(validarFoto({ ...foto, tipo: 'image/gif' })).toMatch(/JPG o PNG/));
  test('rechaza más de 2 MB', () => {
    expect(validarFoto({ ...foto, bytes: FOTO_MAX_BYTES + 1 })).toMatch(/2 MB/);
  });
  test('sin peso informado no la rechaza (el servidor valida)', () => {
    expect(validarFoto({ ...foto, bytes: undefined })).toBeNull();
  });
});

describe('mensajeDeVehiculo', () => {
  const base = {
    placa: 'PBA1234',
    marca: 'Kia',
    modelo: 'Rio',
    color: 'Azul',
    propietario: 'Juan',
    coordenada: { latitud: -0.22, longitud: -78.51 },
  };
  test('incluye placa y enlace al mapa', () => {
    const mensaje = mensajeDeVehiculo(base);
    expect(mensaje.titulo).toBe('Vehículo PBA1234');
    expect(mensaje.texto).toContain('https://www.google.com/maps?q=-0.22,-78.51');
  });
  test('sin ubicación no incluye el mapa', () => {
    const mensaje = mensajeDeVehiculo({ ...base, coordenada: { latitud: null, longitud: null } });
    expect(mensaje.texto).not.toContain('maps');
  });
});
