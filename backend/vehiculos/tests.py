"""Pruebas del CRUD de vehículos y de los permisos: python manage.py test"""

import uuid

from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from .models import TipoVehiculo, Vehiculo

Usuario = get_user_model()
URL = "/api/vehiculos/"


class VehiculosTests(APITestCase):
    def setUp(self):
        self.paul = Usuario.objects.create_user(username="paul", password="ClaveSegura123")
        self.otro = Usuario.objects.create_user(username="otro", password="ClaveSegura123")
        self.tipo = TipoVehiculo.objects.create(nombre="Prueba")
        self.datos = {
            "placa": "pba 1234",
            "marca": "Hyundai",
            "modelo": "Grand i10",
            "color": "Blanco",
            "propietario": "Juan Pérez",
            "id_tipo": str(self.tipo.id),
        }
        self.client.force_authenticate(self.paul)

    def crear_de(self, usuario, placa):
        return Vehiculo.objects.create(
            usuario=usuario,
            tipo=self.tipo,
            placa=placa,
            marca="Kia",
            modelo="Rio",
            color="Azul",
            propietario="Alguien",
        )

    def test_sin_sesion_responde_401(self):
        self.client.force_authenticate(None)
        self.assertEqual(self.client.get(URL).status_code, status.HTTP_401_UNAUTHORIZED)

    def test_crea_vehiculo_y_normaliza_placa(self):
        r = self.client.post(URL, self.datos, format="json")
        self.assertEqual(r.status_code, status.HTTP_201_CREATED)
        self.assertEqual(r.data["placa"], "PBA1234")
        self.assertEqual(r.data["id_tipo"], str(self.tipo.id))
        self.assertIn("id_vehiculo", r.data)
        self.assertEqual(Vehiculo.objects.get().usuario, self.paul)

    def test_rechaza_placa_repetida(self):
        self.crear_de(self.otro, "PBA1234")
        r = self.client.post(URL, self.datos, format="json")
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(str(r.data["placa"][0]), "Ya existe un vehículo con esa placa")

    def test_rechaza_campo_vacio(self):
        r = self.client.post(URL, {**self.datos, "marca": "   "}, format="json")
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("marca", r.data)

    def test_rechaza_tipo_inexistente(self):
        r = self.client.post(URL, {**self.datos, "id_tipo": str(uuid.uuid4())}, format="json")
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("id_tipo", r.data)

    def test_lista_solo_los_vehiculos_propios(self):
        self.crear_de(self.paul, "AAA1111")
        self.crear_de(self.otro, "BBB2222")
        r = self.client.get(URL)
        self.assertEqual([v["placa"] for v in r.data], ["AAA1111"])

    def test_actualiza_parcialmente(self):
        v = self.crear_de(self.paul, "AAA1111")
        r = self.client.patch(f"{URL}{v.id}/", {"color": "Negro"}, format="json")
        self.assertEqual(r.status_code, status.HTTP_200_OK)
        self.assertEqual(r.data["color"], "Negro")
        self.assertEqual(r.data["placa"], "AAA1111")

    def test_no_puede_editar_vehiculo_ajeno(self):
        ajeno = self.crear_de(self.otro, "BBB2222")
        r = self.client.patch(f"{URL}{ajeno.id}/", {"color": "Negro"}, format="json")
        self.assertEqual(r.status_code, status.HTTP_404_NOT_FOUND)

    def test_no_puede_borrar_vehiculo_ajeno(self):
        ajeno = self.crear_de(self.otro, "BBB2222")
        r = self.client.delete(f"{URL}{ajeno.id}/")
        self.assertEqual(r.status_code, status.HTTP_404_NOT_FOUND)
        self.assertTrue(Vehiculo.objects.filter(id=ajeno.id).exists())

    def test_elimina_vehiculo_propio(self):
        v = self.crear_de(self.paul, "AAA1111")
        self.assertEqual(self.client.delete(f"{URL}{v.id}/").status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Vehiculo.objects.exists())

    def test_id_invalido_responde_404(self):
        self.assertEqual(self.client.get(f"{URL}no-es-uuid/").status_code, status.HTTP_404_NOT_FOUND)

    def test_lista_tipos(self):
        r = self.client.get("/api/tipos-vehiculo/")
        self.assertEqual(r.status_code, status.HTTP_200_OK)
        self.assertIn("Prueba", [t["nombre"] for t in r.data])
