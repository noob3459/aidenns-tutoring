import { useSearchParams } from 'react-router-dom'
import { getPacificTodayISO, isValidDateISO } from '../lib/timezone.js'
import BookingWizard from '../components/BookingWizard.jsx'

export default function Booking() {
  const [search] = useSearchParams()
  const calendarFirst = search.get('calendar') === '1'
  const requestedDate = search.get('date')
  const initialDate = calendarFirst && isValidDateISO(requestedDate) && requestedDate >= getPacificTodayISO() ? requestedDate : ''

  return (
    <section className="relative pt-32 sm:pt-40 pb-24 sm:pb-32 px-6 sm:px-10 lg:px-16">
      <BookingWizard key={calendarFirst ? initialDate || "calendar" : "standard"} calendarFirst={calendarFirst} initialDate={initialDate} />
    </section>
  )
}
