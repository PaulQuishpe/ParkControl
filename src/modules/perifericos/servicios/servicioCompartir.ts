
/** SERVICIO DE COMPARTIR: arma el mensaje del vehículo y abre el menú del sistema. */
import type { Compartidor } from '../contratos';
import { mensajeDeVehiculo } from '../logica/formatoCompartir';

export class ServicioCompartir {
  constructor(private readonly compartidor: Compartidor) {}

  async compartirVehiculo(vehiculo: Parameters<typeof mensajeDeVehiculo>[0]): Promise<boolean> {
    try {
      return await this.compartidor.compartir(mensajeDeVehiculo(vehiculo));
    } catch {
      return false;
    }
  }
}
