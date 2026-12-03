from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..schemas import ProdutoCreate, ProdutoOut, ProdutoUpdate
from ..services import produto_service

router = APIRouter(prefix="/api/produtos", tags=["Produtos"])


@router.get("", response_model=list[ProdutoOut])
def listar_produtos(
    busca: str | None = Query(None, description="Filtra por nome ou descricao"),
    categoria_id: int | None = None,
    incluir_inativos: bool = False,
    db: Session = Depends(get_db),
):
    return produto_service.listar(db, busca, categoria_id, incluir_inativos)


@router.get("/{produto_id}", response_model=ProdutoOut)
def buscar_produto(produto_id: int, db: Session = Depends(get_db)):
    return produto_service.buscar(db, produto_id)


@router.post("", response_model=ProdutoOut, status_code=status.HTTP_201_CREATED)
def criar_produto(dados: ProdutoCreate, db: Session = Depends(get_db)):
    return produto_service.criar(db, dados)


@router.put("/{produto_id}", response_model=ProdutoOut)
def atualizar_produto(produto_id: int, dados: ProdutoUpdate, db: Session = Depends(get_db)):
    return produto_service.atualizar(db, produto_id, dados)


@router.delete("/{produto_id}")
def remover_produto(produto_id: int, db: Session = Depends(get_db)):
    resultado = produto_service.remover(db, produto_id)
    return {"resultado": resultado}
