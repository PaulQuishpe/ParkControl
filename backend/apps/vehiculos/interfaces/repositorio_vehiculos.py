"""Contratos de acceso a datos de vehículos.

El servicio solo conoce estos contratos (principio D). Se puede cambiar la forma de
guardar, o usar una versión en memoria en las pruebas, sin tocar el servicio (O y L).
Lectura, escritura y fotos van en interfaces pequeñas (principio I).

PRIVACIDAD (capa 1 de 3): las operaciones reciben al "usuario". El repositorio solo ve
y toca vehículos de ese usuario; los ajenos simplemente "no existen" para él.
"""

from abc import ABC, abstractmethod


class LectorVehiculos(ABC):
    """La R del CRUD."""

    @abstractmethod
    def listar(self, usuario, texto=None, tipo_id=None):
        """Vehículos DEL usuario, filtrados por texto y/o tipo si se indican."""

    @abstractmethod
    def obtener_por_id(self, usuario, vehiculo_id):
        """El vehículo si existe Y es del usuario; si no, None."""

    @abstractmethod
    def existe_placa(self, placa, excluir_id=None):
        """True si la placa ya está registrada (por cualquier usuario: una placa es única)."""

    @abstractmethod
    def listar_tipos(self):
        """Catálogo de tipos de vehículo."""


class EscritorVehiculos(ABC):
    """La C, la U y la D del CRUD."""

    @abstractmethod
    def crear(self, usuario, datos):
        """Guarda un vehículo nuevo a nombre del usuario y lo devuelve."""

    @abstractmethod
    def actualizar(self, vehiculo, datos):
        """Aplica los cambios a un vehículo existente y lo devuelve."""

    @abstractmethod
    def eliminar(self, vehiculo):
        """Borra el vehículo (y su foto)."""


class GestorFotosVehiculo(ABC):
    @abstractmethod
    def guardar_foto(self, vehiculo, archivo):
        """Guarda la foto (reemplaza la anterior) y devuelve el vehículo."""


class RepositorioVehiculos(LectorVehiculos, EscritorVehiculos, GestorFotosVehiculo, ABC):
    """Contrato completo que necesita el servicio."""
