// The rules for a speaker, shared by the admin panel and the server. No
// database in here, so it can run in the browser and in the tests.

export const LIMITS = { name: 120, title: 200, organization: 200, tag: 40, bio: 6000 }

// `profile` is the address a bare handle stands for. LinkedIn has none: its
// addresses cannot be made from a display name.
export const SOCIALS = {
  linkedin: { label: 'LinkedIn', hosts: ['linkedin.com'] },
  instagram: { label: 'Instagram', hosts: ['instagram.com'], profile: 'https://www.instagram.com/' },
  x: { label: 'X', hosts: ['x.com', 'twitter.com'], profile: 'https://x.com/' },
  tiktok: { label: 'TikTok', hosts: ['tiktok.com'], profile: 'https://www.tiktok.com/@' },
}

// A handle or an address in, an https address on that network out. Returns
// null for anything else, so nothing but a link to the named network can end
// up in an href.
export function socialUrl(network, value) {
  const { hosts, profile } = SOCIALS[network]
  if (profile && /^@?[\w.]{1,40}$/.test(value) && !hosts.some((host) => value.endsWith(host))) {
    return profile + value.replace(/^@/, '')
  }
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`)
    const known = hosts.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`))
    if (!known || url.username || url.port || url.pathname === '/') return null
    url.protocol = 'https:'
    return url.href
  } catch {
    return null
  }
}

// The panel shrinks a photograph to well under this. It is the backstop.
export const PHOTO_MAX_BYTES = 1024 * 1024

// Returns { data } with exactly the editable fields, or { error }.
export function cleanSpeaker(body) {
  const data = {}
  for (const [field, max] of Object.entries(LIMITS)) {
    const raw = body?.[field]
    const value = typeof raw === 'string' ? raw.trim() : ''
    if (value.length > max) return { error: `The ${field} is too long (${max} characters at most).` }
    data[field] = value || null
  }
  for (const [network, { label }] of Object.entries(SOCIALS)) {
    const value = typeof body?.[network] === 'string' ? body[network].trim() : ''
    data[network] = value ? socialUrl(network, value.slice(0, 300)) : null
    if (value && !data[network]) return { error: `The ${label} link does not go to ${label}.` }
  }
  if (!data.name) return { error: 'A speaker needs a name.' }
  return { data }
}

// Read from the first bytes. What the upload says about itself is not trusted:
// the file is served back from this domain, and an SVG or an HTML page called
// a JPEG would be a script running here.
export function imageType(bytes) {
  const at = (i, ...values) => values.every((v, n) => bytes[i + n] === v)
  if (at(0, 0xff, 0xd8, 0xff)) return 'image/jpeg'
  if (at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'image/png'
  if (at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50)) return 'image/webp'
  return null
}

// Stands in for a photograph that has not arrived.
export function initials(name) {
  // What follows a comma is a degree: "Jane Doe, MD" is JD.
  const words = String(name || '')
    .split(',')[0]
    .split(/\s+/)
    .filter((word) => word && !/^(dr|prof|mr|mrs|ms|mx)\.?$/i.test(word))
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words
  return picked.map((word) => word[0].toUpperCase()).join('')
}

export function photoUrl(speaker) {
  if (!speaker.photoUpdatedAt) return null
  return `/api/speakers/${speaker.id}/photo?v=${new Date(speaker.photoUpdatedAt).getTime()}`
}
