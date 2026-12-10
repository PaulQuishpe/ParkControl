
import type { FiltrosVehiculos } from '../../domain/entities/Vehiculo';

/** Filtros -> "?search=...&tipo=...&page=..." (función pura: se prueba sin teléfono). */
export function armarConsulta(filtros: FiltrosVehiculos = {}): string {
  const parametros = new URLSearchParams();
  const texto = filtros.texto?.trim();
  if (texto) parametros.set('search', texto);
  if (filtros.tipo) parametros.set('tipo', filtros.tipo);
  if (filtros.pagina && filtros.pagina > 1) parametros.set('page', String(filtros.pagina));
  const consulta = parametros.toString();
  return consulta ? `?${consulta}` : '';
}
