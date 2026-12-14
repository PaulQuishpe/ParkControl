"""Rutas de vehículos. Se montan bajo /api/."""

from django.urls import path

from apps.vehiculos.controllers import (
    ControladorColeccionVehiculos,
    ControladorFotoVehiculo,
    ControladorTiposVehiculo,
    ControladorVehiculo,
)

urlpatterns = [
    path("vehiculos/", ControladorColeccionVehiculos.as_view(), name="vehiculos-coleccion"),
    # <uuid:...> solo acepta UUID válidos; cualquier otra cosa responde 404 sin llegar al código.
    path("vehiculos/<uuid:vehiculo_id>/", ControladorVehiculo.as_view(), name="vehiculos-detalle"),
    path("vehiculos/<uuid:vehiculo_id>/foto/", ControladorFotoVehiculo.as_view(), name="vehiculos-foto"),
    path("tipos-vehiculo/", ControladorTiposVehiculo.as_view(), name="tipos-vehiculo"),
]
