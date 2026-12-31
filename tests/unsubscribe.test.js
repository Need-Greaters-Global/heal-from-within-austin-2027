const test = require('node:test')
const assert = require('node:assert')

const load = () => import('../src/lib/unsubscribe.js')

function withEnv(values, run) {
  const names = ['UNSUBSCRIBE_SECRET', 'ADMIN_SECRET', 'ADMIN_PASSWORD']
  const before = names.map((name) => [name, process.env[name]])
  names.forEach((name) => delete process.env[name])
  Object.assign(process.env, values)
  try {
    return run()
  } finally {
    before.forEach(([name, value]) => {
      if (value === undefined) delete process.env[name]
      else process.env[name] = value
    })
  }
}

test('a link opts out the address it was made for, and nobody else', async () => {
  const { signEmail, verifyUnsubscribeToken } = await load()
  withEnv({ UNSUBSCRIBE_SECRET: 'one' }, () => {
    const token = signEmail('Ada@Example.com ')
    assert.equal(verifyUnsubscribeToken('ada@example.com', token), true)
    assert.equal(verifyUnsubscribeToken('bob@example.com', token), false)
    assert.equal(verifyUnsubscribeToken('ada@example.com', ''), false)
  })
})

test('changing the panel password leaves the links already sent working', async () => {
  const { signEmail, verifyUnsubscribeToken } = await load()
  const token = withEnv({ UNSUBSCRIBE_SECRET: 'one', ADMIN_PASSWORD: 'old' }, () => signEmail('ada@example.com'))
  withEnv({ UNSUBSCRIBE_SECRET: 'one', ADMIN_PASSWORD: 'new' }, () => {
    assert.equal(verifyUnsubscribeToken('ada@example.com', token), true)
  })
})

test('the panel password never signs a link', async () => {
  const { signEmail } = await load()
  withEnv({ ADMIN_PASSWORD: 'panel', ADMIN_SECRET: 'panel' }, () => {
    assert.throws(() => signEmail('ada@example.com'), /UNSUBSCRIBE_SECRET/)
  })
})
