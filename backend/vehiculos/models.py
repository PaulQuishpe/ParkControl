"""Modelo: las tablas de la base de datos escritas en Python (Django ORM)."""

import uuid

from django.conf import settings
from django.db import models


class TipoVehiculo(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    nombre = models.CharField(max_length=60, unique=True)
    descripcion = models.TextField(blank=True)

    class Meta:
        ordering = ["nombre"]
        verbose_name = "tipo de vehículo"
        verbose_name_plural = "tipos de vehículo"

    def __str__(self) -> str:
        return self.nombre


class Vehiculo(models.Model):
    """Mismos campos que la entidad Vehiculo de la app, más el usuario dueño y las fechas."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    # Usuario que registró el vehículo: es la base de los permisos
    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="vehiculos"
    )
    tipo = models.ForeignKey(TipoVehiculo, on_delete=models.PROTECT, related_name="vehiculos")
    placa = models.CharField(max_length=10)
    marca = models.CharField(max_length=60)
    modelo = models.CharField(max_length=60)
    color = models.CharField(max_length=30)
    # Nombre del dueño del vehículo (dato del formulario, no es el usuario de la app)
    propietario = models.CharField(max_length=120)
    creado = models.DateTimeField(auto_now_add=True)
    actualizado = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["placa"]
        constraints = [
            # Aunque alguien salte la validación, PostgreSQL rechaza la placa repetida
            models.UniqueConstraint(fields=["placa"], name="vehiculo_placa_unica"),
        ]

    def __str__(self) -> str:
        return f"{self.placa} ({self.marca} {self.modelo})"
