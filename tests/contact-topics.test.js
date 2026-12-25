import { test } from 'node:test'
import assert from 'node:assert/strict'
import { topicLabel, withTopic } from '../src/lib/contact-topics.js'

test('a known topic is labelled on the stored message', () => {
  assert.equal(topicLabel('sponsorship'), 'Sponsorship')
  assert.equal(withTopic('We would like a booth.', 'sponsorship'), '[Sponsorship] We would like a booth.')
})

test('no topic leaves the message as it was', () => {
  assert.equal(withTopic('Hello there', undefined), 'Hello there')
  assert.equal(withTopic(undefined, undefined), null)
})

test('a caller cannot invent a topic', () => {
  for (const topic of ['<b>x</b>', 'constructor', '__proto__', 7, {}, null]) {
    assert.equal(topicLabel(topic), null)
    assert.equal(withTopic('Hello there', topic), 'Hello there')
  }
})
