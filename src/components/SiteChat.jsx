import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUp, ArrowUpRight, Loader2, MessageCircle, X } from 'lucide-react'
import { useSiteConfig } from '../context/SiteConfigContext.jsx'
import { CHAT_QUESTION_LIMIT, SITE_TOPICS, matchSiteQuestions, siteAnswers, validSiteTopics } from '../lib/siteAnswers.js'

const defaultSuggestions = ['tutor', 'price', 'openings']
const followUps = {
  tutor: ['approach', 'subjects', 'booking'],
  price: ['grades', 'openings', 'donations'],
  booking: ['openings', 'confirmation', 'preparation'],
  openings: ['booking', 'format', 'length'],
  preparation: ['approach', 'format', 'confirmation'],
  confirmation: ['changes', 'preparation', 'contact'],
  changes: ['contact', 'openings', 'confirmation'],
  grades: ['subjects', 'approach', 'booking'],
  subjects: ['grades', 'approach', 'preparation'],
  format: ['openings', 'preparation', 'contact'],
  approach: ['tutor', 'subjects', 'booking'],
}

const unknown = 'I don’t have an answer to that. Ask me about Aidenn Quintero’s work as a tutor, what sessions are like, or how to book.'
const partialAnswer = 'I can help with these parts. For anything I didn’t cover, contact Aidenn.'

export default function SiteChat() {
  const { config } = useSiteConfig()
  const panelId = useId()
  const launcher = useRef(null)
  const heading = useRef(null)
  const transcript = useRef(null)
  const exchangeId = useRef(0)
  const questionMenu = useRef(null)
  const [open, setOpen] = useState(false)
  const [question, setQuestion] = useState('')
  const [exchanges, setExchanges] = useState([])
  const [busy, setBusy] = useState(false)
  const answers = siteAnswers(config)
  const lastExchange = exchanges.at(-1)
  const answeredTopics = lastExchange?.topics ?? []
  const suggestions = [...new Set([
    ...answeredTopics.flatMap((topic) => followUps[topic] || []),
    ...defaultSuggestions,
    'booking',
    'preparation',
    'confirmation',
    'changes',
  ])].filter((topic) => !answeredTopics.includes(topic)).slice(0, 3)

  function answerPreset(topic) {
    if (busy) return
    if (questionMenu.current?.open) {
      questionMenu.current.open = false
      questionMenu.current.querySelector('summary')?.focus()
    }
    const id = ++exchangeId.current
    setExchanges((previous) => [...previous.slice(-11), { id, question: SITE_TOPICS[topic].prompt, topics: [topic] }])
  }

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
    const latest = log?.lastElementChild
    if (!latest) return
    const start = log.scrollTop + latest.getBoundingClientRect().top - log.getBoundingClientRect().top
    log.scrollTop = latest.offsetHeight > log.clientHeight ? start : log.scrollHeight
  }, [exchanges, open])

  function close() {
    setOpen(false)
    launcher.current?.focus()
  }

  async function ask(event) {
    event.preventDefault()
    const text = question.trim()
    if (busy || !text) return
    const id = ++exchangeId.current
    setBusy(true)
    setQuestion('')
    setExchanges((previous) => [...previous.slice(-11), { id, question: text }])

    const localReply = () => {
      const { topics, partial } = matchSiteQuestions(text)
      return { topics, partial }
    }

    let response
    try {
      const request = await fetch('/api/site-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: text, context: answeredTopics }),
      })
      const result = await request.json().catch(() => ({}))
      if (request.ok && Array.isArray(result.topics)) {
        response = { topics: validSiteTopics(result.topics), partial: Boolean(result.partial) }
      } else if (request.status === 400 || request.status === 403 || request.status === 429) {
        response = { notice: result.error || 'Please try another question.' }
      } else {
        response = localReply()
      }
    } catch {
      response = localReply()
    }

    setExchanges((previous) => [...previous.slice(0, -1), { id, question: text, ...response }])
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
            <div>
              <h2 ref={heading} tabIndex={-1} id={`${panelId}-heading`} className="tracking-tight">Aidenn’s Tutoring</h2>
              <p className="mt-1 text-xs text-white/75">Site assistant</p>
            </div>
            <button type="button" onClick={close} aria-label="Close tutoring chat" className="site-chat__close">
              <X aria-hidden="true" size={20} />
            </button>
          </header>

          <div ref={transcript} role="log" aria-label="Tutoring conversation" className="site-chat__transcript">
            <p className="site-chat__reply">Ask about Aidenn, what tutoring covers, or how booking works. You can ask several things at once.</p>
            {exchanges.map(({ id, question: asked, topics, partial, notice }) => (
              <div key={id} className="site-chat__exchange">
                <p className="site-chat__question">{asked}</p>
                <div className="site-chat__reply">
                  {topics?.length > 0 ? (
                    <>
                      <div className="site-chat__answer-list">
                        {topics.map((topic) => {
                          const [text, to, label] = answers[topic]
                          return (
                            <div key={topic}>
                              <p className="site-chat__answer-title">{SITE_TOPICS[topic].title}</p>
                              <p>{text}</p>
                              <Link onClick={close} to={to} className="site-chat__link">
                                {label} <ArrowUpRight aria-hidden="true" size={15} />
                              </Link>
                            </div>
                          )
                        })}
                      </div>
                      {partial && <p className="mt-2 border-t border-divider pt-2 text-muted">{partialAnswer} <Link onClick={close} to="/contact" className="font-semibold text-primary underline">Contact page</Link></p>}
                    </>
                  ) : topics ? <p>{unknown}</p> : notice ? <p>{notice}</p> : (
                    <span className="flex items-center gap-2 text-muted">
                      <Loader2 aria-hidden="true" size={15} className="motion-safe:animate-spin" /> Finding an answer…
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="site-chat__composer">
            <div className="site-chat__suggestions" aria-label={answeredTopics.length ? 'Suggested follow-up questions' : 'Suggested questions'}>
              {suggestions.map((topic) => (
                <button type="button" key={topic} disabled={busy} onClick={() => answerPreset(topic)}>
                  {SITE_TOPICS[topic].prompt}
                </button>
              ))}
            </div>
            <details ref={questionMenu} className="site-chat__question-menu">
              <summary>Browse all questions</summary>
              <div className="site-chat__question-list">
                {Object.entries(SITE_TOPICS).map(([topic, { prompt }]) => (
                  <button type="button" key={topic} disabled={busy} onClick={() => answerPreset(topic)}>{prompt}</button>
                ))}
              </div>
            </details>
            <form onSubmit={ask} className="site-chat__form">
              <label htmlFor={`${panelId}-question`} className="sr-only">Your question</label>
              <textarea id={`${panelId}-question`} aria-describedby={`${panelId}-privacy`} required rows={2} maxLength={CHAT_QUESTION_LIMIT} value={question} placeholder="Ask a question about the site" onChange={(event) => setQuestion(event.target.value)} />
              <button type="submit" aria-label="Ask" disabled={busy || !question.trim()}>
                <ArrowUp aria-hidden="true" size={20} />
              </button>
            </form>
            <p id={`${panelId}-privacy`} className="site-chat__privacy">
              For adults. Typed questions may be sent to NVIDIA. Leave out personal details.
            </p>
          </div>
        </section>
      )}
    </div>
  )
}
