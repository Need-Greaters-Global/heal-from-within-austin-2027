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
export const VENUE = {
  label: 'The venue',
  title: 'Four Seasons Hotel Austin',
  note: 'On Lady Bird Lake, at the foot of downtown Austin.',

  lead: {
    src: '/venue/v-aerial.jpg',
    caption: 'The hotel on the lake, with the Congress Avenue bridge beyond.',
  },

  shots: [
    { src: '/venue/v-arrival.jpg', caption: 'The arrival drive at dusk.' },
    { src: '/venue/v-lobby.jpg', caption: 'The lobby.' },
    { src: '/venue/v-room.jpg', caption: 'A meeting room over the water.' },
  ],

  // Four Seasons hold the copyright, so the credit line goes wherever the
  // pictures go.
  credit: 'Photographs: Four Seasons Hotel Austin',
}
