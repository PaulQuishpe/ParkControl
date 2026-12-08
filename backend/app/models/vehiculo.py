"""Capa de dominio: entidades, reglas y errores. No depende de FastAPI ni de Supabase."""

from dataclasses import asdict, dataclass

CAMPOS_VEHICULO = ("placa", "marca", "modelo", "color", "propietario", "id_tipo")


@dataclass
class Vehiculo:
    id_vehiculo: str
    placa: str
    marca: str
    modelo: str
    color: str
    propietario: str
    id_tipo: str

    def a_dict(self) -> dict:
        return asdict(self)


@dataclass
class TipoVehiculo:
    id_tipo: str
    nombre: str

    def a_dict(self) -> dict:
        return asdict(self)


# ---- Errores de negocio (el controller los traduce a códigos HTTP) ----

class ErrorDeNegocio(Exception):
    """Error base del dominio."""


class DatosInvalidos(ErrorDeNegocio):
    pass


class VehiculoNoEncontrado(ErrorDeNegocio):
    def __init__(self, id_vehiculo: str):
        super().__init__(f"No existe un vehículo con id {id_vehiculo}")


class PlacaDuplicada(ErrorDeNegocio):
    def __init__(self, placa: str):
        super().__init__(f"Ya existe un vehículo con la placa {placa}")


class TipoNoExiste(ErrorDeNegocio):
    def __init__(self, id_tipo: str):
        super().__init__(f"El tipo de vehículo {id_tipo} no existe")


# ---- Reglas ----

def normalizar_vehiculo(datos: dict, parcial: bool = False) -> dict:
    """Limpia espacios, pone la placa en mayúsculas y valida que no haya campos vacíos.

    Con parcial=True (actualización) solo se revisan los campos enviados.
    """
    limpios: dict = {}
    for campo in CAMPOS_VEHICULO:
        if campo not in datos or datos[campo] is None:
            if not parcial:
                raise DatosInvalidos(f"El campo '{campo}' es obligatorio")
            continue
        valor = str(datos[campo]).strip()
        if not valor:
            raise DatosInvalidos(f"El campo '{campo}' no puede estar vacío")
        limpios[campo] = valor

    if "placa" in limpios:
        limpios["placa"] = limpios["placa"].upper()

    if parcial and not limpios:
        raise DatosInvalidos("No se envió ningún campo para actualizar")

    return limpios