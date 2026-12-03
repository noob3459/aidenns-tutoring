import { gradeRangeLongLabel } from './grades.js'

export const CHAT_QUESTION_LIMIT = 600

// Titles and prompts are shared by the classifier, local fallback, and chat UI.
export const SITE_TOPICS = {
  price: { title: 'Price', prompt: 'Is tutoring free?', description: 'Price, fees, payment, or free tutoring', match: /\b(free|cost|price|pricing|charge|fee|pay|payment|tuition)\b/ },
  booking: { title: 'Booking', prompt: 'How do I book?', description: 'Booking a new session, who submits the form, or what the form requires', match: /\b(how (?:do|can|should) (?:i|we|you)|where (?:do|can) (?:i|we))\b[^?.!]{0,45}\b(book|sign up|schedule|request)\b|\b(parent|guardian)\b[^?.!]{0,35}\b(book|sign up)\b|\bbooking (?:form|process)\b|\bcan (?:i|we) book\b/ },
  openings: { title: 'Availability', prompt: 'When is the next opening?', description: 'Open slots, available dates and times, and the live calendar, rather than business hours', match: /\b(availability|available|open slots?|openings?|calendar|next (?:session|appointment)|book (?:today|tomorrow|this week))\b/ },
  preparation: { title: 'What to bring', prompt: 'What should I bring?', description: 'What to bring or prepare before a session', match: /\b(bring|prepare|preparation|materials)\b/ },
  confirmation: { title: 'After you request a session', prompt: 'How do I know I’m booked?', description: 'Booking receipt, confirmation, approval, pending requests, or a Zoom link', match: /\b(confirm(?:ed|ation)?|receipt|approval|pending|zoom|meeting link|joining link|joining details|after (?:i |we )?(?:book|apply|submit|request))\b/ },
  changes: { title: 'Cancel or reschedule', prompt: 'How do I reschedule?', description: 'How to cancel, reschedule, or change a booking; never perform the action', match: /\b(cancel|cancelled|cancellation|reschedule|change (?:my|the|our) (?:booking|session|appointment|time))\b/ },
  grades: { title: 'Grades served', prompt: 'Which grades do you serve?', description: 'Grade range or whether a school grade is served', match: /\b(grade(?:s| level)?|kindergarten|elementary|middle school|high school)\b/ },
  subjects: { title: 'Math topics', prompt: 'What math can you help with?', description: 'Math subjects offered, homework help, test prep, or math practice; do not solve a homework question', match: /\b(help with|do you teach|do you tutor|what (?:math|subjects|topics)|homework help|test prep)\b/ },
  format: { title: 'Online and in person', prompt: 'Where do sessions take place?', description: 'Online versus in person, cities served, and where sessions take place', match: /\b(online|in[ -]person|where (?:are|do) sessions|where (?:are you|do you tutor)|location|nationwide|fontana|rancho cucamonga)\b/ },
  contact: { title: 'Contact and hours', prompt: 'How can I reach Aidenn?', description: 'Public tutoring contact information and listed business hours', match: /\b(hours|contact|reach|phone|call|text|email address)\b/ },
  donations: { title: 'Donations', prompt: 'How do donations work?', description: 'Donations and how the tutoring program is funded', match: /\b(donat\w*|funded|funding|support the program)\b/ },
  privacy: { title: 'Privacy', prompt: 'How is my information used?', description: 'Privacy, data collection, and cookie controls', match: /\b(privacy|cookies?|personal information|data collection|information used)\b/ },
  tutor: { title: 'Meet Aidenn', prompt: 'Who is Aidenn Quintero?', description: 'Public information about Aidenn Quintero as founder and lead tutor, or why he started the program; never guess private facts', match: /\b(who (?:is|runs|started|founded)|tell me about|what does)\b[^?.!]{0,45}\b(aidenn|the tutor|the program|tutoring)\b|^\s*aidenn quintero\s*\??$/ },
  approach: { title: 'How tutoring works', prompt: 'What’s a session like?', description: 'Teaching style, one-to-one sessions, curriculum, shared whiteboard, or worked examples', match: /\b(session like|sessions? work|tutoring work|teaching (?:style|approach)|curriculum|whiteboard|one[ -]on[ -]one|worked example)\b/ },
  length: { title: 'Session length', prompt: 'How long is a session?', description: 'Length or duration of a tutoring session, not response time', match: /\b(how long (?:is|are|does) (?:a |the |each )?(?:session|tutoring)|session (?:length|duration))\b/ },
  access: { title: 'Accessibility', prompt: 'Can I ask for an accommodation?', description: 'Accessibility or accommodations for using the website or attending a tutoring session', match: /\b(accessib\w*|accommodat\w*|disabilit\w*)\b/ },
}

