"""Lógica de negocio del registro de usuarios (sin HTTP ni SQL)."""

from types import SimpleNamespace

from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError

from apps.cuentas.interfaces import RepositorioUsuarios
from apps.nucleo.excepciones import ErrorValidacion


class ServicioCuentas:
    def __init__(self, repositorio: RepositorioUsuarios, validar_contrasena=validate_password):
        # Inyección de dependencias (principio D): ambas piezas llegan desde fuera.
        self._repositorio = repositorio
        self._validar_contrasena = validar_contrasena

    def registrar(self, username, email, password):
        """Crea la cuenta si cumple TODAS las reglas; si no, informa TODOS los problemas juntos."""
        errores = {}

        if self._repositorio.existe_username(username):
            errores["username"] = ["Ya existe un usuario con ese nombre."]

        if self._repositorio.existe_email(email):
            errores["email"] = ["Ya existe un usuario con ese correo."]

        # Reglas de settings.py: mínimo 8, no común, no solo números, no parecida al usuario.
        usuario_en_construccion = SimpleNamespace(
            username=username, email=email, first_name="", last_name=""
        )
        try:
            self._validar_contrasena(password, usuario_en_construccion)
        except ValidationError as error:
            errores["password"] = list(error.messages)

        if errores:
            raise ErrorValidacion(errores)

        return self._repositorio.crear(username, email, password)
