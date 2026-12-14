
/**
 * RAÍZ DE COMPOSICIÓN DE LOS PERIFÉRICOS
 * ÚNICO archivo que une cada servicio con su adaptador real de Expo. Cambiar expo-location
 * por otra librería = un adaptador nuevo + una línea aquí (principios O y D).
 */
import { BiometriaExpo } from './adaptadores/biometriaExpo';
import { CompartirNativo } from './adaptadores/compartirNativo';
import { FotosExpo } from './adaptadores/fotosExpo';
import { HapticoExpo } from './adaptadores/hapticoExpo';
import { MovimientoExpo } from './adaptadores/movimientoExpo';
import { NotificacionesExpo } from './adaptadores/notificacionesExpo';
import { UbicacionExpo } from './adaptadores/ubicacionExpo';
import { ServicioBiometria } from './servicios/servicioBiometria';
import { ServicioCompartir } from './servicios/servicioCompartir';
import { ServicioFotos } from './servicios/servicioFotos';
import { ServicioMovimiento } from './servicios/servicioMovimiento';
import { ServicioNotificaciones } from './servicios/servicioNotificaciones';
import { ServicioUbicacion } from './servicios/servicioUbicacion';

export const servicioUbicacion = new ServicioUbicacion(new UbicacionExpo());
export const servicioFotos = new ServicioFotos(new FotosExpo());
export const servicioBiometria = new ServicioBiometria(new BiometriaExpo());
export const servicioNotificaciones = new ServicioNotificaciones(new NotificacionesExpo());
export const servicioCompartir = new ServicioCompartir(new CompartirNativo());
export const servicioMovimiento = new ServicioMovimiento(new MovimientoExpo());
/** Vibración: se usa directo porque solo tiene tres métodos sin reglas de negocio. */
export const haptico = new HapticoExpo();

// Tipos para que los hooks reciban servicios falsos en las pruebas.
export type ServicioUbicacionContrato = Pick<ServicioUbicacion, 'obtenerPosicionActual'>;
export type ServicioFotosContrato = Pick<ServicioFotos, 'elegir'>;
export type ServicioMovimientoContrato = Pick<ServicioMovimiento, 'alSacudir'>;
