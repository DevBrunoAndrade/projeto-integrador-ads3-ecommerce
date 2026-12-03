import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// O proxy repassa tudo que comeca com /api para o backend FastAPI (porta 8000),
// assim o front nao precisa saber o endereco da API.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://127.0.0.1:8000',
    },
  },
})
