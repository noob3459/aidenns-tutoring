import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'
import SiteChat from './SiteChat.jsx'
import CookiePreferences from './CookiePreferences.jsx'

export default function Layout() {
  const { pathname } = useLocation()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const cookieTrigger = useRef(null)

  function closeSettings() {
    setSettingsOpen(false)
    if (settingsOpen) cookieTrigger.current?.focus()
  }

  useEffect(() => {
    const t1 = setTimeout(() => ScrollTrigger.refresh(), 150)
    const t2 = setTimeout(() => ScrollTrigger.refresh(), 700)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [pathname])

  return (
    <div className="relative">
      <div className="noise-overlay" />
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <Navbar />
      <main id="main-content" tabIndex={-1} key={pathname} className="page-enter">
        <Outlet />
      </main>
      <Footer cookieTrigger={cookieTrigger} onOpenCookieSettings={() => setSettingsOpen(true)} />
      <SiteChat />
      <CookiePreferences settingsOpen={settingsOpen} onClose={closeSettings} />
    </div>
  )
}
