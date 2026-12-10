"""Traduce entre el JSON que usa la app móvil y los modelos. Valida y limpia lo que entra."""

from django.conf import settings
from rest_framework import serializers

from apps.vehiculos.models import TipoVehiculo, Vehiculo

# Tipos de imagen aceptados (Django los detecta leyendo el CONTENIDO real del archivo).
TIPOS_FOTO_PERMITIDOS = ("image/jpeg", "image/png")


class PlacaField(serializers.CharField):
    """Placa sin espacios y en mayúsculas: "pba 1234" -> "PBA1234"."""

    def to_internal_value(self, data):
        return super().to_internal_value(data).replace(" ", "").upper()


class CoordenadaSerializer(serializers.Serializer):
    """Agrupa latitud y longitud en el objeto "coordenada", igual que la app.

    Los límites impiden guardar ubicaciones imposibles. Es opcional: puede ir vacía (null).
    """

    latitud = serializers.FloatField(min_value=-90, max_value=90, allow_null=True)
    longitud = serializers.FloatField(min_value=-180, max_value=180, allow_null=True)

    def validate(self, datos):
        if (datos.get("latitud") is None) != (datos.get("longitud") is None):
            raise serializers.ValidationError("Envía latitud y longitud juntas, o ninguna.")
        return datos


class TipoVehiculoSerializer(serializers.ModelSerializer):
    id_tipo = serializers.UUIDField(source="id", read_only=True)

    class Meta:
        model = TipoVehiculo
        fields = ["id_tipo", "nombre", "descripcion"]


class VehiculoSerializer(serializers.ModelSerializer):
    id_vehiculo = serializers.UUIDField(source="id", read_only=True)
    placa = PlacaField(max_length=10)
    id_tipo = serializers.PrimaryKeyRelatedField(
        source="tipo",
        queryset=TipoVehiculo.objects.all(),
        pk_field=serializers.UUIDField(),
        error_messages={
            "does_not_exist": "El tipo de vehículo no existe.",
            "required": "Selecciona un tipo de vehículo.",
        },
    )
    # source="*": latitud y longitud son columnas del vehículo aunque viajen en "coordenada".
    coordenada = CoordenadaSerializer(source="*", required=False)
    # Solo lectura: la foto se sube por /vehiculos/<id>/foto/. Sale como URL completa o null.
    foto = serializers.ImageField(read_only=True)

    class Meta:
        model = Vehiculo
        # "usuario" NO está aquí a propósito: el cliente jamás elige el dueño (privacidad capa 3).
        fields = [
            "id_vehiculo",
            "placa",
            "marca",
            "modelo",
            "color",
            "propietario",
            "id_tipo",
            "coordenada",
            "foto",
        ]


class FotoSerializer(serializers.Serializer):
    """Valida la foto que sube la app (multipart/form-data, campo "foto").

    El servidor NO confía en la app: vuelve a revisar peso y tipo.
    """

    # Usa Pillow: si no es una imagen real (un PDF renombrado a .jpg) responde 400.
    foto = serializers.ImageField()

    def validate_foto(self, archivo):
        if archivo.size > settings.FOTO_MAX_BYTES:
            limite_mb = settings.FOTO_MAX_BYTES // (1024 * 1024)
            raise serializers.ValidationError(f"La foto no puede superar {limite_mb} MB.")
        if getattr(archivo, "content_type", None) not in TIPOS_FOTO_PERMITIDOS:
            raise serializers.ValidationError("Solo se aceptan fotos JPG o PNG.")
        return archivo
