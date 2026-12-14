"""Errores del negocio compartidos por todos los módulos.

El servicio y el repositorio NO saben qué es HTTP: lanzan uno de estos errores y UNA sola
función (manejador_errores.py) los traduce a un código HTTP (principio S de SOLID).

    ErrorAplicacion
    ├── ErrorValidacion   -> HTTP 400 (los datos no cumplen una regla)
    ├── NoEncontrado      -> HTTP 404 (no existe o no es tuyo)
    ├── Conflicto         -> HTTP 409 (choca con algo que ya existe)
    └── ErrorPersistencia -> HTTP 503 (la base de datos no responde)
"""


class ErrorAplicacion(Exception):
    """Error base: todos los demás heredan de él."""

    mensaje = "Ocurrió un error."

    def __init__(self, mensaje=None):
        super().__init__(mensaje or self.mensaje)


class ErrorValidacion(ErrorAplicacion):
    """Los datos incumplen una regla de negocio.

    "campos" es {campo: [mensajes]}, el MISMO formato que usa DRF, para que la app
    pinte cada mensaje junto a su casilla.
    """

    def __init__(self, campos):
        super().__init__("Datos no válidos.")
        self.campos = campos


class NoEncontrado(ErrorAplicacion):
    mensaje = "El recurso solicitado no existe."


class Conflicto(ErrorAplicacion):
    mensaje = "La operación entra en conflicto con un dato existente."


class ErrorPersistencia(ErrorAplicacion):
    mensaje = "No fue posible acceder a la base de datos."
