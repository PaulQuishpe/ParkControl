from django.contrib import admin

from apps.vehiculos.models import TipoVehiculo, Vehiculo


@admin.register(TipoVehiculo)
class TipoVehiculoAdmin(admin.ModelAdmin):
    list_display = ["nombre", "descripcion"]
    search_fields = ["nombre"]


@admin.register(Vehiculo)
class VehiculoAdmin(admin.ModelAdmin):
    list_display = ["placa", "marca", "modelo", "color", "propietario", "tipo", "usuario"]
    list_filter = ["tipo"]
    search_fields = ["placa", "marca", "propietario"]
