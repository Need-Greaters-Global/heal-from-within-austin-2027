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
  // name. The exhibitors' own brands are visible in the photographs.
  photosTitle: 'What exhibiting looks like',
  photosNote: 'The expo hall at our sister conference in Washington, September 2026.',
  //
  // The films are from the A Cam footage on Dropbox. `film` is six shots (A152
  // C059, C028, C058, C029, C069, C053); the rest are one each (C102, C060,
  // C105). Picked and cropped to keep booth signs and the first conference's
  // name out; a few signs remain, far off and out of focus.
  //
  // `area` is the tile's place in the grid, set in Sponsorship.css.
  collage: [
    {
      area: 'film',
      video: '/sponsorship/hall.mp4',
      small: '/sponsorship/hall-small.mp4',
      src: '/sponsorship/hall-film.jpg',
      alt: 'Visitors and exhibitors talking across the booths of the expo hall',
    },
    {
      area: 'talk',
      video: '/sponsorship/hall-talk.mp4',
      src: '/sponsorship/hall-talk.jpg',
      alt: 'An exhibitor smiling at two visitors across the counter',
    },
    {
      area: 'coffee',
      video: '/sponsorship/hall-coffee.mp4',
      src: '/sponsorship/hall-coffee.jpg',
      alt: 'A barista making coffee',
    },
    { area: 'lounge', src: '/sponsorship/lounge.jpg', alt: 'An exhibitor lounge with white armchairs around a low black table' },
    { area: 'desks', src: '/sponsorship/desks.jpg', alt: 'Exhibitor desks with chairs, set up in the expo hall' },
    {
      area: 'crowd',
      video: '/sponsorship/hall-crowd.mp4',
      src: '/sponsorship/hall-crowd.jpg',
      alt: 'Visitors and exhibitors around a long booth table',
    },
    { area: 'booth', src: '/sponsorship/booth.jpg', alt: 'An exhibitor booth with a long black counter, two stools and a branded backdrop' },
  ],
}
