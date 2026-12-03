import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

const STORAGE_KEY = 'aidenns-cookie-preference-v1'

// Put optional providers here, rather than in index.html or eager imports.
const OPTIONAL_SCRIPTS = []

function readChoice() {
  try {
    const choice = localStorage.getItem(STORAGE_KEY)
    return choice === 'allowed' || choice === 'necessary' ? choice : null
  } catch {
    return null
  }
}

export default function CookiePreferences({ settingsOpen, onClose }) {
  const [choice, setChoice] = useState(readChoice)
  const firstButton = useRef(null)

  useEffect(() => {
    if (settingsOpen) firstButton.current?.focus()
  }, [settingsOpen])

  useEffect(() => {
    function update(event) {
      if (event.key === STORAGE_KEY || event.key === null) setChoice(readChoice())
    }
    window.addEventListener('storage', update)
    return () => window.removeEventListener('storage', update)
  }, [])

  useEffect(() => {
    if (choice !== 'allowed') return
    const scripts = OPTIONAL_SCRIPTS.map((src) => {
      const script = document.createElement('script')
      script.src = src
      script.async = true
      document.head.append(script)
      return script
    })
    return () => scripts.forEach((script) => script.remove())
  }, [choice])

  function choose(next) {
    let persisted = false
    try {
      localStorage.setItem(STORAGE_KEY, next)
      persisted = true
    } catch {
      // The browser may block site storage. Honor the choice for this visit.
    }
    if (persisted && choice === 'allowed' && next === 'necessary' && OPTIONAL_SCRIPTS.length) {
      window.location.reload()
      return
    }
    setChoice(next)
    onClose()
  }

  if (choice && !settingsOpen) return null

  return (
    <aside aria-labelledby="cookie-title" className="cookie-preferences">
      <h2 id="cookie-title" className="font-display font-bold text-lg">Cookie preferences</h2>
      <p className="mt-1 text-sm text-muted">
        Optional tracking is off unless you allow it. This site currently uses no optional tracking tools.
        We store your choice in this browser. <Link to="/privacy" className="text-primary underline">Privacy Policy</Link>
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button ref={firstButton} type="button" onClick={() => choose('necessary')} className="cookie-choice">
          Necessary only
        </button>
        <button type="button" onClick={() => choose('allowed')} className="cookie-choice">
          Allow optional
        </button>
        {settingsOpen && (
          <button type="button" onClick={onClose} className="min-h-11 px-3 text-sm underline">Close</button>
        )}
      </div>
    </aside>
  )
}
