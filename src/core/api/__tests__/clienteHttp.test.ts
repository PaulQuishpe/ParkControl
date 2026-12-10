
import { configurarAutorizacion, ErrorApi, peticion } from '../clienteHttp';

type RespuestaFalsa = { status: number; cuerpo?: unknown };

function simularFetch(respuestas: RespuestaFalsa[]) {
  const llamadas: { url: string; init: RequestInit }[] = [];
  globalThis.fetch = jest.fn(async (url: string, init: RequestInit) => {
    llamadas.push({ url, init });
    const { status, cuerpo } = respuestas.shift() ?? { status: 500 };
    return {
      status,
      ok: status >= 200 && status < 300,
      text: async () => (cuerpo === undefined ? '' : JSON.stringify(cuerpo)),
    } as Response;
  }) as unknown as typeof fetch;
  return llamadas;
}

describe('clienteHttp', () => {
  beforeAll(() => {
    process.env.EXPO_PUBLIC_API_URL = 'http://servidor:8000/api/';
  });

  afterEach(() => configurarAutorizacion(null));

  test('envía el token y arma la URL sin barras dobles', async () => {
    configurarAutorizacion({
      obtenerAcceso: () => 'tok',
      renovar: jest.fn(),
      alSesionExpirada: jest.fn(),
    });
    const llamadas = simularFetch([{ status: 200, cuerpo: { ok: true } }]);
    await expect(peticion('/vehiculos/')).resolves.toEqual({ ok: true });
    expect(llamadas[0].url).toBe('http://servidor:8000/api/vehiculos/');
    expect((llamadas[0].init.headers as Record<string, string>).Authorization).toBe('Bearer tok');
  });

  test('ante un 401 renueva una vez y repite la petición', async () => {
    let acceso = 'viejo';
    const renovar = jest.fn(async () => {
      acceso = 'nuevo';
      return true;
    });
    configurarAutorizacion({ obtenerAcceso: () => acceso, renovar, alSesionExpirada: jest.fn() });
    const llamadas = simularFetch([{ status: 401 }, { status: 200, cuerpo: [] }]);
    await expect(peticion('/vehiculos/')).resolves.toEqual([]);
    expect(renovar).toHaveBeenCalledTimes(1);
    expect((llamadas[1].init.headers as Record<string, string>).Authorization).toBe('Bearer nuevo');
  });

  test('si la renovación falla avisa que la sesión expiró', async () => {
    const alSesionExpirada = jest.fn();
    configurarAutorizacion({
      obtenerAcceso: () => 'viejo',
      renovar: async () => false,
      alSesionExpirada,
    });
    simularFetch([{ status: 401 }]);
    await expect(peticion('/vehiculos/')).rejects.toMatchObject({ estado: 401 });
    expect(alSesionExpirada).toHaveBeenCalled();
  });

  test('un 400 de Django se convierte en errores por campo', async () => {
    simularFetch([{ status: 400, cuerpo: { placa: ['Obligatoria.'], coordenada: { latitud: ['Fuera de rango.'] } } }]);
    const error = (await peticion('/vehiculos/', { metodo: 'POST' }).catch((e) => e)) as ErrorApi;
    expect(error.campos).toEqual({ placa: 'Obligatoria.', latitud: 'Fuera de rango.' });
  });

  test('un 409 trae el mensaje en detail', async () => {
    simularFetch([{ status: 409, cuerpo: { detail: 'Ya existe un vehículo con esa placa.' } }]);
    await expect(peticion('/vehiculos/', { metodo: 'POST' })).rejects.toMatchObject({
      estado: 409,
      message: 'Ya existe un vehículo con esa placa.',
    });
  });
});
