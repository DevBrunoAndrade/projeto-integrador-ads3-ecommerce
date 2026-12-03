// Camada de comunicacao com o backend. Todas as telas usam estas funcoes.

async function request(caminho, opcoes = {}) {
  const resposta = await fetch(`/api${caminho}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opcoes,
    body: opcoes.body ? JSON.stringify(opcoes.body) : undefined,
  })

  if (resposta.status === 204) return null

  let dados = null
  try {
    dados = await resposta.json()
  } catch {
    // resposta sem corpo JSON
  }

  if (!resposta.ok) {
    throw new Error(mensagemDeErro(dados, resposta.status))
  }
  return dados
}

// Converte o erro da API em uma frase amigavel
function mensagemDeErro(dados, status) {
  if (!dados) return `Erro ${status} ao falar com o servidor.`
  if (typeof dados.detail === 'string') return dados.detail
  if (Array.isArray(dados.detail) && dados.detail.length) {
    const campo = dados.detail[0].loc?.slice(-1)[0]
    const nomes = { email: 'E-mail', nome: 'Nome', preco: 'Preço', estoque: 'Estoque', itens: 'Itens' }
    return `Verifique o campo "${nomes[campo] || campo}".`
  }
  return `Erro ${status} ao falar com o servidor.`
}

function query(params) {
  const limpo = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined),
  )
  const texto = new URLSearchParams(limpo).toString()
  return texto ? `?${texto}` : ''
}

export const api = {
  dashboard: () => request('/dashboard'),

  categorias: {
    listar: () => request('/categorias'),
    criar: (dados) => request('/categorias', { method: 'POST', body: dados }),
    excluir: (id) => request(`/categorias/${id}`, { method: 'DELETE' }),
  },

  produtos: {
    listar: (filtros = {}) => request(`/produtos${query(filtros)}`),
    criar: (dados) => request('/produtos', { method: 'POST', body: dados }),
    atualizar: (id, dados) => request(`/produtos/${id}`, { method: 'PUT', body: dados }),
    remover: (id) => request(`/produtos/${id}`, { method: 'DELETE' }),
  },

  clientes: {
    listar: (filtros = {}) => request(`/clientes${query(filtros)}`),
    criar: (dados) => request('/clientes', { method: 'POST', body: dados }),
    atualizar: (id, dados) => request(`/clientes/${id}`, { method: 'PUT', body: dados }),
    excluir: (id) => request(`/clientes/${id}`, { method: 'DELETE' }),
  },

  vendas: {
    listar: (filtros = {}) => request(`/vendas${query(filtros)}`),
    buscar: (id) => request(`/vendas/${id}`),
    registrar: (dados) => request('/vendas', { method: 'POST', body: dados }),
    cancelar: (id) => request(`/vendas/${id}/cancelar`, { method: 'PATCH' }),
  },
}
