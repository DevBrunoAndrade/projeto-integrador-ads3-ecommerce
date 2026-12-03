# NovaShop — Sistema Web de E-commerce

Projeto Integrador Extensionista – **ADS 3** (Análise e Desenvolvimento de Sistemas – Unimar).
Sistema de gestão de uma loja virtual: **cadastro de produtos**, **registro de vendas** e **consulta das compras realizadas**.

![Painel](docs/prints/01_painel.png)

## Funcionalidades

- Cadastro de produtos com categoria, preço e estoque (busca, filtro e inativação)
- Cadastro de clientes com e-mail e CPF únicos
- Registro de vendas com carrinho, forma de pagamento e baixa automática de estoque
- Histórico de compras com filtros por cliente, período e status
- Cancelamento de venda com devolução do estoque
- Painel com faturamento, ticket médio, mais vendidos e estoque baixo
- Documentação interativa da API (Swagger) em `/docs`

## Tecnologias

| Camada | Stack |
|---|---|
| Front-end | React 18, Vite, React Router |
| Back-end | Python, FastAPI, SQLAlchemy 2.0, Pydantic |
| Banco | PostgreSQL |

## Arquitetura

![Arquitetura](docs/arquitetura.png)

O back-end é organizado em camadas: `routers` (rotas) → `services` (regras de negócio) → `models` (tabelas), com `schemas` validando a entrada e a saída.

![DER](docs/der.png)

## Como rodar

Pré-requisitos: Python 3.10+, Node.js 18+ e PostgreSQL.

```powershell
# 1) Banco (pgAdmin ou psql)
CREATE DATABASE ecommerce_ads3;

# 2) Back-end
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env      # ajuste usuário e senha do PostgreSQL
python seed.py              # dados de exemplo
uvicorn app.main:app --reload

# 3) Front-end (outro terminal)
cd frontend
npm install
npm run dev
```

Acesse **http://localhost:5173** (API em http://localhost:8000/docs).

## Telas

| Nova venda | Detalhe da venda |
|---|---|
| ![](docs/prints/09_nova_venda.png) | ![](docs/prints/11_venda_registrada.png) |
| **Compras realizadas** | **Compras de um cliente** |
| ![](docs/prints/12_compras.png) | ![](docs/prints/13_compras_cliente.png) |

A documentação completa (arquitetura, banco, API, instalação e exemplos de uso) está em [`documentacao.pdf`](documentacao.pdf).

## Autor

**Bruno Andrade** — [GitHub](https://github.com/DevBrunoAndrade) · [LinkedIn](https://www.linkedin.com/in/devbrunoandrade)
