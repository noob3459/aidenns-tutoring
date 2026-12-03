import { useEffect, useState } from 'react'

export default function SchedulerDemo() {
  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
  const [step, setStep] = useState(0)
  const activeDay = 3

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const interval = setInterval(() => setStep((prev) => (prev + 1) % 6), 1400)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="relative h-44 w-full bg-white border border-divider rounded-3xl p-3 sm:p-4 overflow-hidden">
      <div className="flex items-center justify-between mb-3">
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted">This Week</span>
        <span className="font-mono text-[10px] uppercase tracking-widest text-primary-dark bg-primary/10 px-2 py-0.5 rounded-full">Booking</span>
      </div>

      <div className="relative grid grid-cols-7 gap-1 mb-4">
        {days.map((d, idx) => (
          <div
            key={idx}
            className={`flex flex-col items-center justify-center h-9 rounded-xl text-xs font-medium transition-all duration-300 ${
              step >= 3 && idx === activeDay ? 'bg-primary text-white scale-110 shadow-lg shadow-primary/30' : 'bg-background text-ink'
            }`}
          >
            <span className={`font-mono text-[9px] ${step >= 3 && idx === activeDay ? 'text-white/85' : 'text-muted'}`}>{d}</span>
            <span className="font-display font-semibold text-sm">{idx + 17}</span>
          </div>
        ))}
        <div
          aria-hidden="true"
          className="scheduler-cursor"
          data-step={step}
          style={{ '--selected-day': `${((activeDay + 0.5) / days.length) * 100}%` }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M5 3L19 12L12 13L9 20L5 3Z" fill="#14171F" stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      <div
        className={`w-full text-center py-2.5 rounded-2xl font-medium text-xs transition-all duration-300 ${
          step === 5 ? 'bg-accent text-deep scale-[1.02] shadow-md shadow-accent/30' : 'bg-divider/40 text-muted'
        }`}
      >
        {step === 5 ? '✓ Session confirmed' : step >= 3 ? 'Confirm session' : 'Pick a day'}
      </div>
    </div>
  )
}
