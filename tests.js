import { amount, acidity, validate } from './chemistry.js'
import { rx, words } from './extra.js'
import elements from 'periodic-table/data.json' with { type: 'json' }
import assert from 'node:assert/strict'
validate()
assert.equal(elements.length, 118)
assert.equal(new Set(elements.map((e) => e.symbol)).size, 118)
assert(words.every((w) => w.length === 39))
for (let [i, [A, B, P, Q, a, b, c]] of rx.entries()) {
  for (let x of [0.1, 0.3, 1, 4, 20])
    for (let y of [0.1, 0.3, 1, 4, 20]) {
      let [u, v, p] = amount(i, x, y)
      assert(
        Math.abs(u + (p * a) / c - x) < 1e-10 &&
          Math.abs(v + (p * b) / c - y) < 1e-10 &&
          Math.min(u, v) < 1e-10,
      )
    }
}
assert.equal(acidity(2, 2, 200), 7)
assert(Math.abs(acidity(2, 0, 200) - 2) < 1e-6)
assert(Math.abs(acidity(0, 2, 200) - 12) < 1e-6)
console.log('Balanced', rx.length, 'equations;', rx.length * 25, 'quantity checks passed')

import { models, ids, kinetics, titration, quantum, resonance, fit, parse } from './science.js'
import { strings } from './research-text.js'
import languages from './lang.js'
let checks = 0
function near(a, b, eps = 1e-10) {
  assert(Number.isFinite(a) && Math.abs(a - b) <= eps, `${a} ≠ ${b} (±${eps})`)
  checks++
}
for (const lang of Object.keys(languages)) {
  const tr = strings(lang)
  assert(Object.values(tr).every(Boolean))
  for (const key of ids) assert(tr[key] && tr.info(key))
}
for (const [id, m] of Object.entries(models)) {
  const v = (m.params || []).map((p) => p[5])
  const result = m.fn ? m.fn(v) : fit(id, m.sample, v)
  assert(result.rows.every((row) => row.every(Number.isFinite) && row.length === result.head.length))
  assert(result.views.every(([, ...cols]) => cols.every((c) => c < result.head.length)))
}
for (const [k, j] of [
  [1, 1],
  [0.01, 3],
  [3, 0.01],
  [0.4, 0.4000000001],
]) {
  const { rows, metrics } = kinetics([3, k, j])
  for (const [t, a, b, c] of rows) {
    near(a + b + c, 3)
    assert(Math.min(a, b, c) >= 0)
    if (k === j) near(b, 3 * t * Math.exp(-t))
  }
  near(Math.max(...rows.map((r) => r[2])), metrics[1][1])
  near(k * 3 * Math.exp(-k * metrics[0][1]), j * metrics[1][1])
}
for (const [p, c, v, b] of [
  [4.76, 0.05, 25, 0.05],
  [12, 0.001, 1, 0.1],
  [2, 0.1, 100, 0.001],
]) {
  const { rows, metrics } = titration([p, c, v, b])
  let last = -Infinity
  for (const [vb, ph, ha, a, h, oh, na] of rows) {
    near(ha + a, (c * v) / (v + vb), 1e-13)
    near(h + na, oh + a, 1e-13)
    near(h * oh, 1e-14, 1e-27)
    near((h * a) / ha, 10 ** -p, 1e-15)
    assert(ph + 1e-12 >= last)
    last = ph
  }
  if (p === 4.76) near(metrics[2][1], 8.57909, 1e-5)
}
for (const b of [0.05, 1.5, 15]) {
  const { rows, metrics } = resonance([1, 4, b, 2])
  const nat = rows.find((r) => r[0] === metrics[0][1])
  near(nat[2], 90)
  near(nat[3], 2 / b)
  if (b === 15) near(metrics[1][1], 0)
  near(rows[0][1], 0.5)
}
for (const [barrier, width] of [
  [0, 0.5],
  [4, 0.6],
  [10, 1.5],
  [10, 0.25],
]) {
  for (let n = 0; n <= 5; n++) {
    let old = Infinity
    for (const level of [0, 1, 2]) {
      const { rows, metrics } = quantum([barrier, width, n, level])
      const h = 16 / (rows.length - 1)
      near(
        rows.reduce((a, r) => a + h * r[1], 0),
        1,
        1e-11,
      )
      near(metrics[3][1], 0, 1e-8)
      near(rows[0][1] + rows.at(-1)[1], 0)
      for (let i = 0; i < rows.length / 2; i += 17) near(rows[i][2], (-1) ** n * rows.at(-i - 1)[2])
      if (barrier === 0) {
        const err = Math.abs(metrics[0][1] - n - 0.5)
        assert(err < old * 0.27)
        near(metrics[0][1], n + 0.5, (h * h * (2 * n * n + 2 * n + 1)) / 30)
        old = err
      }
    }
  }
}
for (const id of ['arrhenius', 'vanthoff']) {
  const text = [280, 300, 305, 310, 340].map((t) => [t, Math.exp(10 - 5000 / t)].join(',')).join('\n')
  const { metrics } = fit(id, text, [])
  near(metrics[0][1], 41.5723130907662)
  near(metrics[1][1], id === 'arrhenius' ? 10 : 83.1446261815324)
  near(metrics[2][1], 1)
}
const wfit = fit('diffusion', '0,1,1\n1,5,1\n2,9,1', [2])
near(wfit.metrics[0][1], 1)
near(wfit.metrics[0][3], 1 / Math.sqrt(32))
near(wfit.metrics[1][3], Math.sqrt(5 / 6))
near(wfit.metrics[3][1], 0)
near(fit('diffusion', '0,1,1\n1,7,2\n2,9,1', [2]).metrics[1][1], 1 + 2 / 9)
near(fit('decay', '0,1\n1,0.5\n2,0.25', []).metrics[0][1], Math.LN2)
assert.equal(fit('decay', '0,5\n1,5\n2,5', []).metrics[2][1], null)
assert.deepEqual(parse('T (K),k\n2,2e-1\n3,4\n4,5')[0], [2, 0.2])
for (const t of [
  '0,2\n1,2\n3,5',
  '2,4\n2,4\n2,3',
  '1,2,0\n3,4,1\n2,4,2',
  '2,4\n3,5,7\n5,2',
  '1,2\n2,3\n3,NaN',
  '1,2\n2,3\n3,-1',
  '1,2\n2,3\n3,',
  '1,2\n2,3',
])
  assert.throws(() => fit('arrhenius', t, []))
