import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'
import { formatarMoeda } from '../format.js'
import Modal from '../components/Modal.jsx'
import { useToast } from '../components/Toast.jsx'

const VAZIO = { nome: '', descricao: '', preco: '', estoque: '', categoria_id: '', ativo: true }

export default function Produtos() {
  const toast = useToast()
  const [produtos, setProdutos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [filtros, setFiltros] = useState({ busca: '', categoria_id: '', incluir_inativos: false })
  const [form, setForm] = useState(null) // null = modal fechado
  const [modalCategorias, setModalCategorias] = useState(false)
  const [novaCategoria, setNovaCategoria] = useState('')
  const [salvando, setSalvando] = useState(false)

  const carregar = useCallback(() => {
    api.produtos
      .listar({ ...filtros, incluir_inativos: filtros.incluir_inativos || '' })
      .then(setProdutos)
      .catch((e) => toast(e.message, 'erro'))
  }, [filtros, toast])

  const carregarCategorias = useCallback(() => {
    api.categorias.listar().then(setCategorias).catch((e) => toast(e.message, 'erro'))
  }, [toast])

  useEffect(() => {
    const t = setTimeout(carregar, 250) // espera o usuario parar de digitar
    return () => clearTimeout(t)
  }, [carregar])

  useEffect(carregarCategorias, [carregarCategorias])

  const abrirNovo = () => setForm({ ...VAZIO })
  const abrirEdicao = (p) =>
    setForm({
      id: p.id,
      nome: p.nome,
      descricao: p.descricao || '',
      preco: String(p.preco),
      estoque: String(p.estoque),
      categoria_id: p.categoria_id ?? '',
      ativo: p.ativo,
    })

  async function salvar(e) {
    e.preventDefault()
    const preco = Number(String(form.preco).replace(',', '.'))
    const estoque = Number(form.estoque)
    if (Number.isNaN(preco) || preco < 0) return toast('Informe um preço válido.', 'erro')
    if (!Number.isInteger(estoque) || estoque < 0) return toast('O estoque deve ser um número inteiro.', 'erro')

    const dados = {
      nome: form.nome,
      descricao: form.descricao || null,
      preco,
      estoque,
      categoria_id: form.categoria_id === '' ? null : Number(form.categoria_id),
      ativo: form.ativo,
    }
    setSalvando(true)
    try {
      if (form.id) {
        await api.produtos.atualizar(form.id, dados)
        toast('Produto atualizado!')
      } else {
        await api.produtos.criar(dados)
        toast('Produto cadastrado!')
      }
      setForm(null)
      carregar()
    } catch (erro) {
      toast(erro.message, 'erro')
    } finally {
      setSalvando(false)
    }
  }

  async function remover(p) {
    if (!window.confirm(`Remover o produto "${p.nome}"?`)) return
    try {
      const { resultado } = await api.produtos.remover(p.id)
      toast(
        resultado === 'inativado'
          ? 'O produto já tem vendas, então foi inativado (o histórico foi mantido).'
          : 'Produto excluído.',
      )
      carregar()
    } catch (erro) {
      toast(erro.message, 'erro')
    }
  }

  async function criarCategoria(e) {
    e.preventDefault()
    if (!novaCategoria.trim()) return
    try {
      await api.categorias.criar({ nome: novaCategoria })
      setNovaCategoria('')
      toast('Categoria criada!')
      carregarCategorias()
    } catch (erro) {
      toast(erro.message, 'erro')
    }
  }

  async function excluirCategoria(c) {
    if (!window.confirm(`Excluir a categoria "${c.nome}"? Os produtos dela ficarão sem categoria.`)) return
    try {
      await api.categorias.excluir(c.id)
      toast('Categoria excluída.')
      carregarCategorias()
      carregar()
    } catch (erro) {
      toast(erro.message, 'erro')
    }
  }

  return (
    <>
      <header className="pagina-topo">
        <div>
          <h1>Produtos</h1>
          <p className="subtitulo">Cadastro de produtos, preços e estoque</p>
        </div>
        <div className="acoes">
          <button className="btn" onClick={() => setModalCategorias(true)}>
            Categorias
          </button>
          <button className="btn btn-primario" onClick={abrirNovo}>
            + Novo produto
          </button>
        </div>
      </header>

      <div className="filtros">
        <input
          placeholder="Buscar por nome ou descrição…"
          value={filtros.busca}
          onChange={(e) => setFiltros({ ...filtros, busca: e.target.value })}
        />
        <select
          value={filtros.categoria_id}
          onChange={(e) => setFiltros({ ...filtros, categoria_id: e.target.value })}
        >
          <option value="">Todas as categorias</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>
        <label className="check">
          <input
            type="checkbox"
            checked={filtros.incluir_inativos}
            onChange={(e) => setFiltros({ ...filtros, incluir_inativos: e.target.checked })}
          />
          Mostrar inativos
        </label>
      </div>

      <div className="painel sem-padding">
        <table className="tabela">
          <thead>
            <tr>
              <th>Produto</th>
              <th>Categoria</th>
              <th className="dir">Preço</th>
              <th className="dir">Estoque</th>
              <th className="dir">Ações</th>
            </tr>
          </thead>
          <tbody>
            {produtos.map((p) => (
              <tr key={p.id} className={p.ativo ? '' : 'inativo'}>
                <td>
                  <strong>{p.nome}</strong>
                  {!p.ativo && <span className="etiqueta neutra">Inativo</span>}
                  {p.descricao && <div className="texto-fraco">{p.descricao}</div>}
                </td>
                <td>{p.categoria?.nome || <span className="texto-fraco">—</span>}</td>
                <td className="dir num">{formatarMoeda(p.preco)}</td>
                <td className="dir">
                  <span className={`etiqueta ${p.estoque === 0 ? 'perigo' : p.estoque <= 5 ? 'aviso' : 'ok'}`}>
                    {p.estoque} un
                  </span>
                </td>
                <td className="dir acoes-linha">
                  <button className="btn btn-pequeno" onClick={() => abrirEdicao(p)}>
                    Editar
                  </button>
                  {p.ativo && (
                    <button className="btn btn-pequeno btn-perigo" onClick={() => remover(p)}>
                      Remover
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {produtos.length === 0 && (
              <tr>
                <td colSpan={5} className="vazio">
                  Nenhum produto encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {form && (
        <Modal titulo={form.id ? 'Editar produto' : 'Novo produto'} aoFechar={() => setForm(null)}>
          <form onSubmit={salvar} className="formulario">
            <label>
              Nome *
              <input
                required
                minLength={2}
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                autoFocus
              />
            </label>
            <label>
              Descrição
              <textarea
                rows={3}
                value={form.descricao}
                onChange={(e) => setForm({ ...form, descricao: e.target.value })}
              />
            </label>
            <div className="linha-2">
              <label>
                Preço (R$) *
                <input
                  required
                  inputMode="decimal"
                  placeholder="0,00"
                  value={form.preco}
                  onChange={(e) => setForm({ ...form, preco: e.target.value })}
                />
              </label>
              <label>
                Estoque *
                <input
                  required
                  type="number"
                  min={0}
                  step={1}
                  value={form.estoque}
                  onChange={(e) => setForm({ ...form, estoque: e.target.value })}
                />
              </label>
            </div>
            <label>
              Categoria
              <select
                value={form.categoria_id}
                onChange={(e) => setForm({ ...form, categoria_id: e.target.value })}
              >
                <option value="">Sem categoria</option>
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </select>
            </label>
            {form.id && (
              <label className="check">
                <input
                  type="checkbox"
                  checked={form.ativo}
                  onChange={(e) => setForm({ ...form, ativo: e.target.checked })}
                />
                Produto ativo (aparece para venda)
              </label>
            )}
            <div className="modal-acoes">
              <button type="button" className="btn" onClick={() => setForm(null)}>
                Cancelar
              </button>
              <button className="btn btn-primario" disabled={salvando}>
                {salvando ? 'Salvando…' : 'Salvar'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modalCategorias && (
        <Modal titulo="Categorias" aoFechar={() => setModalCategorias(false)}>
          <form onSubmit={criarCategoria} className="linha-form">
            <input
              placeholder="Nova categoria"
              value={novaCategoria}
              onChange={(e) => setNovaCategoria(e.target.value)}
            />
            <button className="btn btn-primario">Adicionar</button>
          </form>
          <ul className="lista-simples">
            {categorias.map((c) => (
              <li key={c.id}>
                {c.nome}
                <button className="btn-icone" onClick={() => excluirCategoria(c)} aria-label="Excluir">
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </Modal>
      )}
    </>
  )
}
