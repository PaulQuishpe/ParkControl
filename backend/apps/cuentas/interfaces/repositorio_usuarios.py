"""Contrato de acceso a los usuarios: el servicio depende de él, no del ORM (principio D)."""

from abc import ABC, abstractmethod


class RepositorioUsuarios(ABC):
    @abstractmethod
    def existe_username(self, username):
        """True si ya hay un usuario con ese nombre (sin distinguir mayúsculas)."""

    @abstractmethod
    def existe_email(self, email):
        """True si ya hay un usuario con ese correo (sin distinguir mayúsculas)."""

    @abstractmethod
    def crear(self, username, email, password):
        """Crea el usuario con la contraseña cifrada y lo devuelve."""
