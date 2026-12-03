"""Configuracao da conexao com o banco de dados (camada de persistencia)."""
import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

load_dotenv()

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg2://postgres:postgres@localhost:5432/ecommerce_ads3",
)

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


class Base(DeclarativeBase):
    """Classe base de todos os models (tabelas)."""


def get_db():
    """Dependencia do FastAPI: abre uma sessao por requisicao e fecha no final."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
