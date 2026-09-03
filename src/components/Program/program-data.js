// PepMed 2026 — tentative run of show.
//
// Source: PepMed_2026_Speaker_Sponsorship_Tracker.xlsx (Sara, Aug 15 2026),
// "Day 1 Run of Show" / "Day 2 Run of Show" tabs. Session names, order and
// times follow the run-of-show tabs verbatim.
//
// Aug 26 2026: times re-synced to the Aug 25 tracker copy per Sara's text
// ("need to adjust the timing of the panels"). Day 1: Pledge of Allegiance
// added 8:30 (Goldberg not marked confirmed, so no name), Future of American
// Healthcare 11:00→10:05, Veteran Health 10:30→10:40, Men's Health 10:00 AM
// →1:05 PM (now afternoon). The "What Good Looks Like" telehealth panel was
// held off the page here — its tracker time is broken ("10:05-10:35 PM"
// clashes with existing slots) and no seat on it was a confirmed named
// person. Sep 1 2026: added anyway on Sara's direct ask, with her title and
// the time still TBA — see the session row below. Her slot is STILL unknown.
// Day 2: Albert 2:30→1:30, Matt Cook 2:30, Jesse Morse 3:30 (his
// pending-slot note is resolved), Marisol Duque 4:30 — all straight from the
// Day 2 tab, which never carries confirmed-marks (same basis as the existing
// Day 2 rows). Duque got her grid card Sep 2 (bio + photo from her own
// email); her topic is still TBA. Cook's grid-card hold lifted Aug 27 — see
// speakers-data.js.
//
// SPEAKERS: per the Aug 15 2026 call, Sara signed off on publishing names —
// but ONLY people marked confirmed. Every seat that is tentative, proposed,
// request-out or open stays off this page as a "to be announced" line. Do not
// add a name here unless the tracker marks that person confirmed; declined
// people (Terri DeNeui, Jillian Michaels) must never reappear.
//
// Names held back despite being confirmed, pending spelling/affiliation
// confirmation from the tracker: Lily/Lilly Beach (Domestic Manufacturing).
// Kristen Gullott's hold lifted Aug 25 — spelling settled per her own
// LinkedIn/IG accounts, now moderating Fifty States below.
// Sep 1 2026: name forms corrected on Boulder Longevity's request, forwarded
// by Sara from Shannon Mullen — the team reviewed the agenda and asked for
// "Dr. Betsy Yurth, MD" to read Elizabeth F. Yurth, MD, ABPMR, ABAARM, FAARM
// (both her Playbook talk and the women's health panel) and "Dr. Abid Husain,
// MD" to read Abid Husain, MD, FACC, ABAARM, FSSRP. Their capitals were
// emphasis, not a request for all-caps; the speaker grid card was renamed to
// match. Husain now has a speaker card too — his headshot came off the same
// thread (Sandy Hollander, Sep 1); still no bio, so that card is
// non-clickable.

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
      { period: 'morning', time: '8:00 AM', title: 'Registration, Check-In & Breakfast', type: 'break' },
      // Sep 2 2026 (Sara, on the ticketing/website call): the Pledge of
      // Allegiance is off — "I don't think Goldberg is going to do this."
      {
        period: 'morning', time: '8:40 AM', title: 'Welcome & Opening Remarks', type: 'remarks',
        speakers: [
          { name: 'Lee Rosebush, PharmD, JD', org: 'Chairman, AAPM' },
          { name: 'Sara Totri', org: 'COO, AAPM' },
          { name: 'Dr. Pradeep Albert, MD', org: 'AAPM Medical Advisory Board' },
        ],
      },
      {
        // Sep 3 2026: re-synced to the live Day 1 run-of-show. Rosebush is the
        // moderator there, tagged (CONFIRMED); Sara Totri is not on the row.
        // Buhler, Tatem and Fensky are also seated in the tracker but carry
        // no confirmation tag, so they stay off until Sara clears them.
        period: 'morning', time: '8:55 AM', title: 'State of Play: What Happened at PCAC and What It Means', type: 'session',
        speakers: [
          { name: 'Lee Rosebush, PharmD, JD', role: 'Moderator', org: 'Chairman, AAPM' },
          { name: 'Michael Boes', org: 'AAPM Government Advisory Board' },
        ],
        tba: 'Additional panelists to be announced',
      },
      {
        period: 'morning', time: '9:30 AM', title: "Peptide Therapeutics in Women's Health", type: 'session',
        // Sep 3 2026: live run-of-show has Sara Totri (CONFIRMED) in the
        // moderator seat and Terri DeNeui (CONFIRMED) as a panelist — the
        // reverse of the Aug 25 sync.
        speakers: [
          { name: 'Sara Totri', role: 'Moderator', org: 'COO, AAPM' },
          { name: 'Dr. Terri DeNeui, DNP, APRN', org: 'EVEXIAS Health Solutions' },
          { name: 'Dr. Jessica Duncan, MD', org: 'IVIM Health' },
          { name: 'Elizabeth F. Yurth, MD, ABPMR, ABAARM, FAARM' },
          // Szal hidden Aug 25 — still being confirmed per Sara; restore when
          // she confirms (her grid card in speakers-data is flagged hidden too).
          // { name: 'Dr. Sara Szal, MD' },
        ],
        tba: 'Additional panelists to be announced',
      },
      {
        period: 'morning', time: '10:05 AM', title: 'The Future of American Healthcare', type: 'session',
        speakers: [
          { name: 'Tony Lyons', role: 'Moderator', org: 'Skyhorse Publishing' },
          { name: 'Calley Means', org: 'Senior Adviser, Office of the Secretary, HHS' },
          { name: 'Lee Rosebush, PharmD, JD', org: 'Chairman, AAPM' },
        ],
        tba: 'Additional panelists to be announced',
      },
      {
        // Sep 1 2026 (Sara, "Conference Website Updates" email): the telehealth
        // panel finally has a title — hers verbatim — so it goes on the page.
        // Its tracker slot is still broken ("10:05-10:35 PM" is a copy of the
        // 10:05 AM Future of American Healthcare row), so the time stays TBA;
        // run-of-show order puts it between the 10:40 veteran panel and 11:35
        // Human Performance, which is where it sits. ASK SARA FOR THE SLOT —
        // this is the second time of asking (first: Aug 27 SMS).
        // Geoff Cook is not marked confirmed in the tracker, but Sara asked for
        // him on the site by name; the third seat there ("Ivim — confirming
        // with Taylor Kantor") is still open. The tracker also designates Ivim
        // as this session's sponsor — no sponsor logo added here, since Ivim
        // asked on Aug 31 to dial their branding back on the site.
        // Sep 3 2026: slot is 11:15–11:45 AM in the live run-of-show (the
        // "10:05 PM" typo is gone). Sponsor column says Ivim; their rep is
        // still "Confirming with Taylor Kantor", so no third seat yet.
        period: 'morning', time: '11:15 AM',
        title: 'How to do peptides right: What are the northstars for digital health providers offering peptides?',
        type: 'session',
        speakers: [
          { name: 'Lee Rosebush, PharmD, JD', role: 'Moderator', org: 'Chairman, AAPM' },
          { name: 'Geoff Cook', org: 'CEO, Noom' },
        ],
        tba: 'Additional panelists to be announced',
      },
      {
        // Sep 3 2026: 11:45 AM per the live run-of-show. Jacob Nachinson moves
        // here from Men's Health — the tracker seats him on this panel, which
        // is also what Sara's Aug 4 invitation to him was for. Bhakri and
        // Emmanuel Matadi (Enhanced Games) are on the row untagged — held.
        // Sep 3 2026: Enhanced Games sponsor chip per Sara's Sep 2 ask ("please
        // add logo on conference website -- we can talk placement") — placed
        // here on the user's call, since Sara's Aug 4 note says this panel
        // "is likely to be sponsored by Enhanced Games". Mark is the user's
        // navy PNG recoloured to white for the black chip (same treatment as
        // MuseCell's white SVG); swap for Dylan Shrier's official white SVG
        // from the Sep 2 thread when it is pulled from the attachment.
        period: 'morning', time: '11:45 AM', title: 'Human Performance and Recovery: Peptides in Athletic Populations', type: 'session',
        sponsor: { name: 'Enhanced Games', logo: '/images/sponsors/enhanced-games-white.png' },
        speakers: [
          { name: 'Jimmy St. Louis', role: 'Moderator', org: 'Agentis' },
          { name: 'Brett Hawke', org: 'Head Swimming Coach, Enhanced Games' },
          { name: 'Jacob Nachinson', org: "Overtime Men's Health" },
        ],
        tba: 'Athlete panelists to be announced',
      },
      { period: 'morning', time: '12:15 PM', title: 'Lunch Break', type: 'break' },
      {
        // Sep 3 2026: 12:35 PM per the live run-of-show. The keynote name on
        // the row (Diane Harshbarger) carries no confirmation tag — held.
        period: 'afternoon', time: '12:35 PM', title: 'Featured Keynote', type: 'keynote',
        tba: 'Keynote speaker to be announced',
      },
      {
        period: 'afternoon', time: '1:05 PM', title: "Peptide Therapeutics in Men's Health", type: 'session',
        // Aug 27 2026: Admiral Brian Christine added per Sara's call
        // ("we need to add him to the men's health panel as well").
        speakers: [
          { name: 'Dan DeNeui', org: 'Farmakeio' },
          { name: 'Dr. Alex Tatem, MD' },
          { name: 'Admiral Brian Christine, M.D.', org: 'HHS' },
          // Sep 3 2026: Jacob Nachinson moved to the 11:45 AM athletic panel,
          // where the live tracker actually seats him.
        ],
        tba: 'Moderator and additional panelists to be announced',
      },
      {
        period: 'afternoon', time: '1:40 PM', title: 'Reach and Responsibility: Communicating Peptide Medicine to the Public', type: 'session',
        // Aug 25 2026: Brecka + Greenfield added per Sara's text; the tracker
        // has Brecka moderating this panel, so Tatem moves to panelist.
        // Aug 25 2026 (evening): Brigham Buhler added per Sara's text
        // ("Brigham Buhler is on the reach nd responsibility panel").
        // Aug 27 2026: moderator corrected back to Tatem per the LIVE
        // run-of-show (read via Drive) — its Moderator column says "Dr. Alex
        // Tatem - Confirmed" and lists "Gary Brecka - Virtual" as a panelist.
        // The old Speaker Tracker tab (Brecka as moderator) is stale.
        speakers: [
          { name: 'Dr. Alex Tatem, MD', role: 'Moderator' },
          { name: 'Gary Brecka', org: 'The Ultimate Human (virtual)' },
          { name: 'Ben Greenfield', org: 'Ben Greenfield Life' },
          { name: 'Brigham Buhler', org: 'Ways2Well / ReviveRx' },
        ],
        tba: 'Additional panelists to be announced',
      },
      {
        // Aug 25 2026: panel filled per the user's ask + the Aug 25 tracker
        // run-of-show (all five listed there). Tracker status is still
        // "Named - No Agreement" for these — user overrode the confirmed-only
        // rule. No moderator named in the run-of-show.
        period: 'afternoon', time: '2:15 PM', title: "What's Next for Compounding and the Industry", type: 'session',
        speakers: [
          { name: 'Shawn Hodges, PharmD', org: 'Revelation Pharma' },
          { name: 'Timothy D. Fensky, RPh, DPh, FACA', org: 'The Peptide Council' },
          { name: 'Dr. Jay Bhaumik', org: 'Thesis Pharmacy' },
          { name: 'Nate Hill', org: 'Strive Pharmacy' },
          // Sep 2 2026 (Sara, text): "Please take shaun nooriqan off of here"
          // — Noorian removed from this panel; his grid card is hidden too.
        ],
        tba: 'Moderator to be announced',
      },
      {
        period: 'afternoon', time: '3:00 PM', title: 'Domestic Manufacturing and the Peptide Supply Chain', type: 'session',
        // Aug 27 2026: Bryant removed as moderator — the live run-of-show has
        // him off this panel (he stays on Fifty States, confirmed by Sara's
        // text). The sheet's new moderator (Rich McCormick) and panelist
        // (Matt Montes De Oca, Strive) were HELD per Sara: "Don't add
        // McCormick or Matt yet — confirming today!"
        // Sep 2 2026 (Sara, ticketing/website call, 01:12): "you can update
        // the domestic manufacturing panel ... the people speaking. And Lily
        // is going to speak, so you can add her." Row filled from the live
        // tracker: McCormick moderating (she is chasing his headshot), Beach,
        // Kupiec, Montes De Oca. Beach's spelling follows her own card.
        speakers: [
          { name: 'Rep. Rich McCormick', role: 'Moderator', org: 'U.S. House of Representatives' },
          { name: 'Lilly Beach', org: 'American Sciences' },
          { name: 'Tom Kupiec, PhD', org: 'ARL' },
          { name: 'Matt Montes De Oca', org: 'Strive Pharmacy' },
        ],
      },
      {
        // Sep 3 2026: title per the live run-of-show. Buhler (Ways2Well) is on
        // the row untagged — held.
        period: 'afternoon', time: '3:35 PM', title: 'Beyond the Headlines: The Future of Stem Cells in America', type: 'session',
        // Panel sponsorship per Sara's Aug 21 forward of the MuseCell thread
        // ($20k panel inclusion). Logo is their white horizontal SVG — the
        // Program component renders it on a dark chip since the section
        // background is light.
        sponsor: { name: 'MuseCell Innovations', logo: '/images/sponsors/musecell-horizontal-white.svg' },
        // Sep 2 2026: Travis Smith confirmed as moderator per Sara's Aug 27
        // email ("he is the moderator for the stem cell panel").
        speakers: [
          { name: 'Travis Smith, DO, FACEP', role: 'Moderator', org: 'HHS / OASH' },
          { name: 'Chuck Meeker, PhD, JD', org: 'AAPM Medical Advisory Board' },
          { name: 'Jimmy St. Louis', org: 'Agentis' },
          // Sep 2 2026: the sponsor's own seat — see his card in speakers-data.
          { name: 'Dominik Duscher, MD, PhD', org: 'MuseCell Innovations' },
        ],
      },
      {
        // Sep 3 2026: moved from 10:40 AM to 4:10 PM per the live Day 1
        // run-of-show. The tracker's moderator seat is Rep. Eli Crane
        // (untagged — off until confirmed) with Robichaux as panelist 1, so
        // he is no longer shown as moderator. Sponsor column reads
        // "Metabolic Code" — no logo asset yet, chip not wired.
        // Sep 2 2026 (Sara, same call): "we did get one more sitting
        // representative that's going to be moderating a panel ... Eli Crane
        // is going to be moderating the veteran panel" — that is the
        // confirmation; the slot moved to 4:10 so he can be there.
        period: 'afternoon', time: '4:10 PM', title: 'Serving Those Who Served: Peptide Medicine and Veteran Health', type: 'session',
        speakers: [
          { name: 'Rep. Eli Crane', role: 'Moderator', org: 'U.S. House of Representatives' },
          { name: 'Chad Robichaux', org: 'Mighty Oaks Foundation' },
          { name: 'Colton Hill', org: 'Core Medical Group' },
          { name: 'Nick Koumalatsos', org: 'Fmr. U.S. Marine Special Operations' },
          { name: 'Ray Care', org: 'Fmr. U.S. Navy SEAL' },
        ],
      },
      {
        // Aug 25 2026: Kristen Gullott confirmed as moderator (tracker +
        // user's ask; spelling per her own LinkedIn/IG handles).
        // Sep 3 2026: 4:40 PM per the live run-of-show. Conway, Perry and
        // Tuberville are on the row, all untagged/"to confirm" — held.
        period: 'afternoon', time: '4:40 PM', title: 'Fifty States, Fifty Rulebooks: State Regulation of Peptide Medicine', type: 'session',
        speakers: [
          { name: 'Kristen Gullott', role: 'Moderator', org: 'AAPM Government Advisory Board' },
          { name: 'Gov. Ricardo Rossello', org: 'Former Governor of Puerto Rico' },
          { name: 'Gov. Phil Bryant', org: 'Former Governor of Mississippi' },
        ],
        tba: 'Additional panelists to be announced',
      },
      {
        // Sep 3 2026: 5:15 PM per the live run-of-show.
        period: 'afternoon', time: '5:15 PM', title: 'Where Do We Go From Here: The Post-PCAC Landscape', type: 'session',
        speakers: [
          { name: 'Lee Rosebush, PharmD, JD', org: 'Chairman, AAPM' },
        ],
        tba: 'Moderator and additional panelists to be announced',
      },
      {
        period: 'afternoon', time: '5:45 PM', title: 'Day 1 Closing Remarks', type: 'remarks',
        speakers: [{ name: 'AAPM Leadership' }],
      },
      // Sep 3 2026: the tracker no longer lists the reception; its header still
      // says 5:25–6:55 PM from the Aug draft. Kept, pushed after closing.
      { period: 'afternoon', time: '6:00 PM', title: 'Evening Reception', type: 'break' },
    ],
  },
  {
    id: 'day2',
    label: 'Day 2',
    date: 'Friday, September 18',
    theme: 'Clinical Education & Practice',
    note: 'Continuing education programming. Session times and additional sessions to be announced.',
    sessions: [
      { period: 'morning', time: '8:00 AM', title: 'Registration, Check-In & Breakfast', type: 'break' },
      {
        period: 'morning', time: '8:40 AM', title: 'Welcome & Opening Remarks', type: 'remarks',
        speakers: [{ name: 'Dr. Pradeep Albert, MD', org: 'AAPM Medical Advisory Board' }],
      },
      {
        // Aug 25 2026: real talk title + description from Christian LaValle's
        // Aug 23 email (forwarded by Sara) — replaces the placeholder title
        // "A Systems-Biology Framework for Precision Peptide Therapy", which
        // was actually the talk's subtitle (now the `topic` line).
        // Sep 2 2026 (Sara, text, 7:34 PM, "ASAP"): title changed to
        // "Metabolic Resilience and the Role of Nutrients and Peptides"; the
        // description below still opens with the old title, kept as she gave
        // no replacement copy.
        period: 'morning', time: '9:00 AM', title: 'Metabolic Resilience and the Role of Nutrients and Peptides', type: 'session',
        topic: 'A systems-biology framework for precision peptide therapy',
        description: [
          'Signal, Substrate, System presents Jim LaValle’s systems-biology approach to peptide therapy. Rather than viewing peptides as stand-alone solutions or relying on indiscriminate multi-peptide stacks, Jim will explain how clinical response depends on matching the right biological signal to the patient’s nutrient status, metabolic health, mitochondrial function, inflammatory burden, gut integrity, sleep, medication use, and recovery capacity. Using MOTS-c, BPC-157, KPV, TB-500, Semax, and Epitalon as practical examples, the session will demonstrate how to identify the dominant biological bottleneck, select the fewest appropriate peptides, provide targeted nutritional support, monitor outcomes, and determine when an additional peptide is truly justified.',
          'The presentation will also address how clinicians can critically interpret the available evidence and navigate the evolving regulatory, sourcing, quality, and compounding landscape while maintaining patient safety, clinical accountability, and realistic expectations.',
        ],
        speakers: [{ name: 'Jim LaValle', org: 'Virtual session' }],
      },
      {
        // Sep 3 2026: real title from the live Day 2 run-of-show (row 7). The
        // tracker appends "+ Q&A" with a note asking "Can we do 15 minute QA
        // at the end" — a question, not a decision, so the Q&A is not shown.
        period: 'morning', time: '10:00 AM', title: 'Peptides, Compounding, and the Law', type: 'session',
        speakers: [{ name: 'Lee Rosebush, PharmD, JD', org: 'Chairman, AAPM' }],
      },
      {
        period: 'morning', time: '11:00 AM', title: 'The Peptide Playbook', type: 'session',
        topic: 'Seasonal & Circadian Optimization for Longevity Medicine',
        speakers: [{ name: 'Elizabeth F. Yurth, MD, ABPMR, ABAARM, FAARM' }],
      },
      {
        // Sep 3 2026: per Sara's text to the user ("we basically need to make
        // a 30 min slot for keynote interview between Shaun Noorian and Emily
        // Kaplan on day 2 ... with a 20 min break beforehand for lunch. I can
        // update details in spreadsheet tomorrow AM"). Time is the tracker's
        // 12:00–12:30 row (still yellow there — Sara's text is the
        // confirmation). The 20-minute lunch break is NOT placed yet: Yurth
        // runs to 12:00 and Husain starts 12:30, so there is no room until
        // Sara reshuffles the sheet. Sponsor is Empower Pharmacy (her Sep 2
        // tracker comment: "make sure empower logo is on here") — no logo
        // asset has been sent, so no chip until one lands.
        period: 'afternoon', time: '12:00 PM', title: 'Keynote Interview', type: 'keynote',
        speakers: [
          { name: 'Shaun Noorian', org: 'Founder & CEO, Empower Pharmacy' },
          { name: 'Emily Kaplan', org: 'CEO & Co-Founder, MetFix' },
        ],
      },
      {
        // Sep 3 2026: real title from the live Day 2 run-of-show (row 11,
        // green) — replaces the "Case-Based Clinical Reviews" placeholder.
        period: 'afternoon', time: '12:30 PM', title: 'Beyond Weight Loss', type: 'session',
        topic: 'The Cardiovascular Revolution of GLP1 Therapy',
        speakers: [{ name: 'Abid Husain, MD, FACC, ABAARM, FSSRP' }],
      },
      {
        // Sep 1 2026: real title and roster from the live Day 2
        // run-of-show, prompted by Sara's ask to add Dr. Murphy ("he'll be
        // speaking on Day 2"). Bhakri and Jazayeri were held back then
        // because Sara's own email to Murphy called Bhakri "(hopefully)".
        // Sep 3 2026: the row (12) is green/confirmed in the live tracker
        // (user's screenshot), so both are seated; subtitle is the tracker's
        // own ("The molecules clinicians keep coming back to"). Neither has
        // a speaker card yet — no bio or headshot has been sent.
        period: 'afternoon', time: '1:30 PM', title: 'Peptides for Life', type: 'session',
        topic: 'The molecules clinicians keep coming back to',
        speakers: [
          { name: 'Dr. Pradeep Albert, MD', role: 'Moderator', org: 'AAPM Medical Advisory Board' },
          { name: 'Dr. Steven A.R. Murphy, MD', org: 'Concierge Medical Associates' },
          { name: 'Dr. Abud Bhakri' },
          { name: 'Dr. Reza Jazayeri, MD' },
        ],
      },
      {
        // Sep 1 2026: real lecture title from Aria Sahota's (BioReset) email —
        // "Lecture Title FINAL (APPROVED BY DR. COOK)". The 60-minute CME
        // framing is hers too; the slot runs 2:30–3:30, ahead of Morse at 3:30.
        // Her lecture SUMMARY is deliberately NOT published: she sent it as a
        // "draft placeholder", marked "Subject to change by DR. COOK" and still
        // awaiting his and their team's review. Add it once she confirms it is
        // final — same shape as LaValle's `description` above.
        period: 'afternoon', time: '2:30 PM', title: 'Peptide Biology and Clinical Applications', type: 'session',
        topic: '60-minute CME lecture',
        speakers: [{ name: 'Dr. Matt Cook, MD', org: 'BioReset Medical' }],
      },
      {
        // Aug 27 2026: real title from the live run-of-show (Day 2 tab).
        period: 'afternoon', time: '3:30 PM', title: 'Peptides & the Immune System', type: 'session',
        topic: 'Precision tools for immune optimization',
        speakers: [{ name: 'Dr. Jesse Morse, MD', org: 'The Osteopathic Center' }],
      },
      {
        // Sep 3 2026: title, subtitle and description from the live Day 2
        // run-of-show (row 15) — Dr. Duque's own copy, verbatim. The tracker
        // has the slot as 4:30–5:30.
        period: 'afternoon', time: '4:30 PM', title: 'Beyond Collagen', type: 'session',
        topic: 'Peptide Signaling and Extracellular Matrix Remodeling in Skin',
        speakers: [{ name: 'Dr. Marisol Duque, MD' }],
        description: [
          'This presentation explores the extracellular matrix as a dynamic signaling environment rather than simply a structural scaffold. It examines how peptides can influence cellular communication, fibroblast activity, collagen and elastin homeostasis, matrix organization, and tissue repair. At its core is a broader concept of regeneration: true regeneration is not simply the replacement of tissue, but the restoration of biological communication.',
          'From this perspective, skin remodeling and healing cannot be understood as isolated events occurring only within the skin. They are systemic, interconnected biological processes, influenced by immune, inflammatory, metabolic, vascular, neuroendocrine, and cellular signaling networks. Moving beyond the traditional concept of “collagen stimulation,” this lecture explores how peptide signaling may help restore the communication and coordination necessary for effective extracellular matrix remodeling, tissue repair, and skin regeneration, while examining current evidence, clinical applications.',
        ],
      },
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
