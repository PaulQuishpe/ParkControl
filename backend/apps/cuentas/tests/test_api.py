"""Pruebas de la API de cuentas (base SQLite en memoria)."""

from django.contrib.auth import get_user_model
from django.core.cache import cache
from rest_framework import status
from rest_framework.test import APITestCase

Usuario = get_user_model()


class CuentasApiTests(APITestCase):
    def setUp(self):
        cache.clear()  # Reinicia el contador de intentos entre pruebas.
        Usuario.objects.create_user(
            username="paul", email="paul@correo.ec", password="ClaveSegura123"
        )

    def login(self, password="ClaveSegura123"):
        return self.client.post(
            "/api/auth/token/", {"username": "paul", "password": password}, format="json"
        )

    def test_registro_crea_usuario_sin_devolver_contrasena(self):
        r = self.client.post(
            "/api/auth/registro/",
            {"username": "ana", "email": "ana@correo.ec", "password": "Clave-Segura-9"},
            format="json",
        )
        self.assertEqual(r.status_code, status.HTTP_201_CREATED)
        self.assertNotIn("password", r.data)

    def test_registro_rechaza_usuario_y_correo_repetidos(self):
        r = self.client.post(
            "/api/auth/registro/",
            {"username": "Paul", "email": "PAUL@correo.ec", "password": "Clave-Segura-9"},
            format="json",
        )
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("username", r.data)
        self.assertIn("email", r.data)

    def test_registro_rechaza_contrasena_debil(self):
        r = self.client.post(
            "/api/auth/registro/",
            {"username": "debil", "email": "d@correo.ec", "password": "12345678"},
            format="json",
        )
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("password", r.data)

    def test_login_devuelve_tokens(self):
        r = self.login()
        self.assertEqual(r.status_code, status.HTTP_200_OK)
        self.assertIn("access", r.data)
        self.assertIn("refresh", r.data)

    def test_login_incorrecto_responde_401(self):
        self.assertEqual(self.login("incorrecta").status_code, status.HTTP_401_UNAUTHORIZED)

    def test_limite_de_intentos_responde_429(self):
        for _ in range(5):
            self.login("incorrecta")
        self.assertEqual(self.login().status_code, status.HTTP_429_TOO_MANY_REQUESTS)

    def test_refrescar_entrega_tokens_nuevos(self):
        refresh = self.login().data["refresh"]
        r = self.client.post("/api/auth/token/refrescar/", {"refresh": refresh}, format="json")
        self.assertEqual(r.status_code, status.HTTP_200_OK)
        self.assertIn("access", r.data)
        self.assertIn("refresh", r.data)  # Rotación del refresh.

    def test_yo_con_y_sin_token(self):
        self.assertEqual(self.client.get("/api/auth/yo/").status_code, status.HTTP_401_UNAUTHORIZED)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {self.login().data['access']}")
        self.assertEqual(self.client.get("/api/auth/yo/").data["username"], "paul")
