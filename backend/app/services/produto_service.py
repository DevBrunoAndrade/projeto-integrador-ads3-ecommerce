from decimal import Decimal

from sqlalchemy import or_, select
from sqlalchemy.orm import Session, joinedload

from ..exceptions import NaoEncontradoError
from ..models import Categoria, ItemVenda, Produto
from ..schemas import ProdutoCreate, ProdutoUpdate


def listar(
    db: Session,
    busca: str | None = None,
    categoria_id: int | None = None,
    incluir_inativos: bool = False,
) -> list[Produto]:
    consulta = select(Produto).options(joinedload(Produto.categoria))
    if not incluir_inativos:
        consulta = consulta.where(Produto.ativo.is_(True))
    if busca:
        termo = f"%{busca.strip()}%"
        consulta = consulta.where(
            or_(Produto.nome.ilike(termo), Produto.descricao.ilike(termo))
        )
    if categoria_id:
        consulta = consulta.where(Produto.categoria_id == categoria_id)
    return list(db.scalars(consulta.order_by(Produto.nome)))


def buscar(db: Session, produto_id: int) -> Produto:
    produto = db.get(Produto, produto_id)
    if not produto:
        raise NaoEncontradoError("Produto não encontrado.")
    return produto


def _validar_categoria(db: Session, categoria_id: int | None) -> None:
    if categoria_id is not None and not db.get(Categoria, categoria_id):
        raise NaoEncontradoError("Categoria informada não existe.")


def criar(db: Session, dados: ProdutoCreate) -> Produto:
    _validar_categoria(db, dados.categoria_id)
    produto = Produto(
        nome=dados.nome,
        descricao=dados.descricao,
        preco=Decimal(str(dados.preco)),
        estoque=dados.estoque,
        categoria_id=dados.categoria_id,
    )
    db.add(produto)
    db.commit()
    db.refresh(produto)
    return produto


def atualizar(db: Session, produto_id: int, dados: ProdutoUpdate) -> Produto:
    produto = buscar(db, produto_id)
    _validar_categoria(db, dados.categoria_id)
    produto.nome = dados.nome
    produto.descricao = dados.descricao
    produto.preco = Decimal(str(dados.preco))
    produto.estoque = dados.estoque
    produto.categoria_id = dados.categoria_id
    produto.ativo = dados.ativo
    db.commit()
    db.refresh(produto)
    return produto


def remover(db: Session, produto_id: int) -> str:
    """Se o produto ja foi vendido, apenas inativa (para nao perder o historico).
    Se nunca foi vendido, exclui de verdade."""
    produto = buscar(db, produto_id)
    ja_vendido = db.scalar(
        select(ItemVenda.id).where(ItemVenda.produto_id == produto_id).limit(1)
    )
    if ja_vendido:
        produto.ativo = False
        db.commit()
        return "inativado"
    db.delete(produto)
    db.commit()
    return "excluido"
