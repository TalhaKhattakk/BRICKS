import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The website always calls /api on its own address, which keeps the login cookie first-party.
// Locally Vite forwards those calls to the backend; in production the host does.
const proxy = {
  '/api': process.env.API_URL || 'http://127.0.0.1:5000',
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: { proxy },
  preview: { proxy },
})
