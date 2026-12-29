// Everything the sponsorship page says, in one place, so Sara's copy goes in
// here and nowhere else.
//
// DRAFT, 2026-12-25. On the 2026-12-21 call Sara said she would write the expo
// hall content; it has not arrived. The lines below state only what is already
// settled (there is an expo hall, the dates, the venue). Prices, packages,
// booth sizes and attendance figures are hers to give: do not carry them over
// from src/app/sponsors, which is the first conference's prospectus.
//
// No long dashes in outward-facing text.
export const SPONSORSHIP = {
  navLabel: 'Sponsorship',
  title: 'Exhibit at the conference',
  intro: [
    'Heal From Within will have an expo hall, open to companies and organizations that want to show their work to the people in the room.',
    'Tell us who you are and what you would like to bring. We will write back with the sponsorship and exhibiting options.',
  ],

  // The expo hall details. Each entry is { title, text } and the section
  // renders itself as soon as there is one; empty, it is not on the page.
  details: [],

  // Sara asked on 2026-12-28 for pictures of what exhibiting looked like. From
  // the DH Events delivery; chosen (and one cropped) so that none shows the first conference's
  // name. The exhibitors' own brands are visible in them.
  photosTitle: 'What exhibiting looks like',
  photosNote: 'The expo hall at our sister conference in Washington, September 2026.',
  photos: [
    { src: '/sponsorship/hall.jpg', w: 2000, h: 1334, alt: 'Three people talking across an exhibitor table, with other booths behind them' },
    { src: '/sponsorship/lounge.jpg', w: 1200, h: 800, alt: 'An exhibitor lounge with white armchairs around a low black table' },
    { src: '/sponsorship/booth.jpg', w: 1200, h: 800, alt: 'An exhibitor booth with a long black counter, two stools and a branded backdrop' },
    { src: '/sponsorship/desks.jpg', w: 1200, h: 800, alt: 'Exhibitor desks with chairs, set up in the expo hall' },
  ],
}
