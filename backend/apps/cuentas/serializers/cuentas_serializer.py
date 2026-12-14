"""Traducen entre el JSON de la app y los datos de un usuario."""

from django.contrib.auth import get_user_model
from django.contrib.auth.validators import UnicodeUsernameValidator
from rest_framework import serializers


class RegistroSerializer(serializers.Serializer):
    """Valida la FORMA de los datos. Las reglas de NEGOCIO las aplica el servicio."""

    username = serializers.CharField(max_length=150, validators=[UnicodeUsernameValidator()])
    email = serializers.EmailField()
    # write_only: se recibe pero JAMÁS se devuelve. Los espacios son parte de la contraseña.
    password = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)


class UsuarioSerializer(serializers.ModelSerializer):
    """Datos públicos de un usuario. Nunca incluye la contraseña."""

    class Meta:
        model = get_user_model()
        fields = ["id", "username", "email"]
        read_only_fields = fields
