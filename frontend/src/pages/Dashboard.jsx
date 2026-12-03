import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { codigoVenda, formatarData, formatarMoeda } from '../format.js'

export default function Dashboard() {
  const [dados, setDados] = useState(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    api.dashboard().then(setDados).catch((e) => setErro(e.message))
  }, [])

  if (erro) return <p className="alerta-erro">{erro}</p>
  if (!dados) return <p className="carregando">Carregando painel…</p>

  const maiorQtd = Math.max(1, ...dados.top_produtos.map((p) => p.quantidade))

  return (
    <>
      <header className="pagina-topo">
        <div>
          <h1>Painel</h1>
          <p className="subtitulo">Resumo das vendas e do estoque da loja</p>
        </div>
        <Link to="/vendas/nova" className="btn btn-primario">
          + Registrar venda
        </Link>
      </header>

      <section className="cartoes">
        <div className="cartao destaque">
          <span>Faturamento</span>
          <strong>{formatarMoeda(dados.faturamento_total)}</strong>
          <small>somente vendas concluídas</small>
        </div>
        <div className="cartao">
          <span>Vendas</span>
          <strong>{dados.total_vendas}</strong>
          <small>concluídas</small>
        </div>
        <div className="cartao">
          <span>Ticket médio</span>
          <strong>{formatarMoeda(dados.ticket_medio)}</strong>
          <small>por venda</small>
        </div>
        <div className="cartao">
          <span>Produtos ativos</span>
          <strong>{dados.total_produtos}</strong>
          <small>{dados.total_clientes} clientes cadastrados</small>
        </div>
      </section>

      <section className="grade-2">
        <div className="painel">
          <h2>Mais vendidos</h2>
          {dados.top_produtos.length === 0 && <p className="vazio">Nenhuma venda ainda.</p>}
          <ul className="ranking">
            {dados.top_produtos.map((p) => (
              <li key={p.produto_id}>
                <div className="ranking-linha">
                  <span>{p.nome}</span>
                  <span className="num">
                    {p.quantidade} un · {formatarMoeda(p.faturamento)}
                  </span>
                </div>
                <div className="barra">
                  <div style={{ width: `${(p.quantidade / maiorQtd) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="painel">
          <h2>Estoque baixo <small>(5 unidades ou menos)</small></h2>
          {dados.estoque_baixo.length === 0 && <p className="vazio">Tudo em ordem no estoque.</p>}
          <table className="tabela compacta">
            <tbody>
              {dados.estoque_baixo.map((p) => (
                <tr key={p.id}>
                  <td>{p.nome}</td>
                  <td className="dir">
                    <span className={`etiqueta ${p.estoque === 0 ? 'perigo' : 'aviso'}`}>
                      {p.estoque} un
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="painel">
        <div className="painel-topo">
          <h2>Últimas vendas</h2>
          <Link to="/compras">Ver todas →</Link>
        </div>
        <table className="tabela">
          <thead>
            <tr>
              <th>Venda</th>
              <th>Data</th>
              <th>Cliente</th>
              <th>Status</th>
              <th className="dir">Total</th>
            </tr>
          </thead>
          <tbody>
            {dados.ultimas_vendas.map((v) => (
              <tr key={v.id}>
                <td>
                  <Link to={`/compras/${v.id}`}>{codigoVenda(v.id)}</Link>
                </td>
                <td>{formatarData(v.data)}</td>
                <td>{v.cliente.nome}</td>
                <td>
                  <span className={`etiqueta ${v.status === 'concluida' ? 'ok' : 'perigo'}`}>
                    {v.status === 'concluida' ? 'Concluída' : 'Cancelada'}
                  </span>
                </td>
                <td className="dir num">{formatarMoeda(v.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  )
}
