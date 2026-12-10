
/** Error de un periférico con un mensaje listo para mostrar. */
export class ErrorPeriferico extends Error {
  /** true si el permiso está bloqueado: la pantalla ofrece "Abrir Ajustes". */
  readonly irAAjustes: boolean;

  constructor(mensaje: string, irAAjustes = false) {
    super(mensaje);
    this.name = 'ErrorPeriferico';
    this.irAAjustes = irAAjustes;
  }
}
