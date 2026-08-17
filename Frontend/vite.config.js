import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const API_TARGET = env.VITE_API_URL || 'http://https://barfest-gcwt.vercel.app'

  return {
  plugins: [react()],

  server: {
    proxy: {
      '/api': {
        target: API_TARGET,
        changeOrigin: true,
      },

      '/auth': {
        target: API_TARGET,
        changeOrigin: true,
      },

      '/clientes': {
        target: API_TARGET,
        changeOrigin: true,
      },

      '/solicitudes': {
        target: API_TARGET,
        changeOrigin: true,
      },

      '/eventos': {
        target: API_TARGET,
        changeOrigin: true,
      },

      '/paquetes': {
        target: API_TARGET,
        changeOrigin: true,
      },

      '/tarifas': {
        target: API_TARGET,
        changeOrigin: true,
      },

      '/cocteles': {
        target: API_TARGET,
        changeOrigin: true,
      },

      '/categorias': {
        target: API_TARGET,
        changeOrigin: true,
      },

      '/encuestas': {
        target: API_TARGET,
        changeOrigin: true,
      },

      '/uploads': {
        target: API_TARGET,
        changeOrigin: true,
      },

      '/cotizador': {
        target: API_TARGET,
        changeOrigin: true,
      },
    },
  },
  }
})
