-- =============================================================
-- NovaShop - dados de exemplo
-- ATENCAO: apaga todos os dados atuais e recarrega os exemplos.
-- Rode DEPOIS do schema.sql (ou depois de iniciar o backend uma vez).
-- =============================================================

TRUNCATE itens_venda, vendas, produtos, categorias, clientes RESTART IDENTITY CASCADE;

INSERT INTO categorias (nome) VALUES
    ('Eletrônicos'),   -- 1
    ('Informática'),   -- 2
    ('Casa'),          -- 3
    ('Livros'),        -- 4
    ('Esportes');      -- 5

-- O estoque abaixo ja considera as vendas de exemplo
INSERT INTO produtos (nome, descricao, preco, estoque, categoria_id) VALUES
    ('Fone Bluetooth Pulse',     'Fone sem fio com cancelamento de ruído e 30h de bateria', 249.90, 18, 1), -- 1
    ('Smartwatch Fit 2',         'Monitor cardíaco, GPS e resistência à água',              599.00,  4, 1), -- 2
    ('Caixa de Som Boom Mini',   'Caixa portátil 10W à prova d''água',                       179.90, 25, 1), -- 3
    ('Teclado Mecânico K70',     'Switch blue, ABNT2, iluminação RGB',                      329.90, 12, 2), -- 4
    ('Mouse Gamer Viper',        '16.000 DPI, 6 botões programáveis',                        149.90, 30, 2), -- 5
    ('Monitor 24" Full HD',      'Painel IPS 75Hz com HDMI e DisplayPort',                   899.00,  3, 2), -- 6
    ('SSD NVMe 1TB',             'Leitura de até 3.500 MB/s',                                429.00, 15, 2), -- 7
    ('Cafeteira Expresso Duo',   '15 bar, reservatório de 1,2 L',                             699.90,  7, 3), -- 8
    ('Jogo de Panelas Inox',     '5 peças com fundo triplo',                                 389.00,  2, 3), -- 9
    ('Código Limpo',             'Livro de Robert C. Martin sobre boas práticas',             94.90, 20, 4), -- 10
    ('Python Fluente',           'Livro de Luciano Ramalho, 2ª edição',                      189.90,  9, 4), -- 11
    ('Bola de Futebol Pro',      'Bola oficial tamanho 5, costurada à mão',                  159.90, 14, 5); -- 12

INSERT INTO clientes (nome, email, cpf, telefone) VALUES
    ('Ana Souza',        'ana.souza@email.com',      '123.456.789-01', '(14) 99811-2233'), -- 1
    ('Carlos Lima',      'carlos.lima@email.com',    '234.567.890-12', '(14) 99722-3344'), -- 2
    ('Mariana Oliveira', 'mariana.oli@email.com',    '345.678.901-23', '(14) 99633-4455'), -- 3
    ('João Pereira',     'joao.pereira@email.com',   '456.789.012-34', '(14) 99544-5566'), -- 4
    ('Fernanda Costa',   'fernanda.costa@email.com', '567.890.123-45', '(11) 98455-6677'); -- 5

INSERT INTO vendas (cliente_id, data, forma_pagamento, status) VALUES
    (1, NOW() - INTERVAL '20 days', 'pix',            'concluida'), -- 1
    (2, NOW() - INTERVAL '15 days', 'cartao_credito', 'concluida'), -- 2
    (3, NOW() - INTERVAL '11 days', 'boleto',         'concluida'), -- 3
    (1, NOW() - INTERVAL '8 days',  'cartao_credito', 'concluida'), -- 4
    (4, NOW() - INTERVAL '6 days',  'pix',            'cancelada'), -- 5
    (5, NOW() - INTERVAL '3 days',  'cartao_debito',  'concluida'), -- 6
    (2, NOW() - INTERVAL '1 day',   'pix',            'concluida'); -- 7

-- Itens: o preco unitario e copiado do produto no momento da venda
INSERT INTO itens_venda (venda_id, produto_id, quantidade, preco_unitario, subtotal)
SELECT v.venda_id, p.id, v.qtd, p.preco, p.preco * v.qtd
FROM (VALUES
    (1, 1, 1), (1, 10, 2),
    (2, 4, 1), (2, 5, 1),
    (3, 6, 1),
    (4, 2, 1), (4, 3, 2),
    (5, 8, 1),
    (6, 11, 1), (6, 10, 1), (6, 12, 2),
    (7, 7, 2), (7, 5, 1)
) AS v (venda_id, produto_id, qtd)
JOIN produtos p ON p.id = v.produto_id;

-- Total de cada venda = soma dos subtotais
UPDATE vendas v
SET total = (SELECT COALESCE(SUM(i.subtotal), 0) FROM itens_venda i WHERE i.venda_id = v.id);