for (const model of ['diffusion', 'arrhenius', 'decay', 'vanthoff']) {
  const data = models[model].sample
  const regression = fit(model, data, [2])
  near(
    regression.rows.reduce((s, r) => s + r.at(-2), 0),
    2,
  )
  for (const row of regression.rows) {
    const partial = fit(
      model,
      data
        .split('\n')
        .filter((_, i) => i + 1 !== row.at(-3))
        .join('\n'),
      [2],
    )
    near(row[1] - partial.regression.slope * row[0] - partial.regression.intercept, row.at(-1))
  }
}
assert.throws(() => fit('arrhenius', 'T,k\n2,1\n3,1\n4,-1', []), /domain:4/)
assert.throws(() => parse('1,1\n2,2\n3,1e-500'))
assert.equal(fit('decay', '1,1\n1,2\n2,3', []).rows[2].at(-1), null)
import { restore } from './research.js'
for (const id of ids) {
  const model = models[id]
  const state = { values: (model.params || []).map((p) => p[5]), text: model.sample || '', view: 0 }
  assert.equal(
    restore(JSON.parse(JSON.stringify({ research: id, version: 1, state, baseline: state }))),
    id,
  )
  assert.throws(() => restore({ research: id, version: 1, state: { ...state, view: -1 } }))
  for (const lang of Object.keys(languages)) assert(!strings(lang).info(id).startsWith('EN ·'))
}
console.log('Research numerical checks passed:', checks)

