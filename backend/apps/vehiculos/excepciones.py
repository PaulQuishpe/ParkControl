"""Errores propios del módulo de vehículos.

Heredan de los errores compartidos: el manejador global ya los convierte en 404 y 409
sin código adicional (principio O de SOLID).
"""

from apps.nucleo.excepciones import Conflicto, NoEncontrado


class VehiculoNoEncontrado(NoEncontrado):
    """No existe O pertenece a otro usuario. A propósito no se distingue:
    decir "es de otro" confirmaría que existe (fuga de información)."""

    mensaje = "El vehículo solicitado no existe."


class PlacaDuplicada(Conflicto):
    mensaje = "Ya existe un vehículo con esa placa."
