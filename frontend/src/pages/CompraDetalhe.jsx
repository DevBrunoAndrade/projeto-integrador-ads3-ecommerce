import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api.js'
import { FORMAS_PAGAMENTO, codigoVenda, formatarData, formatarMoeda } from '../format.js'
import { useToast } from '../components/Toast.jsx'

export default function CompraDetalhe() {
  const { id } = useParams()
  const toast = useToast()
  const [venda, setVenda] = useState(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    api.vendas.buscar(id).then(setVenda).catch((e) => setErro(e.message))
  }, [id])

  async function cancelar() {
    if (!window.confirm('Cancelar esta venda? Os produtos voltarão para o estoque.')) return
    try {
      setVenda(await api.vendas.cancelar(id))
      toast('Venda cancelada e estoque devolvido.')
    } catch (e) {
      toast(e.message, 'erro')
    }
  }

  if (erro) return <p className="alerta-erro">{erro}</p>
  if (!venda) return <p className="carregando">Carregando…</p>

  const concluida = venda.status === 'concluida'

  return (
    <>
      <header className="pagina-topo">
        <div>
          <Link to="/compras" className="voltar">
            ← Compras realizadas
          </Link>
          <h1>
            Venda {codigoVenda(venda.id)}{' '}
            <span className={`etiqueta grande ${concluida ? 'ok' : 'perigo'}`}>
              {concluida ? 'Concluída' : 'Cancelada'}
            </span>
          </h1>
        </div>
        {concluida && (
          <button className="btn btn-perigo" onClick={cancelar}>
            Cancelar venda
          </button>
        )}
      </header>

      <section className="cartoes">
        <div className="cartao">
          <span>Cliente</span>
          <strong className="menor">{venda.cliente.nome}</strong>
          <small>
            <Link to={`/compras?cliente_id=${venda.cliente.id}`}>Ver todas as compras dele(a)</Link>
          </small>
        </div>
        <div className="cartao">
          <span>Data</span>
          <strong className="menor">{formatarData(venda.data)}</strong>
        </div>
        <div className="cartao">
          <span>Pagamento</span>
          <strong className="menor">{FORMAS_PAGAMENTO[venda.forma_pagamento]}</strong>
        </div>
        <div className="cartao destaque">
          <span>Total</span>
          <strong>{formatarMoeda(venda.total)}</strong>
        </div>
      </section>

      <div className="painel sem-padding">
        <table className="tabela">
          <thead>
            <tr>
              <th>Produto</th>
              <th className="dir">Qtd.</th>
              <th className="dir">Preço unitário</th>
              <th className="dir">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {venda.itens.map((i) => (
              <tr key={i.id}>
                <td>{i.produto.nome}</td>
                <td className="dir">{i.quantidade}</td>
                <td className="dir num">{formatarMoeda(i.preco_unitario)}</td>
                <td className="dir num">{formatarMoeda(i.subtotal)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3} className="dir">
                Total
              </td>
              <td className="dir num">
                <strong>{formatarMoeda(venda.total)}</strong>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      {!concluida && (
        <p className="nota">Esta venda foi cancelada: os itens já foram devolvidos ao estoque e ela não entra no faturamento.</p>
      )}
    </>
  )
}