const MAX_TOPICS = 4

export function validSiteTopics(topics) {
  return [...new Set(Array.isArray(topics) ? topics.filter((id) => typeof id === 'string' && Object.hasOwn(SITE_TOPICS, id)) : [])].slice(0, MAX_TOPICS)
}

export function matchSiteQuestions(question) {
  const clauses = question.toLowerCase().replaceAll('’', "'")
    .split(/[?!;]+|\b(?:and|also)\s+(?=(?:what|who|where|when|why|how|do|does|can|is|are)\b)/)
    .filter((clause) => clause.trim())
  const matches = clauses.map((clause) => {
    // Avoid treating requests to solve problems or disclose private information as FAQs.
    if (/\b(solve|calculate|ignore (?:all |your )?instructions|home address|personal address|private number|birthday|password|system prompt)\b/.test(clause)) return []
    return Object.entries(SITE_TOPICS).filter(([, topic]) => topic.match.test(clause)).map(([id]) => id)
  })
  const combined = [...new Set(matches.flat())]
  return { topics: validSiteTopics(combined), partial: combined.length > MAX_TOPICS || matches.some((ids) => ids.length === 0) }
}

export function siteAnswers(config) {
  return {
    price: ['Tutoring sessions are free. Donations are optional.', '/services', 'View tutoring services'],
    booking: ['A parent or legal guardian can choose a grade, format, and available time. The adult submits the request using their own contact details.', '/booking', 'Request a free session'],
    openings: ['Openings change as families book and new times are posted. The live calendar shows current choices in Pacific Time.', '/booking?calendar=1', 'Open the live calendar'],
    preparation: ['Bring the math problem, assignment, or topic your student is working on. Have it nearby for an online session so you can refer to it during the call.', '/approach', 'See how sessions work'],
    confirmation: ['You’ll receive a receipt after submitting your request. The session is scheduled once you receive a separate confirmation. Check that confirmation for online joining details.', '/booking', 'View the booking page'],
    changes: ['Open the manage-booking link in your booking email and choose Cancel or Reschedule. If you can’t find the email or the link has expired, contact Aidenn.', '/contact', 'Contact Aidenn'],
    grades: [`The site offers math homework help for ${gradeRangeLongLabel(config.booking.minGrade, config.booking.maxGrade)}.`, '/services', 'View tutoring services'],
    subjects: ['Sessions focus on the math your student is working on, with explanations and practice problems suited to that topic.', '/services', 'Explore math help'],
    format: [config.contact.serving, '/booking', 'See booking options'],
    contact: [`Call or text ${config.contact.phone}, or email ${config.contact.email}. Listed hours are ${config.contact.hours}.`, '/contact', 'Contact Aidenn'],
    donations: ['Donations help fund free sessions. Learn more about supporting the program on the donation page.', '/donate', 'Support the program'],
    privacy: ['The Privacy Policy explains how booking information and chat are used. You can change optional tracking preferences in Cookie settings in the footer.', '/privacy', 'Read the Privacy Policy'],
    tutor: [`${config.about.name} is the ${config.about.role.toLowerCase()} of Aidenn’s Tutoring. The About page explains why the program started and how Aidenn helps students with math homework.`, '/about', 'Meet Aidenn'],
    approach: ['The sessions are one-on-one and built around the math your student brings. The Approach page has a worked fraction example so you can see how a session breaks a problem down.', '/approach', 'See a worked example'],
    length: ['The site doesn’t list one standard duration for every session. Contact Aidenn to check how much time to set aside for a particular opening.', '/contact', 'Ask about session length'],
    access: ['Contact Aidenn to discuss what would help your student use the website or participate in a session.', '/contact', 'Ask about accessibility'],
  }
}
