"""Carrega os dados de exemplo (database/seed.sql) no banco configurado no .env.

Uso (dentro da pasta backend, com o venv ativo):
    python seed.py

ATENCAO: apaga os dados atuais antes de inserir os exemplos.
"""
from pathlib import Path

from app.database import Base, engine
from app import models  # noqa: F401  (registra as tabelas no Base)

SEED = Path(__file__).resolve().parent.parent / "database" / "seed.sql"


def main() -> None:
    Base.metadata.create_all(bind=engine)
    sql = SEED.read_text(encoding="utf-8")
    conexao = engine.raw_connection()
    try:
        with conexao.cursor() as cursor:
            cursor.execute(sql)
        conexao.commit()
    finally:
        conexao.close()
    print("Dados de exemplo carregados com sucesso!")


if __name__ == "__main__":
    main()
