"""Ponto de entrada da API.

Rodar (dentro da pasta backend, com o venv ativo):
    uvicorn app.main:app --reload
Documentacao interativa: http://localhost:8000/docs
"""
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .database import Base, engine
from .exceptions import RegraNegocioError
from .routers import categorias, clientes, dashboard, produtos, vendas

# Cria as tabelas se ainda nao existirem (o script database/schema.sql faz o mesmo)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="NovaShop API",
    description="API do sistema de e-commerce - Projeto Integrador ADS 3",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RegraNegocioError)
def tratar_regra_negocio(_: Request, erro: RegraNegocioError):
    return JSONResponse(status_code=erro.status_code, content={"detail": erro.mensagem})


@app.get("/", tags=["Status"])
def status():
    return {"status": "ok", "docs": "/docs"}


app.include_router(dashboard.router)
app.include_router(categorias.router)
app.include_router(produtos.router)
app.include_router(clientes.router)
app.include_router(vendas.router)
