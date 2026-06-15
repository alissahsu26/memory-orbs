#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'

const BASE_URL = 'https://zenquotes.io/api'

async function zenFetch(path) {
  const response = await fetch(`${BASE_URL}${path}`)

  if (!response.ok) {
    throw new Error(`ZenQuotes API request failed: ${response.status} ${await response.text()}`)
  }

  return response.json()
}

function formatQuote(entry) {
  return { content: entry.q, author: entry.a }
}

const server = new McpServer({
  name: 'memory-orbs-zenquotes',
  version: '0.1.0'
})

server.tool(
  'get_random_quote',
  'Get a single random inspirational quote (content + author). Useful for content ideas in the memory orbs / happy world.',
  {},
  async () => {
    const data = await zenFetch('/random')

    return {
      content: [{ type: 'text', text: JSON.stringify(formatQuote(data[0]), null, 2) }]
    }
  }
)

server.tool(
  'get_quote_of_the_day',
  "Get today's quote of the day (content + author).",
  {},
  async () => {
    const data = await zenFetch('/today')

    return {
      content: [{ type: 'text', text: JSON.stringify(formatQuote(data[0]), null, 2) }]
    }
  }
)

server.tool(
  'get_quotes_batch',
  'Get a batch of random quotes (up to 50) to pick from for content ideas.',
  {
    limit: z.number().int().min(1).max(50).optional().describe('Max number of quotes to return (default 10)')
  },
  async ({ limit = 10 }) => {
    const data = await zenFetch('/quotes')
    const quotes = data.slice(0, limit).map(formatQuote)

    return {
      content: [{ type: 'text', text: JSON.stringify(quotes, null, 2) }]
    }
  }
)

const transport = new StdioServerTransport()
await server.connect(transport)
