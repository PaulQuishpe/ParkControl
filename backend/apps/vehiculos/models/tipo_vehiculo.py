"""Modelo TipoVehiculo: catálogo de tipos (Automóvil, Camioneta, Motocicleta, Bus)."""

import uuid

from django.db import models


class TipoVehiculo(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    nombre = models.CharField(max_length=60, unique=True)
    descripcion = models.TextField(blank=True)

    class Meta:
        ordering = ["nombre"]
        verbose_name = "tipo de vehículo"
        verbose_name_plural = "tipos de vehículo"

    def __str__(self):
        return self.nombre
