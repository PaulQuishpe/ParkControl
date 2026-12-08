"""Capa Repository: la única que habla con la base de datos (Supabase/PostgreSQL)."""

from abc import ABC, abstractmethod
from typing import Optional

from app.models.vehiculo import PlacaDuplicada, TipoNoExiste, TipoVehiculo, Vehiculo

TABLA_VEHICULOS = "vehiculos"
TABLA_TIPOS = "tipos_vehiculo"


class VehiculoRepository(ABC):
    """Puerto: lo que el Service necesita de la base de datos."""

    @abstractmethod
    def listar(self) -> list[Vehiculo]: ...

    @abstractmethod
    def obtener_por_id(self, id_vehiculo: str) -> Optional[Vehiculo]: ...

    @abstractmethod
    def crear(self, datos: dict) -> Vehiculo: ...

    @abstractmethod
    def actualizar(self, id_vehiculo: str, datos: dict) -> Optional[Vehiculo]:
        """Devuelve None si el vehículo no existe."""

    @abstractmethod
    def eliminar(self, id_vehiculo: str) -> bool:
        """Devuelve False si no se eliminó ninguna fila."""

    @abstractmethod
    def listar_tipos(self) -> list[TipoVehiculo]: ...


class SupabaseVehiculoRepository(VehiculoRepository):
    def __init__(self, cliente):
        self.cliente = cliente

    @staticmethod
    def _a_vehiculo(fila: dict) -> Vehiculo:
        return Vehiculo(
            id_vehiculo=str(fila["id_vehiculo"]),
            placa=fila["placa"],
            marca=fila["marca"],
            modelo=fila["modelo"],
            color=fila["color"],
            propietario=fila["propietario"],
            id_tipo=str(fila["id_tipo"]),
        )

    @staticmethod
    def _traducir_error(error: Exception, datos: dict) -> Exception:
        """Convierte errores de PostgreSQL en errores de negocio."""
        codigo = getattr(error, "code", None)
        if codigo == "23505":  # placa repetida
            return PlacaDuplicada(datos.get("placa", ""))
        if codigo in ("23503", "22P02"):  # tipo inexistente o id mal formado
            return TipoNoExiste(datos.get("id_tipo", ""))
        return error

    def listar(self) -> list[Vehiculo]:
        respuesta = (
            self.cliente.table(TABLA_VEHICULOS).select("*").order("placa").execute()
        )
        return [self._a_vehiculo(f) for f in respuesta.data]

    def obtener_por_id(self, id_vehiculo: str) -> Optional[Vehiculo]:
        try:
            respuesta = (
                self.cliente.table(TABLA_VEHICULOS)
                .select("*")
                .eq("id_vehiculo", id_vehiculo)
                .limit(1)
                .execute()
            )
        except Exception as error:
            if getattr(error, "code", None) == "22P02":  # id que no es uuid
                return None
            raise
        return self._a_vehiculo(respuesta.data[0]) if respuesta.data else None

    def crear(self, datos: dict) -> Vehiculo:
        try:
            respuesta = self.cliente.table(TABLA_VEHICULOS).insert(datos).execute()
        except Exception as error:
            raise self._traducir_error(error, datos) from error
        return self._a_vehiculo(respuesta.data[0])

    def actualizar(self, id_vehiculo: str, datos: dict) -> Optional[Vehiculo]:
        try:
            respuesta = (
                self.cliente.table(TABLA_VEHICULOS)
                .update(datos)
                .eq("id_vehiculo", id_vehiculo)
                .execute()
            )
        except Exception as error:
            raise self._traducir_error(error, datos) from error
        return self._a_vehiculo(respuesta.data[0]) if respuesta.data else None

    def eliminar(self, id_vehiculo: str) -> bool:
        # Supabase devuelve las filas borradas; si la lista está vacía no se borró nada
        respuesta = (
            self.cliente.table(TABLA_VEHICULOS)
            .delete()
            .eq("id_vehiculo", id_vehiculo)
            .execute()
        )
        return bool(respuesta.data)

    def listar_tipos(self) -> list[TipoVehiculo]:
        respuesta = (
            self.cliente.table(TABLA_TIPOS).select("id_tipo, nombre").order("nombre").execute()
        )
        return [TipoVehiculo(id_tipo=str(f["id_tipo"]), nombre=f["nombre"]) for f in respuesta.data]