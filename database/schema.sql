-- =============================================================
-- NovaShop - Projeto Integrador ADS 3
-- Script de criacao do banco (PostgreSQL)
--
-- Como usar:
--   1) Crie o banco:   CREATE DATABASE ecommerce_ads3;
--   2) Conecte nele e rode este arquivo (pgAdmin > Query Tool, ou psql)
-- Obs.: o backend tambem cria estas tabelas sozinho ao iniciar,
--       entao este script e opcional.
-- =============================================================

CREATE TABLE IF NOT EXISTS categorias (
    id      SERIAL PRIMARY KEY,
    nome    VARCHAR(60) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS produtos (
    id            SERIAL PRIMARY KEY,
    nome          VARCHAR(120)   NOT NULL,
    descricao     TEXT,
    preco         NUMERIC(10, 2) NOT NULL,
    estoque       INTEGER        NOT NULL DEFAULT 0,
    categoria_id  INTEGER REFERENCES categorias (id) ON DELETE SET NULL,
    ativo         BOOLEAN        NOT NULL DEFAULT TRUE,
    criado_em     TIMESTAMP      NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_produtos_preco   CHECK (preco >= 0),
    CONSTRAINT ck_produtos_estoque CHECK (estoque >= 0)
);

CREATE TABLE IF NOT EXISTS clientes (
    id         SERIAL PRIMARY KEY,
    nome       VARCHAR(120) NOT NULL,
    email      VARCHAR(120) NOT NULL UNIQUE,
    cpf        VARCHAR(14) UNIQUE,
    telefone   VARCHAR(20),
    criado_em  TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS vendas (
    id               SERIAL PRIMARY KEY,
    cliente_id       INTEGER NOT NULL REFERENCES clientes (id) ON DELETE RESTRICT,
    data             TIMESTAMP      NOT NULL DEFAULT NOW(),
    forma_pagamento  VARCHAR(20)    NOT NULL,
    status           VARCHAR(20)    NOT NULL DEFAULT 'concluida',
    total            NUMERIC(10, 2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS itens_venda (
    id              SERIAL PRIMARY KEY,
    venda_id        INTEGER NOT NULL REFERENCES vendas (id) ON DELETE CASCADE,
    produto_id      INTEGER NOT NULL REFERENCES produtos (id) ON DELETE RESTRICT,
    quantidade      INTEGER        NOT NULL,
    preco_unitario  NUMERIC(10, 2) NOT NULL,
    subtotal        NUMERIC(10, 2) NOT NULL,
    CONSTRAINT ck_itens_quantidade CHECK (quantidade > 0)
);

-- Indices para as consultas mais usadas (historico de compras)
CREATE INDEX IF NOT EXISTS ix_vendas_cliente   ON vendas (cliente_id);
CREATE INDEX IF NOT EXISTS ix_vendas_data      ON vendas (data);
CREATE INDEX IF NOT EXISTS ix_itens_venda      ON itens_venda (venda_id);
CREATE INDEX IF NOT EXISTS ix_produtos_categ   ON produtos (categoria_id);
