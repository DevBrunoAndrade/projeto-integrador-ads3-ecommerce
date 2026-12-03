from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..exceptions import NaoEncontradoError, RegraNegocioError
from ..models import Categoria
from ..schemas import CategoriaCreate


def listar(db: Session) -> list[Categoria]:
    return list(db.scalars(select(Categoria).order_by(Categoria.nome)))


def criar(db: Session, dados: CategoriaCreate) -> Categoria:
    existe = db.scalar(
        select(Categoria).where(func.lower(Categoria.nome) == dados.nome.lower())
    )
    if existe:
        raise RegraNegocioError(f"A categoria '{dados.nome}' já existe.", 409)
    categoria = Categoria(nome=dados.nome)
    db.add(categoria)
    db.commit()
    db.refresh(categoria)
    return categoria


def excluir(db: Session, categoria_id: int) -> None:
    categoria = db.get(Categoria, categoria_id)
    if not categoria:
        raise NaoEncontradoError("Categoria não encontrada.")
    # produtos dessa categoria ficam "sem categoria" (ON DELETE SET NULL)
    for produto in categoria.produtos:
        produto.categoria_id = None
    db.delete(categoria)
    db.commit()
