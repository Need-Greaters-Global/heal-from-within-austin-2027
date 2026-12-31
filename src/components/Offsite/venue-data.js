// The venue section: where the conference actually is.
//
// The poster states "Four Seasons Hotel, Austin, Texas" in its box of facts
// and the site never showed it, which is the one thing somebody deciding
// whether to come wants to see. The print stack now ends on the hotel from
// the air; this is the rest of it, standing still.
//
// The pictures are Four Seasons' own, from their press room
// (press.fourseasons.com), collected into
// project_files/.../04-sizzle-reel/four-seasons-austin for the sizzle reel.
// They are the hotel's copyright. Sara cleared their use here on 2026-12-17.
//
// Four of the thirty-two. The rest of that set is resort lifestyle, spa,
// cocktails and poolside, which is the wrong register for two days on medical
// freedom and the supply chain. These four are where it sits, arriving,
// inside, and the room people will be sitting in.
//
// No captions under them: Michael, 2026-12-25, found lines like "The arrival
// drive at dusk" odd to be told. What each one shows is its alt text.
export const VENUE = {
  title: 'Four Seasons Hotel Austin',
  note: 'On Lady Bird Lake, at the foot of downtown Austin.',

  lead: {
    src: '/venue/v-aerial.jpg',
    alt: 'The hotel on Lady Bird Lake, with the Congress Avenue bridge beyond',
  },

  shots: [
    { src: '/venue/v-arrival.jpg', alt: 'The hotel entrance in the evening' },
    { src: '/venue/v-lobby.jpg', alt: 'The hotel lobby' },
    { src: '/venue/v-room.jpg', alt: 'A hotel meeting room with a long table and tall windows onto trees' },
  ],

  // Four Seasons hold the copyright, so the credit line goes wherever the
  // pictures go.
  credit: 'Photographs: Four Seasons Hotel Austin',
}
