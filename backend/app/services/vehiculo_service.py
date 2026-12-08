"""Capa Service: lógica de negocio. No sabe nada de HTTP ni de la base de datos concreta."""

from app.models.vehiculo import (
    TipoVehiculo,
    Vehiculo,
    VehiculoNoEncontrado,
    normalizar_vehiculo,
)
from app.repositories.vehiculo_repository import VehiculoRepository


class VehiculoService:
    def __init__(self, repositorio: VehiculoRepository):
        self.repositorio = repositorio

    def listar(self) -> list[Vehiculo]:
        return self.repositorio.listar()

    def obtener(self, id_vehiculo: str) -> Vehiculo:
        vehiculo = self.repositorio.obtener_por_id(id_vehiculo)
        if vehiculo is None:
            raise VehiculoNoEncontrado(id_vehiculo)
        return vehiculo

    def crear(self, datos: dict) -> Vehiculo:
        limpios = normalizar_vehiculo(datos)
        return self.repositorio.crear(limpios)

    def actualizar(self, id_vehiculo: str, datos: dict) -> Vehiculo:
        limpios = normalizar_vehiculo(datos, parcial=True)
        vehiculo = self.repositorio.actualizar(id_vehiculo, limpios)
        if vehiculo is None:
            raise VehiculoNoEncontrado(id_vehiculo)
        return vehiculo

    def eliminar(self, id_vehiculo: str) -> None:
        if not self.repositorio.eliminar(id_vehiculo):
            raise VehiculoNoEncontrado(id_vehiculo)

    def listar_tipos(self) -> list[TipoVehiculo]:
        return self.repositorio.listar_tipos()