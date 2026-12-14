
/** SERVICIO DE MOVIMIENTO: escucha el acelerómetro y avisa solo ante sacudidas nuevas. */
import type { ProveedorMovimiento } from '../contratos';
import { crearDetectorSacudida, type OpcionesSacudida } from '../logica/detectorSacudida';

export class ServicioMovimiento {
  constructor(
    private readonly proveedor: ProveedorMovimiento,
    private readonly opciones: OpcionesSacudida = {}
  ) {}

  /** Devuelve la función que apaga el sensor. */
  alSacudir(accion: () => void): () => void {
    const huboSacudida = crearDetectorSacudida(this.opciones);
    try {
      return this.proveedor.escuchar((muestra) => {
        if (huboSacudida(muestra)) accion();
      });
    } catch {
      // Sin acelerómetro (web o emulador): no hay nada que apagar.
      return () => undefined;
    }
  }
}
