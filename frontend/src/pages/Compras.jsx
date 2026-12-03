import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../api.js'
import { FORMAS_PAGAMENTO, codigoVenda, formatarData, formatarMoeda } from '../format.js'
import { useToast } from '../components/Toast.jsx'

export default function Compras() {
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const [vendas, setVendas] = useState([])
  const [clientes, setClientes] = useState([])
  const [carregando, setCarregando] = useState(true)

  // Os filtros ficam na URL, assim "Ver compras" da tela de clientes ja abre filtrado
  const filtros = {
    cliente_id: params.get('cliente_id') || '',
    data_inicio: params.get('data_inicio') || '',
    data_fim: params.get('data_fim') || '',
    status: params.get('status') || '',
  }

  useEffect(() => {
    api.clientes.listar().then(setClientes).catch(() => {})
  }, [])

  useEffect(() => {
    setCarregando(true)
    api.vendas
      .listar(filtros)
      .then(setVendas)
      .catch((e) => toast(e.message, 'erro'))
      .finally(() => setCarregando(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, toast])

  function mudarFiltro(campo, valor) {
    const novos = { ...filtros, [campo]: valor }
    setParams(Object.fromEntries(Object.entries(novos).filter(([, v]) => v)))
  }

  const concluidas = vendas.filter((v) => v.status === 'concluida')
  const somaPeriodo = concluidas.reduce((s, v) => s + v.total, 0)
  const clienteSelecionado = clientes.find((c) => String(c.id) === filtros.cliente_id)

  return (
    <>
      <header className="pagina-topo">
        <div>
          <h1>Compras realizadas</h1>
          <p className="subtitulo">
            {clienteSelecionado
              ? `Histórico de compras de ${clienteSelecionado.nome}`
              : 'Histórico de todas as vendas da loja'}
          </p>
        </div>
        <Link to="/vendas/nova" className="btn btn-primario">
          + Nova venda
        </Link>
      </header>

      <div className="filtros">
        <select value={filtros.cliente_id} onChange={(e) => mudarFiltro('cliente_id', e.target.value)}>
          <option value="">Todos os clientes</option>
          {clientes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>
        <label className="campo-data">
          De
          <input type="date" value={filtros.data_inicio} onChange={(e) => mudarFiltro('data_inicio', e.target.value)} />
        </label>
        <label className="campo-data">
          Até
          <input type="date" value={filtros.data_fim} onChange={(e) => mudarFiltro('data_fim', e.target.value)} />
        </label>
        <select value={filtros.status} onChange={(e) => mudarFiltro('status', e.target.value)}>
          <option value="">Todos os status</option>
          <option value="concluida">Concluídas</option>
          <option value="cancelada">Canceladas</option>
        </select>
        {Object.values(filtros).some(Boolean) && (
          <button className="btn btn-pequeno" onClick={() => setParams({})}>
            Limpar filtros
          </button>
        )}
      </div>

      <div className="resumo-linha">
        <span>
          <strong>{vendas.length}</strong> venda(s) encontrada(s)
        </span>
        <span>
          Total concluído: <strong>{formatarMoeda(somaPeriodo)}</strong>
        </span>
      </div>

      <div className="painel sem-padding">
        <table className="tabela">
          <thead>
            <tr>
              <th>Venda</th>
              <th>Data</th>
              <th>Cliente</th>
              <th>Pagamento</th>
              <th className="dir">Itens</th>
              <th>Status</th>
              <th className="dir">Total</th>
            </tr>
          </thead>
          <tbody>
            {vendas.map((v) => (
              <tr key={v.id} className={v.status === 'cancelada' ? 'inativo' : ''}>
                <td>
                  <Link to={`/compras/${v.id}`}>{codigoVenda(v.id)}</Link>
                </td>
                <td>{formatarData(v.data)}</td>
                <td>{v.cliente.nome}</td>
                <td>{FORMAS_PAGAMENTO[v.forma_pagamento] || v.forma_pagamento}</td>
                <td className="dir">{v.qtd_itens}</td>
                <td>
                  <span className={`etiqueta ${v.status === 'concluida' ? 'ok' : 'perigo'}`}>
                    {v.status === 'concluida' ? 'Concluída' : 'Cancelada'}
                  </span>
                </td>
                <td className="dir num">{formatarMoeda(v.total)}</td>
              </tr>
            ))}
            {!carregando && vendas.length === 0 && (
              <tr>
                <td colSpan={7} className="vazio">
                  Nenhuma compra encontrada com esses filtros.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}
