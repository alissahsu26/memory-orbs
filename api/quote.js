export default async function handler(req, res) {
  try {
    const response = await fetch('https://zenquotes.io/api/random')

    if (!response.ok) {
      throw new Error(`ZenQuotes API responded with ${response.status}`)
    }

    const data = await response.json()
    const [{ q, a }] = data

    res.setHeader('Cache-Control', 'no-store')
    res.status(200).json({ content: q, author: a })
  } catch {
    res.status(502).json({ error: 'Failed to fetch quote' })
  }
}
