"""Lógica de negocio del CRUD de vehículos (sin HTTP ni SQL).

PRIVACIDAD (capa 3 de 3): el dueño de un vehículo es SIEMPRE el usuario autenticado.
El cliente no puede enviar otro: el serializador ni siquiera acepta ese campo.
"""

from apps.vehiculos.excepciones import PlacaDuplicada, VehiculoNoEncontrado
from apps.vehiculos.interfaces import RepositorioVehiculos


class ServicioVehiculos:
    def __init__(self, repositorio: RepositorioVehiculos):
        # El repositorio llega desde fuera (inyección de dependencias, principio D).
        self._repositorio = repositorio

    def listar(self, usuario, texto=None, tipo_id=None):
        texto = texto.strip() if texto else None
        return self._repositorio.listar(usuario, texto, tipo_id)

    def obtener(self, usuario, vehiculo_id):
        vehiculo = self._repositorio.obtener_por_id(usuario, vehiculo_id)
        if vehiculo is None:
            raise VehiculoNoEncontrado()
        return vehiculo

    def crear(self, usuario, datos):
        self._validar_placa_disponible(datos["placa"])
        return self._repositorio.crear(usuario, datos)

    def actualizar(self, usuario, vehiculo_id, datos):
        vehiculo = self.obtener(usuario, vehiculo_id)  # Existe y es suyo.
        if "placa" in datos:
            self._validar_placa_disponible(datos["placa"], excluir_id=vehiculo.id)
        return self._repositorio.actualizar(vehiculo, datos)

    def eliminar(self, usuario, vehiculo_id):
        self._repositorio.eliminar(self.obtener(usuario, vehiculo_id))

    def subir_foto(self, usuario, vehiculo_id, archivo):
        """El archivo ya llega validado (tipo y peso) por el serializador."""
        vehiculo = self.obtener(usuario, vehiculo_id)
        return self._repositorio.guardar_foto(vehiculo, archivo)

    def listar_tipos(self):
        return self._repositorio.listar_tipos()

    def _validar_placa_disponible(self, placa, excluir_id=None):
        """Regla de negocio: una placa identifica a un solo vehículo."""
        if self._repositorio.existe_placa(placa, excluir_id):
            raise PlacaDuplicada()
