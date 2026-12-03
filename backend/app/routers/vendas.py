from datetime import date
from typing import Literal

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..schemas import VendaCreate, VendaOut, VendaResumoOut
from ..services import venda_service

router = APIRouter(prefix="/api/vendas", tags=["Vendas"])


@router.post("", response_model=VendaOut, status_code=status.HTTP_201_CREATED)
def registrar_venda(dados: VendaCreate, db: Session = Depends(get_db)):
    return venda_service.registrar(db, dados)


@router.get("", response_model=list[VendaResumoOut])
def listar_vendas(
    cliente_id: int | None = None,
    data_inicio: date | None = None,
    data_fim: date | None = None,
    status: Literal["concluida", "cancelada"] | None = None,
    db: Session = Depends(get_db),
):
    return venda_service.listar(db, cliente_id, data_inicio, data_fim, status)


@router.get("/{venda_id}", response_model=VendaOut)
def buscar_venda(venda_id: int, db: Session = Depends(get_db)):
    return venda_service.buscar(db, venda_id)


@router.patch("/{venda_id}/cancelar", response_model=VendaOut)
def cancelar_venda(venda_id: int, db: Session = Depends(get_db)):
    return venda_service.cancelar(db, venda_id)
