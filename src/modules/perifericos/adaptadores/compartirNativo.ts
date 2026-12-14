
/** ADAPTADOR: menú "Compartir" del sistema (Share de React Native, sin paquete extra). */
import { Share } from 'react-native';

import type { Compartidor, MensajeCompartido } from '../contratos';

export class CompartirNativo implements Compartidor {
  async compartir({ titulo, texto }: MensajeCompartido): Promise<boolean> {
    const resultado = await Share.share({ title: titulo, message: texto });
    return resultado.action === Share.sharedAction;
  }
}
