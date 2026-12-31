const test = require('node:test')
const assert = require('node:assert')

const load = () => import('../src/lib/form-errors.js')

const RULES = [
  { field: 'name', message: 'Please enter your name.' },
  { field: 'email', message: 'Please enter your email.', format: 'email', invalid: 'Please enter a valid email address.' },
]

test('names the first field that is empty, and only that one', async () => {
  const { firstProblem } = await load()
  assert.deepEqual(firstProblem({ name: ' ', email: '' }, RULES), { field: 'name', message: 'Please enter your name.' })
  assert.deepEqual(firstProblem({ name: 'Ada', email: '' }, RULES), { field: 'email', message: 'Please enter your email.' })
})

test('an address that cannot be one is told apart from a missing one', async () => {
  const { firstProblem } = await load()
  assert.deepEqual(firstProblem({ name: 'Ada', email: 'ada@' }, RULES), {
    field: 'email',
    message: 'Please enter a valid email address.',
  })
})

test('a filled form has no problem', async () => {
  const { firstProblem } = await load()
  assert.equal(firstProblem({ name: 'Ada', email: 'ada@example.com' }, RULES), null)
})
