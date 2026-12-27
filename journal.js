import { courses, plan } from './lessons.js'
const token = () => crypto.getRandomValues(new Uint32Array(1))[0]
const stamp = () => new Date().toISOString()
export function fresh() {
  return { format: 'Labion.school.1', key: token(), started: stamp(), attempts: [], log: [] }
}
export function attempt(book, id) {
  let seed
  do seed = token()
  while (book.attempts.some((a) => a.seed === seed))
  const a = { id, seed, events: [] }
  book.attempts.unshift(a)
  addEvent(a, 'start')
  return a
}
export function addEvent(a, type, value = '') {
  if (type === 'check' || type === 'invalid') delete a.draft
  a.events.push([stamp(), type, value])
}
export function answerNumber(input) {
  const x = String(input).trim().replace(',', '.')
  return /^[-+]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(x) && Number.isFinite(+x) ? +x : null
}
export function correct(p, input) {
  const x = answerNumber(input)
  return x !== null && Math.abs(x - p.target) <= Math.abs(p.target) * 0.01 + 1e-12
}
export const fields = ['hypothesis', 'design', 'analysis', 'conclusion', 'limits', 'note']
export function replay(a, p) {
  const state = { rows: new Set(), text: {}, tries: 0, errors: 0, ok: false, answer: '', fixed: 0 }
  for (const [time, type, x] of a.events) {
    if (type === 'read') state.rows.add(x)
    if (type === 'remove') state.rows.delete(x)
    if (type === 'invalid') {
      state.errors++
      state.ok = false
      state.tries++
      state.answer = x
    }
    if (type === 'check') {
      const needsCorrection = state.tries > 0 && !state.ok
      state.tries++
      state.ok = correct(p, x)
      state.answer = x
      if (!state.ok) state.errors++
      else if (needsCorrection) state.fixed++
    }
    if (fields.includes(type)) state.text[type] = x
  }
  state.done =
    a.draft === undefined &&
    state.rows.size === p.axis.length &&
    state.ok &&
    fields.slice(0, 5).every((k) => state.text[k]?.trim())
  return state
}
const keyOk = (v) => Number.isInteger(v) && v >= 0 && v <= 4294967295
const str = (v, max) => typeof v === 'string' && v.length <= max
const timeOk = (v) => str(v, 30) && Number.isFinite(Date.parse(v))
export function readBook(raw) {
  if (raw.length > 15000000) throw Error()
  const b = JSON.parse(raw)
  if (
    !b ||
    b.format !== 'Labion.school.1' ||
    !keyOk(b.key) ||
    !timeOk(b.started) ||
    !Array.isArray(b.attempts) ||
    !Array.isArray(b.log)
  )
    throw Error()
  const seen = new Set()
  for (const a of b.attempts) {
    if (
      !a ||
      !courses.includes(a.id) ||
      !keyOk(a.seed) ||
      seen.has(a.seed) ||
      !Array.isArray(a.events) ||
      a.events[0]?.[1] !== 'start'
    )
      throw Error()
    seen.add(a.seed)
    if (a.draft !== undefined && !str(a.draft, 60)) throw Error('draft')
    const recorded = new Set()
    let finished = false,
      started = false
    const n = ['arrhenius', 'diffusion', 'vanthoff', 'decay'].includes(a.id) ? 8 : 6
    for (const event of a.events) {
      if (!Array.isArray(event) || event.length !== 3 || !timeOk(event[0])) throw Error()
      const [, type, x] = event
      if (finished) throw Error('events after finish')
      if (type === 'read' || type === 'remove') {
        if (!Number.isInteger(x) || x < 0 || x >= n || recorded.has(x) === (type === 'read'))
          throw Error('reading')
        if (type === 'read') recorded.add(x)
        else recorded.delete(x)
        continue
      }
      if (!str(x, 1800)) throw Error('entry')
      if (fields.includes(type) || type === 'example') continue
      if (type === 'start') {
        if (started) throw Error('duplicate start')
        started = true
        continue
      }
      if (recorded.size !== n) throw Error('incomplete readings')
      if (type === 'finish') finished = true
      else if (type === 'check' || type === 'invalid') {
        if (!x.trim() || x.length > 60 || (type === 'check') !== (answerNumber(x) !== null))
          throw Error('answer')
      } else if (type !== 'fit' || n !== 8) throw Error('event')
    }
    // Validate completion from the student's work and recomputed result.
    if (finished && !replay(a, plan(a.id, a.seed)).done) throw Error('incomplete work')
  }
  for (const row of b.log)
    if (!Array.isArray(row) || row.length !== 2 || !timeOk(row[0]) || !str(row[1], 4000)) throw Error()
  // Drop optional human-readable snapshots. Replay canonical events instead.
  return {
    format: b.format,
    key: b.key,
    started: b.started,
    log: b.log,
    attempts: b.attempts.map(({ id, seed, events, draft }) => ({
      id,
      seed,
      events,
      ...(draft === undefined ? {} : { draft }),
    })),
  }
}
export function serialize(b) {
  const data = b.attempts.map((a) => {
    const p = getPlan(a),
      s = replay(a, p)
    return {
      id: a.id,
      seed: a.seed,
      source: p.scatter ? 'synthetic' : 'simulation',
      controls: p.control,
      formula: p.formula,
      x: p.x,
      y: p.y,
      recorded: [...s.rows].map((j) => ({
        x: p.rows[j][0],
        mean: p.rows[j][1],
        sampleSD: p.rows[j][2],
        values: p.rows[j].slice(3),
      })),
      question: p.question.slice(0, 2),
      answer: s.answer,
      errors: s.errors,
      corrections: s.fixed,
      notes: s.text,
    }
  })
  return JSON.stringify({ ...b, data })
}
const slot = 'labion.school.v1'
let book,
  memo = new Map(),
  recovery = null
export function damagedSession() {
  return recovery
}
export function current() {
  if (!book) {
    let raw
    try {
      raw = sessionStorage.getItem(slot)
      book = raw ? readBook(raw) : fresh()
    } catch {
      // Keep an unreadable backup available rather than overwriting it.
      recovery = raw || null
      book = fresh()
    }
  }
  return book
}
export function persist() {
  try {
    const raw = JSON.stringify(current())
    if (raw.length > 5000000 || recovery !== null) return false
    sessionStorage.setItem(slot, raw)
    return true
  } catch {
    return false
  }
}
export function replace(b) {
  // Clear an earlier student's session even if a new import exceeds the quota.
  try {
    sessionStorage.removeItem(slot)
  } catch {}
  book = b
  memo.clear()
  recovery = null
  return persist()
}
export function getPlan(a) {
  const key = a.id + ':' + a.seed
  if (!memo.has(key)) memo.set(key, plan(a.id, a.seed))
  return memo.get(key)
}
export function labLog(line) {
  current().log.unshift([stamp(), line.slice(0, 4000)])
  persist()
}
