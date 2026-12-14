
/**
 * Tokens en expo-secure-store: Keychain (iOS) / Keystore (Android), cifrado por el sistema.
 * No se usa AsyncStorage porque guarda en texto plano.
 * En web no existe SecureStore: los tokens quedan solo en memoria (se pierden al recargar).
 */
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import type { Tokens } from '../domain/entities/Usuario';
import type { AlmacenTokens } from '../domain/ports/AlmacenTokens';

const CLAVE = 'parkcontrol.tokens';

export class AlmacenSeguro implements AlmacenTokens {
  private memoriaWeb: Tokens | null = null;

  async leer(): Promise<Tokens | null> {
    if (Platform.OS === 'web') return this.memoriaWeb;
    const texto = await SecureStore.getItemAsync(CLAVE);
    return texto ? (JSON.parse(texto) as Tokens) : null;
  }

  async guardar(tokens: Tokens): Promise<void> {
    if (Platform.OS === 'web') {
      this.memoriaWeb = tokens;
      return;
    }
    await SecureStore.setItemAsync(CLAVE, JSON.stringify(tokens));
  }

  async borrar(): Promise<void> {
    if (Platform.OS === 'web') {
      this.memoriaWeb = null;
      return;
    }
    await SecureStore.deleteItemAsync(CLAVE);
  }
}
