
import { supabase } from '@/core/supabase/client';

import type {
    NuevoVehiculo,
    Vehiculo,
} from '../../domain/entities/Vehiculo';

import type {
    VehiculoRepository,
} from '../../domain/ports/VehiculoRepository';

export class SupabaseVehiculoRepository
  implements VehiculoRepository {

  async listar(): Promise<Vehiculo[]> {
    const { data, error } = await supabase
      .from('vehiculos')
      .select('*')
      .order('placa');

    if (error) throw new Error(error.message);

    return data as Vehiculo[];
  }

  async obtenerPorId(
    id: string
  ): Promise<Vehiculo | null> {
    const { data, error } = await supabase
      .from('vehiculos')
      .select('*')
      .eq('id_vehiculo', id)
      .maybeSingle();

    if (error) throw new Error(error.message);

    return data as Vehiculo | null;
  }

  async crear(
    datos: NuevoVehiculo
  ): Promise<Vehiculo> {
    const { data, error } = await supabase
      .from('vehiculos')
      .insert(datos)
      .select()
      .single();

    if (error) throw new Error(error.message);

    return data as Vehiculo;
  }

  async actualizar(
    id: string,
    datos: Partial<NuevoVehiculo>
  ): Promise<Vehiculo> {
    const { data, error } = await supabase
      .from('vehiculos')
      .update(datos)
      .eq('id_vehiculo', id)
      .select()
      .single();

    if (error) throw new Error(error.message);

    return data as Vehiculo;
  }

  async eliminar(id: string): Promise<void> {
    const { error } = await supabase
      .from('vehiculos')
      .delete()
      .eq('id_vehiculo', id);

    if (error) throw new Error(error.message);
  }
}
