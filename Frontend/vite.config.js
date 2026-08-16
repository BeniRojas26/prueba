import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],

  server: {
    proxy: {
      '/api': {
        target: 'https://barfest-gcwt.vercel.app/',
        changeOrigin: true,
      },

      '/ciudades': {
        target: 'https://barfest-gcwt.vercel.app/',
        changeOrigin: true,
      },

      '/auth': {
        target: 'https://barfest-gcwt.vercel.app/',
        changeOrigin: true,
      },

      '/clientes': {
        target: 'https://barfest-gcwt.vercel.app/',
        changeOrigin: true,
      },

      '/solicitudes': {
        target: 'https://barfest-gcwt.vercel.app/',
        changeOrigin: true,
      },

      '/eventos': {
        target: 'https://barfest-gcwt.vercel.app/',
        changeOrigin: true,
      },

      '/paquetes': {
        target: 'https://barfest-gcwt.vercel.app/',
        changeOrigin: true,
      },

      '/tarifas': {
        target: 'https://barfest-gcwt.vercel.app/',
        changeOrigin: true,
      },

      '/cocteles': {
        target: 'https://barfest-gcwt.vercel.app/',
        changeOrigin: true,
      },

      '/categorias': {
        target: 'https://barfest-gcwt.vercel.app/',
        changeOrigin: true,
      },

      '/encuestas': {
        target: 'https://barfest-gcwt.vercel.app/',
        changeOrigin: true,
      },

      '/uploads': {
        target: 'https://barfest-gcwt.vercel.app/',
        changeOrigin: true,
      },
    },
  },
})
