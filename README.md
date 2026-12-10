# ParkControl

App móvil (Expo SDK 58 + TypeScript) para registrar vehículos, con servidor propio en Django + DRF por capas sobre Supabase (PostgreSQL).

```
APP (Expo)  --HTTP + JSON + JWT-->  BACKEND (Django + DRF)  --SQL-->  Supabase
login, CRUD, GPS, cámara,           Controller -> Service ->          RLS activo
QR, sensores, huella...             Repository; JWT, dueño
```

## Estructura

```
backend/                  Django (ver backend/README.md)
src/app/                  rutas (expo-router): login, registro, (app)/...
src/core/api/             clienteHttp (token, 10 s de límite, 401 -> renovar -> repetir)
src/core/contenedor.ts    raíz de composición de la app
src/modules/cuentas/      sesión (GestorSesion, SecureStore), login y registro
src/modules/vehiculos/    dominio, casos de uso, repositorio HTTP, pantallas y hooks
src/modules/perifericos/  contratos, adaptadores Expo, lógica pura, servicios, hooks
```

## Periféricos

| Periférico | Librería | Dónde se ve |
|---|---|---|
| GPS | expo-location | Formulario -> "Usar mi ubicación" |
| Cámara y galería | expo-image-picker | Formulario -> "Foto del vehículo" |
| QR y barras | expo-camera | Lista -> "Escanear QR / barras" |
| Acelerómetro | expo-sensors | Lista -> sacudir para recargar |
| Vibración | expo-haptics | GPS, guardar, escanear |
| Compartir | Share (React Native) | Tarjeta -> "Compartir" |
| Biometría | expo-local-authentication | Al abrir la app |
| Notificaciones locales | expo-notifications | Al guardar |

El QR de un vehículo contiene `parkcontrol://vehiculo/<id>` (se muestra al editarlo). Un QR con cualquier otro texto, por ejemplo una placa, se usa como búsqueda.

## Correr

```bash
# .env con la IP de tu PC TERMINADA en /api
EXPO_PUBLIC_API_URL=http://IP-DE-TU-PC:8000/api
npx expo start -c
```

## Pruebas

```bash
npm test                  # app
npx tsc --noEmit          # tipos
cd backend && python manage.py test
```

## APK

```bash
npm install -g eas-cli
eas login
eas init
# en eas.json cambia CAMBIA-POR-LA-IP-DE-TU-PC por tu IP
eas build --platform android --profile preview
```
