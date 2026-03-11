import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  // server: {
  //   proxy: {
  //     // Proxy requests starting with '/api'
  //     '/api': {
  //       target: 'http://localhost:3000/api/v1', // The URL of your external API
  //       changeOrigin: true, // Needed for virtual hosted sites
  //       // rewrite: (path) => path.replace(/^\/api/, ''), // Rewrite the path to remove '/api' prefix
  //       // secure: false, // Use if the target uses self-signed certificates
  //     },
  //   },
  // },
})
