// Derives docs/event-model/schemas/beta-2-parties/ (gitignored) from beta-2:
// the same API, except the create movement request carries its producer,
// carriers, receivers and brokers or dealers in one `parties` list. It is a
// view for comparing the two shapes, not a version the API serves.
//
// It is generated rather than committed because `npm run schemas:sync`
// replaces docs/event-model/schemas/ wholesale, and so that it always follows
// beta-2: only the parties change lives here.
//
// What changes, in the copy only:
// - Each party fragment gets a "-party" twin beside it with a `role` field
//   (producer, carrier, receiver, brokerOrDealer). Twins, because the
//   originals are also used by the collection, delivery and receipt requests,
//   which stay as they are.
// - create-movement-request.schema.json replaces producer, intendedCarriers,
//   intendedReceivers and brokerOrDealer with `parties`, whose count rules are
//   in the schema: exactly one producer, at least one carrier, at least one
//   receiver, any number of brokers or dealers.
// - Its examples are converted to the parties shape.
//
// Accepts the same movements as beta-2, with one difference in shape: "no
// broker or dealer" is no brokerOrDealer party, so beta-2's explicit
// `brokerOrDealer: { isPresent: false }` has no equivalent.
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const schemaRoot = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'docs',
  'event-model',
  'schemas'
)
const source = path.join(schemaRoot, 'beta-2')
const target = path.join(schemaRoot, 'beta-2-parties')

const read = (file) => JSON.parse(readFileSync(path.join(target, file), 'utf-8'))
const write = (file, json) =>
  writeFileSync(path.join(target, file), JSON.stringify(json, null, 2) + '\n')

export const ROLES = {
  producer: 'producer',
  carrier: 'carrier',
  receiver: 'receiver',
  brokerOrDealer: 'brokerOrDealer'
}

const roleProperty = (role) => ({
  const: role,
  description: `The party's role in the Movement: '${role}'.`
})

// `role` first, so it reads first in the spec and the explorer.
const withRole = (schema, role) => ({
  ...schema,
  properties: { role: roleProperty(role), ...(schema.properties ?? {}) },
  required: ['role', ...(schema.required ?? [])]
})

// The twin of a fragment: same folder (so its relative $refs still resolve),
// a "-party" name, the role added, and examples carrying it.
const twin = (file, role, transform = (s) => withRole(s, role)) => {
  const schema = read(file)
  const result = transform(schema)
  result.title = `${schema.title} (party)`
  if (Array.isArray(schema.examples)) {
    result.examples = schema.examples.map((e) => ({ role, ...e }))
  }
  const twinFile = file.replace('.schema.json', '-party.schema.json')
  write(twinFile, result)
  return path.basename(twinFile)
}

// Producer: a oneOf of three variants, each closed by `propertyNames`. The
// twin of each variant declares and allows `role`, so the explorer's form
// shows it as a field of each; the twin of producer.schema.json declares it
// too, as ajv's discriminator looks for it there, and points at the variant
// twins.
const producerTwin = () => {
  const variants = ['household', 'commercial', 'municipal'].map((v) =>
    twin(`common/producer/producer-${v}.schema.json`, ROLES.producer, (s) => ({
      ...withRole(s, ROLES.producer),
      propertyNames: { ...s.propertyNames, enum: ['role', ...s.propertyNames.enum] }
    }))
  )
  return twin('common/producer/producer.schema.json', ROLES.producer, (s) => ({
    ...withRole(s, ROLES.producer),
    type: 'object',
    oneOf: variants.map((v) => ({ $ref: v }))
  }))
}

const countRule = (role, label, { min, max }) => ({
  description:
    max === 1
      ? `Exactly one party with role '${role}' is required: the ${label}`
      : `At least one party with role '${role}' is required: the ${label}`,
  contains: {
    type: 'object',
    properties: { role: { const: role } },
    required: ['role']
  },
  minContains: min,
  ...(max ? { maxContains: max } : {})
})

const createRequest = (twins) => {
  const file = 'creation/create-movement-request.schema.json'
  const schema = read(file)
  const { producer, intendedCarriers, intendedReceivers, brokerOrDealer, ...rest } =
    schema.properties

  const parties = {
    type: 'array',
    description:
      "Everyone involved in the Movement, one entry per party. `role` says which party it is and which fields apply. A Movement needs exactly one producer, at least one carrier and at least one receiver; brokers or dealers are optional, and more than one may be given.",
    items: {
      type: 'object',
      required: ['role'],
      properties: { role: { enum: Object.values(ROLES) } },
      discriminator: { propertyName: 'role' },
      oneOf: [
        { $ref: `../common/producer/${twins.producer}` },
        { $ref: `../common/${twins.carrier}` },
        { $ref: `../common/receiver/${twins.receiver}` },
        { $ref: `../common/broker-or-dealer/${twins.brokerOrDealer}` }
      ]
    },
    allOf: [
      countRule(ROLES.producer, 'producer of the waste', { min: 1, max: 1 }),
      countRule(ROLES.carrier, 'carriers intended to transport the waste', { min: 1 }),
      countRule(ROLES.receiver, 'intended receivers of the waste', { min: 1 })
    ]
  }

  write(file, {
    ...schema,
    description: schema.description.replace(
      'Payload for `POST /movements`.',
      'Payload for `POST /movements`, with every party in one `parties` list.'
    ),
    properties: { parties, ...rest },
    required: [
      'parties',
      ...schema.required.filter(
        (f) => !['producer', 'intendedCarriers', 'intendedReceivers'].includes(f)
      )
    ]
  })
}

// beta-2 payload → parties payload. Used for the examples, and by the test
// that checks both shapes accept the same movements.
export const toParties = (payload) => {
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
    return payload
  }
  const { producer, intendedCarriers, intendedReceivers, brokerOrDealer, ...rest } =
    payload
  const list = (value, role) =>
    Array.isArray(value) ? value.map((p) => ({ role, ...p })) : []
  const parties = [
    ...(producer === undefined ? [] : [{ role: ROLES.producer, ...producer }]),
    ...list(intendedCarriers, ROLES.carrier),
    ...list(intendedReceivers, ROLES.receiver),
    ...(brokerOrDealer?.isPresent === true
      ? list(brokerOrDealer.items, ROLES.brokerOrDealer)
      : [])
  ]
  return { parties, ...rest }
}

const examples = () => {
  const file = 'creation/create-movement-request.examples.json'
  const named = read(file)
  for (const example of Object.values(named)) {
    example.value = toParties(example.value)
  }
  write(file, named)
}

const spec = () => {
  const spec = read('openapi.json')
  spec.info.title = 'Digital Waste Tracking API (beta-2, parties)'
  spec.info.version = 'beta-2-parties'
  spec.info.description =
    'beta-2 with every party of the create movement request in one `parties` list, for comparing the two shapes. Not served by the API.'
  write('openapi.json', spec)
}

export const derive = () => {
  rmSync(target, { recursive: true, force: true })
  cpSync(source, target, { recursive: true })
  const twins = {
    producer: producerTwin(),
    carrier: twin('common/carrier.schema.json', ROLES.carrier),
    receiver: twin('common/receiver/receiver.schema.json', ROLES.receiver),
    brokerOrDealer: twin(
      'common/broker-or-dealer/broker-or-dealer-entry.schema.json',
      ROLES.brokerOrDealer
    )
  }
  createRequest(twins)
  examples()
  spec()
  console.log(`✓ beta-2 → ${path.relative(process.cwd(), target)}`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) derive()
