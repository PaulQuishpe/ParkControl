
/**
 * GESTOR DE SESIÓN (TypeScript puro, sin React: se prueba sin pantalla)
 * Guarda los tokens en memoria (lectura rápida en cada petición) y en el almacén seguro
 * (para recordar la sesión al reabrir la app).
 */
import type { Tokens } from '../domain/entities/Usuario';
import type { AlmacenTokens } from '../domain/ports/AlmacenTokens';

/** Función que pide a Django un access nuevo. Se inyecta desde fuera (principio D). */
export type RenovarRemoto = (refresh: string) => Promise<Tokens>;

export class GestorSesion {
  private tokens: Tokens | null = null;
  private oyentes = new Set<(autenticado: boolean) => void>();
  // Si ya hay una renovación en curso, las demás peticiones esperan ESA misma promesa.
  private renovacionEnCurso: Promise<boolean> | null = null;

  constructor(
    private readonly almacen: AlmacenTokens,
    private readonly renovarRemoto: RenovarRemoto
  ) {}

  /** Al abrir la app: recupera la sesión guardada. true si había una. */
  async restaurar(): Promise<boolean> {
    try {
      this.tokens = await this.almacen.leer();
    } catch {
      this.tokens = null;
    }
    this.avisar();
    return this.tokens !== null;
  }

  async iniciar(tokens: Tokens): Promise<void> {
    this.tokens = tokens;
    await this.almacen.guardar(tokens);
    this.avisar();
  }

  async cerrar(): Promise<void> {
    this.tokens = null;
    await this.almacen.borrar();
    this.avisar();
  }

  obtenerAcceso(): string | null {
    return this.tokens?.access ?? null;
  }

  /**
   * Single-flight: si 5 peticiones reciben 401 a la vez, solo UNA llama al servidor
   * (el refresh rota: usarlo dos veces lo invalidaría) y las 5 esperan el mismo resultado.
   */
  renovar(): Promise<boolean> {
    if (!this.renovacionEnCurso) {
      this.renovacionEnCurso = this.ejecutarRenovacion().finally(() => {
        this.renovacionEnCurso = null;
      });
    }
    return this.renovacionEnCurso;
  }

  /** React se entera de los cambios. Devuelve la función para dejar de escuchar. */
  suscribir(oyente: (autenticado: boolean) => void): () => void {
    this.oyentes.add(oyente);
    return () => {
      this.oyentes.delete(oyente);
    };
  }

  private async ejecutarRenovacion(): Promise<boolean> {
    if (!this.tokens) return false;
    try {
      const nuevos = await this.renovarRemoto(this.tokens.refresh);
      // Con ROTATE_REFRESH_TOKENS, Django devuelve también un refresh nuevo.
      this.tokens = { access: nuevos.access, refresh: nuevos.refresh || this.tokens.refresh };
      await this.almacen.guardar(this.tokens);
      return true;
    } catch {
      return false;
    }
  }

  private avisar(): void {
    const autenticado = this.tokens !== null;
    this.oyentes.forEach((oyente) => oyente(autenticado));
  }
}
