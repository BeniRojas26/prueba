import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      // Agrega este bloque para redirigir las peticiones de ciudades:
      '/ciudades': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/auth': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/clientes': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/solicitudes': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/eventos': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/paquetes': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/tarifas': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/cocteles': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/categorias': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/encuestas': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/admin': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
})