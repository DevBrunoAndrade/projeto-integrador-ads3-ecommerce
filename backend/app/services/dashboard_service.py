from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from ..models import Cliente, ItemVenda, Produto, Venda
from . import venda_service

LIMITE_ESTOQUE_BAIXO = 5


def resumo(db: Session) -> dict:
    concluidas = Venda.status == "concluida"

    faturamento = db.scalar(select(func.coalesce(func.sum(Venda.total), 0)).where(concluidas))
    total_vendas = db.scalar(select(func.count(Venda.id)).where(concluidas))
    total_produtos = db.scalar(select(func.count(Produto.id)).where(Produto.ativo.is_(True)))
    total_clientes = db.scalar(select(func.count(Cliente.id)))

    top = db.execute(
        select(
            Produto.id,
            Produto.nome,
            func.sum(ItemVenda.quantidade).label("quantidade"),
            func.sum(ItemVenda.subtotal).label("faturamento"),
        )
        .join(ItemVenda, ItemVenda.produto_id == Produto.id)
        .join(Venda, Venda.id == ItemVenda.venda_id)
        .where(concluidas)
        .group_by(Produto.id, Produto.nome)
        .order_by(func.sum(ItemVenda.quantidade).desc(), func.sum(ItemVenda.subtotal).desc())
        .limit(5)
    ).all()

    estoque_baixo = list(
        db.scalars(
            select(Produto)
            .options(joinedload(Produto.categoria))
            .where(Produto.ativo.is_(True), Produto.estoque <= LIMITE_ESTOQUE_BAIXO)
            .order_by(Produto.estoque, Produto.nome)
        )
    )

    return {
        "faturamento_total": float(faturamento),
        "total_vendas": total_vendas,
        "ticket_medio": float(faturamento) / total_vendas if total_vendas else 0.0,
        "total_produtos": total_produtos,
        "total_clientes": total_clientes,
        "top_produtos": [
            {
                "produto_id": t.id,
                "nome": t.nome,
                "quantidade": int(t.quantidade),
                "faturamento": float(t.faturamento),
            }
            for t in top
        ],
        "estoque_baixo": estoque_baixo,
        "ultimas_vendas": venda_service.listar(db, limite=5),
    }
