"""Schemas (Pydantic): validam o que entra na API e formatam o que sai."""
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

FormaPagamento = Literal["pix", "cartao_credito", "cartao_debito", "boleto", "dinheiro"]


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---------- Categorias ----------
class CategoriaCreate(BaseModel):
    nome: str = Field(min_length=2, max_length=60)

    @field_validator("nome")
    @classmethod
    def limpar(cls, v: str) -> str:
        return v.strip()


class CategoriaOut(ORMModel):
    id: int
    nome: str


# ---------- Produtos ----------
class ProdutoBase(BaseModel):
    nome: str = Field(min_length=2, max_length=120)
    descricao: str | None = None
    preco: float = Field(ge=0)
    estoque: int = Field(ge=0)
    categoria_id: int | None = None

    @field_validator("nome")
    @classmethod
    def limpar(cls, v: str) -> str:
        return v.strip()


class ProdutoCreate(ProdutoBase):
    pass


class ProdutoUpdate(ProdutoBase):
    ativo: bool = True


class ProdutoOut(ORMModel):
    id: int
    nome: str
    descricao: str | None
    preco: float
    estoque: int
    categoria_id: int | None
    categoria: CategoriaOut | None
    ativo: bool
    criado_em: datetime


# ---------- Clientes ----------
class ClienteBase(BaseModel):
    nome: str = Field(min_length=3, max_length=120)
    email: EmailStr
    cpf: str | None = Field(default=None, max_length=14)
    telefone: str | None = Field(default=None, max_length=20)

    @field_validator("nome")
    @classmethod
    def limpar_nome(cls, v: str) -> str:
        return v.strip()

    @field_validator("cpf", "telefone")
    @classmethod
    def vazio_vira_none(cls, v: str | None) -> str | None:
        if v is None or not v.strip():
            return None
        return v.strip()


class ClienteCreate(ClienteBase):
    pass


class ClienteUpdate(ClienteBase):
    pass


class ClienteOut(ORMModel):
    id: int
    nome: str
    email: str
    cpf: str | None
    telefone: str | None
    criado_em: datetime


# ---------- Vendas ----------
class ItemVendaIn(BaseModel):
    produto_id: int
    quantidade: int = Field(gt=0)


class VendaCreate(BaseModel):
    cliente_id: int
    forma_pagamento: FormaPagamento
    itens: list[ItemVendaIn] = Field(min_length=1)


class ProdutoResumo(ORMModel):
    id: int
    nome: str


class ItemVendaOut(ORMModel):
    id: int
    produto: ProdutoResumo
    quantidade: int
    preco_unitario: float
    subtotal: float


class ClienteResumo(ORMModel):
    id: int
    nome: str
    email: str


class VendaResumoOut(ORMModel):
    id: int
    data: datetime
    cliente: ClienteResumo
    forma_pagamento: str
    status: str
    total: float
    qtd_itens: int


class VendaOut(ORMModel):
    id: int
    data: datetime
    cliente: ClienteResumo
    forma_pagamento: str
    status: str
    total: float
    itens: list[ItemVendaOut]


# ---------- Dashboard ----------
class TopProduto(BaseModel):
    produto_id: int
    nome: str
    quantidade: int
    faturamento: float


class DashboardOut(BaseModel):
    faturamento_total: float
    total_vendas: int
    ticket_medio: float
    total_produtos: int
    total_clientes: int
    top_produtos: list[TopProduto]
    estoque_baixo: list[ProdutoOut]
    ultimas_vendas: list[VendaResumoOut]
