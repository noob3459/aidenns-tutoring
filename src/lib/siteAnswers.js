import { gradeRangeLongLabel } from './grades.js'

export const SITE_TOPICS = {
  price: 'Price, cost, fees, or whether tutoring is free',
  booking: 'How to book, check availability, or receive a confirmation',
  changes: 'Cancel or reschedule a booking',
  grades: 'Grades and students served',
  subjects: 'Math homework help, subjects, and approach',
  format: 'Online or in-person tutoring and service locations',
  contact: 'Hours, phone, email, and how to reach Aidenn',
  donations: 'Donations and how the free program is funded',
  privacy: 'Privacy, cookie settings, and booking data',
}

export function siteAnswers(config) {
  return {
    price: ['Tutoring sessions are free. Donations are optional.', '/services', 'View tutoring services'],
    booking: ['A parent or legal guardian can choose a grade, format, and available time on the booking page. A session is scheduled when you receive confirmation.', '/booking', 'Check availability'],
    changes: ['Use the manage-booking link in your booking email to cancel or reschedule. If you cannot find the email, get in touch.', '/contact', 'Contact Aidenn'],
    grades: [`The site offers math homework help for ${gradeRangeLongLabel(config.booking.minGrade, config.booking.maxGrade)}.`, '/services', 'View tutoring services'],
    subjects: ['Sessions focus on the math homework your student is working on, with explanations and practice problems suited to that topic.', '/approach', 'See the tutoring approach'],
    format: [config.contact.serving, '/booking', 'See booking options'],
    contact: [`Call or text ${config.contact.phone}, or email ${config.contact.email}. Listed hours are ${config.contact.hours}.`, '/contact', 'Contact Aidenn'],
    donations: ['Donations help fund free sessions. You can learn more and get in touch about donating on the donation page.', '/donate', 'Support the program'],
    privacy: ['See the Privacy Policy for details on booking information and chat. You can change optional tracking preferences using Cookie settings in the footer.', '/privacy', 'Read the Privacy Policy'],
  }
}
