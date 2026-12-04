==============================================================
 NovaShop - Sistema de E-commerce
 Projeto Integrador Extensionista - ADS 3 (Opcao 2: E-commerce)
==============================================================

Sistema web para gerenciar uma loja virtual: cadastro de produtos,
registro de vendas e consulta das compras realizadas.

Tecnologias:
  - Front-end : React 18 + Vite (pasta frontend/)
  - Back-end  : Python + FastAPI + SQLAlchemy (pasta backend/)
  - Banco     : PostgreSQL (scripts na pasta database/)

--------------------------------------------------------------
 1. PRE-REQUISITOS
--------------------------------------------------------------
  - Python 3.10 ou mais novo      (python --version)
  - Node.js 18 ou mais novo        (node --version)
  - PostgreSQL 14 ou mais novo (com pgAdmin, opcional)

--------------------------------------------------------------
 JEITO RAPIDO (Windows)
--------------------------------------------------------------
  Com Python, Node.js e PostgreSQL instalados:
  1) De dois cliques em  instalar.bat
     (pede a senha do PostgreSQL, cria o banco, instala tudo e
      carrega os dados de exemplo - so precisa fazer uma vez)
  2) De dois cliques em  iniciar.bat
     (abre a API, o site e o navegador em http://localhost:5173)

  Se preferir fazer passo a passo, siga as secoes abaixo.

--------------------------------------------------------------
 2. BANCO DE DADOS
--------------------------------------------------------------
  1) Abra o pgAdmin (ou o psql) e crie o banco:
         CREATE DATABASE ecommerce_ads3;
  2) (Opcional) Rode o script database/schema.sql nesse banco.
     O backend tambem cria as tabelas sozinho quando inicia.

--------------------------------------------------------------
 3. BACK-END (API)  -  PowerShell, a partir da pasta do projeto
--------------------------------------------------------------
  cd backend
  python -m venv .venv
  .\.venv\Scripts\Activate.ps1
  pip install -r requirements.txt
  copy .env.example .env

  -> Abra o arquivo .env e coloque o usuario e a senha do SEU
     PostgreSQL. Exemplo:
     DATABASE_URL=postgresql+psycopg2://postgres:SUASENHA@localhost:5432/ecommerce_ads3

  python seed.py                    (carrega os dados de exemplo)
  uvicorn app.main:app --reload     (inicia a API)

  API rodando em:          http://localhost:8000
  Documentacao da API:     http://localhost:8000/docs

  Deixe esse terminal aberto.

--------------------------------------------------------------
 4. FRONT-END  -  em OUTRO terminal PowerShell
--------------------------------------------------------------
  cd frontend
  npm install
  npm run dev

  Abra no navegador:  http://localhost:5173

--------------------------------------------------------------
 5. COMO USAR (resumo)
--------------------------------------------------------------
  - Painel ............. faturamento, mais vendidos, estoque baixo
  - Produtos ........... cadastrar, editar, buscar e remover produtos
                         (botao "Categorias" gerencia as categorias)
  - Clientes ........... cadastrar clientes e ver as compras de cada um
  - Nova venda ......... escolher cliente e pagamento, clicar nos
                         produtos para montar o carrinho e finalizar
  - Compras realizadas . historico de vendas com filtros por cliente,
                         periodo e status; clique na venda para ver os
                         itens ou cancelar (o estoque e devolvido)

  O passo a passo completo, com prints, esta em documentacao.pdf.

--------------------------------------------------------------
 6. PROBLEMAS COMUNS
--------------------------------------------------------------
  * "Activate.ps1 nao pode ser carregado... execucao de scripts
    foi desabilitada":
        Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
    (responda S e rode o Activate.ps1 de novo)

  * Erro "UnicodeDecodeError" ou "password authentication failed"
    ao rodar seed.py / uvicorn:
        a senha ou o usuario do .env estao errados. Confira os dados
        que voce usa para entrar no pgAdmin.

  * Erro "database ecommerce_ads3 does not exist":
        faltou o passo 2 (CREATE DATABASE).

  * Tela do sistema abre mas mostra "Erro 500" ou nao carrega dados:
        a API (passo 3) nao esta rodando. Ela precisa ficar aberta
        junto com o front-end.

  * Para voltar os dados ao estado inicial de exemplo:
        python seed.py   (dentro de backend, com o venv ativo)
        ATENCAO: apaga os dados atuais.
