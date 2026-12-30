import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cleanSpeaker, socialUrl, imageType, initials, photoUrl, PHOTO_MAX_BYTES } from '../src/lib/speakers.js'

test('a speaker needs a name', () => {
  assert.ok(cleanSpeaker({}).error)
  assert.ok(cleanSpeaker({ name: '   ' }).error)
  assert.ok(cleanSpeaker({ name: 42 }).error)
})

test('fields are trimmed and empty ones become null', () => {
  assert.deepEqual(cleanSpeaker({ name: ' Jane Doe ', title: '', bio: ' Hi ' }).data, {
    name: 'Jane Doe',
    title: null,
    organization: null,
    tag: null,
    bio: 'Hi',
    linkedin: null,
    instagram: null,
    x: null,
    tiktok: null,
  })
})

test('only known fields get through', () => {
  const { data } = cleanSpeaker({ name: 'Jane', id: 'x', photo: 'x', position: 9, published: true })
  for (const key of ['id', 'photo', 'position', 'published']) assert.ok(!(key in data))
})

test('a field that is too long is refused, not cut', () => {
  assert.match(cleanSpeaker({ name: 'x'.repeat(121) }).error, /name/i)
  assert.match(cleanSpeaker({ name: 'Jane', bio: 'x'.repeat(6001) }).error, /bio/i)
})

test('an image is known by its bytes, not by what it is called', () => {
  assert.equal(imageType(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0])), 'image/jpeg')
  assert.equal(imageType(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])), 'image/png')
  assert.equal(imageType(new TextEncoder().encode('RIFF1234WEBPVP8 ')), 'image/webp')
  assert.equal(imageType(new TextEncoder().encode('<svg onload="alert(1)">')), null)
  assert.equal(imageType(new Uint8Array()), null)
})

test('initials skip titles and take first and last', () => {
  assert.equal(initials('Dr. Jane Q. Doe'), 'JD')
  assert.equal(initials('Cher'), 'C')
})

test('a photo address carries its version, and no photo has no address', () => {
  assert.equal(photoUrl({ id: 'abc', photoUpdatedAt: null }), null)
  assert.equal(photoUrl({ id: 'abc', photoUpdatedAt: new Date(5) }), '/api/speakers/abc/photo?v=5')
  assert.ok(PHOTO_MAX_BYTES < 4.5 * 1024 * 1024)
})

test('a social link is a handle or an address on that network, nothing else', () => {
  assert.equal(socialUrl('instagram', '@jane.doe'), 'https://www.instagram.com/jane.doe')
  assert.equal(socialUrl('tiktok', 'jane'), 'https://www.tiktok.com/@jane')
  assert.equal(socialUrl('x', 'http://twitter.com/jane'), 'https://twitter.com/jane')
  assert.equal(socialUrl('linkedin', 'linkedin.com/in/jane'), 'https://linkedin.com/in/jane')
  assert.equal(socialUrl('linkedin', 'Jane Doe'), null)
  assert.equal(socialUrl('x', 'javascript:alert(1)'), null)
  assert.equal(socialUrl('instagram', 'https://instagram.com.evil.test/jane'), null)
  assert.equal(socialUrl('instagram', 'instagram.com'), null)
  assert.match(cleanSpeaker({ name: 'Jane', linkedin: 'https://evil.test/in/jane' }).error, /LinkedIn/)
})

test('degrees after the name are not initials', () => {
  assert.equal(initials('Jane Doe, MD'), 'JD')
  assert.equal(initials('Dr. Jane van Doe, MD, PhD, FACP'), 'JD')
})
