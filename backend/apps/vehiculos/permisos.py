"""Permisos propios de la API de vehículos."""

from rest_framework.permissions import BasePermission


class EsPropietario(BasePermission):
    """PRIVACIDAD (capa 2 de 3): solo el usuario dueño opera sobre un vehículo.

    Es una segunda barrera: aunque el repositorio devolviera por error un vehículo ajeno,
    este permiso lo detendría con 403.
    """

    message = "No puedes modificar un vehículo de otro usuario."

    def has_object_permission(self, request, view, obj):
        return obj.usuario_id == request.user.id
