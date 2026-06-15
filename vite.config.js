import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Dev-only middleware mirroring api/quote.js (the Vercel serverless function),
// since ZenQuotes doesn't send CORS headers for direct browser requests.
function quoteApiPlugin() {
  return {
    name: 'quote-api',
    configureServer(server) {
      server.middlewares.use('/api/quote', async (req, res) => {
        try {
          const response = await fetch('https://zenquotes.io/api/random')

          if (!response.ok) {
            throw new Error(`ZenQuotes API responded with ${response.status}`)
          }

          const data = await response.json()
          const [{ q, a }] = data

          res.setHeader('Content-Type', 'application/json')
          res.setHeader('Cache-Control', 'no-store')
          res.end(JSON.stringify({ content: q, author: a }))
        } catch {
          res.statusCode = 502
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Failed to fetch quote' }))
        }
      })
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), quoteApiPlugin()],
})
