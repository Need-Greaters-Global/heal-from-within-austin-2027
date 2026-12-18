// The facts the coming-soon poster states, in one place so the copy can be
// corrected without touching the layout.
//
// Naming rule (PROJECT.md): the conference is "Heal From Within", every word
// capitalised, From included. Never "HFW", never "Heal From Within by PepMed",
// never the Alliance's name. The logo artwork carries the name, so no line here
// repeats it.
//
// Copy rule carried over from the first event: no long dashes in outward-facing
// text. The dates are written out rather than joined with a dash.

export const CONFERENCE = {
  // The hairline table under the logo. Each row is one day; the venue sits in
  // its own cell spanning both, as the reference lays it out.
  days: [
    { label: 'Day 1', date: 'April 19, 2027' },
    { label: 'Day 2', date: 'April 20, 2027' },
  ],

  venue: ['Four Seasons Hotel', 'Austin, Texas'],

  // The two days written as one line, for anywhere a running sentence needs
  // them rather than the box of facts: the contact page's foot, and the
  // metadata. Written out rather than joined with a dash, per the copy rule.
  dateline: 'April 19 and 20, 2027',

  // The conference has no mailbox yet. The domain question is still open, so
  // nothing can be pointed at an address: healfromwithinalliance.org is in
  // Sara's Namecheap and shared with NeedGreaters, the .com sits in a friend's
  // GoDaddy, and no deploy domain has been chosen. Until one is, the contact
  // form is the only channel and no address is printed, because an address
  // that bounces is worse than none. Put the real one here and the contact
  // page renders it beside the form.
  contact: { email: null },

  // The centred display line: what the conference is about, and nothing else.
  // The reference repeats its dates and venue here because its logo lockup
  // cannot carry them; ours does not need to, because the box of facts
  // directly above states both days and the address in full. Repeating them
  // ran the line to four lines and made it the loudest thing on the page.
  // Set in capitals, like the logo.
  //
  // PLACEHOLDER, 2026-12-17. Sara asked for the subject to be named as well
  // as the argument: the conference is about peptides and stem cells, and the
  // line said neither. She is writing the real sentence; this is here so the
  // poster is not wrong while that is written, and it is additive, so nothing
  // the line already said has been dropped. Replace it whole when her copy
  // lands: the page description, the share card and the search listing are
  // all built from this one string, so there is nothing else to change on the
  // poster's side.
  //
  // It runs to four lines where the old one ran to three. That was checked
  // against the poster at 1440 and it still clears the button.
  statement:
    'Two days on peptides and stem cells: medical freedom, price transparency and the supply chain',

  // Nothing is on sale yet, so the one button collects the waitlist rather
  // than selling a ticket.
  cta: 'Join the waitlist',

  // Who is joining the list, asked on both sign-up forms.
  //
  // Sara wants the drug industry and advocacy groups separated out: this
  // conference argues about the supply chain and about price, and who somebody
  // is arguing from changes what they should be sent. The rest of the list is
  // the first conference's roles carried over, with its "Pharmacist" widened to
  // the outsourcing facilities the Austin programme is built around.
  //
  // The id is what the database stores and must never be reworded; the label
  // is what the visitor reads and may be. Nothing here is a claim about who is
  // invited: every option simply joins the same one list.
  audiences: [
    { id: 'physician', label: 'Physician or clinician' },
    { id: 'pharmacy', label: 'Pharmacy or outsourcing facility (503B)' },
    { id: 'industry', label: 'Drug industry' },
    { id: 'advocacy', label: 'Advocacy group' },
    { id: 'policy', label: 'Policy or government' },
    { id: 'researcher', label: 'Researcher' },
    { id: 'press', label: 'Press' },
    { id: 'other', label: 'Other' },
  ],

  // The instruction over the list. A question rather than a label, because a
  // bare "Audience" makes nobody reach for the menu.
  audienceLabel: 'Who are you coming as?',
  audiencePlaceholder: 'Select one',

  // Shown once someone is on the list.
  confirmation: 'You are on the list. We will write when registration opens.',

  // The ground behind the poster. null renders the brand pattern on navy,
  // which needs nobody's permission. To use a film or a photograph instead,
  // drop the files in public/home/ and fill this in:
  //
  //   media: { src: '/home/ground.mp4', poster: '/home/ground.jpg' },
  //
  // Whatever goes in has to be dark and quiet in the top left, where the logo
  // sits, and across the foot, where the display line and the button sit. The
  // wash over it is already tuned for white type on a dark image. The pattern
  // steps aside when this is set: texture under a picture is mud.
  //
  // Four shots on a twenty-one second loop, cross-faded: downtown Austin at
  // dusk, peptide vials, stained cells under fluorescence, and cells in
  // suspension. Sara asked for it on 2026-12-18, after the ground had been
  // Austin alone for a day: the city says where, and said nothing about what,
  // and the line above it had just been changed to name peptides and stem
  // cells. The pictures now say the same thing the words do.
  //
  // The vials are the ground this page opened with, recovered from the
  // history; the two cell shots come from the Alliance site's hero clips
  // (projects/website/hero-video and motion-test-2). Austin is the licensed
  // stock cut for the sizzle reel (04-sizzle-reel/stock-austin).
  //
  // Dusk and the darker grades, because white type needs the dark: the cell
  // shot is pulled down six points of brightness for that reason. Still half
  // the file size of the single vial clip it replaced.
  //
  // NOT the Four Seasons' own photographs. Those are in the sizzle reel's
  // four-seasons-austin folder and they are the hotel's copyright: Michael's
  // note of 2026-11-24 allows them in an internal reel and requires written
  // permission from the hotel before any public release. This site is that
  // release.
  media: { src: '/home/ground.mp4', poster: '/home/ground.jpg' },
}
