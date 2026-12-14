
/**
 * ESQUEMAS DE VALIDACIÓN (zod): las reglas de cada formulario en UN solo lugar.
 * react-hook-form los usa mientras el usuario escribe. Son las mismas reglas básicas
 * de Django: el servidor SIEMPRE vuelve a validar.
 */
import { z } from 'zod';

export const esquemaLogin = z.object({
  username: z.string().trim().min(1, 'Escribe tu usuario.'),
  password: z.string().min(1, 'Escribe tu contraseña.'),
});

export const esquemaRegistro = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, 'Mínimo 3 caracteres.')
      .max(150, 'Máximo 150 caracteres.')
      .regex(/^[\w.@+-]+$/, 'Solo letras, números y @ . + - _'),
    email: z.string().trim().min(1, 'Escribe tu correo.').pipe(z.email('Correo no válido.')),
    password: z.string().min(8, 'Mínimo 8 caracteres.'),
    confirmar: z.string().min(1, 'Repite la contraseña.'),
  })
  // "path" asigna el error de la comparación a la casilla "confirmar".
  .refine((datos) => datos.password === datos.confirmar, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmar'],
  });

export type CamposLogin = z.infer<typeof esquemaLogin>;
export type CamposRegistro = z.infer<typeof esquemaRegistro>;
