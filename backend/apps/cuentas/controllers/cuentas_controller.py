"""Controladores de cuentas: registro, login, renovación del token y usuario actual.

Registro, login y renovación son PÚBLICOS (quien llega aún no tiene token).
"""

from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.generics import GenericAPIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from apps.cuentas.contenedor import construir_servicio_cuentas
from apps.cuentas.serializers import RegistroSerializer, UsuarioSerializer


class ControladorRegistro(GenericAPIView):
    """POST /api/auth/registro/ -> crea una cuenta y responde 201."""

    serializer_class = RegistroSerializer
    permission_classes = [AllowAny]
    # Si el cliente envía un token vencido, el registro no debe fallar.
    authentication_classes = []
    # Más de 10 registros por minuto desde una IP -> 429.
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "registro"
    fabrica_servicio = staticmethod(construir_servicio_cuentas)

    @extend_schema(responses={201: UsuarioSerializer}, tags=["Cuentas"])
    def post(self, request):
        serializador = self.get_serializer(data=request.data)
        serializador.is_valid(raise_exception=True)
        usuario = self.fabrica_servicio().registrar(**serializador.validated_data)
        return Response(UsuarioSerializer(usuario).data, status=status.HTTP_201_CREATED)


@extend_schema(tags=["Cuentas"])
class ControladorLogin(TokenObtainPairView):
    """POST /api/auth/token/ -> {access, refresh}. Más de 5 intentos por minuto -> 429."""

    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "login"


@extend_schema(tags=["Cuentas"])
class ControladorRefrescar(TokenRefreshView):
    """POST /api/auth/token/refrescar/ -> access nuevo (y refresh nuevo por la rotación)."""

    permission_classes = [AllowAny]


class ControladorYo(GenericAPIView):
    """GET /api/auth/yo/ -> datos del usuario dueño del token."""

    serializer_class = UsuarioSerializer

    @extend_schema(tags=["Cuentas"])
    def get(self, request):
        return Response(self.get_serializer(request.user).data)
