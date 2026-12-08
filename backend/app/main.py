"""Punto de entrada del servidor: uvicorn app.main:app --reload"""

import os

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.controllers.vehiculo_controller import router as vehiculos_router
from app.models.vehiculo import (
    DatosInvalidos,
    PlacaDuplicada,
    TipoNoExiste,
    VehiculoNoEncontrado,
)

app = FastAPI(title="ParkControl API", version="1.0.0")

origenes = os.getenv("CORS_ORIGINS", "*").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origenes,
    allow_methods=["*"],
    allow_headers=["*"],
)

CODIGOS = {
    DatosInvalidos: 400,
    TipoNoExiste: 400,
    VehiculoNoEncontrado: 404,
    PlacaDuplicada: 409,
}

for tipo_error, codigo in CODIGOS.items():
    def manejador(request: Request, exc: Exception, codigo=codigo):
        return JSONResponse(status_code=codigo, content={"detail": str(exc)})

    app.add_exception_handler(tipo_error, manejador)


@app.get("/")
def estado():
    return {"estado": "ok"}


app.include_router(vehiculos_router)