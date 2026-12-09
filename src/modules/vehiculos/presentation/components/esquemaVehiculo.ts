
// Reglas del formulario de vehículos (se validan mientras se escribe).
// No es la única validación: el servidor (serializador de Django) vuelve a revisar todo.
import { z } from 'zod';

const requerido = (mensaje: string) => z.string().trim().min(1, mensaje);

export const esquemaVehiculo = z.object({
  placa: requerido('Ingresa la placa')
    .max(10, 'Máximo 10 caracteres')
    .regex(/^[A-Za-z0-9\s-]+$/, 'Solo letras, números y guiones'),
  marca: requerido('Ingresa la marca').max(60, 'Máximo 60 caracteres'),
  modelo: requerido('Ingresa el modelo').max(60, 'Máximo 60 caracteres'),
  color: requerido('Ingresa el color').max(30, 'Máximo 30 caracteres'),
  propietario: requerido('Ingresa el propietario').max(120, 'Máximo 120 caracteres'),
  id_tipo: z.string().min(1, 'Selecciona un tipo de vehículo'),
});

export type DatosFormularioVehiculo = z.infer<typeof esquemaVehiculo>;

export const CAMPOS_VEHICULO = [
  'placa',
  'marca',
  'modelo',
  'color',
  'propietario',
  'id_tipo',
] as const;
