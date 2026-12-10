"""Pruebas de la API de vehículos con dos usuarios (base SQLite en memoria)."""

import io
import shutil
import tempfile
import uuid
from unittest import mock

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from apps.nucleo.excepciones import ErrorPersistencia
from apps.vehiculos.controllers import ControladorColeccionVehiculos
from apps.vehiculos.models import TipoVehiculo, Vehiculo

Usuario = get_user_model()
URL = "/api/vehiculos/"
CARPETA_FOTOS = tempfile.mkdtemp()


def imagen(formato="PNG", nombre="foto.png", tipo="image/png"):
    contenido = io.BytesIO()
    Image.new("RGB", (10, 10), "blue").save(contenido, formato)
    return SimpleUploadedFile(nombre, contenido.getvalue(), content_type=tipo)


@override_settings(MEDIA_ROOT=CARPETA_FOTOS)
class VehiculosApiTests(APITestCase):
    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        shutil.rmtree(CARPETA_FOTOS, ignore_errors=True)

    def setUp(self):
        self.paul = Usuario.objects.create_user(username="paul", password="ClaveSegura123")
        self.ana = Usuario.objects.create_user(username="ana", password="ClaveSegura123")
        self.tipo = TipoVehiculo.objects.create(nombre="Prueba")
        self.datos = {
            "placa": "pba 1234",
            "marca": "Hyundai",
            "modelo": "Grand i10",
            "color": "Blanco",
            "propietario": "Juan Pérez",
            "id_tipo": str(self.tipo.id),
            "coordenada": {"latitud": -0.2202, "longitud": -78.5122},
        }
        self.client.force_authenticate(self.paul)

    def crear_de(self, usuario, placa, marca="Kia"):
        return Vehiculo.objects.create(
            usuario=usuario, tipo=self.tipo, placa=placa, marca=marca,
            modelo="Rio", color="Azul", propietario="Alguien",
        )

    def test_sin_token_responde_401(self):
        self.client.force_authenticate(None)
        self.assertEqual(self.client.get(URL).status_code, status.HTTP_401_UNAUTHORIZED)

    def test_crea_con_coordenada_y_placa_normalizada(self):
        r = self.client.post(URL, self.datos, format="json")
        self.assertEqual(r.status_code, status.HTTP_201_CREATED)
        self.assertEqual(r.data["placa"], "PBA1234")
        self.assertEqual(r.data["coordenada"], {"latitud": -0.2202, "longitud": -78.5122})
        self.assertIsNone(r.data["foto"])
        self.assertEqual(Vehiculo.objects.get().usuario, self.paul)

    def test_crea_sin_coordenada(self):
        datos = {k: v for k, v in self.datos.items() if k != "coordenada"}
        r = self.client.post(URL, datos, format="json")
        self.assertEqual(r.status_code, status.HTTP_201_CREATED)
        self.assertEqual(r.data["coordenada"], {"latitud": None, "longitud": None})

    def test_coordenada_fuera_de_rango_responde_400(self):
        datos = {**self.datos, "coordenada": {"latitud": 120, "longitud": 0}}
        self.assertEqual(self.client.post(URL, datos, format="json").status_code, 400)

    def test_placa_repetida_responde_409(self):
        self.crear_de(self.ana, "PBA1234")
        r = self.client.post(URL, self.datos, format="json")
        self.assertEqual(r.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(r.data["detail"], "Ya existe un vehículo con esa placa.")

    def test_campo_vacio_y_tipo_inexistente_responden_400(self):
        r = self.client.post(URL, {**self.datos, "marca": "  "}, format="json")
        self.assertIn("marca", r.data)
        r = self.client.post(URL, {**self.datos, "id_tipo": str(uuid.uuid4())}, format="json")
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("id_tipo", r.data)

    def test_lista_paginada_solo_con_lo_propio(self):
        self.crear_de(self.paul, "AAA1111")
        self.crear_de(self.ana, "BBB2222")
        r = self.client.get(URL)
        self.assertEqual(r.data["count"], 1)
        self.assertEqual(r.data["results"][0]["placa"], "AAA1111")

    def test_paginas_de_20(self):
        for numero in range(21):
            self.crear_de(self.paul, f"AAA{numero:04d}")
        r = self.client.get(URL)
        self.assertEqual(len(r.data["results"]), 20)
        self.assertIsNotNone(r.data["next"])
        self.assertEqual(len(self.client.get(f"{URL}?page=2").data["results"]), 1)

    def test_busqueda_y_filtro_por_tipo(self):
        otro_tipo = TipoVehiculo.objects.create(nombre="Otro")
        self.crear_de(self.paul, "AAA1111", marca="Toyota")
        v = self.crear_de(self.paul, "BBB2222")
        v.tipo = otro_tipo
        v.save()
        self.assertEqual(self.client.get(f"{URL}?search=toyo").data["count"], 1)
        self.assertEqual(self.client.get(f"{URL}?tipo={otro_tipo.id}").data["count"], 1)
        self.assertEqual(self.client.get(f"{URL}?tipo=xyz").status_code, 400)

    def test_actualiza_parcialmente(self):
        v = self.crear_de(self.paul, "AAA1111")
        r = self.client.patch(f"{URL}{v.id}/", {"color": "Negro"}, format="json")
        self.assertEqual(r.data["color"], "Negro")
        self.assertEqual(r.data["placa"], "AAA1111")

    def test_vehiculo_ajeno_responde_404(self):
        ajeno = self.crear_de(self.ana, "BBB2222")
        self.assertEqual(self.client.get(f"{URL}{ajeno.id}/").status_code, 404)
        self.assertEqual(self.client.delete(f"{URL}{ajeno.id}/").status_code, 404)
        self.assertTrue(Vehiculo.objects.filter(id=ajeno.id).exists())

    def test_elimina_y_id_invalido(self):
        v = self.crear_de(self.paul, "AAA1111")
        self.assertEqual(self.client.delete(f"{URL}{v.id}/").status_code, 204)
        self.assertEqual(self.client.get(f"{URL}no-es-uuid/").status_code, 404)

    def test_sube_foto(self):
        v = self.crear_de(self.paul, "AAA1111")
        r = self.client.post(f"{URL}{v.id}/foto/", {"foto": imagen()}, format="multipart")
        self.assertEqual(r.status_code, status.HTTP_200_OK)
        self.assertIn("/media/vehiculos/", r.data["foto"])

    def test_rechaza_gif(self):
        v = self.crear_de(self.paul, "AAA1111")
        gif = imagen("GIF", "foto.gif", "image/gif")
        r = self.client.post(f"{URL}{v.id}/foto/", {"foto": gif}, format="multipart")
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)

    def test_base_caida_responde_503(self):
        class ServicioCaido:
            def listar(self, *args, **kwargs):
                raise ErrorPersistencia()

        # mock.patch.object reemplaza la fábrica solo dentro del "with" y la restaura bien.
        with mock.patch.object(
            ControladorColeccionVehiculos,
            "fabrica_servicio",
            staticmethod(lambda: ServicioCaido()),
        ):
            self.assertEqual(self.client.get(URL).status_code, 503)

    def test_lista_tipos(self):
        nombres = [t["nombre"] for t in self.client.get("/api/tipos-vehiculo/").data]
        self.assertIn("Prueba", nombres)
        self.assertIn("Automóvil", nombres)  # Cargado por la migración 0002.
