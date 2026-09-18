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
      // Sep 10 2026 (Sara, "09/10 Congress Website Updates" email): the first
      // part of the day is now an open press window. Her three lines verbatim
      // (her "8-8:30 PM" is the AM slot; the tracker's merged row reads
      // 8:00-9:20 "Registration - Open Press Window"). Welcome moved 8:40 →
      // 9:20 per the same tracker copy.
      // Sep 15 2026 (user, from Sara): general registration opens 8:00 with
      // press registration; the open media session runs 8:20-9:15, then the
      // press is closed out 9:15-9:20 ahead of the 9:20 Welcome.
      // Sep 15 2026 (Sara by text): "we dont need to separate registration by
      // Press and general. We can just do 1 line item" — her wording verbatim.
      { period: 'morning', time: '8:00 AM', title: 'Registration: Press & General', type: 'break' },
      { period: 'morning', time: '8:20 AM', title: 'Open Press / Media Hour', type: 'session' },
      { period: 'morning', time: '9:15 AM', title: 'Closed Press', type: 'break' },
      // Sep 2 2026 (Sara, on the ticketing/website call): the Pledge of
      // Allegiance is off — "I don't think Goldberg is going to do this."
      {
        period: 'morning', time: '9:20 AM', title: 'Welcome & Opening Remarks', type: 'remarks',
        speakers: [
          { name: 'Lee Rosebush, PharmD, JD', org: 'Chairman, AAPM' },
          { name: 'Sara Totri', org: 'COO, AAPM' },
          { name: 'Dr. Pradeep Albert, MD', org: 'AAPM Medical Advisory Board' },
        ],
      },
      // Sep 10 2026: "The Vote and What Follows" (8:55 AM) is OFF the page. The
      // open press window now runs 8:00-9:20 and Welcome sits at 9:20, so the
      // slot no longer exists; the live tracker has dropped the session row
      // too (its old seats now hang off the merged press-window row). Kept
      // here commented out in case Sara re-slots it — do not delete.
      // {
      //   // Sep 3 2026: re-synced to the live Day 1 run-of-show. Rosebush is the
      //   // moderator there, tagged (CONFIRMED); Sara Totri is not on the row.
      //   // Buhler, Tatem and Fensky are also seated in the tracker but carry
      //   // no confirmation tag, so they stay off until Sara clears them.
      //   period: 'morning', time: '8:55 AM', title: 'The Vote and What Follows', type: 'session',
      //   topic: 'Peptide medicine after the July 2026 PCAC meeting',
      //   // Sep 3 2026 (evening): seats filled from the xlsx export of the live
      //   // tracker, which carries the cell colours the Drive export lost —
      //   // green = confirmed per Sara's legend.
      //   speakers: [
      //     { name: 'Lee Rosebush, PharmD, JD', role: 'Moderator', org: 'Chairman, AAPM' },
      //     { name: 'Brigham Buhler', org: 'Ways2Well / ReviveRx' },
      //     { name: 'Michael Boes', org: 'AAPM Government Advisory Board' },
      //     { name: 'Dr. Alex Tatem, MD' },
      //     { name: 'Timothy D. Fensky, RPh, DPh, FACA', org: 'The Peptide Council' },
      //   ],
      //   // Sep 4 2026: description verbatim from the live Day 1 run-of-show
      //   // (Sara by text: "New titles, subtitles and descriptions").
      //   description: [
      //     'In July 2026, the FDA\'s Pharmacy Compounding Advisory Committee voted favorably on six of seven peptides nominated to the 503A bulks list. A committee recommendation is not a rule, and the distance between the two is where the next year of this field will be decided. The people who were in the room open the congress with a plain account of what the votes did and did not settle: which substances moved, what the agency does with a recommendation, what enforcement discretion still covers, and which questions the committee left open. The rest of the day proceeds from this.',
      //   ],
      // },
      {
        period: 'morning', time: '9:30 AM', title: "The Evidence Gap: Hormones, Peptides, and Women's Health Across a Lifespan", type: 'session',
        topic: 'Three clinicians on sequencing care when the research has not caught up',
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
        // Sep 4 2026: description verbatim from the live Day 1 run-of-show
        // (Sara by text: "New titles, subtitles and descriptions").
        description: [
          'Women make up half the patient population and a fraction of the research. The studies that exist skew postmenopausal, androgen therapy in women is largely unexamined, and patients do not wait for trials. Three clinicians who treat these women every day discuss what the exam room has taught them: that care has to be sequenced. Hormones as the foundation, metabolic health alongside, and peptide therapy layered onto a foundation that is already sound, an adjunct with real promise that the research has yet to catch up to. A conversation about women\'s health across a lifespan, and what closing that gap would take.',
        ],
      },
      {
        period: 'morning', time: '10:05 AM', title: 'The Future of American Healthcare: From Argument to Agenda', type: 'session',
        topic: 'What the reform agenda actually asks for, and who would have to act',
        speakers: [
          // Sep 9 2026: Lyons's card (bio + headshot, via Cooper Deal / MAHA
          // Action) is now in speakers-data; seat unchanged.
          // Sep 10 2026 (Sara, "09/10 Congress Website Updates" email): "Lee
          // Rosebush is the moderator" — Lyons drops to panelist. NOTE the live
          // tracker row no longer lists Lyons at all (Moderator: Rosebush,
          // Panelist 1: Means, Panelist 3: Michael Boes, unconfirmed); Sara
          // did not ask to remove him, so he stays until she does.
          { name: 'Lee Rosebush, PharmD, JD', role: 'Moderator', org: 'Chairman, AAPM' },
          { name: 'Calley Means', org: 'Senior Adviser, Office of the Secretary, HHS' },
          { name: 'Tony Lyons', org: 'Skyhorse Publishing' },
          // Sep 15 2026 (Sara by text, screenshot of this panel): "we need to
          // add Michael Boes to this panel" — the tracker's Panelist 3 seat,
          // now confirmed. Org matches his card.
          { name: 'Michael Boes', org: "Chief MAHA Officer, Steak 'n Shake" },
        ],
        // Sep 10 2026: description replaced verbatim per Sara's "09/10
        // Congress Website Updates" email (matches the live tracker cell).
        description: [
          'Most Americans know the system is broken. The current model patents drugs, keeps people on them for life, and gives them short appointments. The model people want is preventive and personal: real food, movement, and therapies like peptides, chosen with a doctor who has time for them. That argument has been won. This panel is about the agenda: what has to change in government, industry and the supply chain to get that care to everyone, and who has to act.',
        ],
      },
      {
        // Sep 3 2026 (evening): Emily Kaplan's solo session, green in the
        // tracker's xlsx export (row 9). Title verbatim from the sheet.
        period: 'morning', time: '10:40 AM', title: 'Time for a Health Freedom Revolution', type: 'session',
        topic: 'How our current healthcare marketplace is not designed to treat the end user',
        speakers: [{ name: 'Emily Kaplan', org: 'CEO & Co-Founder, MetFix' }],
        // Sep 4 2026: description verbatim from the live Day 1 run-of-show
        // (Sara by text: "New titles, subtitles and descriptions").
        description: [
          'A market works when the person receiving the product is the person choosing and paying for it. American healthcare is not built that way, and most of its familiar frustrations follow from that single structural fact. This session traces the consequences: pricing no one can see in advance, care decided by coverage rather than by indication, and an evidence apparatus whose incentives point away from the questions patients most want answered. A case for why access, transparency, and the right to choose a therapy belong in the same conversation as clinical evidence.',
        ],
      },
      {
        // Sep 15 2026 (Sara by text, 20:12): "we need to switch the veteran
        // health panel (serving those who served) with the 'How to do peptide
        // right' panel at 11:15 AM" — moved here from 4:10 PM. NOTE: the 4:10
        // slot was chosen on Sep 2 so Rep. Crane could attend; asked Sara to
        // confirm 11:15 works for him.
        // Sep 3 2026: moved from 10:40 AM to 4:10 PM per the live Day 1
        // run-of-show. The tracker's moderator seat is Rep. Eli Crane
        // (untagged — off until confirmed) with Robichaux as panelist 1, so
        // he is no longer shown as moderator. Sponsor column reads
        // "Metabolic Code" — no logo asset yet, chip not wired.
        // Sep 2 2026 (Sara, same call): "we did get one more sitting
        // representative that's going to be moderating a panel ... Eli Crane
        // is going to be moderating the veteran panel" — that is the
        // confirmation; the slot moved to 4:10 so he can be there. (His cell
        // is still yellow in the Sep 3 xlsx export — kept on her spoken word.)
        period: 'morning', time: '11:15 AM', title: 'Serving Those Who Served', type: 'session',
        topic: 'Peptide medicine, hormone therapy, and a year of federal movement on veteran access',
        speakers: [
          { name: 'Rep. Eli Crane', role: 'Moderator', org: 'U.S. House of Representatives' },
          { name: 'Chad Robichaux', org: 'Mighty Oaks Foundation' },
          { name: 'Colton Hill', org: 'Core Medical Group' },
          { name: 'Nick Koumalatsos', org: 'Fmr. U.S. Marine Special Operations' },
          { name: 'Ray Care', org: 'Fmr. U.S. Navy SEAL' },
        ],
        // Sep 4 2026: description verbatim from the live Day 1 run-of-show
        // (Sara by text: "New titles, subtitles and descriptions").
        description: [
          'Veterans carry a burden of traumatic brain injury, chronic pain, and treatment-resistant symptoms that conventional pathways have not resolved, and many pursue options outside the VA at their own expense. Two federal developments this year moved that conversation out of the margins. In July, Secretary Hegseth announced annual testosterone screening for service members 30 and older, with replacement therapy left to the individual\'s choice, a policy that raises an unanswered question about who carries that care once a service member separates and becomes a VA patient. On September 1, Rep. Nancy Mace introduced the PEPTIDES for Veterans Act, directing the VA to modernize its definitions, review the research, report to Congress within 180 days, and stand up a pilot program in VA facilities if the evidence supports one. The veterans on this stage have lived that gap. They take up what both moves imply from the receiving end: what veterans are actually using today and how they came to it, where the promise outruns the evidence, what the VA\'s own record on hormone therapy should teach the agency about doing this well, and what it would take to deliver these options inside federal care rather than around it.',
        ],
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
        period: 'morning', time: '11:45 AM', title: 'Human Performance and Recovery: What Practice Knows Before the Evidence Arrives', type: 'session',
        topic: 'Athletes, clinicians, and the gap between what is used and what is proven',
        sponsor: { name: 'Enhanced Games', logo: '/images/sponsors/enhanced-games-white.png' },
        speakers: [
          { name: 'Jimmy St. Louis', role: 'Moderator', org: 'Agentis' },
          { name: 'Brett Hawke', org: 'Head Swimming Coach, Enhanced Games' },
          { name: 'Jacob Nachinson', org: "Overtime Men's Health" },
          // Sep 9 2026: Matadi seated — Sara asked Enhanced (Kristin Abraham)
          // for his bio/headshot "for the conference website and programming".
          { name: 'Emmanuel Matadi', org: 'Three-Time Olympian, Enhanced Games' },
          // Sep 15 2026 (Sara by text, screenshot of this panel): "Can we add
          // Dr. Abud Bakri to this panel discussion?" — he was already on the
          // tracker's Human Performance row; hold lifted. Same name/org as his
          // Day 2 Peptides for Life seat.
          { name: 'Dr. Abud Bakri, MD', org: 'The Systems · Enhanced Games Independent Medical Commission' },
        ],
        tba: 'Additional athlete panelists to be announced',
        // Sep 4 2026: description verbatim from the live Day 1 run-of-show
        // (Sara by text: "New titles, subtitles and descriptions").
        description: [
          'Elite sport has always adopted recovery interventions ahead of the evidence, and what athletes and their physicians learn under real conditions tends to reach general practice years later. This panel puts competitors alongside the clinicians who treat them to examine what is actually being used for injury recovery, sleep, tissue repair, and return to training, what the published record supports, and where practice has run ahead of it. A frank conversation about performance at the limit, and about what responsible translation to ordinary patients would require.',
        ],
      },
      { period: 'morning', time: '12:15 PM', title: 'Lunch Break', type: 'break' },
      {
        // Sep 3 2026: 12:35 PM per the live run-of-show. The keynote name on
        // the row (Diane Harshbarger) carries no confirmation tag — held.
        // Sep 3 2026 (evening): green in the xlsx export. The sheet spells her
        // "Diane Harshbarger"; the Congresswoman's name is Diana Harshbarger
        // (TN-1, a compounding pharmacist by trade), used here.
        // Sep 7 2026: her office (Max Mallhi, Sep 3) sent headshot + bio;
        // her card now leads the speaker grid.
        period: 'afternoon', time: '12:35 PM', title: 'Featured Keynote: A Pharmacist in Congress', type: 'keynote',
        topic: 'The view from inside the legislative process',
        speakers: [{ name: 'Rep. Diana Harshbarger', org: 'U.S. House of Representatives' }],
        // Sep 4 2026: description verbatim from the live Day 1 run-of-show
        // (Sara by text: "New titles, subtitles and descriptions").
        description: [
          'Very few members of Congress have filled a prescription. Our keynote brings a licensed pharmacist\'s understanding of compounding to a legislative body that mostly lacks one. The address covers how peptide medicine reads from the Hill, what moves an agency and what does not, where the field\'s arguments land with members and where they fall flat, and what an organized profession can realistically ask of Congress in the coming session. Practical guidance on the mechanics of influence for a field new to using them.',
        ],
      },
      {
        period: 'afternoon', time: '1:05 PM', title: 'When Patient Need Outgrows the Rulebook, Who Moves First?', type: 'session',
        topic: 'Peptides, Testosterone, hCG, Stem Cells: Four Federal Fixes American Men Can\'t Wait For',
        // Aug 27 2026: Admiral Brian Christine added per Sara's call
        // ("we need to add him to the men's health panel as well").
        // Sep 3 2026 (evening): Jimmy St. Louis in the moderator seat, green
        // in the xlsx export. Sponsor column reads Bio Design — no logo yet.
        // Sep 5 2026: title, subtitle, seating and description replaced with
        // Alex Tatem's rewrite (his 2:58 PM email to Sara, forwarded with
        // "@ali please update the conference website"). Tatem moderates
        // again; St. Louis back to panelist; orgs as he listed them.
        speakers: [
          { name: 'Dr. Alex Tatem, MD', role: 'Moderator', org: 'U.S. Urology Partners' },
          { name: 'Admiral Brian Christine, M.D.', org: 'Assistant Secretary for Health, HHS' },
          { name: 'Jimmy St. Louis', org: 'Agentis Longevity · Personalized Health Association' },
          // Sep 15 2026 (Sara by text): listed as CEO of EVEXIAS Life Sciences.
          { name: 'Dan DeNeui', org: 'CEO, EVEXIAS Life Sciences' },
          // Sep 3 2026: Jacob Nachinson moved to the 11:45 AM athletic panel,
          // where the live tracker actually seats him.
        ],
        // Sep 5 2026: description verbatim from Alex Tatem's email.
        description: [
          'The man in the exam room has changed. He arrives asking for a peptide by name, sometimes with a vial in his bag that he bought online. He needs that peptide to come from a pharmacist instead of a website. He needs testosterone for a deficiency his doctor can measure, and he needs to stay fertile while he takes it. He needs regenerative care from a physician he can drive to instead of a clinic he has to fly to. Wanting the latest thing is demand. A man who cannot stay fertile on his own essential therapy has a need, and need is the standard the law itself sets.',
          'The rules governing what men can receive as treatment were written in 1990, 2009 and 2013. Six peptides won a federal advisory vote in July and still cannot be legally compounded. Testosterone is vital medicine, yet men who need it are often treated like drug seekers because a statute written in response to doping scandals put it in Schedule III. Compounded hCG and FSH vanished in 2020 because of a reclassification, not a safety problem. Three federal appeals courts have said a clinic-made stem cell product is a drug, and no practical pathway exists for a physician who wants to offer one and collect the data.',
          'A practicing urologist, the Assistant Secretary for Health, a clinical platform CEO, and a compounding pharmacy leader take on these problems one at a time: the specific fix, who has the authority to sign it, and who moves first. The goal is to craft a framework that makes the United States the place the world comes to for men\'s health, not the place its patients leave.',
        ],
      },
      {
        period: 'afternoon', time: '1:40 PM', title: 'Reach and Responsibility', type: 'session',
        topic: 'What a field owes the public that is listening to it',
        // Aug 25 2026: Brecka + Greenfield added per Sara's text; the tracker
        // has Brecka moderating this panel, so Tatem moves to panelist.
        // Aug 25 2026 (evening): Brigham Buhler added per Sara's text
        // ("Brigham Buhler is on the reach nd responsibility panel").
        // Aug 27 2026: moderator corrected back to Tatem per the LIVE
        // run-of-show (read via Drive) — its Moderator column says "Dr. Alex
        // Tatem - Confirmed" and lists "Gary Brecka - Virtual" as a panelist.
        // The old Speaker Tracker tab (Brecka as moderator) is stale.
        // Sep 3 2026 (evening): the xlsx export has Dr. Jessica Duncan in the
        // moderator seat (green) with Tatem as a panelist — supersedes the
        // Aug "moderator back to Tatem" note. All five seats green.
        speakers: [
          { name: 'Dr. Jessica Duncan, MD', role: 'Moderator', org: 'IVIM Health' },
          { name: 'Dr. Alex Tatem, MD' },
          { name: 'Ben Greenfield', org: 'Ben Greenfield Life' },
          { name: 'Brigham Buhler', org: 'Ways2Well / ReviveRx' },
          { name: 'Gary Brecka', org: 'The Ultimate Human (virtual)' },
        ],
        // Sep 4 2026: description verbatim from the live Day 1 run-of-show
        // (Sara by text: "New titles, subtitles and descriptions").
        description: [
          'The people on this stage reach audiences larger than most medical journals will ever have. That reach has brought patients to legitimate care and, at the edges, carried claims further than the evidence supports. This is a working conversation about the obligation that comes with the microphone: how to convey a promising therapy without overselling it, how to qualify a mechanism honestly for a lay audience, what to do when a product relationship sits behind a recommendation, and how the field protects its credibility while it is still being formed.',
        ],
      },
      {
        // Sep 9 2026: moved up to 2:15-2:45 PM per the live Day 1 run-of-show
        // (swapped with What's Next for Compounding, now 3:00 PM). Planning
        // call on the sheet: 09/14 at 2 PM EST.
        period: 'afternoon', time: '2:15 PM', title: 'Bringing the Molecule Home: Domestic Manufacturing and the Peptide Supply Chain', type: 'session',
        topic: 'The manufacturers and laboratories committed to building it here',
        // Aug 27 2026: Bryant removed as moderator — the live run-of-show has
        // him off this panel (he stays on Fifty States, confirmed by Sara's
        // text). The sheet's new moderator (Rich McCormick) and panelist
        // (Matt Montes De Oca, Strive) were HELD per Sara: "Don't add
        // McCormick or Matt yet — confirming today!"
        // Sep 2 2026 (Sara, ticketing/website call, 01:12): "you can update
        // the domestic manufacturing panel ... the people speaking. And Lily
        // is going to speak, so you can add her." Row filled from the live
        // tracker: McCormick moderating (she is chasing his headshot), Beach,
        // Kupiec, Montes De Oca. Beach's spelling follows her own card;
        // Montes de Oca's (lowercase "de", PharmD) follows his Sep 3 bio.
        speakers: [
          { name: 'Rep. Rich McCormick', role: 'Moderator', org: 'U.S. House of Representatives' },
          { name: 'Lilly Beach', org: 'American Sciences' },
          { name: 'Tom Kupiec, PhD', org: 'ARL' },
          { name: 'Matt Montes de Oca, PharmD', org: 'Strive Pharmacy' },
        ],
        // Sep 4 2026: description verbatim from the live Day 1 run-of-show
        // (Sara by text: "New titles, subtitles and descriptions").
        description: [
          'The overwhelming majority of peptide active pharmaceutical ingredient reaching American patients is synthesized overseas, and the largest share of it comes from China. That is a quality problem, because a purchaser cannot inspect the facility or verify the paperwork. It is also a strategic one, because a supply that concentrated is a supply that can be restricted. Every company on this stage has chosen to build the alternative here. American synthesis, American testing, and documentation a buyer can actually stand behind. Manufacturers, analytical laboratories, and policymakers on what domestic production costs today, what capacity already exists, what still has to be imported, and what would have to change for the United States to become a producer of these medicines rather than a customer for them.',
        ],
      },
      {
        // Aug 25 2026: panel filled per the user's ask + the Aug 25 tracker
        // run-of-show (all five listed there). Tracker status is still
        // "Named - No Agreement" for these — user overrode the confirmed-only
        // rule. No moderator named in the run-of-show.
        // Sep 9 2026: the live Day 1 run-of-show now has this panel at
        // 3:00-3:30 PM and Domestic Manufacturing at 2:15-2:45 PM (they
        // were the other way round on Sep 4) — swapped to match. Planning
        // call on the sheet: 09/11 at 11 AM.
        period: 'afternoon', time: '3:00 PM', title: "What's Next for Compounding: From Bulks List to Bench", type: 'session',
        topic: 'What a favorable vote means for the pharmacies that have to make it',
        // Sep 3 2026 (evening): Hodges sits in the tracker's moderator column
        // (green), so he moderates.
        speakers: [
          { name: 'Shawn Hodges, PharmD', role: 'Moderator', org: 'Revelation Pharma' },
          { name: 'Timothy D. Fensky, RPh, DPh, FACA', org: 'The Peptide Council' },
          { name: 'Dr. Jay Bhaumik', org: 'Thesis Pharmacy' },
          { name: 'Nate Hill', org: 'Strive Pharmacy' },
          // Sep 9 2026: Mikhael seated per Sara's forward of his Sep 8 bio
          // email ("add him as a speaker to the compounding panel as well").
          { name: 'Mark Mikhael, PharmD', org: 'Olympia Pharmaceuticals' },
          // Sep 2 2026 (Sara, text): "Please take shaun nooriqan off of here"
          // — Noorian removed from this panel (he now sits on the Day 2
          // keynote discussion instead).
        ],
        // Sep 4 2026: description verbatim from the live Day 1 run-of-show
        // (Sara by text: "New titles, subtitles and descriptions").
        description: [
          'If the recommended peptides reach the 503A list, the work of actually making them falls to compounding pharmacies operating under standards written for a different set of molecules. Pharmacy owners and industry leaders discuss what changes in practice: sourcing and qualifying active ingredients, beyond-use dating without a monograph, sterility and potency testing, the 503A and 503B divide and what each pathway permits, and how buyers should evaluate a compounder. A concrete look at how a favorable vote becomes a defensible product.',
        ],
      },
      {
        // Sep 3 2026: title per the live run-of-show. Buhler (Ways2Well) is on
        // the row untagged — held.
        period: 'afternoon', time: '3:35 PM', title: 'Beyond the Headlines: Can America Become the Stem Cell Capital of the World?', type: 'session',
        topic: 'Regulatory clarity, domestic access, and what happens if patients keep leaving',
        // Panel sponsorship per Sara's Aug 21 forward of the MuseCell thread
        // ($20k panel inclusion). Logo is their white horizontal SVG — the
        // Program component renders it on a dark chip since the section
        // background is light.
        sponsor: { name: 'MuseCell Innovations', logo: '/images/sponsors/musecell-horizontal-white.svg' },
        // Sep 2 2026: Travis Smith confirmed as moderator per Sara's Aug 27
        // email ("he is the moderator for the stem cell panel").
        speakers: [
          { name: 'Travis Smith, DO, FACEP', role: 'Moderator', org: 'HHS / OASH' },
          // Sep 17 2026: credentials reworded per Sara's text ("can we make an
          // adjustment to Chuck's credentials on the panel?"), her longer option
          // verbatim — it names Hyagen, which the old advisory-board line didn't.
          { name: 'Charles “Chuck” Meeker, Ph.D., Esq.', org: 'President & Founder, Hyagen Medical | Regenerative Medicine & Regulatory Compliance Expert' },
          { name: 'Jimmy St. Louis', org: 'Agentis' },
          // Sep 2 2026: the sponsor's own seat — see his card in speakers-data.
          { name: 'Dominik Duscher, MD, PhD', org: 'MuseCell Innovations' },
          // Sep 3 2026 (evening): green in the xlsx export.
          { name: 'Brigham Buhler', org: 'Ways2Well / ReviveRx' },
        ],
        // Sep 4 2026: description verbatim from the live Day 1 run-of-show
        // (Sara by text: "New titles, subtitles and descriptions").
        description: [
          'The future of stem cells and regenerative medicine in the United States is no longer only a scientific conversation. It is a conversation about regulation, patient access, clinical responsibility, domestic innovation, and how emerging medicine is communicated to the American public. As interest grows, policymakers, clinicians, industry leaders, and the press are being asked to navigate a scientific and regulatory landscape that has become genuinely complex. This panel starts with the ground floor. What is a human stem cell, how are these therapies administered and applied, and how do clinicians incorporate them into practice, including a fact and fiction segment on the claims that follow this field around. It then turns to the central question: how can the United States ensure responsible domestic manufacturing for regenerative medicine within existing regulatory pathways, while empowering clinicians and patients with greater clarity. The ask is clarity itself, what is and is not permitted and what should and should not be. Rather than positioning regulation and access as opposing forces, the panel examines what a thriving domestic regenerative medicine ecosystem would take, and what is already at risk. Without clarity, responsible innovation, investment, and patient demand keep moving outside the domestic market, a gray market fills the space they leave, and the United States loses an international race it is still in a position to win.',
        ],
      },
      {
        // Sep 15 2026 (Sara by text, 20:12): swapped with Serving Those Who
        // Served — this panel now sits in the veteran panel's old 4:10 PM slot.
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
        period: 'afternoon', time: '4:10 PM',
        title: 'How to Do Peptides Right',
        topic: 'The Northstar for digital health providers offering peptides',
        type: 'session',
        // Sponsor column reads Ivim (the lead sponsor). Chip uses the full
        // wordmark with its dark text swapped to white for the black chip.
        sponsor: { name: 'Ivim Health', logo: '/images/sponsors/ivim-full-white.svg' },
        speakers: [
          { name: 'Lee Rosebush, PharmD, JD', role: 'Moderator', org: 'Chairman, AAPM' },
          { name: 'Geoff Cook', org: 'CEO, Noom' },
          // Sep 4 2026: Sara by text — "make sure to add the CEO of Ivim
          // Health, Taylor Kantor to the telehealth panel". Title per the
          // tracker row and his Ivím provider page (Co-Founder and Chief
          // Medical Officer); Ivím's own site lists his brother Anthony as
          // CEO, so Sara's "CEO" is not used.
          // Sep 9 2026: CMO title removed per Sara's update list.
          { name: 'Dr. Taylor Kantor, MD', org: 'Co-Founder, Ivím Health' },
        ],
        // Sep 4 2026: description verbatim from the live Day 1 run-of-show
        // (Sara by text: "New titles, subtitles and descriptions").
        description: [
          'When these peptides become widely accessible, the first and loudest explanation most patients receive will not come from a medical society, a journal, or their own physician. It will come from a telehealth platform. Digital health companies are positioned to be the largest single voice in this field, and the practices behind that reach currently range from careful to indefensible. This panel sets out what responsible looks like when the prescriber is remote and the volume is national: the intake and labs that should precede a prescription, what genuine physician oversight requires, how a platform should evaluate the pharmacy filling its scripts, what marketing claims the evidence will support, and what the state medical boards are watching. A working standard for the operators who will be judged as a category.',
        ],
      },
      {
        // Aug 25 2026: Kristen Gullott confirmed as moderator (tracker +
        // user's ask; spelling per her own LinkedIn/IG handles).
        // Sep 3 2026: 4:40 PM per the live run-of-show. Conway, Perry and
        // Tuberville are on the row, all untagged/"to confirm" — held.
        period: 'afternoon', time: '4:40 PM', title: 'Fifty States, Fifty Rulebooks', type: 'session',
        topic: 'State regulation, public opinion, and the politics of peptide access',
        speakers: [
          // Sep 14 2026 (Sara, "Missing Bios" thread): Gullott off, Katie
          // Bryant Snell (BSS Global) in her place — takes the moderator seat.
          { name: 'Katie Bryant Snell', role: 'Moderator', org: 'BSS Global' },
          { name: 'Gov. Ricardo Rossello', org: 'Former Governor of Puerto Rico' },
          { name: 'Gov. Phil Bryant', org: 'Former Governor of Mississippi' },
          // Kellyanne Conway went live Sep 3 (green in the xlsx export) and
          // came off again Sep 4 — Sara by text: "Can you take Kellyanne
          // conway off of here for now? she is not fully confirmed yet".
          // Sep 11 2026: back on, per Sara's email ("please put her on the
          // Fifty States, Fifty Regulations panel"); card in speakers-data
          // from the headshot + "KAC Bio 9_2026.pdf" she attached.
          // Perry and Tuberville on the same row are yellow — still held.
          { name: 'Kellyanne Conway', org: 'Former Counselor to the President' },
        ],
        tba: 'Additional panelists to be announced',
        // Sep 4 2026: description verbatim from the live Day 1 run-of-show
        // (Sara by text: "New titles, subtitles and descriptions").
        description: [
          'Federal action sets the outer boundary. What a clinician may actually do is decided by a state medical board, a state pharmacy board, and a telehealth statute that stops at the state line, which leaves a national therapeutic field governed by fifty rulebooks, several of them in conflict. Former governors and state regulatory voices walk through how these rules actually get written, where the states are diverging fastest, what a multi-state practice has to track, and whether any workable convergence is possible. The panel then turns to the politics. National polling this summer found almost no organized opposition to prescription peptide access, alongside a very large share of the public with no opinion at all, the profile of an issue that is not yet polarized and is still available to be defined. A veteran pollster joins the panel to read those numbers: what an unformed electorate means for state legislators, for the coming cycle, and for how this field makes its case before someone else makes it for them.',
        ],
      },
      {
        // Sep 3 2026: 5:15 PM per the live run-of-show.
        period: 'afternoon', time: '5:15 PM', title: 'Where Do We Go From Here', type: 'session',
        topic: 'The post-PCAC landscape, state board guardrails, and the field\'s next twelve months',
        // Sep 3 2026 (evening): Buhler in the moderator column, green. Al
        // Carter / NABP was yellow — held until Sep 11 2026, when Sara asked
        // for him by name ("reflect his name and title as on the bio"); name
        // and title are NABP's own, see his card in speakers-data.
        speakers: [
          { name: 'Brigham Buhler', role: 'Moderator', org: 'Ways2Well / ReviveRx' },
          { name: 'Lee Rosebush, PharmD, JD', org: 'Chairman, AAPM' },
          { name: 'Lemrey “Al” Carter, PharmD, MS, RPh', org: 'Executive Director/Secretary, NABP' },
        ],
        tba: 'Additional panelists to be announced',
        // Sep 4 2026: description verbatim from the live Day 1 run-of-show
        // (Sara by text: "New titles, subtitles and descriptions").
        description: [
          'The congress closes where it opened, with a recommendation that still has to become a rule. This session converts the day into a working agenda: what the agency is likely to do and on what timeline, what the states will do in the meantime, and which standards the field should set for itself before someone else sets them. A representative of the National Association of Boards of Pharmacy joins to describe the machinery that will actually carry this, because a federal listing decision reaches patients through fifty state boards. What reporting will pharmacies dispensing peptides be expected to produce, what guardrails are the boards likely to put in place, how fast does state adoption follow a federal change, and what draws a board\'s attention to a compounder in the first place. Specific, forward-looking, and intended to send the room home with assignments rather than impressions.',
        ],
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
    // Sep 10 2026, Sara's text: "Can you add this to day 2 programming: An
    // accredited continuing medical education day. AOA credit is sponsored by
    // the Lake Erie College of Osteopathic Medicine (LECOM). With the LECOM
    // logo at the top". LECOM was named the accrediting institution in her
    // Aug 20 "Day 2 Logistics/ CME Accreditation" email (Dr. James Lin, DO).
    // The logo is Sara's own file ("LECOM logo.png", Jul 27 2026 "Website
    // Updates" email): blue lockup with the seal, on transparent.
    note: 'An accredited continuing medical education day. AOA credit is sponsored by the Lake Erie College of Osteopathic Medicine (LECOM).',
    accreditation: { logo: '/images/sponsors/lecom.png', name: 'Lake Erie College of Osteopathic Medicine' },
    sessions: [
      // Sep 3 2026 (afternoon): Day 2 rebuilt from the live tracker after
      // Sara's text ("I'm updating the schedule and details on day 2 right
      // now ... prioritize getting that updated asap"). Times, titles and the
      // description column are hers as of that read; descriptions are
      // verbatim, only split into paragraphs.
      { period: 'morning', time: '8:00 AM', title: 'Registration, Check-In & Breakfast', type: 'break' },
      {
        // Sep 11 2026: Dr. Lin (LECOM, the Day 2 accreditor) joins the
        // opening per Sara's email — see his card in speakers-data.
        period: 'morning', time: '8:40 AM', title: 'Welcome & Opening Remarks', type: 'remarks',
        speakers: [
          { name: 'Dr. Pradeep Albert, MD', org: 'AAPM Medical Advisory Board' },
          { name: 'James Y. Lin, DO', org: 'LECOM Institute for Successful Living' },
        ],
      },
      {
        // Description is the tracker's (Sara's) — it replaces the "Signal,
        // Substrate, System" copy from Christian LaValle's Aug 23 email.
        period: 'morning', time: '9:00 AM', title: 'Metabolic Resilience and the Role of Nutrients and Peptides', type: 'session',
        topic: 'A systems-biology framework for precision peptide therapy',
        description: [
          'Chronic low grade inflammation of metabolic origin, or metaflammation, links insulin resistance, cardiovascular risk, cognitive decline, and accelerated aging into a single clinical picture. In this session, James LaValle traces that pathway across five interconnected systems: glucose and lipid regulation, the HPA axis and allostatic load, gut barrier integrity and the microbiome, immune signaling, and mitochondrial function. For each, he reviews the published mechanism and the peptide and nutrient strategies being studied against it, including GLP-1 receptor agonists, BPC-157, KPV, larazotide, thymosin alpha-1, SS-31, and MOTS-c, alongside the clinical monitoring these approaches require. The session closes on mitochondrial protection as a recurring strategy for metabolic resilience, with a consistent emphasis on evidence informed, individualized care under licensed clinical judgment.',
        ],
        // Sep 9 2026: credentials per the LaValle team's update.
        speakers: [{ name: 'James B. LaValle, B.S.Pharm, CCN, MT, DHM, DHPh', org: 'Virtual session' }],
      },
      {
        // Tracker title carries "+ Q&A"; shown as the topic line.
        period: 'morning', time: '10:00 AM', title: 'Peptides, Compounding, and the Law', type: 'session',
        topic: 'With audience Q&A',
        speakers: [{ name: 'Lee Rosebush, PharmD, JD', org: 'Chairman, AAPM' }],
        description: [
          'Few areas of medicine are as legally murky as peptide compounding. The rules sit across two sections of one federal statute, an interim enforcement policy that shifts as substances are nominated and recategorized, fifty state pharmacy and medical practice regimes, and a set of quality standards that assume a monograph most peptides do not have. Add an FDA advisory committee vote in July 2026 that recommended six of seven peptides for the 503A bulks list, and the result is a field where confident answers are everywhere and reliable ones are scarce.',
          'This session is built to replace that confusion with a method. Participants will learn a repeatable six-gate analysis that can be applied to any substance, on any day, regardless of how the lists have moved since: which section governs, whether the substance clears a gateway, whether the API and its documentation hold up, what state law adds, and what must appear on the prescription before anything is dispensed. Along the way the hour maps the lawful territory that exists right now, distinguishes the substances where the essentially-a-copy framework applies from those where it does not, addresses prescriber obligations and telehealth exposure, and closes with a practical standard for evaluating whether a compounding pharmacy is a defensible partner.',
          'The goal is not a list of what is permitted today, which will be out of date within months. It is a durable way of reasoning that produces a defensible answer whenever the question comes up.',
        ],
      },
      {
        period: 'morning', time: '11:00 AM', title: 'The Peptide Playbook', type: 'session',
        topic: 'Seasonal & Circadian Optimization for Longevity Medicine',
        speakers: [{ name: 'Elizabeth F. Yurth, MD, ABPMR, ABAARM, FAARM' }],
        description: [
          'Human physiology is not constant across the year. Immune and metabolic gene expression, growth hormone and IGF-1, testosterone, thyroid signaling, and mitochondrial density all vary with photoperiod, yet peptide protocols are typically prescribed the same way in January as in July. In this session, Elizabeth Yurth, MD, makes the case for circannual timing as a clinical variable. She frames peptides as endogenous signaling molecules that decline with age and can be restored on the same logic as hormone and micronutrient repletion, then maps a four season framework: conservation and mitochondrial support in winter, growth and regeneration in spring, maintenance and immune preparation in summer, metabolic optimization in autumn, with the solstices and equinoxes as transition points. Acute injury or illness overrides seasonal timing. Monitoring and lab interpretation are adjusted for normal seasonal variation.',
        ],
      },
      { period: 'morning', time: '12:00 PM', title: 'Lunch Break', type: 'break' },
      {
        // Sara's Sep 3 text confirmed the seat; the tracker now titles it and
        // moves it to 12:30 behind the lunch break. Sponsor is Empower
        // Pharmacy (her Sep 2 tracker comment) — chip waits on a logo file.
        // Sep 3 2026 (second xlsx export, "Day 2 is fully updated"): Sara's
        // cell now reads "Shaun Noorian ... x interviewed by: Emily Kaplan",
        // plus a description. Verbatim; the "What the conversation covers"
        // bullets are split into their own lines.
        period: 'afternoon', time: '12:30 PM', title: 'Keynote Discussion', type: 'keynote',
        topic: 'Compounding Peptides for Millions: Quality Without Compromise',
        speakers: [
          { name: 'Shaun Noorian', org: 'Founder & CEO, Empower Pharmacy' },
          { name: 'Emily Kaplan', role: 'Interviewer', org: 'CEO & Co-Founder, MetFix' },
        ],
        description: [
          'Physician-supervised access to compounded peptides is expanding, and the question that follows is operational: what does quality control actually look like when compounding runs at national scale? In this 30-minute keynote conversation, Emily Kaplan interviews Shaun Noorian, founder and CEO of Empower Pharmacy, about what it takes to produce compounded medications for patients in all 50 states without loosening the standard. The discussion covers the difference between 503A and 503B pathways, sourcing and testing of active ingredients, facility and process controls, and where the real failure points sit in a compounding operation. Kaplan comes to the subject from Broken Science Initiative, an organization built around interrogating the strength of evidence claims in medicine, which makes for a direct line of questioning on what quality claims a pharmacy can actually substantiate.',
          'What the conversation covers:',
          '• What separates 503A and 503B, and what each pathway does and does not permit',
          '• Sourcing, testing, and documentation for peptide active pharmaceutical ingredients',
          '• Where quality actually breaks down in a compounding operation, and how it gets caught',
          '• What providers and patients should be asking a compounding pharmacy before they prescribe',
        ],
      },
      {
        // Description from the second Sep 3 xlsx export, verbatim; the
        // "What attendees will take away" items are split into lines.
        period: 'afternoon', time: '1:00 PM', title: 'Beyond Weight Loss', type: 'session',
        topic: 'The Cardiovascular Revolution of GLP1 Therapy',
        speakers: [{ name: 'Abid Husain, MD, FACC, ABAARM, FSSRP' }],
        description: [
          "Incretin-based therapies are widely understood as glucose and weight agents. This session makes the case that they are better understood as cardiometabolic drugs, and that the cardiovascular benefit is not simply downstream of weight loss. Abid Husain, MD, FACC, opens with a mechanistic frame: how pharmacologic GLP-1 receptor agonism differs from the body's own transient, meal-coupled signal, and what happens to liver, adipose, muscle, and brain under sustained negative energy balance. He then moves through the cardiovascular outcome trials, including SUSTAIN-6 and SELECT, and the evidence in HFpEF, atherosclerosis, and atrial fibrillation. The second half covers dual GLP-1/GIP agonism and the SUMMIT results, then triple agonism with glucagon and the trials still reading out. It closes with a prescribing framework, cautions, and the heart rate question.",
          'What attendees will take away:',
          '• How pharmacologic GLP-1 signaling differs from native physiology, and why that distinction matters clinically',
          '• The cardiovascular outcome trial evidence, including benefit in obesity without diabetes',
          '• Where the evidence is established, where it is emerging, and where trials are still pending',
          '• A framework for matching agent to patient across ASCVD, HFpEF, MASH, and kidney disease',
          '• Heart rate elevation and other cautions, including which patients to approach carefully',
        ],
      },
      {
        // 45-minute slot in the tracker (2:00–2:45). Bakri's card landed Sep 4
        // (from his own site), Jazayeri's the same day (Grey Hunt's email).
        period: 'afternoon', time: '2:00 PM', title: 'Peptides for Life', type: 'session',
        topic: 'The molecules clinicians keep coming back to',
        speakers: [
          { name: 'Dr. Pradeep Albert, MD', role: 'Moderator', org: 'AAPM Medical Advisory Board' },
          { name: 'Dr. Steven A.R. Murphy, MD', org: 'Concierge Medical Associates' },
          // Sep 4 2026: Sara by text — "Can you use photo and bio on this
          // website for dr. Bhakri?" (abudbakri.com). His own site spells it
          // Bakri; the tracker's "Bhakri" is a typo.
          { name: 'Dr. Abud Bakri, MD', org: 'The Systems · Enhanced Games Independent Medical Commission' },
          { name: 'Dr. Reza Jazayeri, MD', org: 'DOCS Health' },
          // Sep 11 2026: Sara's email — "add Danese Rexroad ... to the list of
          // people speaking on the Peptides For Life panel". Not on the
          // tracker row yet; the description's "Four physicians" is Sara's
          // copy and left as is.
          { name: 'Danese Rexroad, MSN, FNP', org: 'Ways2Well' },
        ],
        // Description from the second Sep 3 xlsx export; the sheet's
        // "Fourphysicians" typo is fixed, otherwise verbatim.
        description: [
          'Four physicians from internal medicine, longevity medicine, and orthopedic surgery compare the peptides they rely on, and how the same molecules serve very different clinical goals.',
          'What the conversation covers:',
          '• The molecules each panelist relies on, and what each is doing in that practice',
          '• How the same peptide serves different goals across specialties',
          '• Matching molecule to patient, indication, and stage of care',
          '• Sourcing and quality as a prescribing decision, not just a supply question',
          "• How each panelist's prescribing has evolved with experience",
        ],
      },
      {
        // Sep 11 2026: 5:00 → 3:00 PM (Cook takes the closing slot).
        period: 'afternoon', time: '3:00 PM', title: 'Beyond Collagen', type: 'session',
        topic: 'Peptide Signaling and Extracellular Matrix Remodeling in Skin',
        speakers: [{ name: 'Dr. Marisol Duque, MD' }],
        description: [
          'This presentation explores the extracellular matrix as a dynamic signaling environment rather than simply a structural scaffold. It examines how peptides can influence cellular communication, fibroblast activity, collagen and elastin homeostasis, matrix organization, and tissue repair. At its core is a broader concept of regeneration: true regeneration is not simply the replacement of tissue, but the restoration of biological communication.',
          'From this perspective, skin remodeling and healing cannot be understood as isolated events occurring only within the skin. They are systemic, interconnected biological processes, influenced by immune, inflammatory, metabolic, vascular, neuroendocrine, and cellular signaling networks. Moving beyond the traditional concept of “collagen stimulation,” this lecture explores how peptide signaling may help restore the communication and coordination necessary for effective extracellular matrix remodeling, tissue repair, and skin regeneration, while examining current evidence, clinical applications.',
        ],
      },
      {
        // Sep 4 2026: description landed — Sara's tracker comment on the row
        // ("added here -- please update website!"). Verbatim; the learning
        // objectives are split onto their own lines like the Day 2 bullets.
        // Subtitle case follows the sheet's title.
        period: 'afternoon', time: '4:00 PM', title: 'Peptides & the Immune System', type: 'session',
        topic: 'Precision Tools for Immune Optimization',
        speakers: [{ name: 'Dr. Jesse A. Morse, MD, MBA, CAQSM', org: 'The Osteopathic Center' }],
        description: [
          'Peptides are among the most precise tools we have for immune modulation — and among the most poorly understood. This session opens with a working overview of the immune system: innate versus adaptive defense, the cellular machinery of each, and how both branches decline with age while inflammation paradoxically rises.',
          'From there, Dr. Morse examines the four peptides he relies on most after six years of clinical use: Thymosin Alpha-1, BPC-157, Thymosin Beta-4, and LL-37. For each, he covers mechanism of action, the clinical indications the literature actually supports, the human safety data, and the specific dosing protocols he uses in practice — including how these peptides interact when stacked, and where the evidence runs thinner than the enthusiasm.',
          'Attendees will leave with a practical framework for matching peptide selection to the patient in front of them, documented protocols for each of the four, and a clear-eyed view of where each stands with the FDA following the July 2026 PCAC votes.',
          'Learning objectives:',
          '(1) Describe the innate and adaptive arms and how each is affected by immunosenescence and inflammaging.',
          '(2) Compare mechanisms, evidence base, and safety profiles of Thymosin Alpha-1, BPC-157, Thymosin Beta-4, and LL-37.',
          '(3) Apply documented dosing protocols for each, including combination strategies and the cautions specific to LL-37.',
        ],
      },
      {
        // Sep 11 2026: moved 3:00 → 5:00 PM, Sara's email "adjust Matt Cook
        // to be the last lecturer on day 2"; tracker now reads Duque 3:00,
        // Morse 4:00, Cook 5:00.
        // Title is Aria Sahota's "FINAL (APPROVED BY DR. COOK)".
        // Sep 18 2026: description replaced with BioReset's revised lecture
        // summary ("REVISED - PepMed 2026 - Lecture Summary.pdf", dated
        // Sep 17, Aria Sahota's "URGENT | Submission" email). Overview and
        // learning objectives are verbatim from that PDF; it supersedes the
        // Sep 1 draft that had been published from the tracker.
        period: 'afternoon', time: '5:00 PM', title: 'Peptide Biology and Clinical Applications', type: 'session',
        topic: '60-minute CME lecture',
        speakers: [{ name: 'Dr. Matt Cook, MD, FAARM, ABAARM', org: 'Founder, BioReset Medical' }],
        description: [
          'This lecture gives clinicians a practical, mechanism-forward framework for translating peptide biology into responsible clinical decisions. Its centerpiece is a complete mechanism inventory for the two repair peptides that dominate current practice — twelve proposed mechanisms for BPC-157 and ten for thymosin β4 / TB-500 — organized as a single repair program: protect the cells, perfuse the tissue, move the repair cells in and keep them alive, rebuild the matrix, and quiet inflammation and pain.',
          'The lecture then shows that program at work in ultrasound-guided musculoskeletal practice through de-identified chart cases and two procedure videos, extends the same biology to regenerative aesthetics, and closes with a compressed survey of the remaining PCAC-reviewed peptides — KPV, Semax, Epitalon, MOTS-c, and DSIP. Throughout, the audience is helped to separate biological plausibility from established clinical evidence and to apply structured reasoning to patient selection, consent, dosing, monitoring, outcome measurement, and discontinuation.',
          'Learning objectives:',
          '(1) Explain how peptide identity and structure shape biological signaling — including why TB-500 (the 17–23 fragment) and full-length thymosin β4 are related but not interchangeable.',
          '(2) Describe the twelve proposed mechanisms of BPC-157 and the ten of thymosin β4 / TB-500, and how they converge on migration, perfusion, matrix repair, and inflammation control.',
          '(3) Apply mechanism-based reasoning to select single peptides and complementary combinations, including ultrasound-guided local delivery to a defined tissue target.',
          '(4) Design monitoring, cycling, outcome measures, and discontinuation criteria for a therapeutic trial of one.',
          '(5) Differentiate published evidence, mechanistic rationale, and clinical experience — and label each when presenting real-world cases.',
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
