import { createContext, useCallback, useContext, useState } from 'react'

const ToastContext = createContext(() => {})

// Mensagens de sucesso/erro que aparecem no canto da tela
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const mostrar = useCallback((texto, tipo = 'sucesso') => {
    const id = Date.now() + Math.random()
    setToasts((atual) => [...atual, { id, texto, tipo }])
    setTimeout(() => setToasts((atual) => atual.filter((t) => t.id !== id)), 4000)
  }, [])

  return (
    <ToastContext.Provider value={mostrar}>
      {children}
      <div className="toasts">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.tipo}`}>
            {t.texto}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
