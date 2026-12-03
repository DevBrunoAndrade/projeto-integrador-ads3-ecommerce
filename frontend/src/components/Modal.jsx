import { useEffect } from 'react'

export default function Modal({ titulo, aoFechar, children, largo = false }) {
  useEffect(() => {
    const fecharComEsc = (e) => e.key === 'Escape' && aoFechar()
    window.addEventListener('keydown', fecharComEsc)
    return () => window.removeEventListener('keydown', fecharComEsc)
  }, [aoFechar])

  return (
    <div className="modal-fundo" onMouseDown={aoFechar}>
      <div
        className={`modal ${largo ? 'modal-largo' : ''}`}
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="modal-topo">
          <h2>{titulo}</h2>
          <button className="btn-icone" onClick={aoFechar} aria-label="Fechar">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
