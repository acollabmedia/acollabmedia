import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'

const rootDir = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  plugins: [react()],
  // Serve only the shared static assets directory.
  publicDir: path.resolve(rootDir, '../assets'),
  server: {
    // host: '192.168.1.8', // Explicitly expose the server on this IP
    port: 5173,
  }
})
