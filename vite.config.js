import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import contactHandler from './api/contact.js'

const MAX_DEV_CONTACT_BODY_BYTES = 64 * 1024

class PayloadTooLargeError extends Error {}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let data = ''
    let totalBytes = 0
    req.on('data', (chunk) => {
      totalBytes += chunk.length
      if (totalBytes > MAX_DEV_CONTACT_BODY_BYTES) {
        reject(new PayloadTooLargeError('Request body too large'))
        req.destroy()
        return
      }
      data += chunk
    })
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {})
      } catch (error) {
        reject(error)
      }
    })
    req.on('error', reject)
  })
}

function setDevCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
}

function contactDevApiPlugin() {
  const handler = async (req, res, next) => {
    const pathname = new URL(req.url || '/', 'http://localhost').pathname
    if (pathname !== '/api/contact') return next()

    setDevCorsHeaders(res)

    if (req.method === 'OPTIONS') {
      res.statusCode = 200
      res.setHeader('Allow', 'POST, OPTIONS')
      res.end()
      return
    }
    if (req.method !== 'POST') {
      res.statusCode = 405
      res.setHeader('Allow', 'POST, OPTIONS')
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ success: false, message: 'Method not allowed' }))
      return
    }

    try {
      const payload = await readJsonBody(req)
      req.body = payload
      res.status = (code) => {
        res.statusCode = code
        return res
      }
      res.json = (data) => {
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(data))
        return res
      }
      return await contactHandler(req, res)
    } catch (error) {
      if (error instanceof PayloadTooLargeError) {
        res.statusCode = 413
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ success: false, message: 'Request body too large.' }))
        return
      }
      res.statusCode = 500
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ success: false, message: error.message || 'Local contact proxy failed.' }))
    }
  }

  return {
    name: 'contact-dev-api',
    configureServer(server) {
      server.middlewares.use(handler)
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler)
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), contactDevApiPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-sanity': ['@sanity/client', '@sanity/image-url'],
          'vendor-motion': ['framer-motion'],
          'vendor-animation': ['gsap', 'lenis'],
        },
      },
    },
  },
})
