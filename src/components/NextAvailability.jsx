import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays } from 'lucide-react'
import { formatDayLabel, isValidDateISO, PACIFIC_TIME_LABEL } from '../lib/timezone.js'

export default function NextAvailability() {
  const [availability, setAvailability] = useState({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/availability?next=1', { signal: controller.signal, cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Availability unavailable')
        const data = await response.json()
        if (controller.signal.aborted) return
        if (data.next === null) setAvailability({ status: 'empty' })
        else if (isValidDateISO(data.next?.date) && typeof data.next?.time === 'string') {
          setAvailability({ status: 'available', ...data.next })
        } else throw new Error('Invalid availability response')
      })
      .catch(() => {
        if (!controller.signal.aborted) setAvailability({ status: 'error' })
      })
    return () => controller.abort()
  }, [])

  return (
    <div className="mt-5 flex items-start gap-3 border-t border-divider pt-4 text-sm text-ink">
      <CalendarDays aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
      <div>
        <p className="font-display font-bold">Next available session</p>
        <p role="status" className="mt-1 text-muted">
          {availability.status === 'available' && (
            <>{formatDayLabel(availability.date)} at {availability.time} {PACIFIC_TIME_LABEL} · Online or in person</>
          )}
          {availability.status === 'loading' && 'Checking the calendar…'}
          {availability.status === 'empty' && 'No sessions are currently posted.'}
          {availability.status === 'error' && 'The calendar preview is temporarily unavailable.'}
        </p>
        {availability.status === 'available' && (
          <Link to={`/booking?calendar=1&date=${availability.date}`} className="mt-1 inline-block font-semibold text-primary underline underline-offset-4">
            See this opening
          </Link>
        )}
        {availability.status === 'empty' && (
          <Link to="/contact" className="mt-1 inline-block font-semibold text-primary underline underline-offset-4">
            Ask about upcoming openings
          </Link>
        )}
        {availability.status === 'error' && (
          <Link to="/booking?calendar=1" className="mt-1 inline-block font-semibold text-primary underline underline-offset-4">
            Open the booking calendar
          </Link>
        )}
      </div>
    </div>
  )
}
