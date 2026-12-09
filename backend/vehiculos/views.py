"""ViewSets: el CRUD completo y quién puede hacer qué."""

from rest_framework import permissions, viewsets

from .models import TipoVehiculo, Vehiculo
from .permissions import EsDuenoDelVehiculo
from .serializers import TipoVehiculoSerializer, VehiculoSerializer


class VehiculoViewSet(viewsets.ModelViewSet):
    """
    GET    /api/vehiculos/        lista los vehículos del usuario
    POST   /api/vehiculos/        crea un vehículo
    GET    /api/vehiculos/{id}/   detalle
    PUT    /api/vehiculos/{id}/   actualiza todo
    PATCH  /api/vehiculos/{id}/   actualiza algunos campos
    DELETE /api/vehiculos/{id}/   elimina
    """

    serializer_class = VehiculoSerializer
    permission_classes = [permissions.IsAuthenticated, EsDuenoDelVehiculo]
    filterset_fields = ["tipo"]
    search_fields = ["placa", "marca", "modelo", "propietario"]
    ordering_fields = ["placa", "creado", "actualizado"]

    def get_queryset(self):
        # Para generar la documentación (no hay usuario real)
        if getattr(self, "swagger_fake_view", False):
            return Vehiculo.objects.none()
        # Nunca mostrar datos ajenos: cada usuario solo ve sus vehículos
        return Vehiculo.objects.filter(usuario=self.request.user).select_related("tipo")

    def perform_create(self, serializer):
        # El dueño lo pone el servidor, no el cliente
        serializer.save(usuario=self.request.user)


class TipoVehiculoViewSet(viewsets.ReadOnlyModelViewSet):
    """GET /api/tipos-vehiculo/ lista los tipos (solo lectura)."""

    queryset = TipoVehiculo.objects.all()
    serializer_class = TipoVehiculoSerializer
    permission_classes = [permissions.IsAuthenticated]
