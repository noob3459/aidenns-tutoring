import { gradeRangeLongLabel } from './grades.js'

export const SITE_TOPICS = {
  price: 'Price, cost, fees, or whether tutoring is free',
  booking: 'How to request or book a tutoring session',
  openings: 'Next available session, dates and times, or where to see the live calendar',
  preparation: 'What to bring or prepare for an online or in-person tutoring session',
  confirmation: 'What happens after submitting a booking request, receipt, approval, confirmation, or meeting link',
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
    booking: ['A parent or legal guardian can choose a grade, format, and available time on the booking page, then submit a session request.', '/booking', 'Request a free session'],
    openings: ['Openings change as families book and new times are posted. The live calendar shows the current choices in Pacific Time.', '/booking?calendar=1', 'Open the live calendar'],
    preparation: ['Bring the math problem, assignment, or topic your student is working on. For online sessions, have it nearby so you can refer to it during the call.', '/approach', 'See how sessions work'],
    confirmation: ['You’ll receive a receipt after submitting your request. The session is scheduled once you receive a separate confirmation. For an online session, check the confirmation for joining details.', '/booking', 'View the booking page'],
    changes: ['Open the manage-booking link in your booking email and choose Cancel or Reschedule. If you can’t find the email or the link has expired, contact Aidenn.', '/contact', 'Contact Aidenn'],
    grades: [`The site offers math homework help for ${gradeRangeLongLabel(config.booking.minGrade, config.booking.maxGrade)}.`, '/services', 'View tutoring services'],
    subjects: ['Sessions focus on the math homework your student is working on, with explanations and practice problems suited to that topic.', '/approach', 'See the tutoring approach'],
    format: [config.contact.serving, '/booking', 'See booking options'],
    contact: [`Call or text ${config.contact.phone}, or email ${config.contact.email}. Listed hours are ${config.contact.hours}.`, '/contact', 'Contact Aidenn'],
    donations: ['Donations help fund free sessions. You can learn more and get in touch about donating on the donation page.', '/donate', 'Support the program'],
    privacy: ['See the Privacy Policy for details on booking information and chat. You can change optional tracking preferences using Cookie settings in the footer.', '/privacy', 'Read the Privacy Policy'],
  }
}
