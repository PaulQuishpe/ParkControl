
import type { Tokens } from '../entities/Usuario';

/** Dónde se guardan los tokens entre una apertura de la app y otra. */
export interface AlmacenTokens {
  leer(): Promise<Tokens | null>;
  guardar(tokens: Tokens): Promise<void>;
  borrar(): Promise<void>;
}