import { courses, plan, regress, tableRow, tableHeads } from './lessons.js'
import { fresh, attempt, addEvent, replay, readBook, serialize, correct, fields } from './journal.js'
import { schoolStrings } from './school-copy.js'
for (const i of [0, 1]) assert(Object.values(schoolStrings(i)).every(Boolean))
let variants = 0
for (const id of courses) {
  for (const seed of [0, 1, 42, 0xffffffff, 12345678, 391208, 51709, 1122, 536543229]) {
    const p = plan(id, seed)
    assert.deepEqual(p.rows, plan(id, seed).rows)
    assert(
      p.rows.every(
        (r) => tableRow(r).length === tableHeads(p).length && tableRow(r).every(Number.isFinite),
      ),
    )
    assert(Number.isFinite(p.target) && p.target !== 0)
    assert(correct(p, p.target.toPrecision(5)))
    assert(!correct(p, 0))
    if (p.fit) assert(regress(id, p.rows).metrics[2][1] > 0.9)
    if (id === 'quantum') near(p.rows[0][1], 1, 0.001)
    if (id === 'gas')
      near(
        p.target,
        p.control.match(/n = ([.\d]+)/)[1] * p.control.match(/T = (\d+)/)[1] * 8.314462618,
        p.target * 0.006,
      )
    variants++
  }
}
const b = fresh()
for (const id of courses) {
  const a = attempt(b, id),
    p = plan(a.id, a.seed)
  p.axis.forEach((_, j) => addEvent(a, 'read', j))
  addEvent(a, 'remove', 0)
  assert.equal(replay(a, p).rows.size, p.rows.length - 1)
  addEvent(a, 'read', 0)
  addEvent(a, 'check', '0')
  addEvent(a, 'check', p.target.toPrecision(5))
  addEvent(a, 'check', p.target.toPrecision(6))
  for (const k of fields) addEvent(a, k, 'Old')
  addEvent(a, 'note', 'Revised')
  const s = replay(a, p)
  assert.equal(s.errors, 1)
  assert.equal(s.fixed, 1)
  assert.equal(s.text.note, 'Revised')
  assert(s.done)
  addEvent(a, 'finish')
}
const json = serialize(b)
assert.deepEqual(readBook(json), b)
assert.equal(JSON.parse(json).data.length, courses.length)
for (const event of [
  ['oops', 'check', '1'],
  [b.started, 'read', -1],
  [b.started, 'read', 99],
  [b.started, 'check', {}],
  [b.started, 'unknown', 'text'],
]) {
  const copy = structuredClone(b)
  copy.attempts[0].events.push(event)
  assert.throws(() => readBook(JSON.stringify(copy)))
}
console.log('School variants:', variants, 'and journal replay for all', courses.length, 'lessons passed')
import { sample } from './school.js'
for (const id of courses)
  for (const i of [0, 1]) {
    const html = sample(id, i, schoolStrings(i))
    assert(html.includes('<table') && html.includes('<svg'))
    assert(!html.match(/undefined|NaN|Infinity/))
  }
console.log('24 worked examples rendered')

// Replay, unfinished drafts, old session recovery and browser storage failures.
import { answerNumber, current, damagedSession, persist, replace } from './journal.js'
import { readSetting, writeSetting, readList } from './storage.js'
import { reportBody } from './school.js'
const draftBook = fresh(),
  unfinished = attempt(draftBook, 'ohm')
const draftPlan = plan('ohm', unfinished.seed)
unfinished.draft = '0,17'
const copiedDraft = readBook(serialize(draftBook))
assert.equal(copiedDraft.attempts[0].draft, '0,17')
assert.equal(replay(copiedDraft.attempts[0], draftPlan).tries, 0)
assert.equal(answerNumber(' 1,25e-2 '), 0.0125)
for (const bad of ['-', '0.1.1', 'NaN', '1e350', '0x12', '5 Ω', ' '])
  assert.equal(answerNumber(bad), null)
