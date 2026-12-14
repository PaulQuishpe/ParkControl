"""Seguridad a nivel de fila (RLS) en Supabase.

Supabase expone las tablas del esquema "public" en una API REST pública (llave "anon").
Activando RLS SIN políticas, esa llave no puede leer ni modificar nada. Django no se ve
afectado: se conecta con el usuario dueño de las tablas ("postgres"), que ignora RLS.

Toda la seguridad de los datos pasa por la API de Django (JWT + dueño).
"""

from django.db import DatabaseError, connections


def activar_rls_en_todas_las_tablas(sender, using="default", **kwargs):
    """Se ejecuta automáticamente después de cada "migrate" (señal post_migrate)."""
    conexion = connections[using]

    # Las pruebas usan SQLite, que no conoce RLS.
    if conexion.vendor != "postgresql":
        return

    with conexion.cursor() as cursor:
        for tabla in conexion.introspection.table_names(cursor):
            try:
                # ENABLE ROW LEVEL SECURITY es idempotente: repetirlo no causa problemas.
                cursor.execute(
                    f"ALTER TABLE {conexion.ops.quote_name(tabla)} ENABLE ROW LEVEL SECURITY"
                )
            except DatabaseError as error:
                # Una tabla ajena (de otro dueño) no debe detener la migración.
                print(f"Aviso: no se pudo activar RLS en {tabla}: {error}")
