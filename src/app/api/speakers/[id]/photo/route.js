import { photoResponse } from '@/lib/speaker-photo'

// Public, and only for a speaker who has been published. The address carries
// the photograph's version (photoUrl in src/lib/speakers.js), so a day in the
// cache never shows an old picture after it is replaced.
export async function GET(_request, { params }) {
  const { id } = await params
  return photoResponse({ id, published: true }, 'public, max-age=86400, s-maxage=86400')
}
