import apps.vehiculos.models.vehiculo
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("vehiculos", "0002_tipos_iniciales"),
    ]

    operations = [
        migrations.AlterModelOptions(
            name="vehiculo",
            options={
                "ordering": ["placa"],
                "verbose_name": "vehículo",
                "verbose_name_plural": "vehículos",
            },
        ),
        migrations.AddField(
            model_name="vehiculo",
            name="latitud",
            field=models.FloatField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="vehiculo",
            name="longitud",
            field=models.FloatField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="vehiculo",
            name="foto",
            field=models.ImageField(
                blank=True, null=True, upload_to=apps.vehiculos.models.vehiculo.ruta_foto
            ),
        ),
    ]
