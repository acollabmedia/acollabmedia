import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = fileURLToPath(new URL('.', import.meta.url))
const appPublicDir = path.resolve(rootDir, 'public')

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return
  fs.mkdirSync(dest, { recursive: true })
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name)
    const to = path.join(dest, entry.name)
    if (entry.isDirectory()) copyDir(from, to)
    else fs.copyFileSync(from, to)
  }
}

const mimeTypes = {
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.mp4': 'video/mp4',
}

// Serves/copies react-app/public alongside the shared ../assets public directory.
function appPublicPlugin() {
  return {
    name: 'app-public-dir',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url) return next()
        const pathname = decodeURIComponent(req.url.split('?')[0])
        const filePath = path.join(appPublicDir, pathname)
        if (!filePath.startsWith(appPublicDir + path.sep)) return next()
        if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) return next()
        const ext = path.extname(filePath).toLowerCase()
        res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream')
        fs.createReadStream(filePath).pipe(res)
      })
    },
    writeBundle(options) {
      copyDir(appPublicDir, options.dir || path.resolve(rootDir, 'dist'))
    },
  }
}

export default defineConfig({
  plugins: [react(), appPublicPlugin()],
  // Serve only the shared static assets directory.
  publicDir: path.resolve(rootDir, '../assets'),
  server: {
    // host: '192.168.1.8', // Explicitly expose the server on this IP
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5055',
        changeOrigin: true,
      },
    },
  },
})
