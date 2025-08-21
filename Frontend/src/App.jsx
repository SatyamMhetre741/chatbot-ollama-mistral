import { useState, useRef, useEffect } from 'react'
import './App.css'

function App() {
  const [messages, setMessages] = useState([
    { id: 1, sender: 'bot', text: 'Hello — I\'m your assistant. Ask me anything.' },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const listRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight
    }
  }, [messages, loading])

  async function sendMessage(text) {
    if (!text || loading) return
    const userMsg = { id: Date.now(), sender: 'user', text }
    setMessages((m) => [...m, userMsg])
    setInput('')
    setLoading(true)

    try {
  const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      })

      if (!res.ok) {
        const errText = await res.text()
        throw new Error(errText || res.statusText)
      }

      const data = await res.json()
      const botText = data?.reply ?? data?.message ?? JSON.stringify(data)
      const botMsg = { id: Date.now() + 1, sender: 'bot', text: botText }
      setMessages((m) => [...m, botMsg])
    } catch (err) {
      setMessages((m) => [...m, { id: Date.now() + 2, sender: 'bot', text: `Error: ${err.message}` }])
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    const text = input.trim()
    if (!text) return
    sendMessage(text)
  }

  return (
    <div id="root" className="chat-root">
      <main className="chat-card">
        <h1>Chatbot</h1>
        <div ref={listRef} className="messages" aria-live="polite">
          {messages.map((m) => (
            <div key={m.id} className={`message ${m.sender}`}>
              <div className="bubble">{m.text}</div>
            </div>
          ))}
          {loading && (
            <div className="message bot">
              <div className="bubble loading">...</div>
            </div>
          )}
        </div>

        <form className="composer" onSubmit={handleSubmit}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message and press Enter (Shift+Enter for newline)..."
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSubmit(e)
              }
            }}
            rows={2}
          />
          <div className="controls">
            <button type="submit" disabled={loading || !input.trim()}>
              {loading ? 'Sending...' : 'Send'}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}

export default App
