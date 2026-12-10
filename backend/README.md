# ParkControl API (Django + DRF por capas)

```
Controller -> Serializer (valida) -> Service (reglas) -> Repository (ORM) -> Supabase PostgreSQL
```

| Capa | Archivo |
|---|---|
| Configuración (.env) | `config/settings.py` |
| Errores -> HTTP | `apps/nucleo/excepciones.py`, `apps/nucleo/manejador_errores.py` |
| RLS automático | `apps/nucleo/seguridad_rls.py` (se activa con `migrate`) |
| Modelo | `apps/vehiculos/models/` |
| Contratos | `apps/vehiculos/interfaces/repositorio_vehiculos.py` |
| Repository | `apps/vehiculos/repositories/repositorio_django.py` |
| Service (placa única) | `apps/vehiculos/services/servicio_vehiculos.py` |
| Serializer | `apps/vehiculos/serializers/vehiculo_serializer.py` |
| Permiso de dueño | `apps/vehiculos/permisos.py` |
| Controllers | `apps/vehiculos/controllers/vehiculo_controller.py` |
| Raíz de composición | `apps/vehiculos/contenedor.py`, `apps/cuentas/contenedor.py` |
| Cuentas (registro, JWT) | `apps/cuentas/` |

## Correr (Windows)

```powershell
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env               # completar valores
python scripts/configurar_supabase.py
python manage.py migrate
python manage.py createsuperuser
python manage.py test
python manage.py runserver 0.0.0.0:8000
```

Swagger: http://localhost:8000/api/docs/ · Admin: http://localhost:8000/admin/

## Endpoints

| Método | Ruta | Éxito | Errores |
|---|---|---|---|
| POST | `/api/auth/registro/` | 201 | 400, 429 |
| POST | `/api/auth/token/` | 200 `{access, refresh}` | 401, 429 |
| POST | `/api/auth/token/refrescar/` | 200 | 401 |
| GET | `/api/auth/yo/` | 200 | 401 |
| GET | `/api/vehiculos/?search=&tipo=&page=` | 200 `{count, next, previous, results}` | 401 |
| POST | `/api/vehiculos/` | 201 | 400, 409 placa repetida |
| GET / PUT / PATCH / DELETE | `/api/vehiculos/<id>/` | 200 / 204 | 404 si no existe o es ajeno |
| POST | `/api/vehiculos/<id>/foto/` (multipart, campo `foto`) | 200 | 400 si no es JPG/PNG o pesa más de 2 MB |
| GET | `/api/tipos-vehiculo/` | 200 | 401 |
