
/**
 * HOOK DE LA LISTA: búsqueda con debounce (espera 0,4 s a que el usuario deje de escribir),
 * filtro por tipo, paginación de 20 en 20, recarga y eliminación.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

import { vehiculoUseCases } from '@/core/contenedor';

import type { VehiculoUseCases } from '../../application/usecases/VehiculoUseCases';
import type { TipoVehiculo } from '../../domain/entities/TipoVehiculo';
import type { Vehiculo } from '../../domain/entities/Vehiculo';

const ESPERA_BUSQUEDA_MS = 400;

export function useListaVehiculos(
  casos: Pick<VehiculoUseCases, 'listar' | 'eliminar' | 'listarTipos'> = vehiculoUseCases
) {
  const [texto, setTexto] = useState('');
  const [textoBuscado, setTextoBuscado] = useState('');
  const [tipo, setTipo] = useState<string | undefined>(undefined);
  const [tipos, setTipos] = useState<TipoVehiculo[]>([]);
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [hayMas, setHayMas] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Cada consulta lleva un número: si llega una respuesta vieja, se ignora.
  const consulta = useRef(0);

  // Debounce: la búsqueda se lanza 0,4 s después de la última tecla.
  useEffect(() => {
    const temporizador = setTimeout(() => setTextoBuscado(texto), ESPERA_BUSQUEDA_MS);
    return () => clearTimeout(temporizador);
  }, [texto]);

  useEffect(() => {
    casos.listarTipos().then(setTipos).catch(() => undefined);
  }, [casos]);

  const cargar = useCallback(
    async (numero: number) => {
      const actual = ++consulta.current;
      setError(null);
      try {
        const respuesta = await casos.listar({ texto: textoBuscado, tipo, pagina: numero });
        if (actual !== consulta.current) return;
        setVehiculos((previos) => (numero === 1 ? respuesta.results : [...previos, ...respuesta.results]));
        setTotal(respuesta.count);
        setPagina(numero);
        setHayMas(respuesta.next !== null);
      } catch (fallo) {
        if (actual === consulta.current) setError((fallo as Error).message);
      } finally {
        if (actual === consulta.current) {
          setCargando(false);
          setCargandoMas(false);
          setRefrescando(false);
        }
      }
    },
    [casos, textoBuscado, tipo]
  );

  // Al cambiar la búsqueda o el filtro se vuelve a la página 1.
  useEffect(() => {
    setCargando(true);
    void cargar(1);
  }, [cargar]);

  const recargar = useCallback(() => {
    setRefrescando(true);
    void cargar(1);
  }, [cargar]);

  const cargarMas = useCallback(() => {
    if (!hayMas || cargandoMas || cargando) return;
    setCargandoMas(true);
    void cargar(pagina + 1);
  }, [hayMas, cargandoMas, cargando, cargar, pagina]);

  const eliminar = useCallback(
    async (id: string) => {
      await casos.eliminar(id);
      setVehiculos((previos) => previos.filter((v) => v.id_vehiculo !== id));
      setTotal((anterior) => Math.max(0, anterior - 1));
    },
    [casos]
  );

  return {
    texto,
    setTexto,
    tipo,
    setTipo,
    tipos,
    vehiculos,
    total,
    hayMas,
    cargando,
    cargandoMas,
    refrescando,
    error,
    recargar,
    cargarMas,
    eliminar,
  };
}
