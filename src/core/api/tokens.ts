
// Guarda los tokens JWT de forma segura (Keychain en iOS, Keystore en Android).
// No se usa AsyncStorage porque guarda en texto plano.
// En web no existe SecureStore: los tokens quedan solo en memoria (se pierden al recargar).
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const CLAVE_ACCESO = 'parkcontrol.access';
const CLAVE_RENOVACION = 'parkcontrol.refresh';

const enWeb = Platform.OS === 'web';
const memoria = new Map<string, string>();

async function leer(clave: string): Promise<string | null> {
  if (memoria.has(clave)) return memoria.get(clave) ?? null;
  if (enWeb) return null;
  const valor = await SecureStore.getItemAsync(clave);
  if (valor) memoria.set(clave, valor);
  return valor;
}

async function escribir(clave: string, valor: string): Promise<void> {
  memoria.set(clave, valor);
  if (!enWeb) await SecureStore.setItemAsync(clave, valor);
}

async function borrar(clave: string): Promise<void> {
  memoria.delete(clave);
  if (!enWeb) await SecureStore.deleteItemAsync(clave);
}

export const tokens = {
  obtenerAcceso: () => leer(CLAVE_ACCESO),
  obtenerRenovacion: () => leer(CLAVE_RENOVACION),

  async guardar(acceso: string, renovacion: string): Promise<void> {
    await escribir(CLAVE_ACCESO, acceso);
    await escribir(CLAVE_RENOVACION, renovacion);
  },

  async borrar(): Promise<void> {
    await borrar(CLAVE_ACCESO);
    await borrar(CLAVE_RENOVACION);
  },
};
