from rest_framework.routers import DefaultRouter

from .views import TipoVehiculoViewSet, VehiculoViewSet

router = DefaultRouter()
router.register("vehiculos", VehiculoViewSet, basename="vehiculo")
router.register("tipos-vehiculo", TipoVehiculoViewSet, basename="tipo-vehiculo")

urlpatterns = router.urls
