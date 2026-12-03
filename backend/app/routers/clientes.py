from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..schemas import ClienteCreate, ClienteOut, ClienteUpdate, VendaResumoOut
from ..services import cliente_service, venda_service

router = APIRouter(prefix="/api/clientes", tags=["Clientes"])


@router.get("", response_model=list[ClienteOut])
def listar_clientes(busca: str | None = None, db: Session = Depends(get_db)):
    return cliente_service.listar(db, busca)


@router.get("/{cliente_id}", response_model=ClienteOut)
def buscar_cliente(cliente_id: int, db: Session = Depends(get_db)):
    return cliente_service.buscar(db, cliente_id)


@router.get("/{cliente_id}/compras", response_model=list[VendaResumoOut])
def compras_do_cliente(cliente_id: int, db: Session = Depends(get_db)):
    cliente_service.buscar(db, cliente_id)  # 404 se nao existir
    return venda_service.listar(db, cliente_id=cliente_id)


@router.post("", response_model=ClienteOut, status_code=status.HTTP_201_CREATED)
def criar_cliente(dados: ClienteCreate, db: Session = Depends(get_db)):
    return cliente_service.criar(db, dados)


@router.put("/{cliente_id}", response_model=ClienteOut)
def atualizar_cliente(cliente_id: int, dados: ClienteUpdate, db: Session = Depends(get_db)):
    return cliente_service.atualizar(db, cliente_id, dados)


@router.delete("/{cliente_id}", status_code=status.HTTP_204_NO_CONTENT)
def excluir_cliente(cliente_id: int, db: Session = Depends(get_db)):
    cliente_service.excluir(db, cliente_id)
