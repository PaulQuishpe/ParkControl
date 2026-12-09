# ParkControl API (Django + Django REST Framework)

Servidor propio de ParkControl. La app (Expo) se comunica con él por HTTP/JSON, y solo este servidor se conecta a PostgreSQL (Supabase).

| Pieza | Archivo | Responsabilidad |
|---|---|---|
| Configuración | `config/settings.py` | Todo por variables de entorno (`.env`) |
| Rutas | `config/urls.py`, `vehiculos/urls.py`, `cuentas/urls.py` | URLs de la API |
| Cuentas | `cuentas/` | Registro, login con JWT y límite de intentos |
| Modelo | `vehiculos/models.py` | Tablas y restricciones (placa única) |
| Serializador | `vehiculos/serializers.py` | Validar y limpiar los datos |
| Permiso | `vehiculos/permissions.py` | Solo el dueño modifica su vehículo |
| ViewSet | `vehiculos/views.py` | CRUD; cada usuario ve solo lo suyo |
| Pruebas | `cuentas/tests.py`, `vehiculos/tests.py` | `python manage.py test` |

## Cómo correrlo (Windows)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env        # y completa los valores
python manage.py migrate      # crea las tablas en la base de DATABASE_URL
python manage.py createsuperuser
python manage.py runserver 0.0.0.0:8000
```

- Documentación interactiva: http://localhost:8000/api/docs/
- Panel de administración: http://localhost:8000/admin/
- Contrato OpenAPI: `python manage.py spectacular --file ../docs/openapi.yaml`

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/registro/` | Crea un usuario |
| POST | `/api/auth/login/` | Devuelve `{access, refresh}` (máx. 5 intentos por minuto) |
| POST | `/api/auth/refresh/` | Renueva el token de acceso |
| GET | `/api/auth/yo/` | Usuario de la sesión |
| GET / POST | `/api/vehiculos/` | Lista / crea vehículos del usuario |
| GET / PUT / PATCH / DELETE | `/api/vehiculos/{id}/` | Detalle / edita / elimina |
| GET | `/api/tipos-vehiculo/` | Tipos de vehículo |

Todas las rutas de vehículos piden el encabezado `Authorization: Bearer <access>`.
