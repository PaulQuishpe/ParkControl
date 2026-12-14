"""Traducción de errores técnicos de la base de datos."""

from contextlib import contextmanager

from django.db import Error as ErrorBaseDatos

from apps.nucleo.excepciones import ErrorPersistencia


@contextmanager
def traducir_errores():
    """Convierte un fallo técnico (PostgreSQL caído, disco lleno) en ErrorPersistencia.

    USO:
        with traducir_errores():
            return Modelo.objects.all()

    Las capas superiores no conocen los errores internos de PostgreSQL: solo ErrorPersistencia.
    """
    try:
        yield
    except (ErrorBaseDatos, OSError) as error:
        # "from error" conserva el error original en el registro para depurar.
        raise ErrorPersistencia() from error
