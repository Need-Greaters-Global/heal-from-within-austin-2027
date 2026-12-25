import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'

const PUBLIC_FIELDS = {
  id: true,
  name: true,
  title: true,
  organization: true,
  tag: true,
  bio: true,
  linkedin: true,
  instagram: true,
  x: true,
  tiktok: true,
  photoUpdatedAt: true,
}

export const ADMIN_FIELDS = { ...PUBLIC_FIELDS, position: true, published: true, updatedAt: true }

export const SPEAKER_ORDER = [{ position: 'asc' }, { createdAt: 'asc' }]

// What the front page draws. While the site is being built an unreachable
// database must not stop the build, so the page goes out with its placeholder
// and fills in at the next refresh. At run time the error is let through on
// purpose: Next then keeps serving the last good page instead of replacing the
// speakers with nothing.
export async function publishedSpeakers() {
  try {
    return await prisma.speaker.findMany({
      where: { published: true },
      orderBy: SPEAKER_ORDER,
      select: PUBLIC_FIELDS,
    })
  } catch (error) {
    if (process.env.NEXT_PHASE !== 'phase-production-build') throw error
    console.error('Speakers could not be read during the build:', error.message)
    return []
  }
}

// Called after every change in the panel, so it shows within a second or two
// rather than at the next scheduled refresh.
export function refreshSpeakers() {
  revalidatePath('/coming-soon')
}