function rejectAttempt(modify, book = draftBook) {
  const copy = structuredClone(book)
  modify(copy.attempts[0])
  assert.throws(() => readBook(JSON.stringify(copy)))
}
rejectAttempt((a) => addEvent(a, 'finish'))
rejectAttempt((a) => addEvent(a, 'check', '0'))
rejectAttempt((a) => addEvent(a, 'remove', 0))
rejectAttempt((a) => addEvent(a, 'start'))
rejectAttempt((a) => {
  a.draft = ['0']
})
rejectAttempt((a) => {
  addEvent(a, 'read', 0)
  addEvent(a, 'read', 0)
})
rejectAttempt((a) => addEvent(a, 'note', 'after finish'), b)
rejectAttempt((a) => {
  a.events = a.events.filter((e) => e[1] !== 'analysis')
}, b)
rejectAttempt((a) => {
  a.events.filter((e) => e[1] === 'check').forEach((e) => (e[2] = '0'))
}, b)
draftPlan.rows.forEach((_, j) => addEvent(unfinished, 'read', j))
addEvent(unfinished, 'invalid', 'x')
addEvent(unfinished, 'check', '0')
addEvent(unfinished, 'check', String(draftPlan.target))
assert.equal(unfinished.draft, undefined)
for (const key of fields) addEvent(unfinished, key, '<note> & answer')
let state = replay(unfinished, draftPlan)
assert.equal(state.fixed, 1)
assert.equal(state.errors, 2)
assert(state.done)
unfinished.draft = '42'
assert(!replay(unfinished, draftPlan).done)
rejectAttempt((a) => addEvent(a, 'finish'))
assert.deepEqual(readBook(serialize(draftBook)), draftBook)
const oldSession = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage')
const oldLocal = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
try {
  let memory = '{broken'
  const fake = {
    getItem: () => memory,
    setItem: (k, v) => {
      memory = v
    },
    removeItem: () => {
      memory = null
    },
  }
  Object.defineProperty(globalThis, 'sessionStorage', { value: fake, configurable: true })
  Object.defineProperty(globalThis, 'localStorage', { value: fake, configurable: true })
  assert.deepEqual(
    readList('records', () => true),
    [],
  )
  assert.equal(current().attempts.length, 0)
  assert.equal(damagedSession(), '{broken')
  assert.equal(persist(), false)
  assert.equal(memory, '{broken')
  assert(replace(draftBook))
  assert.equal(damagedSession(), null)
  assert.deepEqual(readBook(memory), draftBook)
  const html = reportBody(draftBook.attempts, 0, schoolStrings(0), true)
  assert(!html.includes('<note>'))
  assert(html.includes('&lt;note&gt; &amp; answer'))
  assert(html.includes('Tuzatildi'))
  assert.equal(writeSetting('localStorage', 'key', '["a",1]'), true)
  assert.deepEqual(
    readList('key', (x) => typeof x === 'string'),
    ['a'],
  )
  fake.setItem = () => {
    throw Error('quota')
  }
  fake.getItem = () => {
    throw Error('disabled')
  }
  assert.equal(readSetting('localStorage', 'theme', 'light'), 'light')
  assert.equal(writeSetting('sessionStorage', 'key', 'test'), false)
  assert.equal(replace(fresh()), false)
  assert.equal(memory, null)
} finally {
  if (oldSession) Object.defineProperty(globalThis, 'sessionStorage', oldSession)
  else delete globalThis.sessionStorage
  if (oldLocal) Object.defineProperty(globalThis, 'localStorage', oldLocal)
  else delete globalThis.localStorage
}
console.log('Journal recovery, draft, validation, report and storage tests passed')
