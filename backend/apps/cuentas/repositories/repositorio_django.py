"""Repositorio real de usuarios con el ORM de Django."""

from django.contrib.auth import get_user_model

from apps.cuentas.interfaces import RepositorioUsuarios
from apps.nucleo.persistencia import traducir_errores


class RepositorioUsuariosDjango(RepositorioUsuarios):
    def existe_username(self, username):
        with traducir_errores():
            return get_user_model().objects.filter(username__iexact=username).exists()

    def existe_email(self, email):
        with traducir_errores():
            return get_user_model().objects.filter(email__iexact=email).exists()

    def crear(self, username, email, password):
        with traducir_errores():
            # create_user cifra la contraseña: nunca se guarda en texto plano.
            return get_user_model().objects.create_user(
                username=username, email=email, password=password
            )
