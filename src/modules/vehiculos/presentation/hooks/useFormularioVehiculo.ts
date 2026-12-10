
/**
 * HOOK DEL FORMULARIO: sirve para crear (sin id) y editar (con id). Carga el vehículo,
 * valida con zod, guarda, sube la foto y reparte los errores del servidor.
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

import { ErrorApi } from '@/core/api/clienteHttp';
import { vehiculoUseCases } from '@/core/contenedor';
import { aplicarErrorServidor } from '@/core/ui/errores';

import type { VehiculoUseCases } from '../../application/usecases/VehiculoUseCases';
import type { FotoParaSubir, Vehiculo } from '../../domain/entities/Vehiculo';
import {
  camposADatos,
  esquemaVehiculo,
  FORMULARIO_VACIO,
  NOMBRES_CAMPOS,
  vehiculoAFormulario,
  type CamposFormulario,
} from '../formularioVehiculo';

export interface OpcionesFormularioVehiculo {
  casos?: Pick<VehiculoUseCases, 'obtener' | 'crear' | 'actualizar' | 'subirFoto'>;
  /** Se llama UNA vez cuando el vehículo (y su foto) quedaron guardados. */
  alGuardar?: (vehiculo: Vehiculo, esNuevo: boolean) => void;
}

export function useFormularioVehiculo(id?: string, opciones: OpcionesFormularioVehiculo = {}) {
  const { casos = vehiculoUseCases, alGuardar } = opciones;
  const formulario = useForm<CamposFormulario>({
    resolver: zodResolver(esquemaVehiculo),
    mode: 'onTouched',
    defaultValues: FORMULARIO_VACIO,
  });
  const { handleSubmit, reset, setError } = formulario;

  const [error, setErrorGeneral] = useState<string | null>(null);
  const [cargando, setCargando] = useState(Boolean(id));
  // Impide guardar un formulario vacío encima de un vehículo que no se pudo leer.
  const [listo, setListo] = useState(!id);
  // Foto recién elegida, todavía NO enviada. Se sube al pulsar "Guardar".
  const [fotoPendiente, setFotoPendiente] = useState<FotoParaSubir | null>(null);
  // URL de la foto que el vehículo ya tiene en el servidor.
  const [fotoActual, setFotoActual] = useState<string | null>(null);
  // Si el vehículo se creó pero la foto falló, el reintento ACTUALIZA ese vehículo
  // (crear otro daría 409 por placa repetida).
  const idGuardado = useRef<string | undefined>(id);

  useEffect(() => {
    if (!id) return;
    let vigente = true;
    casos
      .obtener(id)
      .then((vehiculo) => {
        if (!vigente) return;
        // reset() fija los valores Y los toma como "originales" (isDirty vuelve a false).
        reset(vehiculoAFormulario(vehiculo));
        setFotoActual(vehiculo.foto);
        setListo(true);
      })
      .catch((fallo: Error) => vigente && setErrorGeneral(fallo.message))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [id, casos, reset]);

  /** CREATE o UPDATE. Devuelve true si el servidor guardó. */
  const guardar = (): Promise<boolean> =>
    new Promise((resolver) => {
      void handleSubmit(
        async (campos) => {
          setErrorGeneral(null);
          const datos = camposADatos(campos);
          try {
            const idExistente = idGuardado.current;
            // 1. Datos del vehículo (JSON).
            const vehiculo = idExistente
              ? await casos.actualizar(idExistente, datos)
              : await casos.crear(datos);
            idGuardado.current = vehiculo.id_vehiculo;

            // 2. Foto nueva, en una petición multipart aparte.
            let resultado = vehiculo;
            if (fotoPendiente) {
              resultado = await casos.subirFoto(vehiculo.id_vehiculo, fotoPendiente);
              setFotoPendiente(null);
              setFotoActual(resultado.foto);
            }

            alGuardar?.(resultado, !idExistente);
            resolver(true);
          } catch (fallo) {
            // 409 = placa repetida: se muestra junto a la casilla "placa".
            if (fallo instanceof ErrorApi && fallo.estado === 409) {
              setError('placa', { type: 'server', message: fallo.message });
              setErrorGeneral(null);
            } else {
              setErrorGeneral(aplicarErrorServidor(fallo, setError, NOMBRES_CAMPOS));
            }
            resolver(false);
          }
        },
        () => resolver(false) // Validación local fallida.
      )();
    });

  return {
    ...formulario,
    error,
    cargando,
    listo,
    guardar,
    fotoPendiente,
    setFotoPendiente,
    fotoActual,
    hayFotoNueva: fotoPendiente !== null,
  };
}
