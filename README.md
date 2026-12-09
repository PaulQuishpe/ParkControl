# ParkControl

CRUD de vehículos con app móvil (Expo) y servidor propio (Django + Django REST Framework) sobre PostgreSQL (Supabase).

```
App Expo (src/)  --HTTP/JSON + JWT-->  backend/ (Django + DRF)  -->  PostgreSQL (Supabase)
```

| Pieza | Tecnología | Dónde |
|---|---|---|
| Pantallas | React Native | `src/modules/*/presentation/screens` |
| Formulario | react-hook-form + zod | `VehiculoForm.tsx`, `LoginScreen.tsx` |
| Cliente HTTP | fetch + AbortController | `src/core/api/httpClient.ts` (token, tiempo límite, errores) |
| Tokens | expo-secure-store | `src/core/api/tokens.ts` |
| Repositorio | ApiVehiculoRepository | `src/modules/vehiculos/infrastructure` |
| Serializador | DRF | `backend/vehiculos/serializers.py` |
| ViewSet + permiso | DRF | `backend/vehiculos/views.py`, `permissions.py` |
| Modelo | Django ORM | `backend/vehiculos/models.py` |
| Base | PostgreSQL | `DATABASE_URL` en `backend/.env` |

## Cómo correrlo

1. Backend: ver `backend/README.md` (`python manage.py runserver 0.0.0.0:8000`).
2. App: copia `.env.example` a `.env` con la IP de tu PC y luego:

```bash
npm install
npx expo start -c
```

## Pruebas

```bash
npm test                                   # app
cd backend && python manage.py test        # API
```
