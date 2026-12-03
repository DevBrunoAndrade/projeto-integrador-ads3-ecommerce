import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api.js'
import { FORMAS_PAGAMENTO, formatarMoeda } from '../format.js'
import { useToast } from '../components/Toast.jsx'

export default function NovaVenda() {
  const toast = useToast()
  const navegar = useNavigate()
  const [clientes, setClientes] = useState([])
  const [produtos, setProdutos] = useState([])
  const [clienteId, setClienteId] = useState('')
  const [pagamento, setPagamento] = useState('pix')
  const [busca, setBusca] = useState('')
  const [carrinho, setCarrinho] = useState([]) // [{ produto, quantidade }]
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    Promise.all([api.clientes.listar(), api.produtos.listar()])
      .then(([c, p]) => {
        setClientes(c)
        setProdutos(p)
      })
      .catch((e) => toast(e.message, 'erro'))
  }, [toast])

  const produtosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    return produtos.filter((p) => !termo || p.nome.toLowerCase().includes(termo))
  }, [produtos, busca])

  const qtdNoCarrinho = (id) => carrinho.find((i) => i.produto.id === id)?.quantidade || 0

  function adicionar(produto) {
    if (qtdNoCarrinho(produto.id) >= produto.estoque) {
      return toast(`Só há ${produto.estoque} unidade(s) de "${produto.nome}" em estoque.`, 'erro')
    }
    setCarrinho((atual) => {
      const existe = atual.find((i) => i.produto.id === produto.id)
      if (existe) {
        return atual.map((i) => (i.produto.id === produto.id ? { ...i, quantidade: i.quantidade + 1 } : i))
      }
      return [...atual, { produto, quantidade: 1 }]
    })
  }

  function alterarQuantidade(produtoId, valor) {
    const quantidade = Math.max(1, Math.floor(Number(valor) || 1))
    setCarrinho((atual) =>
      atual.map((i) =>
        i.produto.id === produtoId ? { ...i, quantidade: Math.min(quantidade, i.produto.estoque) } : i,
      ),
    )
  }

  const remover = (produtoId) => setCarrinho((atual) => atual.filter((i) => i.produto.id !== produtoId))

  const total = carrinho.reduce((soma, i) => soma + i.produto.preco * i.quantidade, 0)
  const unidades = carrinho.reduce((soma, i) => soma + i.quantidade, 0)

  async function finalizar() {
    if (!clienteId) return toast('Selecione o cliente.', 'erro')
    if (carrinho.length === 0) return toast('Adicione pelo menos um produto.', 'erro')
    setEnviando(true)
    try {
      const venda = await api.vendas.registrar({
        cliente_id: Number(clienteId),
        forma_pagamento: pagamento,
        itens: carrinho.map((i) => ({ produto_id: i.produto.id, quantidade: i.quantidade })),
      })
      toast('Venda registrada com sucesso!')
      navegar(`/compras/${venda.id}`)
    } catch (erro) {
      toast(erro.message, 'erro')
      setEnviando(false)
    }
  }

  return (
    <>
      <header className="pagina-topo">
        <div>
          <h1>Nova venda</h1>
          <p className="subtitulo">Escolha o cliente, adicione os produtos e finalize</p>
        </div>
      </header>

      <div className="venda-grade">
        <section className="painel">
          <h2>Produtos disponíveis</h2>
          <input
            className="campo-busca"
            placeholder="Buscar produto…"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
          <div className="catalogo">
            {produtosFiltrados.map((p) => {
              const restante = p.estoque - qtdNoCarrinho(p.id)
              return (
                <button
                  key={p.id}
                  className="item-catalogo"
                  onClick={() => adicionar(p)}
                  disabled={restante <= 0}
                >
                  <span className="item-categoria">{p.categoria?.nome || 'Sem categoria'}</span>
                  <strong>{p.nome}</strong>
                  <span className="item-rodape">
                    <span className="num">{formatarMoeda(p.preco)}</span>
                    <span className={restante <= 0 ? 'texto-perigo' : 'texto-fraco'}>
                      {restante <= 0 ? 'Esgotado' : `${restante} em estoque`}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <aside className="painel carrinho">
          <h2>Resumo da venda</h2>
          <label>
            Cliente *
            <select value={clienteId} onChange={(e) => setClienteId(e.target.value)}>
              <option value="">Selecione…</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
          </label>
          <label>
            Forma de pagamento
            <select value={pagamento} onChange={(e) => setPagamento(e.target.value)}>
              {Object.entries(FORMAS_PAGAMENTO).map(([valor, texto]) => (
                <option key={valor} value={valor}>
                  {texto}
                </option>
              ))}
            </select>
          </label>

          <div className="carrinho-itens">
            {carrinho.length === 0 && <p className="vazio">Clique em um produto para adicionar.</p>}
            {carrinho.map((i) => (
              <div key={i.produto.id} className="carrinho-item">
                <div>
                  <strong>{i.produto.nome}</strong>
                  <div className="texto-fraco">{formatarMoeda(i.produto.preco)} cada</div>
                </div>
                <input
                  type="number"
                  min={1}
                  max={i.produto.estoque}
                  value={i.quantidade}
                  onChange={(e) => alterarQuantidade(i.produto.id, e.target.value)}
                  aria-label={`Quantidade de ${i.produto.nome}`}
                />
                <span className="num">{formatarMoeda(i.produto.preco * i.quantidade)}</span>
                <button className="btn-icone" onClick={() => remover(i.produto.id)} aria-label="Remover">
                  ✕
                </button>
              </div>
            ))}
          </div>

          <div className="carrinho-total">
            <span>
              Total <small>({unidades} {unidades === 1 ? 'item' : 'itens'})</small>
            </span>
            <strong>{formatarMoeda(total)}</strong>
          </div>
          <button className="btn btn-primario btn-bloco" onClick={finalizar} disabled={enviando}>
            {enviando ? 'Registrando…' : 'Finalizar venda'}
          </button>
        </aside>
      </div>
    </>
  )
}
