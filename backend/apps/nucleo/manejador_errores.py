"""Convierte los errores del negocio en respuestas HTTP.

DRF llama a esta función cada vez que una vista lanza una excepción
(settings.py -> REST_FRAMEWORK["EXCEPTION_HANDLER"]).
"""

from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler as manejador_por_defecto

from apps.nucleo.excepciones import Conflicto, ErrorPersistencia, ErrorValidacion, NoEncontrado

# Tabla de traducción: tipo de error -> código HTTP.
# Para añadir un error nuevo solo se agrega una línea aquí (principio O de SOLID).
CODIGOS_HTTP = [
    (NoEncontrado, status.HTTP_404_NOT_FOUND),
    (Conflicto, status.HTTP_409_CONFLICT),
    (ErrorPersistencia, status.HTTP_503_SERVICE_UNAVAILABLE),
]


def manejar_errores(error, contexto):
    """Devuelve la respuesta HTTP adecuada para el error recibido.

    1. Errores que DRF ya sabe tratar (401, 403, 429, 400 del serializador): manejador estándar.
    2. Errores propios del negocio: tabla CODIGOS_HTTP.
    3. Cualquier otro: None, y Django responde 500.
    """
    respuesta = manejador_por_defecto(error, contexto)
    if respuesta is not None:
        return respuesta

    if isinstance(error, ErrorValidacion):
        return Response(error.campos, status=status.HTTP_400_BAD_REQUEST)

    for tipo_error, codigo in CODIGOS_HTTP:
        if isinstance(error, tipo_error):
            # El texto va en "detail": es el formato que lee la app móvil.
            return Response({"detail": str(error)}, status=codigo)

    return None
