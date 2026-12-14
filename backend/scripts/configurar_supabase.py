"""Revisa que DATABASE_URL del archivo .env sirva para conectarse a Supabase.

Uso (desde la carpeta backend, con el entorno virtual activo):
    python scripts/configurar_supabase.py
"""

import os
import sys
from pathlib import Path
from urllib.parse import urlparse

from dotenv import load_dotenv

CARPETA = Path(__file__).resolve().parent.parent
load_dotenv(CARPETA / ".env")


def fallar(mensaje):
    print(f"ERROR: {mensaje}")
    sys.exit(1)


def main():
    url = os.getenv("DATABASE_URL", "")
    if not url:
        fallar("No existe DATABASE_URL en backend/.env (copia .env.example a .env).")
    if "PROJECT_REF" in url or "[YOUR" in url:
        fallar("DATABASE_URL todavía tiene el texto de ejemplo. Pega la de Supabase con tu contraseña.")

    partes = urlparse(url)
    if partes.scheme not in ("postgres", "postgresql"):
        fallar("DATABASE_URL debe empezar con postgresql:// (revisa que no tenga comillas ni espacios).")
    if not partes.hostname or "pooler.supabase.com" not in partes.hostname:
        print("Aviso: no es el Session pooler de Supabase; la conexión directa suele fallar en redes IPv4.")
    if partes.port != 5432:
        print("Aviso: el Session pooler usa el puerto 5432.")

    import psycopg

    try:
        with psycopg.connect(url, sslmode="require", connect_timeout=10) as conexion:
            version = conexion.execute("select version()").fetchone()[0]
    except psycopg.OperationalError as error:
        texto = str(error)
        if "password authentication failed" in texto:
            fallar("La contraseña de la base es incorrecta. Restablécela en Supabase.")
        if "could not translate host name" in texto:
            fallar("No se encontró el servidor: revisa el host de la URL o tu internet.")
        fallar(f"No se pudo conectar: {texto.strip()}")

    print("Conexión correcta con Supabase.")
    print(version.split(",")[0])


if __name__ == "__main__":
    main()
