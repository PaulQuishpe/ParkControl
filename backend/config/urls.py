"""Rutas principales.

MAPA DE LA API
    /api/auth/registro/              crear una cuenta
    /api/auth/token/                 iniciar sesión (devuelve access y refresh)
    /api/auth/token/refrescar/       pedir un access nuevo con el refresh
    /api/auth/yo/                    datos del usuario de la sesión
    /api/vehiculos/                  listar y crear vehículos
    /api/vehiculos/<id>/             ver, actualizar y eliminar un vehículo
    /api/vehiculos/<id>/foto/        subir la foto de un vehículo
    /api/tipos-vehiculo/             tipos de vehículo
    /api/docs/                       documentación interactiva (Swagger)
    /admin/                          panel de administración
"""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from django.views.generic import RedirectView
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("apps.cuentas.urls")),
    path("api/", include("apps.vehiculos.urls")),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="docs"),
    # La raíz del servidor lleva a la documentación.
    path("", RedirectView.as_view(url="/api/docs/")),
    # En desarrollo (DEBUG) también se publican las fotos subidas en /media/.
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
