"""Raíz de composición del módulo de vehículos.

ÚNICO lugar donde se decide qué repositorio usa el servicio. Para cambiar el origen
de los datos solo se modifica este archivo (principio O).
"""

from apps.vehiculos.repositories import RepositorioVehiculosDjango
from apps.vehiculos.services import ServicioVehiculos


def construir_servicio_vehiculos():
    return ServicioVehiculos(RepositorioVehiculosDjango())
