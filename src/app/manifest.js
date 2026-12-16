import { CONFERENCE } from '@/components/ComingSoon/conference'

// The two square icons the brand kit ships for this, named in its README.
// Separate from the favicon because a home-screen icon is looked at, not
// glanced at: it is the same navy square with the white H and the red star,
// drawn for 192 and 512.
export default function manifest() {
  return {
    name: 'Heal From Within 2027',
    short_name: 'Heal From Within',
    description: `Heal From Within. ${CONFERENCE.dateline}, ${CONFERENCE.venue.join(', ')}.`,
    start_url: '/',
    display: 'standalone',
    background_color: '#0B2A4A',
    theme_color: '#0B2A4A',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  }
}
