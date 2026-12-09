"""Pruebas de cuentas: python manage.py test"""

from django.contrib.auth import get_user_model
from django.core.cache import cache
from rest_framework import status
from rest_framework.test import APITestCase

Usuario = get_user_model()


class CuentasTests(APITestCase):
    def setUp(self):
        cache.clear()  # reinicia el contador de intentos entre pruebas
        Usuario.objects.create_user(username="paul", password="ClaveSegura123")

    def test_registro_crea_usuario(self):
        r = self.client.post(
            "/api/auth/registro/",
            {"username": "nuevo", "email": "nuevo@correo.com", "password": "OtraClave456"},
            format="json",
        )
        self.assertEqual(r.status_code, status.HTTP_201_CREATED)
        self.assertNotIn("password", r.data)
        self.assertTrue(Usuario.objects.filter(username="nuevo").exists())

    def test_registro_rechaza_usuario_repetido(self):
        r = self.client.post(
            "/api/auth/registro/",
            {"username": "Paul", "password": "OtraClave456"},
            format="json",
        )
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("username", r.data)

    def test_registro_rechaza_clave_debil(self):
        r = self.client.post(
            "/api/auth/registro/",
            {"username": "debil", "password": "12345678"},
            format="json",
        )
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_devuelve_tokens(self):
        r = self.client.post(
            "/api/auth/login/",
            {"username": "paul", "password": "ClaveSegura123"},
            format="json",
        )
        self.assertEqual(r.status_code, status.HTTP_200_OK)
        self.assertIn("access", r.data)
        self.assertIn("refresh", r.data)

    def test_login_con_clave_incorrecta(self):
        r = self.client.post(
            "/api/auth/login/",
            {"username": "paul", "password": "incorrecta"},
            format="json",
        )
        self.assertEqual(r.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_limite_de_intentos_de_login(self):
        for _ in range(5):
            self.client.post(
                "/api/auth/login/",
                {"username": "paul", "password": "incorrecta"},
                format="json",
            )
        r = self.client.post(
            "/api/auth/login/",
            {"username": "paul", "password": "ClaveSegura123"},
            format="json",
        )
        self.assertEqual(r.status_code, status.HTTP_429_TOO_MANY_REQUESTS)

    def test_yo_requiere_sesion(self):
        self.assertEqual(self.client.get("/api/auth/yo/").status_code, status.HTTP_401_UNAUTHORIZED)

    def test_yo_con_token(self):
        login = self.client.post(
            "/api/auth/login/",
            {"username": "paul", "password": "ClaveSegura123"},
            format="json",
        )
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
        r = self.client.get("/api/auth/yo/")
        self.assertEqual(r.data["username"], "paul")
