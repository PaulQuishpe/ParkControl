"""Raíz de composición del módulo de cuentas: único lugar que une servicio + repositorio."""

from apps.cuentas.repositories import RepositorioUsuariosDjango
from apps.cuentas.services import ServicioCuentas


def construir_servicio_cuentas():
    return ServicioCuentas(RepositorioUsuariosDjango())
