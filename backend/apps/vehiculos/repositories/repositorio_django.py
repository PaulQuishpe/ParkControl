"""Repositorio real: cumple el contrato con el ORM de Django sobre Supabase. Sin reglas de negocio."""

from django.db import IntegrityError
from django.db.models import Q

from apps.nucleo.excepciones import ErrorPersistencia
from apps.nucleo.persistencia import traducir_errores
from apps.vehiculos.excepciones import PlacaDuplicada
from apps.vehiculos.interfaces import RepositorioVehiculos
from apps.vehiculos.models import TipoVehiculo, Vehiculo


class RepositorioVehiculosDjango(RepositorioVehiculos):
    def listar(self, usuario, texto=None, tipo_id=None):
        with traducir_errores():
            # PRIVACIDAD capa 1: la consulta SIEMPRE parte de filter(usuario=...).
            consulta = Vehiculo.objects.filter(usuario=usuario).select_related("tipo")
            if texto:
                # icontains = "contiene" sin distinguir mayúsculas; Q combina con OR (|).
                consulta = consulta.filter(
                    Q(placa__icontains=texto)
                    | Q(marca__icontains=texto)
                    | Q(modelo__icontains=texto)
                    | Q(propietario__icontains=texto)
                )
            if tipo_id:
                consulta = consulta.filter(tipo_id=tipo_id)
            # list() ejecuta la consulta aquí, dentro del control de errores.
            return list(consulta)

    def obtener_por_id(self, usuario, vehiculo_id):
        with traducir_errores():
            return (
                Vehiculo.objects.select_related("tipo")
                .filter(usuario=usuario, id=vehiculo_id)
                .first()
            )

    def existe_placa(self, placa, excluir_id=None):
        with traducir_errores():
            consulta = Vehiculo.objects.filter(placa__iexact=placa)
            if excluir_id:
                consulta = consulta.exclude(id=excluir_id)
            return consulta.exists()

    def listar_tipos(self):
        with traducir_errores():
            return list(TipoVehiculo.objects.all())

    def crear(self, usuario, datos):
        try:
            with traducir_errores():
                return Vehiculo.objects.create(usuario=usuario, **datos)  # INSERT
        except ErrorPersistencia as error:
            # Dos personas guardando la misma placa a la vez: responde la restricción de la base.
            if isinstance(error.__cause__, IntegrityError):
                raise PlacaDuplicada() from error
            raise

    def actualizar(self, vehiculo, datos):
        try:
            with traducir_errores():
                for campo, valor in datos.items():
                    setattr(vehiculo, campo, valor)
                vehiculo.save()  # UPDATE
                return vehiculo
        except ErrorPersistencia as error:
            if isinstance(error.__cause__, IntegrityError):
                raise PlacaDuplicada() from error
            raise

    def eliminar(self, vehiculo):
        with traducir_errores():
            if vehiculo.foto:
                vehiculo.foto.delete(save=False)
            vehiculo.delete()  # DELETE

    def guardar_foto(self, vehiculo, archivo):
        with traducir_errores():
            # Se borra la foto anterior para no acumular archivos huérfanos.
            if vehiculo.foto:
                vehiculo.foto.delete(save=False)
            vehiculo.foto.save(archivo.name, archivo, save=True)
            return vehiculo
