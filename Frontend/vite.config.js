import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],

  server: {
    proxy: {
      '/api': {
        target: 'https://barfest-backend-production.up.railway.app',
        changeOrigin: true,
      },

      '/ciudades': {
        target: 'https://barfest-backend-production.up.railway.app',
        changeOrigin: true,
      },

      '/auth': {
        target: 'https://barfest-backend-production.up.railway.app',
        changeOrigin: true,
      },

      '/clientes': {
        target: 'https://barfest-backend-production.up.railway.app',
        changeOrigin: true,
      },

      '/solicitudes': {
        target: 'https://barfest-backend-production.up.railway.app',
        changeOrigin: true,
      },

      '/eventos': {
        target: 'https://barfest-backend-production.up.railway.app',
        changeOrigin: true,
      },

      '/paquetes': {
        target: 'https://barfest-backend-production.up.railway.app',
        changeOrigin: true,
      },

      '/tarifas': {
        target: 'https://barfest-backend-production.up.railway.app',
        changeOrigin: true,
      },

      '/cocteles': {
        target: 'https://barfest-backend-production.up.railway.app',
        changeOrigin: true,
      },

      '/categorias': {
        target: 'https://barfest-backend-production.up.railway.app',
        changeOrigin: true,
      },

      '/encuestas': {
        target: 'https://barfest-backend-production.up.railway.app',
        changeOrigin: true,
      },

      '/uploads': {
        target: 'https://barfest-backend-production.up.railway.app',
        changeOrigin: true,
      },
    },
  },
})
