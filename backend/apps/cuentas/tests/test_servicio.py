"""Pruebas unitarias del servicio de cuentas: usan un repositorio falso, sin base de datos."""

from types import SimpleNamespace

from django.core.exceptions import ValidationError
from django.test import SimpleTestCase

from apps.cuentas.interfaces import RepositorioUsuarios
from apps.cuentas.services import ServicioCuentas
from apps.nucleo.excepciones import ErrorValidacion


class RepositorioUsuariosMemoria(RepositorioUsuarios):
    def __init__(self):
        self.usuarios = []

    def existe_username(self, username):
        return any(u.username.lower() == username.lower() for u in self.usuarios)

    def existe_email(self, email):
        return any(u.email.lower() == email.lower() for u in self.usuarios)

    def crear(self, username, email, password):
        usuario = SimpleNamespace(id=len(self.usuarios) + 1, username=username, email=email)
        self.usuarios.append(usuario)
        return usuario


def contrasena_valida(password, usuario):
    return None


def contrasena_debil(password, usuario):
    raise ValidationError("Esta contraseña es demasiado común.")


class ServicioCuentasTests(SimpleTestCase):
    def setUp(self):
        self.repositorio = RepositorioUsuariosMemoria()

    def test_registra_usuario(self):
        servicio = ServicioCuentas(self.repositorio, contrasena_valida)
        usuario = servicio.registrar("paul", "paul@correo.ec", "ClaveSegura123")
        self.assertEqual(usuario.username, "paul")

    def test_informa_todos_los_errores_juntos(self):
        ServicioCuentas(self.repositorio, contrasena_valida).registrar("paul", "p@c.ec", "x")
        servicio = ServicioCuentas(self.repositorio, contrasena_debil)
        with self.assertRaises(ErrorValidacion) as contexto:
            servicio.registrar("PAUL", "P@C.EC", "12345678")
        self.assertEqual(set(contexto.exception.campos), {"username", "email", "password"})
