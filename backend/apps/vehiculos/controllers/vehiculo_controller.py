"""Controladores del CRUD de vehículos.

Su única tarea: leer la petición, validar con el serializador, pedir el trabajo al servicio
y responder con el código HTTP adecuado.

Sin token válido TODA la API responde 401. Con token, solo se ven y modifican los vehículos
propios (filtro del repositorio + permiso EsPropietario).
"""

import uuid

from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import status
from rest_framework.generics import GenericAPIView
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.nucleo.excepciones import ErrorValidacion
from apps.vehiculos.contenedor import construir_servicio_vehiculos
from apps.vehiculos.permisos import EsPropietario
from apps.vehiculos.serializers import FotoSerializer, TipoVehiculoSerializer, VehiculoSerializer


class ControladorBaseVehiculos(GenericAPIView):
    """Elementos comunes a los controladores de vehículos."""

    # 1) IsAuthenticated exige un JWT válido; 2) EsPropietario se revisa por cada objeto.
    permission_classes = [IsAuthenticated, EsPropietario]
    serializer_class = VehiculoSerializer
    # Función que construye el servicio; las pruebas pueden reemplazarla.
    fabrica_servicio = staticmethod(construir_servicio_vehiculos)

    @property
    def servicio(self):
        return self.fabrica_servicio()

    def validar(self, parcial=False):
        """Revisa los datos enviados; si son incorrectos DRF responde 400 solo."""
        serializador = self.get_serializer(data=self.request.data, partial=parcial)
        serializador.is_valid(raise_exception=True)
        return serializador.validated_data

    def obtener_vehiculo(self, vehiculo_id):
        """Busca el vehículo del usuario y revisa el permiso de dueño (capas 1 y 2)."""
        vehiculo = self.servicio.obtener(self.request.user, vehiculo_id)
        self.check_object_permissions(self.request, vehiculo)
        return vehiculo


class ControladorColeccionVehiculos(ControladorBaseVehiculos):
    """GET lista (paginada) y POST crea."""

    @extend_schema(
        parameters=[
            OpenApiParameter("search", OpenApiTypes.STR, description="Busca en placa, marca, modelo y propietario."),
            OpenApiParameter("tipo", OpenApiTypes.UUID, description="id del tipo de vehículo."),
            OpenApiParameter("page", OpenApiTypes.INT, description="Número de página (20 por página)."),
        ],
        operation_id="vehiculos_listar",
        tags=["Vehículos"],
    )
    def get(self, request):
        """READ: {"count", "next", "previous", "results"} con código 200."""
        vehiculos = self.servicio.listar(
            request.user,
            texto=request.query_params.get("search"),
            tipo_id=self._leer_tipo(request.query_params.get("tipo")),
        )
        pagina = self.paginate_queryset(vehiculos)
        return self.get_paginated_response(self.get_serializer(pagina, many=True).data)

    @extend_schema(tags=["Vehículos"])
    def post(self, request):
        """CREATE: registra un vehículo a nombre del usuario (201)."""
        vehiculo = self.servicio.crear(request.user, self.validar())
        return Response(self.get_serializer(vehiculo).data, status=status.HTTP_201_CREATED)

    @staticmethod
    def _leer_tipo(valor):
        """El filtro ?tipo= debe ser un UUID; si no, se responde 400 con el campo."""
        if not valor:
            return None
        try:
            return uuid.UUID(valor)
        except ValueError:
            raise ErrorValidacion({"tipo": ["Tipo de vehículo no válido."]})


@extend_schema(tags=["Vehículos"])
class ControladorVehiculo(ControladorBaseVehiculos):
    """Un vehículo concreto, identificado por su id en la dirección."""

    def get(self, request, vehiculo_id):
        return Response(self.get_serializer(self.obtener_vehiculo(vehiculo_id)).data)

    def put(self, request, vehiculo_id):
        return self._actualizar(vehiculo_id, parcial=False)

    def patch(self, request, vehiculo_id):
        return self._actualizar(vehiculo_id, parcial=True)

    def delete(self, request, vehiculo_id):
        self.obtener_vehiculo(vehiculo_id)
        self.servicio.eliminar(request.user, vehiculo_id)
        return Response(status=status.HTTP_204_NO_CONTENT)

    def _actualizar(self, vehiculo_id, parcial):
        self.obtener_vehiculo(vehiculo_id)
        vehiculo = self.servicio.actualizar(self.request.user, vehiculo_id, self.validar(parcial))
        return Response(self.get_serializer(vehiculo).data)


@extend_schema(request={"multipart/form-data": FotoSerializer}, responses=VehiculoSerializer, tags=["Vehículos"])
class ControladorFotoVehiculo(ControladorBaseVehiculos):
    """POST /api/vehiculos/<id>/foto/ -> sube la foto (multipart/form-data, campo "foto")."""

    serializer_class = FotoSerializer
    # Permiten leer archivos enviados como formulario (no solo JSON).
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, vehiculo_id):
        # 1. El vehículo existe y es del usuario ANTES de procesar el archivo.
        self.obtener_vehiculo(vehiculo_id)
        # 2. Imagen real, JPG/PNG, máximo 2 MB (si no -> 400).
        archivo = self.validar()["foto"]
        # 3. Guardar y responder con el vehículo (incluye la URL de la foto).
        vehiculo = self.servicio.subir_foto(request.user, vehiculo_id, archivo)
        return Response(VehiculoSerializer(vehiculo, context=self.get_serializer_context()).data)


class ControladorTiposVehiculo(GenericAPIView):
    """GET /api/tipos-vehiculo/ -> catálogo completo (sin paginar)."""

    serializer_class = TipoVehiculoSerializer
    pagination_class = None
    fabrica_servicio = staticmethod(construir_servicio_vehiculos)

    @extend_schema(tags=["Vehículos"])
    def get(self, request):
        tipos = self.fabrica_servicio().listar_tipos()
        return Response(self.get_serializer(tipos, many=True).data)
