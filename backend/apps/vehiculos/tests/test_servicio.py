"""Pruebas unitarias del servicio con un repositorio EN MEMORIA (principio L: lo sustituye
sin que el servicio note la diferencia). No tocan la base de datos."""

import uuid
from types import SimpleNamespace

from django.test import SimpleTestCase

from apps.vehiculos.excepciones import PlacaDuplicada, VehiculoNoEncontrado
from apps.vehiculos.interfaces import RepositorioVehiculos
from apps.vehiculos.services import ServicioVehiculos


class RepositorioVehiculosMemoria(RepositorioVehiculos):
    def __init__(self):
        self.vehiculos = []

    def listar(self, usuario, texto=None, tipo_id=None):
        resultado = [v for v in self.vehiculos if v.usuario == usuario]
        if texto:
            resultado = [v for v in resultado if texto.lower() in v.placa.lower()]
        return resultado

    def obtener_por_id(self, usuario, vehiculo_id):
        return next(
            (v for v in self.vehiculos if v.id == vehiculo_id and v.usuario == usuario), None
        )

    def existe_placa(self, placa, excluir_id=None):
        return any(v.placa.lower() == placa.lower() and v.id != excluir_id for v in self.vehiculos)

    def listar_tipos(self):
        return []

    def crear(self, usuario, datos):
        vehiculo = SimpleNamespace(id=uuid.uuid4(), usuario=usuario, foto=None, **datos)
        self.vehiculos.append(vehiculo)
        return vehiculo

    def actualizar(self, vehiculo, datos):
        for campo, valor in datos.items():
            setattr(vehiculo, campo, valor)
        return vehiculo

    def eliminar(self, vehiculo):
        self.vehiculos.remove(vehiculo)

    def guardar_foto(self, vehiculo, archivo):
        vehiculo.foto = archivo
        return vehiculo


class ServicioVehiculosTests(SimpleTestCase):
    def setUp(self):
        self.servicio = ServicioVehiculos(RepositorioVehiculosMemoria())
        self.paul, self.ana = "paul", "ana"

    def crear(self, usuario="paul", placa="PBA1234"):
        return self.servicio.crear(usuario, {"placa": placa, "marca": "Kia"})

    def test_crea_y_lista_solo_lo_propio(self):
        self.crear(self.paul, "AAA1111")
        self.crear(self.ana, "BBB2222")
        self.assertEqual([v.placa for v in self.servicio.listar(self.paul)], ["AAA1111"])

    def test_busqueda_ignora_espacios(self):
        self.crear(self.paul, "AAA1111")
        self.assertEqual(len(self.servicio.listar(self.paul, texto="  aaa ")), 1)

    def test_placa_repetida_aunque_sea_de_otro_usuario(self):
        self.crear(self.ana, "PBA1234")
        with self.assertRaises(PlacaDuplicada):
            self.crear(self.paul, "pba1234")

    def test_actualizar_con_su_misma_placa_no_es_conflicto(self):
        v = self.crear()
        actualizado = self.servicio.actualizar(self.paul, v.id, {"placa": "PBA1234", "marca": "Kia Rio"})
        self.assertEqual(actualizado.marca, "Kia Rio")

    def test_actualizar_a_placa_ocupada_es_conflicto(self):
        self.crear(placa="AAA1111")
        v = self.crear(placa="BBB2222")
        with self.assertRaises(PlacaDuplicada):
            self.servicio.actualizar(self.paul, v.id, {"placa": "AAA1111"})

    def test_vehiculo_ajeno_no_existe(self):
        v = self.crear(self.ana)
        with self.assertRaises(VehiculoNoEncontrado):
            self.servicio.obtener(self.paul, v.id)
        with self.assertRaises(VehiculoNoEncontrado):
            self.servicio.eliminar(self.paul, v.id)

    def test_elimina_y_sube_foto(self):
        v = self.crear()
        self.assertEqual(self.servicio.subir_foto(self.paul, v.id, "foto.jpg").foto, "foto.jpg")
        self.servicio.eliminar(self.paul, v.id)
        self.assertEqual(self.servicio.listar(self.paul), [])
