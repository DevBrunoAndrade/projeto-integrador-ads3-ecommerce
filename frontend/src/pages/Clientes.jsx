import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import Modal from '../components/Modal.jsx'
import { useToast } from '../components/Toast.jsx'

const VAZIO = { nome: '', email: '', cpf: '', telefone: '' }

// Mascara simples: 12345678901 -> 123.456.789-01
function mascaraCpf(valor) {
  return valor
    .replace(/\D/g, '')
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

export default function Clientes() {
  const toast = useToast()
  const [clientes, setClientes] = useState([])
  const [busca, setBusca] = useState('')
  const [form, setForm] = useState(null)
  const [salvando, setSalvando] = useState(false)

  const carregar = useCallback(() => {
    api.clientes.listar({ busca }).then(setClientes).catch((e) => toast(e.message, 'erro'))
  }, [busca, toast])

  useEffect(() => {
    const t = setTimeout(carregar, 250)
    return () => clearTimeout(t)
  }, [carregar])

  async function salvar(e) {
    e.preventDefault()
    if (form.cpf && form.cpf.length !== 14) return toast('CPF incompleto.', 'erro')
    setSalvando(true)
    const { id, ...dados } = form
    try {
      if (id) {
        await api.clientes.atualizar(id, dados)
        toast('Cliente atualizado!')
      } else {
        await api.clientes.criar(dados)
        toast('Cliente cadastrado!')
      }
      setForm(null)
      carregar()
    } catch (erro) {
      toast(erro.message, 'erro')
    } finally {
      setSalvando(false)
    }
  }

  async function excluir(c) {
    if (!window.confirm(`Excluir o cliente "${c.nome}"?`)) return
    try {
      await api.clientes.excluir(c.id)
      toast('Cliente excluído.')
      carregar()
    } catch (erro) {
      toast(erro.message, 'erro')
    }
  }

  return (
    <>
      <header className="pagina-topo">
        <div>
          <h1>Clientes</h1>
          <p className="subtitulo">Quem compra na loja</p>
        </div>
        <button className="btn btn-primario" onClick={() => setForm({ ...VAZIO })}>
          + Novo cliente
        </button>
      </header>

      <div className="filtros">
        <input
          placeholder="Buscar por nome, e-mail ou CPF…"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
      </div>

      <div className="painel sem-padding">
        <table className="tabela">
          <thead>
            <tr>
              <th>Nome</th>
              <th>E-mail</th>
              <th>CPF</th>
              <th>Telefone</th>
              <th className="dir">Ações</th>
            </tr>
          </thead>
          <tbody>
            {clientes.map((c) => (
              <tr key={c.id}>
                <td>
                  <strong>{c.nome}</strong>
                </td>
                <td>{c.email}</td>
                <td>{c.cpf || <span className="texto-fraco">—</span>}</td>
                <td>{c.telefone || <span className="texto-fraco">—</span>}</td>
                <td className="dir acoes-linha">
                  <Link className="btn btn-pequeno" to={`/compras?cliente_id=${c.id}`}>
                    Ver compras
                  </Link>
                  <button
                    className="btn btn-pequeno"
                    onClick={() =>
                      setForm({ id: c.id, nome: c.nome, email: c.email, cpf: c.cpf || '', telefone: c.telefone || '' })
                    }
                  >
                    Editar
                  </button>
                  <button className="btn btn-pequeno btn-perigo" onClick={() => excluir(c)}>
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
            {clientes.length === 0 && (
              <tr>
                <td colSpan={5} className="vazio">
                  Nenhum cliente encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {form && (
        <Modal titulo={form.id ? 'Editar cliente' : 'Novo cliente'} aoFechar={() => setForm(null)}>
          <form onSubmit={salvar} className="formulario">
            <label>
              Nome completo *
              <input
                required
                minLength={3}
                autoFocus
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
              />
            </label>
            <label>
              E-mail *
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </label>
            <div className="linha-2">
              <label>
                CPF
                <input
                  placeholder="000.000.000-00"
                  value={form.cpf}
                  onChange={(e) => setForm({ ...form, cpf: mascaraCpf(e.target.value) })}
                />
              </label>
              <label>
                Telefone
                <input
                  placeholder="(14) 99999-9999"
                  value={form.telefone}
                  onChange={(e) => setForm({ ...form, telefone: e.target.value })}
                />
              </label>
            </div>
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
    </>
  )
}
