"""Capa Controller: recibe peticiones HTTP, llama al Service y responde JSON."""

from typing import Optional

from fastapi import APIRouter, Depends, Response, status
from pydantic import BaseModel

from app.core.dependencies import obtener_service
from app.services.vehiculo_service import VehiculoService

router = APIRouter()


class VehiculoEntrada(BaseModel):
    placa: str
    marca: str
    modelo: str
    color: str
    propietario: str
    id_tipo: str


class VehiculoActualizacion(BaseModel):
    placa: Optional[str] = None
    marca: Optional[str] = None
    modelo: Optional[str] = None
    color: Optional[str] = None
    propietario: Optional[str] = None
    id_tipo: Optional[str] = None


class VehiculoSalida(VehiculoEntrada):
    id_vehiculo: str


class TipoVehiculoSalida(BaseModel):
    id_tipo: str
    nombre: str


@router.get("/vehiculos", response_model=list[VehiculoSalida])
def listar_vehiculos(service: VehiculoService = Depends(obtener_service)):
    return [v.a_dict() for v in service.listar()]


@router.get("/vehiculos/{id_vehiculo}", response_model=VehiculoSalida)
def obtener_vehiculo(id_vehiculo: str, service: VehiculoService = Depends(obtener_service)):
    return service.obtener(id_vehiculo).a_dict()


@router.post("/vehiculos", response_model=VehiculoSalida, status_code=status.HTTP_201_CREATED)
def crear_vehiculo(datos: VehiculoEntrada, service: VehiculoService = Depends(obtener_service)):
    return service.crear(datos.model_dump()).a_dict()


@router.put("/vehiculos/{id_vehiculo}", response_model=VehiculoSalida)
def actualizar_vehiculo(
    id_vehiculo: str,
    datos: VehiculoActualizacion,
    service: VehiculoService = Depends(obtener_service),
):
    return service.actualizar(id_vehiculo, datos.model_dump(exclude_unset=True)).a_dict()


@router.delete("/vehiculos/{id_vehiculo}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_vehiculo(id_vehiculo: str, service: VehiculoService = Depends(obtener_service)):
    service.eliminar(id_vehiculo)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/tipos-vehiculo", response_model=list[TipoVehiculoSalida])
def listar_tipos(service: VehiculoService = Depends(obtener_service)):
    return [t.a_dict() for t in service.listar_tipos()]