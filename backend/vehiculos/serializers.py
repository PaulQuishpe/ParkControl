"""Serializadores: validan y limpian los datos que llegan, y dan forma al JSON que sale.

Los nombres de los campos son los mismos que usa la app (id_vehiculo, id_tipo, ...).
"""

from rest_framework import serializers
from rest_framework.validators import UniqueValidator

from .models import TipoVehiculo, Vehiculo


class PlacaField(serializers.CharField):
    """Placa sin espacios y en mayúsculas, antes de revisar si está repetida."""

    def to_internal_value(self, data):
        return super().to_internal_value(data).replace(" ", "").upper()


class TipoVehiculoSerializer(serializers.ModelSerializer):
    id_tipo = serializers.UUIDField(source="id", read_only=True)

    class Meta:
        model = TipoVehiculo
        fields = ["id_tipo", "nombre", "descripcion"]


class VehiculoSerializer(serializers.ModelSerializer):
    id_vehiculo = serializers.UUIDField(source="id", read_only=True)
    id_tipo = serializers.PrimaryKeyRelatedField(
        source="tipo",
        queryset=TipoVehiculo.objects.all(),
        pk_field=serializers.UUIDField(),
        error_messages={
            "does_not_exist": "El tipo de vehículo no existe",
            "required": "Selecciona un tipo de vehículo",
        },
    )
    placa = PlacaField(
        max_length=10,
        validators=[
            UniqueValidator(
                queryset=Vehiculo.objects.all(),
                message="Ya existe un vehículo con esa placa",
            )
        ],
    )

    class Meta:
        model = Vehiculo
        fields = [
            "id_vehiculo",
            "placa",
            "marca",
            "modelo",
            "color",
            "propietario",
            "id_tipo",
            "creado",
            "actualizado",
        ]
        read_only_fields = ["creado", "actualizado"]
