// AAPM 2026 Annual Conference — draft run of show.
//
// Source: client draft deck, Jul 31 2026 (Day 1 / Day 2 run-of-show pages).
// This supersedes the v7 xlsx-derived agenda in docs/programming/.
//
// TITLES ONLY — per client instruction (Jul 31 2026), speakers are NOT to be
// published until confirmed. Do not add `speaker` / `institution` /
// `moderator` fields back without sign-off.
//
// Day 2 is provisional: the client is sending a specific Day 2 run of show
// by Tue Aug 4 2026.

export const TYPE_LABELS = {
  keynote: 'Keynote',
  fireside: 'Fireside Chat',
  workshop: 'Workshop',
  remarks: 'Remarks',
  session: null,
  break: null,
}

export const PERIOD_LABELS = {
  morning: 'Morning',
  afternoon: 'Afternoon',
}

export const DAYS = [
  {
    id: 'day1',
    label: 'Day 1',
    date: 'Thursday, September 17',
    theme: 'Policy · Science · Practice · Public Trust',
    sessions: [
      { period: 'morning', title: 'Welcome & Opening Remarks', type: 'remarks' },
      { period: 'morning', title: 'The State of Play', type: 'session' },
      { period: 'morning', title: 'Peptides for Those Who Served', type: 'session', topic: 'Veteran health' },
      { period: 'morning', title: 'Across the Female Lifespan', type: 'session', topic: "Women's health" },
      { period: 'morning', title: 'Optimizing the Male Patient', type: 'session', topic: "Men's health" },
      { period: 'morning', title: 'Performance, Recovery & Regeneration', type: 'session' },
      { period: 'morning', title: 'Lunch & Featured Keynote', type: 'keynote', topic: 'Keynote in development' },
      { period: 'afternoon', title: 'Reach & Responsibility', type: 'session', topic: 'Communicating to the public' },
      { period: 'afternoon', title: 'Made in America', type: 'session', topic: 'Domestic manufacturing' },
      { period: 'afternoon', title: 'Compounding to a Higher Standard', type: 'session', topic: 'Quality & standards' },
      { period: 'afternoon', title: 'The Next Frontier: Stem Cells', type: 'session', topic: 'Regenerative medicine' },
      { period: 'afternoon', title: 'Fifty States, Fifty Rulebooks', type: 'session', topic: 'State regulation' },
      { period: 'afternoon', title: 'Where Do We Go From Here?', type: 'session', topic: 'Post-PCAC landscape' },
      { period: 'afternoon', title: 'Closing Remarks & Reception', type: 'remarks' },
    ],
  },
  {
    id: 'day2',
    label: 'Day 2',
    date: 'Friday, September 18',
    theme: 'Clinical Education & Practice',
    note: 'Continuing education programming. Academic partnerships in development.',
    sessions: [
      { period: 'morning', title: 'Breakfast & CE Check-In', type: 'break', topic: 'Attendance capture begins' },
      { period: 'morning', title: 'Opening & CE Housekeeping', type: 'remarks' },
      { period: 'morning', title: 'Keynote: The Science of Peptides', type: 'keynote' },
      { period: 'morning', title: 'Peptide Pharmacology', type: 'session' },
      { period: 'morning', title: 'BPC-157 & TB-500', type: 'session' },
      { period: 'morning', title: 'Compounding Standards', type: 'session' },
      { period: 'afternoon', title: 'Interpreting Labs', type: 'session' },
      { period: 'afternoon', title: 'Physician + Pharmacy', type: 'fireside' },
      { period: 'afternoon', title: 'Academic Medicine', type: 'fireside' },
      { period: 'afternoon', title: 'Building a Peptide Practice', type: 'fireside' },
      // Was 'CE Workshop' / type 'workshop' — retitled Aug 4 2026 because the
      // client confirmed there are no workshops at the event. Awaiting Sara's
      // sign-off; revert this line if she wants the session named otherwise.
      { period: 'afternoon', title: 'CE Session', type: 'session' },
      { period: 'afternoon', title: 'Closing Keynote', type: 'keynote' },
    ],
  },
]

// Sessions grouped into the morning / afternoon blocks used by the deck,
// with the running 01..N index preserved across the whole day.
export function groupByPeriod(sessions) {
  return sessions.reduce((groups, session, i) => {
    const numbered = { ...session, index: i + 1 }
    const last = groups[groups.length - 1]

    if (last && last.period === session.period) {
      return [...groups.slice(0, -1), { ...last, sessions: [...last.sessions, numbered] }]
    }

    return [...groups, { period: session.period, sessions: [numbered] }]
  }, [])
}
