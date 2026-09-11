// The Wellness Lounge schedule — Agentis Longevity's on-site clinic at the
// congress. Pure configuration and formatting, shared by the public booking
// page (client), the booking API (server) and the admin list, so all three
// agree on what a valid day, slot and service is.
//
// Numbers come from the "Agentis/ Arete services at PepMed" thread, Sep 2
// 2026: Lana Brindley (4:43 PM) — "three appointments per 30-minute slot,
// starting at 8:30 AM, with a lunch break from 1:00-1:30 PM and the last
// appointment at 5:00 PM"; Ashlin Steele (5:15 PM) added the Longevity
// Quotient as a second 30-minute service. The Wellness IV description and the
// LQ description are their wording. Sara (Sep 1): the lounge runs all
// conference hours on both days.
//
// Times are Eastern (the venue's clock) and stored as "HH:MM" ids — the grid
// is fixed, so there is no timestamp arithmetic anywhere; a slot is a label.

export const LOUNGE_DAYS = [
  { id: 'day1', label: 'Day 1', date: 'Thursday, September 17', short: 'Thu, Sept 17' },
  { id: 'day2', label: 'Day 2', date: 'Friday, September 18', short: 'Fri, Sept 18' },
]

// Appointments a slot can hold, across both services — one team serves both.
export const SLOT_CAPACITY = 3

const FIRST_SLOT = '08:30'
const LAST_SLOT = '17:00'
const BLOCKED = new Set(['13:00']) // 1:00–1:30 PM team lunch

function buildSlots() {
  const slots = []
  let [h, m] = FIRST_SLOT.split(':').map(Number)
  const [lastH, lastM] = LAST_SLOT.split(':').map(Number)
  while (h < lastH || (h === lastH && m <= lastM)) {
    const id = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
    if (!BLOCKED.has(id)) slots.push(id)
    m += 30
    if (m >= 60) { m -= 60; h += 1 }
  }
  return slots
}

// "08:30" … "17:00", 30 minutes apart, 1:00 PM left out — 17 slots a day.
export const LOUNGE_SLOTS = buildSlots()

// Who the Lounge is branded for. The clinic is staffed by Agentis Longevity but
// presented under their Arete wellness brand (Lana Brindley, Sep 10 2026).
// `logo` is a path under /public; set it to null to fall back to the name in text.
export const LOUNGE_PRESENTER = {
  name: 'Arete',
  logo: '/images/sponsors/arete.png',
  logoWidth: 1418,
  logoHeight: 432,
}

export const LOUNGE_SERVICES = [
  {
    id: 'wellness-iv',
    label: 'Wellness IV',
    tagline: 'Complimentary · $189 value',
    description:
      'B-complex, B12, vitamin C, magnesium, calcium and zinc, administered by the Arete clinical team.',
  },
  {
    id: 'longevity-quotient',
    label: 'Longevity Quotient',
    tagline: 'Complimentary · 30 minutes on site',
    description:
      'How fast are you actually aging? Your Longevity Quotient (LQ) is a science-backed score that shows how your body is aging across five biological systems, and what you can do about it. On site this includes body composition, cognition and strength testing. Bloodwork is completed through a partner lab, and a complimentary follow-up appointment with an Arete clinician is included to walk you through your results.',
  },
]

// Paid on site — the booking only records interest so the team can prepare.
export const LOUNGE_ADDONS = [
  { id: 'b12', label: 'B12 injection' },
  { id: 'coq10', label: 'CoQ10 injection' },
]

export const getLoungeDay = (id) => LOUNGE_DAYS.find((d) => d.id === id) || null
export const getLoungeService = (id) => LOUNGE_SERVICES.find((s) => s.id === id) || null
export const isLoungeSlot = (id) => LOUNGE_SLOTS.includes(id)

// "08:30" → "8:30 AM", "13:30" → "1:30 PM".
export function formatSlot(id) {
  const [h, m] = String(id).split(':').map(Number)
  if (Number.isNaN(h) || Number.isNaN(m)) return String(id)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 === 0 ? 12 : h % 12
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`
}

// A stored "b12,coq10" string → the labels the humans read.
export function formatAddons(addons) {
  if (!addons) return ''
  return String(addons)
    .split(',')
    .map((id) => LOUNGE_ADDONS.find((a) => a.id === id.trim())?.label)
    .filter(Boolean)
    .join(', ')
}

// Normalizes a submitted add-on list to the known ids, in catalog order,
// without duplicates. Returns null when nothing valid was chosen.
export function normalizeAddons(input) {
  const wanted = new Set(Array.isArray(input) ? input.map(String) : [])
  const kept = LOUNGE_ADDONS.map((a) => a.id).filter((id) => wanted.has(id))
  return kept.length ? kept.join(',') : null
}
