"""Permiso: quién puede hacer qué con cada vehículo."""

from rest_framework import permissions


class EsDuenoDelVehiculo(permissions.BasePermission):
    """Solo el usuario que registró el vehículo puede verlo, editarlo o borrarlo."""

    message = "No puedes modificar un vehículo de otro usuario"

    def has_object_permission(self, request, view, obj) -> bool:
        return obj.usuario_id == request.user.id
