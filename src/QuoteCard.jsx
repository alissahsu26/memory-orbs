import { useEffect, useState } from 'react'
import './QuoteCard.css'

const FALLBACK_QUOTE = {
  content: 'Happiness is here, right now.',
  author: 'Memory Orbs'
}

export default function QuoteCard({ world }) {
  const [quote, setQuote] = useState(null)
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(true)

  const fetchQuote = async () => {
    setLoading(true)

    try {
      const response = await fetch('/api/quote')
      if (!response.ok) throw new Error('bad response')

      const data = await response.json()
      setQuote(data)
    } catch {
      setQuote(FALLBACK_QUOTE)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (world === 'happy') {
      fetchQuote()
    }
  }, [world])

  if (world !== 'happy') return null

  if (!open) {
    return (
      <button className="quotePill" onClick={() => setOpen(true)} type="button">
        💭 Happy thought
      </button>
    )
  }

  return (
    <div className="quoteCard">
      <button className="quoteClose" onClick={() => setOpen(false)} type="button" aria-label="Close">
        ✕
      </button>

      {loading ? (
        <div className="quoteLoading">
          <span className="quoteSpinner" />
          <span>Finding a happy thought&hellip;</span>
        </div>
      ) : quote ? (
        <>
          <div className="quoteText">&ldquo;{quote.content}&rdquo;</div>
          <div className="quoteAuthor">&mdash; {quote.author}</div>
        </>
      ) : (
        <div className="quoteText">Finding a happy thought&hellip;</div>
      )}

      <button className="quoteRefresh" onClick={fetchQuote} type="button" disabled={loading}>
        ✨ New thought
      </button>
    </div>
  )
}
