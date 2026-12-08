"""Arma las piezas: cliente de Supabase -> Repository -> Service."""

import os
from functools import lru_cache

from dotenv import load_dotenv

from app.repositories.vehiculo_repository import SupabaseVehiculoRepository
from app.services.vehiculo_service import VehiculoService

load_dotenv()


@lru_cache
def obtener_service() -> VehiculoService:
    from supabase import create_client

    url = os.getenv("SUPABASE_URL")
    clave = os.getenv("SUPABASE_KEY")
    if not url or not clave:
        raise RuntimeError("Faltan SUPABASE_URL y SUPABASE_KEY en el archivo .env")

    cliente = create_client(url, clave)
    return VehiculoService(SupabaseVehiculoRepository(cliente))