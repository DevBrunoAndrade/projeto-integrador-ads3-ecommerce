from collections import defaultdict
from datetime import date, datetime, time, timedelta
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload, selectinload

from ..exceptions import NaoEncontradoError, RegraNegocioError
from ..models import Cliente, ItemVenda, Produto, Venda
from ..schemas import VendaCreate


def registrar(db: Session, dados: VendaCreate) -> Venda:
    """Registra uma venda em uma unica transacao:
    1. valida o cliente
    2. junta itens repetidos do mesmo produto
    3. trava as linhas dos produtos (FOR UPDATE) e confere o estoque
    4. grava a venda com o preco do momento e baixa o estoque
    Se qualquer passo falhar, nada e gravado (rollback)."""
    if not db.get(Cliente, dados.cliente_id):
        raise NaoEncontradoError("Cliente não encontrado.")

    quantidades: dict[int, int] = defaultdict(int)
    for item in dados.itens:
        quantidades[item.produto_id] += item.quantidade

    try:
        produtos = {
            p.id: p
            for p in db.scalars(
                select(Produto)
                .where(Produto.id.in_(quantidades.keys()))
                .with_for_update()
            )
        }

        venda = Venda(
            cliente_id=dados.cliente_id,
            forma_pagamento=dados.forma_pagamento,
            status="concluida",
        )
        total = Decimal("0")

        for produto_id, qtd in quantidades.items():
            produto = produtos.get(produto_id)
            if not produto or not produto.ativo:
                raise NaoEncontradoError(f"Produto {produto_id} não encontrado.")
            if produto.estoque < qtd:
                raise RegraNegocioError(
                    f"Estoque insuficiente para '{produto.nome}': "
                    f"disponível {produto.estoque}, solicitado {qtd}."
                )
            subtotal = produto.preco * qtd
            venda.itens.append(
                ItemVenda(
                    produto_id=produto.id,
                    quantidade=qtd,
                    preco_unitario=produto.preco,
                    subtotal=subtotal,
                )
            )
            produto.estoque -= qtd
            total += subtotal

        venda.total = total
        db.add(venda)
        db.commit()
    except Exception:
        db.rollback()
        raise

    return buscar(db, venda.id)


def buscar(db: Session, venda_id: int) -> Venda:
    venda = db.scalar(
        select(Venda)
        .options(
            joinedload(Venda.cliente),
            selectinload(Venda.itens).joinedload(ItemVenda.produto),
        )
        .where(Venda.id == venda_id)
    )
    if not venda:
        raise NaoEncontradoError("Venda não encontrada.")
    return venda


def listar(
    db: Session,
    cliente_id: int | None = None,
    data_inicio: date | None = None,
    data_fim: date | None = None,
    status: str | None = None,
    limite: int | None = None,
) -> list[Venda]:
    consulta = select(Venda).options(
        joinedload(Venda.cliente), selectinload(Venda.itens)
    )
    if cliente_id:
        consulta = consulta.where(Venda.cliente_id == cliente_id)
    if data_inicio:
        consulta = consulta.where(Venda.data >= datetime.combine(data_inicio, time.min))
    if data_fim:
        # inclui o dia inteiro do data_fim
        consulta = consulta.where(
            Venda.data < datetime.combine(data_fim + timedelta(days=1), time.min)
        )
    if status:
        consulta = consulta.where(Venda.status == status)
    consulta = consulta.order_by(Venda.data.desc(), Venda.id.desc())
    if limite:
        consulta = consulta.limit(limite)
    return list(db.scalars(consulta).unique())


def cancelar(db: Session, venda_id: int) -> Venda:
    """Cancela a venda e devolve os itens ao estoque."""
    venda = buscar(db, venda_id)
    if venda.status == "cancelada":
        raise RegraNegocioError("Esta venda já está cancelada.")
    for item in venda.itens:
        item.produto.estoque += item.quantidade
    venda.status = "cancelada"
    db.commit()
    return buscar(db, venda_id)
