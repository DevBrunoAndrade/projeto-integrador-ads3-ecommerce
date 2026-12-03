from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from ..exceptions import NaoEncontradoError, RegraNegocioError
from ..models import Cliente, Venda
from ..schemas import ClienteCreate, ClienteUpdate


def listar(db: Session, busca: str | None = None) -> list[Cliente]:
    consulta = select(Cliente)
    if busca:
        termo = f"%{busca.strip()}%"
        consulta = consulta.where(
            or_(
                Cliente.nome.ilike(termo),
                Cliente.email.ilike(termo),
                Cliente.cpf.ilike(termo),
            )
        )
    return list(db.scalars(consulta.order_by(Cliente.nome)))


def buscar(db: Session, cliente_id: int) -> Cliente:
    cliente = db.get(Cliente, cliente_id)
    if not cliente:
        raise NaoEncontradoError("Cliente não encontrado.")
    return cliente


def _validar_unicos(db: Session, dados: ClienteCreate, ignorar_id: int | None = None):
    filtro_email = select(Cliente).where(Cliente.email == dados.email)
    if ignorar_id:
        filtro_email = filtro_email.where(Cliente.id != ignorar_id)
    if db.scalar(filtro_email):
        raise RegraNegocioError("Já existe um cliente com esse e-mail.", 409)
    if dados.cpf:
        filtro_cpf = select(Cliente).where(Cliente.cpf == dados.cpf)
        if ignorar_id:
            filtro_cpf = filtro_cpf.where(Cliente.id != ignorar_id)
        if db.scalar(filtro_cpf):
            raise RegraNegocioError("Já existe um cliente com esse CPF.", 409)


def criar(db: Session, dados: ClienteCreate) -> Cliente:
    _validar_unicos(db, dados)
    cliente = Cliente(**dados.model_dump())
    db.add(cliente)
    db.commit()
    db.refresh(cliente)
    return cliente


def atualizar(db: Session, cliente_id: int, dados: ClienteUpdate) -> Cliente:
    cliente = buscar(db, cliente_id)
    _validar_unicos(db, dados, ignorar_id=cliente_id)
    for campo, valor in dados.model_dump().items():
        setattr(cliente, campo, valor)
    db.commit()
    db.refresh(cliente)
    return cliente


def excluir(db: Session, cliente_id: int) -> None:
    cliente = buscar(db, cliente_id)
    tem_compras = db.scalar(
        select(Venda.id).where(Venda.cliente_id == cliente_id).limit(1)
    )
    if tem_compras:
        raise RegraNegocioError(
            "Este cliente possui compras registradas e não pode ser excluído.", 409
        )
    db.delete(cliente)
    db.commit()
