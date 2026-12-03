import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import Dashboard from './pages/Dashboard.jsx'
import Produtos from './pages/Produtos.jsx'
import Clientes from './pages/Clientes.jsx'
import NovaVenda from './pages/NovaVenda.jsx'
import Compras from './pages/Compras.jsx'
import CompraDetalhe from './pages/CompraDetalhe.jsx'

const MENU = [
  { para: '/', texto: 'Painel', icone: '▦' },
  { para: '/produtos', texto: 'Produtos', icone: '▣' },
  { para: '/clientes', texto: 'Clientes', icone: '◉' },
  { para: '/vendas/nova', texto: 'Nova venda', icone: '+' },
  { para: '/compras', texto: 'Compras realizadas', icone: '☰' },
]

export default function App() {
  return (
    <div className="app">
      <aside className="menu-lateral">
        <div className="marca">
          <span className="marca-logo">N</span>
          <div>
            <strong>NovaShop</strong>
            <small>Gestão de e-commerce</small>
          </div>
        </div>
        <nav>
          {MENU.map((item) => (
            <NavLink
              key={item.para}
              to={item.para}
              end={item.para === '/'}
              className={({ isActive }) => `menu-item ${isActive ? 'ativo' : ''}`}
            >
              <span className="menu-icone">{item.icone}</span>
              {item.texto}
            </NavLink>
          ))}
        </nav>
        <footer className="menu-rodape">Projeto Integrador · ADS 3</footer>
      </aside>

      <main className="conteudo">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/produtos" element={<Produtos />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/vendas/nova" element={<NovaVenda />} />
          <Route path="/compras" element={<Compras />} />
          <Route path="/compras/:id" element={<CompraDetalhe />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}
