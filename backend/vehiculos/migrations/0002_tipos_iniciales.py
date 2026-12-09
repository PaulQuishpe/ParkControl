"""Carga los tipos de vehículo iniciales (se ejecuta con python manage.py migrate)."""

from django.db import migrations

TIPOS = [
    ("Automóvil", "Vehículo liviano de pasajeros"),
    ("Camioneta", "Vehículo liviano con cajón de carga"),
    ("Motocicleta", "Vehículo de dos ruedas"),
    ("Bus", "Transporte de pasajeros"),
]


def crear_tipos(apps, schema_editor):
    TipoVehiculo = apps.get_model("vehiculos", "TipoVehiculo")
    for nombre, descripcion in TIPOS:
        TipoVehiculo.objects.get_or_create(nombre=nombre, defaults={"descripcion": descripcion})


def borrar_tipos(apps, schema_editor):
    TipoVehiculo = apps.get_model("vehiculos", "TipoVehiculo")
    TipoVehiculo.objects.filter(nombre__in=[nombre for nombre, _ in TIPOS]).delete()


class Migration(migrations.Migration):

    dependencies = [
        ("vehiculos", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(crear_tipos, borrar_tipos),
    ]
