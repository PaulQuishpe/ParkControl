"""Vistas de cuentas: registro, login con JWT (con límite de intentos) y usuario actual."""

from rest_framework import generics, permissions
from rest_framework.throttling import ScopedRateThrottle
from rest_framework_simplejwt.views import TokenObtainPairView

from .serializers import RegistroSerializer, UsuarioSerializer


class RegistroView(generics.CreateAPIView):
    """POST /api/auth/registro/ -> crea un usuario nuevo."""

    serializer_class = RegistroSerializer
    permission_classes = [permissions.AllowAny]
    authentication_classes = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "registro"


class LoginView(TokenObtainPairView):
    """POST /api/auth/login/ -> devuelve {access, refresh}. Máximo de intentos por minuto."""

    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "login"


class YoView(generics.RetrieveAPIView):
    """GET /api/auth/yo/ -> datos del usuario que tiene la sesión."""

    serializer_class = UsuarioSerializer

    def get_object(self):
        return self.request.user
