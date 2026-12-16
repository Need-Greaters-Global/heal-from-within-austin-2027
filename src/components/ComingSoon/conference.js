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
  statement: 'Two days on medical freedom, price transparency and the supply chain',

  // Nothing is on sale yet, so the one button collects the waitlist rather
  // than selling a ticket.
  cta: 'Join the waitlist',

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
  media: { src: '/home/ground.mp4', poster: '/home/ground.jpg' },
}
