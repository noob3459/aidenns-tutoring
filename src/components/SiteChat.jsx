import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUp, ArrowUpRight, Loader2, MessageCircle, X } from 'lucide-react'
import { useSiteConfig } from '../context/SiteConfigContext.jsx'
import { siteAnswers } from '../lib/siteAnswers.js'

const suggestions = [
  ['price', 'Is tutoring free?'],
  ['openings', 'Any open sessions?'],
  ['preparation', 'What should I bring?'],
  ['booking', 'How do I book?'],
  ['grades', 'Which grades do you serve?'],
]

const unavailable = 'Live chat is unavailable. Try a suggested question.'
const offTopic = 'I can help with Aidenn’s Tutoring, including pricing, grades, and booking.'

export default function SiteChat() {
  const { config } = useSiteConfig()
  const panelId = useId()
  const launcher = useRef(null)
  const heading = useRef(null)
  const transcript = useRef(null)
  const [open, setOpen] = useState(false)
  const [question, setQuestion] = useState('')
  const [exchanges, setExchanges] = useState([])
  const [busy, setBusy] = useState(false)
  const answers = siteAnswers(config)

  useEffect(() => {
    if (!open) return
    heading.current?.focus()
    function dismiss(event) {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        setOpen(false)
        launcher.current?.focus()
      }
    }
    window.addEventListener('keydown', dismiss)
    return () => window.removeEventListener('keydown', dismiss)
  }, [open])

  useEffect(() => {
    const log = transcript.current
    if (log) log.scrollTop = log.scrollHeight
  }, [exchanges, open])

  function close() {
    setOpen(false)
    launcher.current?.focus()
  }

  async function ask(event) {
    event.preventDefault()
    const text = question.trim()
    if (busy || !text) return
    setBusy(true)
    setQuestion('')
    setExchanges((previous) => [...previous.slice(-11), { question: text }])

    let response
    try {
      const request = await fetch('/api/site-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: text }),
      })
      const result = await request.json().catch(() => ({}))
      if (request.ok && Object.hasOwn(answers, result.topic)) {
        response = { topic: result.topic }
      } else {
        response = { notice: request.ok && result.topic === 'off_topic' ? offTopic : result.error || unavailable }
      }
    } catch {
      response = { notice: unavailable }
    }

    setExchanges((previous) => [...previous.slice(0, -1), { question: text, ...response }])
    setBusy(false)
  }

  return (
    <div className="site-chat font-display">
      <button ref={launcher} type="button" aria-expanded={open} aria-controls={open ? panelId : undefined} onClick={() => open ? close() : setOpen(true)} className="site-chat__launcher">
        <MessageCircle aria-hidden="true" size={18} /> Ask about tutoring
      </button>
      {open && (
        <section id={panelId} aria-labelledby={`${panelId}-heading`} className="site-chat__panel">
          <header className="site-chat__header">
            <img src="/images/aidenns-tutoring-logo-mark.png" alt="" width="44" height="44" />
            <h2 ref={heading} tabIndex={-1} id={`${panelId}-heading`} className="tracking-tight">Aidenn’s Tutoring</h2>
            <button type="button" onClick={close} aria-label="Close tutoring chat" className="site-chat__close">
              <X aria-hidden="true" size={20} />
            </button>
          </header>

          <div ref={transcript} role="log" aria-label="Tutoring conversation" className="site-chat__transcript">
            <p className="site-chat__reply">Hi! I can help with questions about tutoring, from what’s covered to how to book.</p>
            {exchanges.map(({ question: asked, topic, notice }, index) => {
              const answer = answers[topic]
              return (
                <div key={index} className="site-chat__exchange">
                  <p className="site-chat__question">{asked}</p>
                  <div className="site-chat__reply">
                    {answer ? (
                      <>
                        <p>{answer[0]}</p>
                        <Link onClick={close} to={answer[1]} className="site-chat__link">
                          {answer[2]} <ArrowUpRight aria-hidden="true" size={15} />
                        </Link>
                      </>
                    ) : notice ? <p>{notice}</p> : (
                      <span className="flex items-center gap-2 text-muted">
                        <Loader2 aria-hidden="true" size={15} className="motion-safe:animate-spin" /> Finding an answer…
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="site-chat__composer">
            <div className="site-chat__suggestions" aria-label="Suggested questions">
              {suggestions.map(([topic, label]) => (
                <button type="button" key={topic} disabled={busy} onClick={() => setExchanges((previous) => [...previous.slice(-11), { question: label, topic }])}>
                  {label}
                </button>
              ))}
            </div>
            <form onSubmit={ask} className="site-chat__form">
              <label htmlFor={`${panelId}-question`} className="sr-only">Your question</label>
              <textarea id={`${panelId}-question`} aria-describedby={`${panelId}-privacy`} required rows={2} maxLength={300} value={question} placeholder="Ask a question about the site" onChange={(event) => setQuestion(event.target.value)} />
              <button type="submit" aria-label="Ask" disabled={busy || !question.trim()}>
                <ArrowUp aria-hidden="true" size={20} />
              </button>
            </form>
            <p id={`${panelId}-privacy`} className="site-chat__privacy">
              For adults. Typed questions go to NVIDIA. Leave out personal details.
            </p>
          </div>
        </section>
      )}
    </div>
  )
}
