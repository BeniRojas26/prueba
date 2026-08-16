import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const API_TARGET = 'https://barfest-gcwt.vercel.app'

export default defineConfig({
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
})
