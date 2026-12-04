"""Cria o banco de dados configurado no .env, caso ele ainda nao exista.

Uso (dentro da pasta backend, com o venv ativo):
    python criar_banco.py
"""
import os
import sys

import psycopg2
from dotenv import load_dotenv
from psycopg2 import sql
from sqlalchemy.engine import make_url

load_dotenv()


def main() -> int:
    url = make_url(os.getenv("DATABASE_URL", ""))
    nome_banco = url.database
    try:
        # conecta no banco padrao "postgres" so para poder criar o nosso
        conexao = psycopg2.connect(
            host=url.host or "localhost",
            port=url.port or 5432,
            user=url.username,
            password=url.password,
            dbname="postgres",
        )
    except UnicodeDecodeError:
        # no Windows em portugues, senha errada costuma aparecer assim
        print("ERRO: nao consegui entrar no PostgreSQL. A senha (ou o usuario) do .env esta errada.")
        return 1
    except psycopg2.OperationalError as erro:
        print("ERRO: nao consegui conectar no PostgreSQL.")
        print("Confira se o PostgreSQL esta rodando e se usuario/senha do .env estao certos.")
        print(f"Detalhe: {str(erro).strip()}")
        return 1

    conexao.autocommit = True
    with conexao.cursor() as cursor:
        cursor.execute("SELECT 1 FROM pg_database WHERE datname = %s", (nome_banco,))
        if cursor.fetchone():
            print(f"Banco '{nome_banco}' ja existe.")
        else:
            cursor.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(nome_banco)))
            print(f"Banco '{nome_banco}' criado.")
    conexao.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
