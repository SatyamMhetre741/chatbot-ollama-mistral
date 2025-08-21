const express = require('express')
const cors = require('cors')
const { execFile } = require('child_process')

require('dotenv').config()

const app = express()
const PORT = process.env.PORT || 5000

const corsOptions = {
    origin: true, 
    credentials: false, 
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    optionsSuccessStatus: 200, 
}
app.use(cors(corsOptions))

app.options('/api/chat', cors(corsOptions))

app.use((req, res, next) => {
    console.log(`${req.method} ${req.path} - Origin: ${req.headers.origin}`)
    next()
})

app.use(express.json())

app.get('/', (req, res) => {
    res.json({ status: 'ok' })
})

app.post('/api/chat', async (req, res) => {
    const message = req.body && (req.body.message || req.body.prompt)
    if (!message) return res.status(400).json({ error: 'message is required' })

    try {
        const response = await fetch("http://localhost:11434/api/generate", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                model: "mistral",
                prompt: message,
                stream: false
            })
        })

        if (!response.ok) {
            console.error('Error from Ollama API:', response.statusText)
            return res.status(500).json({ error: 'ollama API request failed', details: response.statusText })
        }

        const data = await response.json()
        const reply = data?.response || data?.reply || 'No reply from model'
        return res.json({ reply })
    } catch (err) {
        console.error('Error:', err)
        return res.status(500).json({ error: 'Internal server error', details: err.message })
    }
})

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
})