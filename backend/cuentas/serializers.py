"""Serializadores de cuentas: registro y datos del usuario."""

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

Usuario = get_user_model()


class UsuarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Usuario
        fields = ["id", "username", "email"]
        read_only_fields = fields


class RegistroSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    email = serializers.EmailField(required=False, allow_blank=True)

    class Meta:
        model = Usuario
        fields = ["id", "username", "email", "password"]
        read_only_fields = ["id"]

    def validate_username(self, valor: str) -> str:
        valor = valor.strip()
        if Usuario.objects.filter(username__iexact=valor).exists():
            raise serializers.ValidationError("Ese nombre de usuario ya está registrado")
        return valor

    def validate(self, datos: dict) -> dict:
        # Reglas de contraseña de Django (longitud, demasiado común, solo números...)
        usuario_temporal = Usuario(username=datos.get("username"), email=datos.get("email", ""))
        try:
            validate_password(datos["password"], user=usuario_temporal)
        except DjangoValidationError as error:
            raise serializers.ValidationError({"password": list(error.messages)})
        return datos

    def create(self, datos: dict):
        return Usuario.objects.create_user(
            username=datos["username"],
            email=datos.get("email", ""),
            password=datos["password"],
        )
