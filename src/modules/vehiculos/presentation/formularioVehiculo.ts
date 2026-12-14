
/**
 * Reglas del formulario de vehículos (zod) y conversión formulario <-> dominio.
 * Las casillas son texto; latitud y longitud se convierten a número al guardar.
 * No es la única validación: el serializador de Django vuelve a revisar todo.
 */
import { z } from 'zod';

import type { NuevoVehiculo, Vehiculo } from '../domain/entities/Vehiculo';

const requerido = (mensaje: string, maximo: number) =>
  z.string().trim().min(1, mensaje).max(maximo, `Máximo ${maximo} caracteres.`);

/** Texto vacío (sin ubicación) o un número dentro del rango. */
const numeroEnRango = (nombre: string, minimo: number, maximo: number) =>
  z
    .string()
    .trim()
    .refine((valor) => {
      if (valor === '') return true;
      const numero = Number(valor);
      return !Number.isNaN(numero) && numero >= minimo && numero <= maximo;
    }, `${nombre} debe estar entre ${minimo} y ${maximo}.`);

export const esquemaVehiculo = z
  .object({
    placa: requerido('Ingresa la placa.', 10).regex(/^[A-Za-z0-9\s-]+$/, 'Solo letras, números y guiones.'),
    marca: requerido('Ingresa la marca.', 60),
    modelo: requerido('Ingresa el modelo.', 60),
    color: requerido('Ingresa el color.', 30),
    propietario: requerido('Ingresa el propietario.', 120),
    id_tipo: z.string().min(1, 'Selecciona un tipo de vehículo.'),
    latitud: numeroEnRango('La latitud', -90, 90),
    longitud: numeroEnRango('La longitud', -180, 180),
  })
  .refine((datos) => (datos.latitud === '') === (datos.longitud === ''), {
    message: 'Completa latitud y longitud, o deja ambas vacías.',
    path: ['longitud'],
  });

export type CamposFormulario = z.infer<typeof esquemaVehiculo>;

/** Casillas donde Django puede devolver errores. */
export const NOMBRES_CAMPOS = [
  'placa',
  'marca',
  'modelo',
  'color',
  'propietario',
  'id_tipo',
  'latitud',
  'longitud',
] as const;

export const FORMULARIO_VACIO: CamposFormulario = {
  placa: '',
  marca: '',
  modelo: '',
  color: '',
  propietario: '',
  id_tipo: '',
  latitud: '',
  longitud: '',
};

export function vehiculoAFormulario(vehiculo: Vehiculo): CamposFormulario {
  const { latitud, longitud } = vehiculo.coordenada;
  return {
    placa: vehiculo.placa,
    marca: vehiculo.marca,
    modelo: vehiculo.modelo,
    color: vehiculo.color,
    propietario: vehiculo.propietario,
    id_tipo: vehiculo.id_tipo,
    latitud: latitud === null ? '' : String(latitud),
    longitud: longitud === null ? '' : String(longitud),
  };
}

export function camposADatos(campos: CamposFormulario): NuevoVehiculo {
  const conUbicacion = campos.latitud !== '' && campos.longitud !== '';
  return {
    placa: campos.placa.replace(/\s/g, '').toUpperCase(),
    marca: campos.marca,
    modelo: campos.modelo,
    color: campos.color,
    propietario: campos.propietario,
    id_tipo: campos.id_tipo,
    coordenada: {
      latitud: conUbicacion ? Number(campos.latitud) : null,
      longitud: conUbicacion ? Number(campos.longitud) : null,
    },
  };
}
