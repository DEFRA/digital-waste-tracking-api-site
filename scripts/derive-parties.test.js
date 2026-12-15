// Checks beta-2-parties validates the create movement request as beta-2 does.
// Every beta-2 example, and many broken versions of each, is validated in its
// beta-2 shape and, converted by toParties(), in its parties shape: both must
// accept it or both must reject it.
//
//   node --test scripts/derive-parties.test.js
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Ajv2020 from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'
import { derive, toParties } from './derive-parties.js'

const schemaRoot = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'docs',
  'event-model',
  'schemas'
)
const REQUEST = 'creation/create-movement-request.schema.json'

derive()

// Registered as the API does: by path, with the same options.
const validatorFor = (version) => {
  const ajv = new Ajv2020({
    allErrors: true,
    strict: true,
    allowUnionTypes: true,
    verbose: true,
    discriminator: true
  })
  addFormats(ajv, ['date-time', 'email', 'uuid'])
  const dir = path.join(schemaRoot, version)
  const walk = (d) =>
    readdirSync(d).flatMap((e) => {
      const p = path.join(d, e)
      if (statSync(p).isDirectory()) return walk(p)
      return e.endsWith('.schema.json') ? [p] : []
    })
  for (const file of walk(dir)) {
    const key = `${version}/${path.relative(dir, file).split(path.sep).join('/')}`
    ajv.addSchema(JSON.parse(readFileSync(file, 'utf-8')), key)
  }
  return ajv.getSchema(`${version}/${REQUEST}`)
}

const beta2 = validatorFor('beta-2')
const parties = validatorFor('beta-2-parties')

const examples = Object.values(
  JSON.parse(
    readFileSync(
      path.join(schemaRoot, 'beta-2', REQUEST.replace('.schema.json', '.examples.json')),
      'utf-8'
    )
  )
).map((e) => e.value)

// Every path to a value in a payload.
const paths = (value, at = []) =>
  value !== null && typeof value === 'object'
    ? [
        at,
        ...Object.entries(value).flatMap(([k, v]) =>
          paths(v, [...at, Array.isArray(value) ? Number(k) : k])
        )
      ]
    : [at]

const set = (payload, at, fn) => {
  const copy = structuredClone(payload)
  if (!at.length) return fn(copy)
  const parent = at.slice(0, -1).reduce((o, k) => o[k], copy)
  const key = at.at(-1)
  const next = fn(parent[key])
  if (next === undefined) {
    if (Array.isArray(parent)) parent.splice(key, 1)
    else delete parent[key]
  } else parent[key] = next
  return copy
}

// Broken versions of a payload: each value removed, emptied, of the wrong
// type or unknown, and each object given an extra field.
const variants = (payload) =>
  paths(payload)
    .filter((at) => at.length)
    .flatMap((at) => [
      [`remove ${at.join('.')}`, set(payload, at, () => undefined)],
      [`empty ${at.join('.')}`, set(payload, at, () => '')],
      [`number ${at.join('.')}`, set(payload, at, () => 12345)],
      [`null ${at.join('.')}`, set(payload, at, () => null)],
      [`unknown ${at.join('.')}`, set(payload, at, () => 'NOT_A_VALUE')],
      ...(typeof at.reduce((o, k) => o?.[k], payload) === 'object'
        ? [[`extra field in ${at.join('.')}`, set(payload, at, (o) => (o && typeof o === 'object' && !Array.isArray(o) ? { ...o, extraField: 1 } : o))]]
        : [])
    ])

// The one shape beta-2 has and parties doesn't: an explicit brokerOrDealer
// object. When it's broken, beta-2 rejects it, but toParties() can only drop
// it or turn its entries into parties, so parties can't be compared there.
const brokenBrokerObject = (payload) => {
  const b = payload?.brokerOrDealer
  if (b === undefined) return false
  if (b === null || typeof b !== 'object' || Array.isArray(b)) return true
  const keys = Object.keys(b)
  if (keys.some((k) => !['isPresent', 'items'].includes(k))) return true
  if (b.isPresent !== undefined && typeof b.isPresent !== 'boolean') return true
  if (b.isPresent !== true) return b.items !== undefined
  return !Array.isArray(b.items) || b.items.length === 0
}

// A party list that isn't a list can't be told from a missing one once
// converted; both are rejected anyway, by beta-2 for its type.
const notAList = (payload) =>
  ['intendedCarriers', 'intendedReceivers'].some(
    (k) => payload?.[k] !== undefined && !Array.isArray(payload[k])
  )

test('beta-2 examples are valid in both shapes', () => {
  for (const payload of examples) {
    assert.equal(beta2(payload), true, JSON.stringify(beta2.errors))
    assert.equal(parties(toParties(payload)), true, JSON.stringify(parties.errors))
  }
})

test('broken payloads are rejected by both shapes, or accepted by both', () => {
  let compared = 0
  const mismatches = []
  for (const payload of examples) {
    for (const [name, broken] of variants(payload)) {
      if (brokenBrokerObject(broken) || notAList(broken)) continue
      compared++
      const a = beta2(broken)
      const b = parties(toParties(broken))
      if (a !== b) mismatches.push(`${name}: beta-2 ${a ? 'accepts' : 'rejects'}, parties ${b ? 'accepts' : 'rejects'}`)
    }
  }
  assert.deepEqual(mismatches, [], `${mismatches.length} of ${compared} differ`)
  console.log(`  ${compared} broken payloads compared`)
})

test('the count rules', () => {
  const [payload] = examples
  const base = toParties(payload)
  const without = (role) => ({ ...base, parties: base.parties.filter((p) => p.role !== role) })
  const twice = (role) => ({ ...base, parties: [...base.parties, base.parties.find((p) => p.role === role)] })
  assert.equal(parties(without('producer')), false)
  assert.equal(parties(twice('producer')), false)
  assert.equal(parties(without('carrier')), false)
  assert.equal(parties(twice('carrier')), true)
  assert.equal(parties(without('receiver')), false)
  assert.equal(parties(without('brokerOrDealer')), true)
  assert.equal(parties({ ...base, parties: [...base.parties, { role: 'broker' }] }), false)
})
