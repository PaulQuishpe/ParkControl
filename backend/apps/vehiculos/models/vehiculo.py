"""Modelo Vehiculo: cada objeto es una fila de la tabla "vehiculos_vehiculo" en Supabase."""

import os
import uuid

from django.conf import settings
from django.db import models

from .tipo_vehiculo import TipoVehiculo


def ruta_foto(instancia, nombre_archivo):
    """Nombre propio para la foto: NUNCA se usa el que envía el usuario (podría traer "../").

    vehiculos/<id-del-vehiculo>-<código-aleatorio>.<extensión>
    El código aleatorio evita que el celular muestre una foto vieja guardada en caché.
    """
    extension = os.path.splitext(nombre_archivo)[1].lower() or ".jpg"
    return f"vehiculos/{instancia.id}-{uuid.uuid4().hex[:8]}{extension}"


class Vehiculo(models.Model):
    # UUID: un identificador que no se puede adivinar (a diferencia de 1, 2, 3...).
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    # Usuario DUEÑO del registro: base de la privacidad (cada usuario solo ve los suyos).
    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="vehiculos"
    )
    tipo = models.ForeignKey(TipoVehiculo, on_delete=models.PROTECT, related_name="vehiculos")
    placa = models.CharField(max_length=10)
    marca = models.CharField(max_length=60)
    modelo = models.CharField(max_length=60)
    color = models.CharField(max_length=30)
    # Nombre del dueño del vehículo (dato del formulario; no es el usuario de la app).
    propietario = models.CharField(max_length=120)
    # Ubicación donde se registró o parqueó el vehículo (GPS, semana 7). Opcional.
    latitud = models.FloatField(null=True, blank=True)
    longitud = models.FloatField(null=True, blank=True)
    # Foto opcional (cámara, semana 7). La base guarda solo la RUTA del archivo.
    foto = models.ImageField(upload_to=ruta_foto, null=True, blank=True)
    creado = models.DateTimeField(auto_now_add=True)
    actualizado = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["placa"]
        verbose_name = "vehículo"
        verbose_name_plural = "vehículos"
        constraints = [
            # Aunque alguien salte la validación, PostgreSQL rechaza la placa repetida.
            models.UniqueConstraint(fields=["placa"], name="vehiculo_placa_unica"),
        ]

    def __str__(self):
        return f"{self.placa} ({self.marca} {self.modelo})"
