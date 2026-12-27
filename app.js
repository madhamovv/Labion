import { readSetting, writeSetting, readList } from './storage.js'
import { school, enterSchool } from './school.js'
import { schoolName } from './school-copy.js'
import { labLog } from './journal.js'
import { workspace, restore } from './research.js'
import { strings } from './research-text.js'
import { ids } from './science.js'
import * as T from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import hub from './hub.json' with { type: 'json' }
import languages from './lang.js'
import {
  Grid2x2,
  NotebookPen,
  createIcons,
  Atom,
  FlaskConical,
  Folder,
  Globe,
  Moon,
  Sun,
  ChevronDown,
  Save,
  SlidersHorizontal,
  RotateCcw,
  Play,
  Pause,
  Maximize,
  Plus,
  Minus,
  Activity,
  Download,
  X,
  Trash2,
  Check,
  StepForward,
} from 'lucide'
import * as C from 'cannon-es'
import elements from 'periodic-table/data.json' with { type: 'json' }
import { words, rx } from './extra.js'
import { amount, acidity } from './chemistry.js'
import { captions } from './extra.js'

let schoolOn = false
function schoolMode(id) {
  schoolOn = true
  research = null
  run = dirty = false
  observer?.disconnect()
  enterSchool(id)
  window.history.replaceState(null, '', '#school')
  render()
  window.scrollTo(0, 0)
}
let research = null,
  disposeResearch
const isPhysics = () => (research ? ids.indexOf(research) >= 4 : physic(m))
function route(id) {
  if (!ids.includes(id)) return
  schoolOn = false
  research = id
  window.history.replaceState(null, '', '#research/' + id)
  run = dirty = false
  observer?.disconnect()
  render()
}
function leaveResearch() {
  if (!research && !schoolOn) return
  schoolOn = false
  research = null
  window.history.replaceState(null, '', location.pathname + location.search)
}
function saveProject(p) {
  projects.unshift(p)
  try {
    localStorage.projects = JSON.stringify(projects)
    return true
  } catch {
    projects.shift()
    return false
  }
}
function projectList() {
  menu(
    l[3],
    projects
      .map(
        (p) =>
          '<div class=row><button class=open></button><button class=del>' +
          I('trash-2') +
          '</button></div>',
      )
      .join('') || '<p>' + l[37] + '</p>',
  )
  dialog.querySelectorAll('.open').forEach((b, i) => {
    let p = projects[i]
    b.textContent =
      (p.research ? strings(l[0])[p.research] : nameOf(p.m) + ' · ' + p.dim + 'D') + ' · ' + p.date
    b.onclick = () => {
      dialog.close()
      if (p.research) {
        try {
          route(restore(p))
        } catch {
          alert(w[26])
        }
      } else if (valid(p)) choose(p.m, p)
      else alert(w[26])
    }
  })
  dialog.querySelectorAll('.del').forEach(
    (b, i) =>
      (b.onclick = () => {
        const removed = projects.splice(i, 1)
        if (!writeSetting('localStorage', 'projects', JSON.stringify(projects))) {
          projects.splice(i, 0, ...removed)
          return alert(strings(l[0]).storage)
        }
        dialog.close()
        projectList()
      }),
  )
}
function researchButton(bar) {
  const b = document.createElement('button')
  b.className = 'openResearch'
  b.innerHTML = I('activity') + strings(l[0]).research
  b.onclick = () => {
    if (dialog.open) dialog.close()
    route(physic(m) ? 'resonance' : 'kinetics')
  }
  bar.insertBefore(b, bar.querySelector('[data-id],[data-n]'))
}
const $ = (q) => document.querySelector(q),
  I = (n) => '<i data-lucide="' + n + '"></i>',
  icons = () =>
    createIcons({
      icons: {
        Grid2x2,
        NotebookPen,
        Atom,
        FlaskConical,
        Folder,
        Globe,
        Moon,
        Sun,
        ChevronDown,
        Save,
        SlidersHorizontal,
        RotateCcw,
        Play,
        Pause,
        Maximize,
        Plus,
        Minus,
        Activity,
        Download,
        X,
        Trash2,
        Check,
        StepForward,
      },
    })
const lang = readSetting('localStorage', 'lang', navigator.language.split('-')[0])
let l = Object.hasOwn(languages, lang) ? languages[lang] : languages.en
let theme = readSetting('localStorage', 'theme', 'light')
function changeLang(code) {
  if (!Object.hasOwn(languages, code)) return
  writeSetting('localStorage', 'lang', code)
  l = languages[code]
  render()
}
function toggleTheme() {
  theme = theme === 'dark' ? 'light' : 'dark'
  writeSetting('localStorage', 'theme', theme)
  render()
}
const grav = [12, 1, 25, 0.01, 9.81, 'm/s²'],
  configs = [
    [[10, 0.5, 2, 0.01, 1.5, 'm'], [11, 1, 75, 1, 35, '°'], grav, [15, 0.1, 5, 0.1, 1, 'kg']],
    [[13, 1, 20, 0.1, 10, 'm'], [14, 0, 10, 0.1, 0, 'm/s'], grav],
    [
      [15, 0.1, 5, 0.1, 1, 'kg'],
      [16, 1, 50, 1, 12, 'N/m'],
      [17, 0.1, 1, 0.01, 0.6, 'm'],
    ],
    [
      [18, 0, 360, 1, 20, '°'],
      [19, 0.5, 1.4, 0.01, 1, '×'],
      [20, 1, 90, 1, 25, '°/s'],
    ],
    [
      [21, 0.1, 2, 0.01, 1, 'mol/L'],
      [22, 10, 200, 1, 100, 'mL'],
      [23, 0, 300, 1, 120, 'mL'],
    ],
  ]
let m = 0,
  v,
  t = 0,
  run = false,
  dim = 3,
  zoom = 1,
  yaw = 0,
  rate = 1,
  labels = true,
  mol = 0,
  history = [],
  data = [],
  renderer,
  scene,
  cam,
  root,
  W,
  H,
  unit,
  angle,
  omega,
  dirty = true
const molecules = ['H₂O', 'CO₂', 'CH₄', 'NH₃'],
  dialog = $('dialog'),
  projects = readList(
    'projects',
    (p) =>
      p &&
      typeof p === 'object' &&
      (ids.includes(p.research) || (Number.isInteger(p.m) && p.m >= 0 && p.m <= 12)),
  )
const btn = (id, ico, name = '', cls = '') =>
  '<button id="' +
  id +
  '" class="' +
  cls +
  '" title="' +
  (name || id) +
  '">' +
  I(ico) +
  (name ? '<span>' + name + '</span>' : '') +
  '</button>'
function menu(title, body) {
  dialog.classList.remove('wide')
  dialog.innerHTML = '<h2>' + title + '<button class=end>' + I('x') + '</button></h2>' + body
  dialog.querySelector('button').onclick = () => dialog.close()
  icons()
  dialog.showModal()
}
let w,
  world,
  objects = [],
  selected = 0,
  back = [],
  forward = [],
  note = '',
  mix = false,
  ri = 6,
  stats,
  held = false
const physic = (i) => i < 3 || (i >= 5 && i <= 8) || i >= 11,
  playing = () => ![4, 6, 9, 11, 12].includes(m),
  nameOf = (i) => (i < 5 ? l[4 + i] : w[i - 5]),
  idx = (i) => (i < 44 ? l[i] : w[i - 44])
const phys = [0, 1, 2, 5, 6, 7, 8, 11, 12],
  chem = [3, 4, 9, 10]
const seed = () => [
  [-2, 3, 0, 0.45, 1, 2, 0],
  [2, 3, 0, 0.45, 1, -2, 0],
  [0, 1, 1, 0.5, 2, 0, 0],
]
configs.push(
  [[14, 1, 40, 0.1, 15, 'm/s'], [11, 1, 89, 1, 45, '°'], grav],
  [
    [53, 0, 24, 0.1, 9, 'V'],
    [54, 1, 500, 1, 100, 'Ω'],
  ],
  [
    [17, 0.1, 1, 0.01, 0.7, 'm'],
    [57, 0.1, 4, 0.1, 1, 'Hz'],
    [58, 0.5, 5, 0.1, 2, 'm'],
  ],
  [
    [12, 0, 25, 0.01, 9.81, 'm/s²'],
    [59, 0, 1, 0.01, 0.8, ''],
    [15, 0.1, 10, 0.1, 1, 'kg'],
    [14, -8, 8, 0.1, 2, 'm/s'],
  ],
  [
    [34, 0.1, 20, 0.1, 2, 'mmol'],
    [34, 0.1, 20, 0.1, 3, 'mmol'],
    [33, 20, 500, 1, 100, 'mL'],
    [33, 20, 500, 1, 100, 'mL'],
  ],
  [
    [34, 0.1, 3, 0.1, 1, 'mol'],
    [62, 100, 900, 1, 300, 'K'],
    [33, 1, 50, 0.1, 24, 'L'],
  ],
  [[64, 50, 3000, 10, 600, 'kg/m³'], [64, 500, 1500, 10, 1000, 'kg/m³'], grav],
  [
    [11, 0, 89, 1, 45, '°'],
    [66, 1, 2.5, 0.01, 1, ''],
    [66, 1, 2.5, 0.01, 1.33, ''],
  ],
)
function buildWorld() {
  world = new C.World({ gravity: new C.Vec3(0, -v[0], 0) })
  Object.assign(world.defaultContactMaterial, { friction: 0.28, restitution: v[1] })
  for (let [x, y, dx, dy] of [
    [0, -0.5, 6, 0.5],
    [-5.5, 4, 0.5, 5],
    [5.5, 4, 0.5, 5],
    [0, 8.5, 6, 0.5],
  ])
    world.addBody(
      new C.Body({ mass: 0, shape: new C.Box(new C.Vec3(dx, dy, 3)), position: new C.Vec3(x, y, 0) }),
    )
  for (let [x, y, k, r, mass, vx, vy] of objects) {
    let o = new C.Body({
      mass,
      position: new C.Vec3(x, y, 0),
      shape: k ? new C.Box(new C.Vec3(r, r, r)) : new C.Sphere(r),
      velocity: new C.Vec3(vx, vy, 0),
      linearDamping: 0,
      angularDamping: 0,
    })
    o.linearFactor.set(1, 1, 0)
    o.angularFactor.set(0, 0, 1)
    world.addBody(o)
  }
}
function snap() {
  return JSON.stringify(objects)
}
function remember() {
  back.push(snap())
  if (back.length > 60) back.shift()
  forward = []
}
function refresh() {
  selected = Math.max(0, Math.min(selected, objects.length - 1))
  v[2] = objects[selected]?.[4] ?? 1
  v[3] = objects[selected]?.[5] ?? 0
  reset()
  render()
}
function sandbox() {
  let box = $('#custom')
  box.innerHTML =
    '<div class=row><button id=dot>＋ ●</button><button id=cube>＋ ■</button>' +
    btn('rm', 'trash-2') +
    '<button id=undo>↶</button><button id=redo>↷</button></div><div class=chips>' +
    objects
      .map(
        (o, i) =>
          '<button class="' +
          (i == selected ? 'active' : '') +
          '">' +
          (o[2] ? '■ ' : '● ') +
          (i + 1) +
          '</button>',
      )
      .join('') +
    '</div>'
  box.querySelectorAll('.chips button').forEach(
    (b, i) =>
      (b.onclick = () => {
        selected = i
        refresh()
      }),
  )
  for (let k of [0, 1]) {
    let b = $(k ? '#cube' : '#dot')
    b.disabled = objects.length >= 16
    b.onclick = () => {
      for (let y = 6; y >= 1; y -= 1.25)
        for (let x = -4; x <= 4; x += 1.25)
          if (objects.every((o) => Math.hypot(o[0] - x, o[1] - y) > 1.2)) {
            remember()
            objects.push([x, y, k, 0.43, 1, 0, 0])
            selected = objects.length - 1
            refresh()
            return
          }
    }
  }
  $('#rm').title = w[37]
  $('#dot').title = w[28] + ' ●'
  $('#cube').title = w[28] + ' ■'
  $('#rm').disabled = objects.length < 2
  $('#rm').onclick = () => {
    remember()
    objects.splice(selected, 1)
    refresh()
  }
  for (let [id, from, to] of [
    ['undo', back, forward],
    ['redo', forward, back],
  ]) {
    let b = $('#' + id)
    b.disabled = !from.length
    b.title = w[id == 'undo' ? 32 : 33]
    b.onclick = () => {
      to.push(snap())
      objects = JSON.parse(from.pop())
      refresh()
    }
  }
}
function custom() {
  if (m == 8) sandbox()
  if (m == 8 || m == 9) {
    let side = $('aside')
    side.style.paddingBlock = '14px'
    side.classList.add('compact')
  }
  let bar = document.createElement('div')
  bar.className = 'jump'
  bar.innerHTML = (physic(m) ? phys : chem)
    .map(
      (i) =>
        '<button data-id="' +
        i +
        '" class="' +
        (i == m ? 'active' : '') +
        '">' +
        nameOf(i) +
        '</button>',
    )
    .join('')
  $('.title').after(bar)
  bar.querySelectorAll('button').forEach((b) => (b.onclick = () => choose(+b.dataset.id)))
  if (!physic(m)) {
    let b = document.createElement('button')
    b.textContent = l[7] + ' · ' + w[3]
    b.onclick = builder
    bar.append(b)
  }
  researchButton(bar)
  if (m == 9) labBench()
  measurements()
}
let cap,
  records = readList(
    'records',
    (r) => Array.isArray(r) && r.length === 4 && r.every((x) => typeof x === 'string'),
  )
function labBench() {
  let [a, b] = rx[ri]
  const options = (j, val) =>
    [...new Set(rx.map((r) => r[j]))]
      .map((q) => '<option ' + (val == q ? 'selected' : '') + '>' + q + '</option>')
      .join('')
  $('#custom').innerHTML =
    '<div class="row pair" dir=ltr><select id=A>' +
    options(0, a) +
    '</select> + <select id=B>' +
    options(1, b) +
    '</select></div><div class=row><button class=active id=mix>' +
    w[27] +
    '</button><button id=rinse>' +
    l[38] +
    '</button></div><small id=hint>' +
    cap[2] +
    '</small>'
  function change() {
    let i = rx.findIndex((row) => row[0] == $('#A').value && row[1] == $('#B').value)
    if (i < 0) {
      $('#hint').textContent = cap[4]
      $('#save').disabled = $('#book').disabled = true
      $('#mix').disabled = true
      $('.stage').classList.add('unavailable')
      $('.metrics').hidden = true
      $('.formula').textContent = '—'
      return
    }
    ri = i
    reset()
    render()
  }
  $('#A').onchange = $('#B').onchange = change
  $('#mix').onclick = () => {
    mix = true
    dirty = true
    draw()
  }
  $('#rinse').onclick = () => {
    reset()
    render()
  }
}
function tip() {
  if (m != 9) return
  let [a, b, V1, V2] = v,
    [A, B, P, Q] = rx[ri],
    n = amount(ri, a, b)[2]
  let st =
    '<b dir=ltr>' +
    A +
    ' · ' +
    (a / V1).toFixed(4) +
    ' M　 ' +
    B +
    ' · ' +
    (b / V2).toFixed(4) +
    ' M</b>'
  if (mix)
    st +=
      '<p>' +
      Q.replace(/^\d+/, '') +
      ' = ' +
      (n * +(Q.match(/^\d+/)?.[0] || 1)).toFixed(3) +
      ' mmol　 V = ' +
      (V1 + V2) +
      ' mL</p>'
  if (ri < 4) {
    let end = Math.max(V2 * 1.3, ((a * V2) / b) * 1.6),
      ph = (x) => acidity(a, (x * b) / V2, V1 + x)
    let px = (x) => 35 + (340 * x) / end,
      py = (x) => 160 - 10 * x,
      points = Array.from({ length: 501 }, (_, i) => [px((i * end) / 500), py(ph((i * end) / 500))])
    st +=
      '<svg class=titration viewBox="0 0 400 197"><path d="M35 10 V165 H380" stroke="currentColor" fill="none"/><path d="M35 90 H375" stroke="#94a3a8" stroke-dasharray="5 4"/><polyline points="' +
      points.join(' ') +
      '" stroke="#00ab85" stroke-width="2.5" fill="none"/><circle cx="' +
      px(mix ? V2 : 0) +
      '" cy="' +
      py(ph(mix ? V2 : 0)) +
      '" r="5" fill="#fc8052"/><g fill="currentColor" font-size="12"><text x="6" y="24">14</text><text x="13" y="94">7</text><text x="13" y="164">0</text><text x="35" y="183">0</text><text x="148" y="183">V₂ (mL)</text><text x="325" y="183">' +
      end.toFixed(1) +
      '</text><text x="57" y="28">pH ≈ ' +
      ph(mix ? V2 : 0).toFixed(3) +
      ' · 25 °C</text></g></svg>'
  }
  $('#details').innerHTML = st
}
function record() {
  draw()
  const values = stats.map(
    ([n, u], i) => metric(n) + ' = ' + (Number.isFinite(data[i]) ? +data[i].toFixed(5) : '—') + ' ' + u,
  )
  if (m == 9 && mix && ri < 4) values.push('pH ≈ ' + acidity(v[0], v[1], v[2] + v[3]).toFixed(3))
  records.unshift([
    nameOf(m) + (m == 9 ? ' · ' + reactions() : m == 3 ? ' · ' + molecules[mol] : ''),
    t.toFixed(3),
    configs[m]
      .map(([n, , , , , u], i) => (m == 9 ? rx[ri][i % 2] + ' ' + u : idx(n)) + ' = ' + v[i] + ' ' + u)
      .join(' · '),
    values.join(' · '),
  ])
  labLog(records[0].join(' · '))
  records.length = Math.min(records.length, 150)
  if (!writeSetting('localStorage', 'records', JSON.stringify(records))) alert(strings(l[0]).storage)
  $('#record').textContent = '✓ ' + cap[0]
  $('#compare').textContent = cap[1] + ' (' + records.length + ')'
}
function compare() {
  menu(
    cap[1],
    '<button id=dl>CSV ↓</button><div class=scroll><table><thead><tr><th>' +
      w[34] +
      '</th><th>t (s)</th><th>' +
      l[9] +
      '</th><th>' +
      l[25] +
      '</th><th></th></tr></thead><tbody></tbody></table></div>',
  )
  dialog.classList.add('wide')
  records.forEach((r, i) => {
    let row = $('dialog tbody').insertRow()
    for (let item of r) row.insertCell().textContent = item
    let b = document.createElement('button')
    b.textContent = '×'
    row.insertCell().append(b)
    b.onclick = () => {
      records.splice(i, 1)
      if (!writeSetting('localStorage', 'records', JSON.stringify(records))) alert(strings(l[0]).storage)
      dialog.close()
      $('#compare').textContent = cap[1] + ' (' + records.length + ')'
      compare()
    }
  })
  $('#dl').onclick = () => {
    let a = document.createElement('a')
    a.download = 'Labion-results.csv'
    a.href = URL.createObjectURL(
      new Blob([
        '\ufeff' +
          [['Experiment', 't (s)', 'Parameters', 'Results'], ...records]
            .map((row) => row.map((x) => '"' + x.replaceAll('"', '""') + '"').join(','))
            .join('\n'),
      ]),
    )
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 10000)
  }
}
function measurements() {
  let section = document.createElement('div')
  section.className = 'box analysis'
  section.innerHTML =
    '<div class=row><button id=record class=active>＋ ' +
    cap[0] +
    '</button><button id=compare>' +
    cap[1] +
    ' (' +
    records.length +
    ')</button><button id=log class=end>' +
    w[30] +
    ' · CSV</button></div><div id=details dir=ltr></div>'
  $('.metrics').append(section)
  $('#record').onclick = record
  $('#compare').onclick = compare
  $('#log').onclick = notebook
}
function particles() {
  if (m != 8) return
  $('#details').innerHTML =
    '<small>' +
    cap[3] +
    '</small><div class=scroll><table><thead><tr><th>#</th><th>m (kg)</th><th>x (m)</th><th>y (m)</th><th>vₓ (m/s)</th><th>vᵧ (m/s)</th><th>ω (rad/s)</th><th>pₓ (kg·m/s)</th></tr></thead><tbody>' +
    world.bodies
      .slice(4)
      .map(
        (o, i) =>
          '<tr><td>' +
          (i + 1) +
          '</td>' +
          [
            o.mass,
            o.position.x,
            o.position.y,
            o.velocity.x,
            o.velocity.y,
            o.angularVelocity.z,
            o.mass * o.velocity.x,
          ]
            .map((x) => '<td>' + x.toFixed(3) + '</td>')
            .join('') +
          '</tr>',
      )
      .join('') +
    '</tbody></table></div>'
}
function reactions() {
  let [A, B, P, Q, j, k] = rx[ri]
  return A + ' + ' + (k == 1 ? '' : k) + B + ' → ' + P + ' + ' + Q
}
function extraStats() {
  return [
    [
      [30, 'm'],
      [13, 'm'],
      [29, 's'],
    ],
    [
      [55, 'A'],
      [56, 'W'],
      [54, 'Ω'],
    ],
    [
      [20, 'm/s'],
      [28, 's'],
      [30, 'm'],
    ],
    [
      [60, ''],
      [15, 'kg'],
      ['Eₖ', 'J'],
    ],
    [
      [rx[ri][0], 'mmol'],
      [rx[ri][1], 'mmol'],
      [rx[ri][2], 'mmol'],
    ],
    [
      [63, 'kPa'],
      [33, 'L'],
      [62, 'K'],
    ],
    [
      [65, 'N'],
      ['mg', 'N'],
      ['V / V₀', '%'],
    ],
    [
      ['θ₁', '°'],
      ['θ₂', '°'],
      ['θc', '°'],
    ],
  ]
}
const metric = (n) => (typeof n == 'string' ? n : idx(n))
function table() {
  menu(
    w[8],
    '<input type=search id=find placeholder="' +
      w[23] +
      '"><div class=scroll><div class=period dir=ltr></div></div><article dir=ltr></article>',
  )
  dialog.classList.add('wide')
  function show(e) {
    $('article').innerHTML =
      '<h1>' +
      e.symbol +
      ' · ' +
      e.name +
      '</h1><p>Z = ' +
      e.atomicNumber +
      '　 Aᵣ = ' +
      (Array.isArray(e.atomicMass) ? '[' + e.atomicMass + ']' : e.atomicMass) +
      '　 χ = ' +
      (e.electronegativity || '—') +
      '</p><p>' +
      e.electronicConfiguration +
      '　 ' +
      e.oxidationStates +
      '</p><small>Periodic Table · Chris Andrejewski · 2015</small>'
  }
  for (let e of elements) {
    let z = e.atomicNumber,
      row = [2, 10, 18, 36, 54, 86, 118].findIndex((n) => n >= z) + 1,
      col = z - [0, 0, 2, 10, 18, 36, 54, 86][row]
    if (z == 2) col = 18
    if ((row == 2 || row == 3) && col > 2) col += 10
    if (row >= 6 && col >= 3) {
      if (col <= 17) row += 2
      else col -= 14
    }
    let b = document.createElement('button')
    b.innerHTML = '<small>' + z + '</small>' + e.symbol
    b.style.cssText = 'grid-area:' + row + '/' + col + ';--h:' + ((col * 19 + row * 3) % 360)
    b.onclick = () => show(e)
    b.title = e.name
    $('.period').append(b)
  }
  show(elements[5])
  $('#find').oninput = (e) => {
    let q = e.target.value.toLowerCase().trim()
    document
      .querySelectorAll('.period button')
      .forEach(
        (b, i) =>
          (b.style.opacity =
            !q ||
            [elements[i].symbol, elements[i].name, String(i + 1)].some((s) =>
              s.toLowerCase().startsWith(q),
            )
              ? 1
              : 0.15),
      )
  }
}
function pack() {
  return {
    m,
    v: v.slice(),
    dim,
    mol,
    ri,
    mixed: mix,
    objects: structuredClone(objects),
    sel: selected,
    note,
    date: new Date().toLocaleString(),
  }
}
function valid(p) {
  return (
    p &&
    Array.isArray(p.objects) &&
    Number.isInteger(p.sel) &&
    p.sel >= 0 &&
    p.sel < p.objects.length &&
    Number.isInteger(p.m) &&
    configs[p.m] &&
    [2, 3].includes(p.dim) &&
    Number.isInteger(p.mol) &&
    molecules[p.mol] &&
    Number.isInteger(p.ri) &&
    rx[p.ri] &&
    typeof p.note == 'string' &&
    p.note.length < 50001 &&
    Array.isArray(p.v) &&
    p.v.length == configs[p.m].length &&
    configs[p.m].every((c, i) => Number.isFinite(p.v[i]) && p.v[i] >= c[1] && p.v[i] <= c[2]) &&
    Array.isArray(p.objects) &&
    p.objects.length <= 16 &&
    p.objects.length >= 1 &&
    p.objects.every(
      (o) =>
        Array.isArray(o) &&
        o.length == 7 &&
        o.every(Number.isFinite) &&
        Math.abs(o[0]) <= 4.6 &&
        o[1] >= 0.4 &&
        o[1] <= 7.6 &&
        [0, 1].includes(o[2]) &&
        o[3] >= 0.4 &&
        o[3] <= 0.5 &&
        o[4] >= 0.1 &&
        o[4] <= 10 &&
        Math.abs(o[5]) <= 8 &&
        Math.abs(o[6]) <= 8,
    )
  )
}
function notebook() {
  menu(
    w[30],
    '<div class=row><button id=download>' +
      w[25] +
      ' JSON</button><button id=import>' +
      w[24] +
      ' JSON</button><button id=print>' +
      w[35] +
      '</button></div><input hidden type=file accept=".json"><h2>' +
      nameOf(m) +
      '</h2><textarea maxlength=50000></textarea><div class=scroll><table dir=ltr><thead><tr><th>t (s)</th>' +
      stats.map(([n, u]) => '<th>' + metric(n) + ' ' + u + '</th>').join('') +
      '</tr></thead><tbody>' +
      history
        .slice(-120)
        .reverse()
        .map(
          (row) =>
            '<tr>' +
            row.map((n) => '<td>' + (Number.isFinite(n) ? +n.toFixed(5) : '—') + '</td>').join('') +
            '</tr>',
        )
        .join('') +
      '</tbody></table></div>',
  )
  dialog.classList.add('wide')
  let a = $('textarea')
  a.value = note
  a.oninput = () => {
    note = a.value
    writeSetting('sessionStorage', 'notes' + m, note)
  }
  $('#download').onclick = () => {
    let link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([JSON.stringify(pack())], { type: 'application/json' }))
    link.download = 'Labion.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 10000)
  }
  $('#print').onclick = () => window.print()
  let f = $('input[type=file]')
  $('#import').onclick = () => f.click()
  f.onchange = async () => {
    if (!f.files[0]) return
    try {
      if (f.files[0].size > 250000) throw 1
      let p = JSON.parse(await f.files[0].text())
      if (!valid(p)) throw 1
      dialog.close()
      choose(p.m, p)
    } catch {
      alert(w[26])
    }
  }
}
function arena() {
  return Math.min(W / 11, H / 13) * zoom
}
let blocks = []
function wire() {
  canvas.addEventListener('pointerdown', (e) => {
    if (m != 8) return
    let h = arena(),
      X = (e.offsetX - W / 2) / h,
      Y = (H * 0.76 - e.offsetY) / h
    let i = world.bodies.slice(4).findIndex((o) => Math.hypot(o.position.x - X, o.position.y - Y) < 0.8)
    if (i < 0) return
    if (t > 0) {
      objects = world.bodies
        .slice(4)
        .map((o, j) => [
          Math.min(4.5, Math.max(-4.5, o.position.x)),
          Math.min(7.5, Math.max(0.5, o.position.y)),
          ...objects[j].slice(2),
        ])
    }
    remember()
    selected = i
    held = true
    reset()
    sync()
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!held || m != 8) return
    let h = arena(),
      X = Math.max(-4.5, Math.min(4.5, (e.offsetX - W / 2) / h)),
      Y = Math.max(0.5, Math.min(7.5, (H * 0.76 - e.offsetY) / h))
    if (
      objects.every(
        (o, i) =>
          i == selected ||
          Math.hypot(X - o[0], Y - o[1]) >=
            (o[3] + objects[selected][3]) * (o[2] || objects[selected][2] ? 1.42 : 1),
      )
    ) {
      objects[selected][0] = X
      objects[selected][1] = Y
      buildWorld()
      dirty = true
    }
  })
  canvas.addEventListener('lostpointercapture', () => {
    if (held) {
      held = false
      refresh()
    }
  })
}

const drafts = new Map()
function choose(n, p, clear = false) {
  leaveResearch()
  if (v) {
    drafts.set(m, pack())
    writeSetting('sessionStorage', 'notes' + m, note)
  }
  if (!clear && !p) p = drafts.get(n)
  m = n
  objects = structuredClone(p?.objects || seed())
  selected = p?.sel || 0
  back = []
  forward = []
  ri = p?.ri ?? 6
  note = p?.note ?? readSetting('sessionStorage', 'notes' + m)
  v = p?.v.slice() || configs[m].map((c) => c[4])
  if (m === 8) {
    v[2] = objects[selected][4]
    v[3] = objects[selected][5]
  }
  mol = p?.mol || 0
  dim = p?.dim || dim
  zoom = 1
  yaw = 0
  reset()
  mix = m == 9 && p?.mixed === true
  render()
}
function reset() {
  if ($('#record')) $('#record').textContent = '＋ ' + cap[0]
  mix = false
  if (m == 8) buildWorld()
  run = false
  t = 0
  angle = (v[1] * Math.PI) / 180
  omega = 0
  history = []
  dirty = true
}
function render() {
  disposeResearch?.()
  disposeResearch = null
  cap = captions[Object.keys(languages).indexOf(l[0])]
  w = words[Object.keys(languages).indexOf(l[0])]
  document.documentElement.lang = l[0]
  document.documentElement.dir = l[0] == 'ar' ? 'rtl' : 'ltr'
  document.body.classList.toggle('dark', theme === 'dark')
  $('header').innerHTML =
    `<strong><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3"><ellipse cx="20" cy="20" rx="18" ry="8" transform="rotate(-42 20 20)"/><ellipse cx="20" cy="20" rx="18" ry="8" transform="rotate(42 20 20)"/><circle cx="20" cy="20" r="5" stroke="none" fill="#00c991"/></svg>Labion</strong><nav>${btn('physics', 'atom', l[1], !schoolOn && isPhysics() ? 'on' : '') + btn('chemistry', 'flask-conical', l[2], !schoolOn && !isPhysics() ? 'on' : '') + btn('school', 'notebook-pen', schoolName[l[0]], schoolOn ? 'on' : '') + btn('projects', 'folder', l[3])}</nav><button class=end>${I('globe')}${l[0].toUpperCase()}${I('chevron-down')}<select id=lang>${Object.keys(
      languages,
    )
      .map(
        (k, i) =>
          '<option value="' +
          k +
          '" ' +
          (k == l[0] ? 'selected' : '') +
          '>' +
          [
            'English',
            'O‘zbek',
            'Русский',
            'Español',
            'Deutsch',
            'Français',
            'Türkçe',
            '简体中文',
            'العربية',
            'हिन्दी',
          ][i] +
          '</option>',
      )
      .join('')}</select></button>${btn('theme', theme === 'dark' ? 'sun' : 'moon')}`
  $('#lang').onchange = (e) => changeLang(e.target.value)
  $('#theme').onclick = toggleTheme
  $('#projects').onclick = projectList
  $('#school').onclick = () => schoolMode()
  if (schoolOn) {
    $('#physics').onclick = () => choose(0)
    $('#chemistry').onclick = () => choose(9)
    school({ lang: l[0], refresh: render, changeLang, leave: choose, route })
    icons()
    return
  }
  if (research) {
    $('#physics').onclick = () => route('resonance')
    $('#chemistry').onclick = () => route('kinetics')
    disposeResearch = workspace({
      id: research,
      lang: l,
      words: w,
      icons: I,
      route,
      back: (chem) => choose(physic(m) !== chem ? m : chem ? 9 : 0),
      save: (p) => {
        const ok = saveProject(p)
        if (ok) labLog(strings(l[0])[p.research] + ' · ' + p.summary)
        return ok
      },
      openLesson: schoolMode,
    })
    icons()
    return
  }
  stats = [
    [
      [26, '°'],
      [27, 'm/s'],
      [28, 's'],
    ],
    [
      [13, 'm'],
      [27, 'm/s'],
      [29, 's'],
    ],
    [
      [30, 'm'],
      [27, 'm/s'],
      [28, 's'],
    ],
    [
      [31, ''],
      [32, ''],
      [18, '°'],
    ],
    [
      [21, 'mol/L'],
      [33, 'mL'],
      [34, 'mol'],
    ],
    ...extraStats(),
  ][m]
  $('main').innerHTML =
    `<div class="row title"><button id=pick><h1>${nameOf(m)}</h1>${I('chevron-down')}</button>${btn('grid', 'grid-2x2', w[8], 'border end') + btn('book', 'notebook-pen', w[30], 'border') + btn('save', 'save', l[35], 'border')}</div><div class=layout><div class="stage box"><svg id=overlay></svg><div class=tabs><button id=d2>2D</button><button id=d3>3D</button></div><div class=tools>${btn('minus', 'minus') + btn('plus', 'plus') + btn('full', 'maximize')}</div>${playing() ? `<div class=ctrl><div class=time></div>${btn('reset', 'rotate-ccw') + btn('play', run ? 'pause' : 'play', '', 'play') + btn('step', 'step-forward')}<button id=rate>${rate}×</button></div>` : ''}</div>
<aside class=box><h2>${I('sliders-horizontal')}${l[9]}<button id=defaults class=end>${I('rotate-ccw')}</button></h2><div id=custom></div>${m == 3 ? '<div class=row>' + molecules.map((x, i) => '<button class=mol style="color:' + (i == mol ? 'var(--green)' : 'inherit') + '">' + x + '</button>').join('') + '</div>' : ''}
${configs[m].map(([n, min, max, step, d, u], i) => `<div><label for=r${i}>${m == 9 ? rx[ri][i % 2] + ' · ' + (i < 2 ? 'n' : 'V') : (m == 8 && i == 3 ? 'vₓ₀' : idx(n)) + ((m == 11 && i < 2) || (m == 12 && i > 0) ? ' ' + (m == 11 ? ['■', '≈'][i] : i) : m == 8 && i > 1 ? ' #' + (selected + 1) : '')}<output></output></label><input dir=ltr id=r${i} type=range min=${min} max=${max} step=${step} value=${v[i]}></div>`).join('')}
<label class=switch>${l[24]}<input type=checkbox ${labels ? 'checked' : ''}></label><div class=formula>${['T₀ = 2π √(L / g)　θ → 0', 'h = h₀ − v₀t − gt²/2', 'T = 2π √(m / k)', molecules[mol], 'C₁ V₁ = C₂ V₂', 'R = v₀² sin(2θ) / g', 'I = V / R', 'v = f λ', 'Σ F = ma', reactions(), 'PV = nRT', 'F = ρ g V', 'n₁ sin θ₁ = n₂ sin θ₂'][m]}</div></aside></div>
<section class="metrics box"><h2>${I('activity')}${l[25]}${btn('export', 'download', '', 'end')}</h2><div class=readings>${stats.map(([name, u], i) => `<div class=stat><small>${metric(name)}</small><div class=num><b></b> <small>${u}</small></div><svg viewBox="0 0 150 46" preserveAspectRatio=none><path fill="none" stroke="${['#05b987', '#5386ff', '#a07af4'][i]}" stroke-width=2 /></svg></div>`).join('')}</div></section>`
  $('#physics').onclick = () => (physic(m) ? pick() : choose(8))
  $('#chemistry').onclick = () => (!physic(m) ? pick() : choose(9))
  function pick() {
    menu(
      l[physic(m) ? 1 : 2],
      (physic(m) ? phys : chem)
        .map(
          (i) =>
            '<button data-n="' + i + '" class="' + (m == i ? 'on' : '') + '">' + nameOf(i) + '</button>',
        )
        .join(''),
    )
    researchButton(dialog)
    icons()
    dialog.querySelectorAll('[data-n]').forEach(
      (b) =>
        (b.onclick = () => {
          dialog.close()
          choose(+b.dataset.n)
        }),
    )
  }
  $('#grid').onclick = table
  $('#book').onclick = notebook
  custom()
  $('#pick').onclick = pick
  $('#save').onclick = () => {
    if (!saveProject(pack())) return alert(strings(l[0]).storage)
    labLog(
      nameOf(m) +
        ' · ' +
        configs[m]
          .map(([n, , , , , u], i) => (m == 9 ? rx[ri][i % 2] : idx(n)) + ' = ' + v[i] + ' ' + u)
          .join(' · '),
    )
    $('#save').innerHTML = I('check') + l[36]
    icons()
  }
  document.querySelectorAll('.mol').forEach(
    (b, i) =>
      (b.onclick = () => {
        mol = i
        reset()
        render()
      }),
  )
  $('#defaults').onclick = () => choose(m, null, true)
  $('.switch input').onchange = (e) => {
    labels = e.target.checked
    dirty = true
  }
  document.querySelectorAll('input[type=range]').forEach((r, i) => {
    function update() {
      v[i] = +r.value
      r.previousElementSibling.querySelector('output').textContent = r.value + ' ' + configs[m][i][5]
      r.style.background =
        'linear-gradient(to right,#00b787 ' +
        ((r.value - r.min) / (r.max - r.min)) * 100 +
        '%,var(--line) 0)'
    }
    update()
    let out = r.previousElementSibling.querySelector('output')
    out.title = '✎'
    out.onclick = (e) => {
      e.preventDefault()
      if (out.children.length) return
      let n = document.createElement('input')
      n.type = 'number'
      n.min = r.min
      n.max = r.max
      n.step = r.step
      n.value = r.value
      out.replaceChildren(n)
      n.focus()
      n.select()
      n.onclick = (e) => e.stopPropagation()
      n.onkeydown = (e) => {
        if (e.key == 'Enter') n.blur()
        if (e.key == 'Escape') {
          n.value = r.value
          n.blur()
        }
      }
      n.onblur = () => {
        if (n.value && n.validity.valid) {
          r.value = n.value
          r.oninput()
        } else update()
      }
    }
    r.oninput = () => {
      update()
      if (m == 8 && i >= 2) {
        remember()
        objects[selected][i + 2] = v[i]
        sandbox()
      }
      reset()
      sync()
    }
  })
  for (let d of [2, 3]) {
    $('#d' + d).className = d == dim ? 'on' : ''
    $('#d' + d).onclick = () => {
      dim = d
      render()
    }
  }
  $('#plus').onclick = () => {
    zoom = Math.min(2, zoom + 0.15)
    resize()
  }
  $('#minus').onclick = () => {
    zoom = Math.max(0.55, zoom - 0.15)
    resize()
  }
  $('#full').onclick = () =>
    document.fullscreenElement ? document.exitFullscreen() : $('.stage').requestFullscreen?.()
  if (playing()) {
    $('#play').onclick = toggle
    $('#reset').onclick = () => {
      reset()
      sync()
    }
    $('#step').onclick = () => {
      run = false
      advance(1 / 30)
      sync()
    }
    $('#rate').onclick = (e) => {
      rate = { 1: 2, 2: 0.25, 0.25: 0.5, 0.5: 1 }[rate]
      e.target.textContent = rate + '×'
    }
  }
  $('#export').onclick = () => {
    let a = document.createElement('a')
    a.href = URL.createObjectURL(
      new Blob(
        [
          't(s),' +
            stats.map(([n, u]) => metric(n) + '(' + u + ')').join(',') +
            '\n' +
            history.map((row) => row.map((n) => (Number.isFinite(n) ? n : '')).join(',')).join('\n'),
        ],
        { type: 'text/csv' },
      ),
    )
    a.download = 'Labion.csv'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 10000)
  }
  for (let [id, i] of Object.entries({
    reset: 38,
    defaults: 38,
    theme: 42,
    full: 43,
    export: 41,
    play: run ? 40 : 39,
  }))
    if ($('#' + id)) $('#' + id).title = l[i] || w[37]
  if ([6, 7, 11, 12].includes(m)) $('.tabs').innerHTML = '<button class=on disabled>2D</button>'
  icons()
  init()
  resize()
  draw()
}
function sync() {
  if ($('#play')) {
    $('#play').innerHTML = I(run ? 'pause' : 'play')
    $('#play').title = l[run ? 40 : 39]
    icons()
  }
}
function toggle() {
  if ((m == 1 && t > 0 && data[0] <= 0) || (m == 5 && t >= (2 * v[0] * sin((v[1] * pi) / 180)) / v[2]))
    reset()
  run = !run
  sync()
}
const pi = Math.PI,
  { sin, cos, sqrt } = Math
let canvas,
  balls = [],
  pivot,
  observer
function init() {
  if (!canvas) {
    canvas = document.createElement('canvas')
    try {
      if (!canvas.getContext('webgl2', { alpha: true, antialias: true })) throw Error('SVG mode')
      renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
      renderer.setPixelRatio(Math.min(2, devicePixelRatio))
      scene = new T.Scene()
      cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 2000)
      cam.position.z = 900
      scene.environment = new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.06).texture
      let light = new T.DirectionalLight(0xffffff, 1.9)
      light.position.set(-4, 7, 3)
      scene.add(light)
      let geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(hub, 3))
      geo.computeVertexNormals()
      pivot = new T.Mesh(
        geo,
        new T.MeshStandardMaterial({ color: 0xaab7be, metalness: 0.85, roughness: 0.32 }),
      )
      scene.add(pivot)
      for (let i = 0; i < 50; i++) {
        let b = new T.Mesh(
          new T.SphereGeometry(1, 64, 48),
          new T.MeshPhysicalMaterial({ metalness: 0.45, roughness: 0.22, clearcoat: 1 }),
        )
        balls.push(b)
        scene.add(b)
        if (i < 16) {
          let q = new T.Mesh(new T.BoxGeometry(), b.material.clone())
          blocks.push(q)
          scene.add(q)
        }
      }
    } catch (e) {
      renderer = null
      console.warn(e)
    }
    wire()
    observer = new ResizeObserver(resize)
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId)
      canvas.style.cursor = 'grabbing'
    }
    canvas.onpointermove = (e) => {
      if (canvas.hasPointerCapture(e.pointerId)) {
        if (m == 8) return
        yaw += e.movementX * 0.012
        dirty = true
      }
    }
    canvas.onpointerup = () => (canvas.style.cursor = 'grab')
    canvas.style.cursor = 'grab'
  }
  $('.stage').prepend(canvas)
  observer.disconnect()
  observer.observe($('.stage'))
}
function resize() {
  if (research || schoolOn) return
  W = $('.stage').clientWidth
  H = $('.stage').clientHeight
  unit = Math.min(W / 9, H / 10) * zoom
  if (renderer) {
    renderer.setSize(W, H, false)
    Object.assign(cam, { left: -W / 2, right: W / 2, top: H / 2, bottom: -H / 2 })
    cam.updateProjectionMatrix()
  }
  dirty = true
}
function advance(dt) {
  dirty = true
  let [a, b, g] = v
  if (m == 0) {
    let n = Math.ceil(dt * 240),
      h = dt / n
    for (let i = 0; i < n; i++) {
      omega -= ((g / a) * sin(angle) * h) / 2
      angle += omega * h
      omega -= ((g / a) * sin(angle) * h) / 2
    }
  }
  if (m == 8) {
    world.step(1 / 180, dt, 40)
  }
  t += dt
  if (m == 5 && t >= (2 * a * sin((b * pi) / 180)) / g) {
    t = (2 * a * sin((b * pi) / 180)) / g
    run = false
    sync()
  }
  if (m == 1 && a - b * t - (g * t * t) / 2 <= 0) {
    t = (sqrt(b * b + 2 * g * a) - b) / g
    run = false
    sync()
  }
}
function draw() {
  let [a, b, c] = v,
    u = unit,
    x = W / 2,
    y = H * 0.21,
    cy = H * 0.48,
    d3 = renderer && dim == 3 && ![6, 7, 11, 12].includes(m),
    ink = 'var(--ink)',
    mut = '#88999f',
    green = '#00b789',
    s = '',
    idx = 0,
    shapes = []
  canvas.style.opacity = d3 ? 1 : 0
  blocks.forEach((o) => (o.visible = false))
  balls.forEach((o) => (o.visible = false))
  if (pivot) pivot.visible = false
  function line(X, Y, A, B, col = mut, width = 1, dash = '') {
    s +=
      '<line x1="' +
      X +
      '" y1="' +
      Y +
      '" x2="' +
      A +
      '" y2="' +
      B +
      '" stroke="' +
      col +
      '" stroke-width="' +
      width +
      '" stroke-dasharray="' +
      dash +
      '"/>'
  }
  function txt(X, Y, str, col = 'var(--green)') {
    if (labels)
      s += '<text text-anchor="middle" x="' + X + '" y="' + Y + '" fill="' + col + '">' + str + '</text>'
  }
  function ball(X, Y, r, col = '#00b893', z = 0) {
    if (d3) {
      let o = balls[idx++]
      o.visible = true
      o.material.color.set(col)
      o.scale.setScalar(r)
      o.position.set(X - x, H / 2 - Y, z)
    } else if (dim == 3) {
      let id = 'shade' + idx++
      shapes.push([
        z,
        `<defs><radialGradient id="${id}" cx="33%" cy="24%" r="80%"><stop stop-color="#fff"/><stop offset=".1" stop-color="${col}"/><stop offset=".46" stop-color="${col}"/><stop offset=".86" stop-color="${col}" style="stop-color:color-mix(in srgb,${col},black 65%)"/><stop offset="1" stop-color="${col}"/></radialGradient></defs><circle cx="${X}" cy="${Y}" r="${r}" fill="url(#${id})"/><ellipse cx="${X - r * 0.32}" cy="${Y - r * 0.5}" rx="${r * 0.32}" ry="${r * 0.13}" transform="rotate(-29 ${X - r * 0.32} ${Y - r * 0.5})" fill="#ffffff94"/>`,
      ])
    } else
      s +=
        '<circle cx="' +
        X +
        '" cy="' +
        Y +
        '" r="' +
        r +
        '" fill="' +
        col +
        '" stroke="#1236" stroke-width="1.5"/>'
  }
  function hubAt() {
    if (d3) {
      pivot.visible = true
      pivot.position.set(0, H / 2 - y, 0)
      pivot.scale.setScalar(u)
      pivot.rotation.y = 0.28 + sin(yaw) * 0.3
    } else ball(x, y, 0.32 * u, '#99a7b3')
    ball(x, y, 0.105 * u, '#627179', 0.2 * u)
  }
  if (m == 0) {
    let R = (2.9 + a * 1.25) * u,
      A = angle,
      D = Math.max(0.95, (b * pi) / 180),
      k = dim == 3 ? 0.96 - 0.38 * sin(yaw) ** 2 : 1,
      X = x + R * sin(A) * k,
      Y = y + R * cos(A),
      r = u * (0.59 + 0.14 * sqrt(v[3])),
      pts = []
    for (let j = -60; j <= 60; j++) pts.push([x + R * sin((D * j) / 60) * k, y + R * cos((D * j) / 60)])
    s +=
      '<polyline points="' +
      pts.join(' ') +
      '" fill="none" stroke="' +
      green +
      '" stroke-width="1.7" stroke-dasharray="6 6"/>'
    line(x, y, x, y + R + 0.5 * u, mut, 1.5, '6 5')
    let h = 1.8 * u
    s +=
      '<path d="M' +
      x +
      ' ' +
      y +
      ' l0 ' +
      h +
      ' A' +
      h * k +
      ' ' +
      h +
      ' 0 0 ' +
      (A > 0 ? 0 : 1) +
      ' ' +
      (x + h * k * sin(A)) +
      ' ' +
      (y + h * cos(A)) +
      'Z" fill="#0ad19a26" stroke="' +
      green +
      '"/>'
    line(x, y, X, Y, ink, 3)
    txt(
      x + 2.35 * u * k * sin(A / 2) + (A < 0 ? -8 : 8),
      y + 2.35 * u * cos(A / 2),
      +((A * 180) / pi).toFixed(1) + '°',
    )
    txt((x + X) / 2 + (A < 0 ? -49 : 49), (y + Y) / 2 - 14, a + ' m', ink)
    line(x - u * 1.16, y, x + u * 1.16, y, '#8d9aa1', 8)
    hubAt()
    ball(X, Y, r, '#00b995')
    txt(X, Y + r + 19, v[3] + ' kg', ink)
    let f = 1,
      q = sqrt(1 - sin((b * pi) / 360) ** 2)
    for (let i = 0; i < 6; i++) [f, q] = [(f + q) / 2, sqrt(f * q)]
    data = [(A * 180) / pi, omega * a, (2 * pi * sqrt(a / c)) / f]
  } else if (m == 1) {
    let h = Math.max(0, a - b * t - (c * t * t) / 2),
      Y = y + 5 * u * (1 - h / a)
    line(x - 2 * u, y + 5.5 * u, x + 2 * u, y + 5.5 * u, mut, 5)
    line(x, y, x, y + 5 * u, mut, 1, '5 5')
    ball(x, Y, u * 0.5)
    txt(x + 1.6 * u, Y, h.toFixed(2) + ' m')
    data = [h, b + c * t, t]
  } else if (m == 2) {
    let w = sqrt(b / a),
      z = c * cos(w * t),
      Y = cy + (z * 1.65 + 0.55) * u
    for (let j = 0; j < 100; j++)
      line(
        x + u * 0.37 * sin((j * pi) / 5),
        y + ((Y - y) * j) / 100,
        x + u * 0.37 * sin(((j + 1) * pi) / 5),
        y + ((Y - y) * (j + 1)) / 100,
        mut,
        3,
      )
    hubAt()
    ball(x, Y, 0.61 * u)
    txt(x + 1.4 * u, Y, a + ' kg')
    data = [z, -c * w * sin(w * t), (2 * pi) / w]
  } else if (m == 3) {
    let rot = (a * pi) / 180 + (t * c * pi) / 180 + yaw,
      L = u * b,
      arr = [
        [
          [0.79, 0.61, 0],
          [-0.79, 0.61, 0],
        ],
        [
          [1, 0, 0],
          [-1, 0, 0],
        ],
        [
          [1, 1, 1],
          [-1, -1, 1],
          [1, -1, -1],
          [-1, 1, -1],
        ],
        [
          [1, 0.39, 0],
          [-0.5, 0.39, 0.866],
          [-0.5, 0.39, -0.866],
        ],
      ][mol]
    ball(x, cy, L * 0.95, ['#ef3846', '#46576a', '#46576a', '#388bff'][mol])
    for (let [i, j, k] of arr) {
      let f = L * (mol == 2 ? 1.48 : 2.35),
        X = x + f * (i * cos(rot) + k * sin(rot)),
        Y = cy + f * (j + 0.24 * (i * sin(rot) - k * cos(rot)))
      line(x, cy, X, Y, mut, L * 0.29)
      ball(X, Y, L * 0.59, mol == 1 ? '#ef3846' : '#d5e3ec', f * (k * cos(rot) - i * sin(rot)))
      txt(X, Y + L * 0.59 + 19, mol == 1 ? 'O' : 'H')
    }
    txt(x, cy - 1.5 * L, molecules[mol])
    data = [arr.length + 1, mol == 1 ? 4 : arr.length, ((rot * 180) / pi) % 360]
  } else if (m == 4) {
    let h = (4.7 * u * (b + c)) / 500,
      B = cy + 2.5 * u,
      Y = B - h,
      R = u * 1.7,
      e = dim == 3 ? 0.34 * u : 0
    s +=
      '<rect x="' +
      (x - R) +
      '" y="' +
      Y +
      '" width="' +
      2 * R +
      '" height="' +
      h +
      '" fill="#009fee" opacity="' +
      (0.22 + (0.38 * a * b) / (b + c)) +
      '"/>'
    for (let [yy, color] of [
      [B, '#249adc66'],
      [Y, '#53caff'],
      [B - 5 * u, 'none'],
    ])
      s +=
        '<ellipse cx="' +
        x +
        '" cy="' +
        yy +
        '" rx="' +
        R +
        '" ry="' +
        e +
        '" stroke="#759aaf" fill="' +
        color +
        '"/>'
    for (let i of [-1, 1]) line(x + i * R, B, x + i * R, B - 5 * u, mut, 3)
    for (let j = 0; j <= 5; j++) {
      line(x - R, B - j * 0.94 * u, x - R + 0.32 * u, B - j * 0.94 * u, mut, 2)
      txt(x - R - 25, B - j * 0.94 * u + 5, j * 100, ink)
    }
    if (!e) line(x - R, B, x + R, B, mut, 3)
    txt(x, Y - 22, b + c + ' mL')
    data = [(a * b) / (b + c), b + c, (a * b) / 1000]
  } else if (m == 5) {
    let p = (b * pi) / 180,
      V = a * cos(p),
      U = a * sin(p),
      T = (2 * U) / c,
      L = V * T,
      scale = Math.min((W * 0.77) / L, (H * 0.44) / ((U * T) / 4)) * zoom,
      base = H * 0.71,
      left = x - (L * scale) / 2
    line(left - 15, base, W - left + 15, base, mut, 2)
    for (let j = 0; j <= 60; j++) {
      let tt = (j * T) / 60
      ballPath(left + V * tt * scale, base - scale * tt * (U - (c * tt) / 2))
    }
    function ballPath(X, Y) {
      s += '<circle cx="' + X + '" cy="' + Y + '" r="2" fill="' + green + '"/>'
    }
    data = [V * t, Math.max(0, t * (U - (c * t) / 2)), t]
    ball(left + scale * data[0], base - data[1] * scale, 0.27 * u)
    txt(x, base + 27, L.toFixed(2) + ' m')
  } else if (m == 6) {
    let d = u * 2.8,
      h = u * 1.5
    for (let j of [-1, 1]) {
      line(x - d, cy + j * h, x + d, cy + j * h, ink, 3)
      line(x - d, cy + j * h, x - d, cy + j * 6, ink, 3)
      line(x - d - (j + 2) * 7, cy + j * 6, x - d + (j + 2) * 7, cy + j * 6, ink, 3)
      line(x + d, cy + j * h, x + d, cy + j * u, ink, 3)
    }
    for (let i = 0; i < 10; i++)
      line(
        x + d + (i % 2 ? -0.2 : 0.2) * u,
        cy - u + (i * u) / 5,
        x + d + (i % 2 ? 0.2 : -0.2) * u,
        cy - u + ((i + 1) * u) / 5,
        green,
        4,
      )
    line(x + d, cy - u, x + d - 0.2 * u, cy - u, green, 4)
    line(x + d, cy + u, x + d - 0.2 * u, cy + u, green, 4)
    txt(x - d + u, cy, a + ' V')
    txt(x + d - u, cy, b + ' Ω')
    txt(x, cy - h - 18, ((1000 * a) / b).toFixed(1) + ' mA')
    data = [a / b, (a * a) / b, b]
  } else if (m == 7) {
    let F = (i) => cy - 1.6 * u * a * sin(2 * pi * (i / c - t * b))
    line(x - 3.9 * u, cy, x + 3.9 * u, cy)
    for (let i = -195; i < 195; i++)
      line(x + (u * i) / 50, F(i / 50), x + (u * (i + 1)) / 50, F((i + 1) / 50), green, 2.6)
    ball(x, F(0), 0.16 * u)
    txt(x, cy + 2.2 * u, 'λ = ' + c + ' m')
    data = [b * c, 1 / b, (cy - F(0)) / (1.6 * u)]
  } else if (m == 8) {
    let h = arena(),
      base = H * 0.76,
      energy = 0,
      mass = 0
    line(x - 5 * h, base, x + 5 * h, base, mut, 4)
    for (let j of [-1, 1]) line(x + j * 5 * h, base, x + j * 5 * h, base - 8 * h, mut, 1.5)
    world.bodies.slice(4).forEach((o, i) => {
      let X = x + h * o.position.x,
        Y = base - h * o.position.y,
        r = objects[i][3] * h,
        col = ['#00b893', '#4a88f6', '#9b72df', '#ef9052'][i % 4]
      mass += o.mass
      energy += 0.5 * (o.mass * o.velocity.lengthSquared() + o.inertia.z * o.angularVelocity.z ** 2)
      if (objects[i][2]) {
        let e = new C.Vec3()
        o.quaternion.toEuler(e)
        if (d3) {
          let q = blocks[i]
          q.visible = true
          q.position.set(X - x, H / 2 - Y, 0)
          q.scale.setScalar(r * 2)
          q.rotation.z = e.z
          q.material.color.set(col)
        } else
          s +=
            '<rect x="' +
            (X - r) +
            '" y="' +
            (Y - r) +
            '" width="' +
            2 * r +
            '" height="' +
            2 * r +
            '" rx="3" fill="' +
            col +
            '" transform="rotate(' +
            (-e.z * 180) / pi +
            ' ' +
            X +
            ' ' +
            Y +
            ')"/>'
      } else ball(X, Y, r, col)
      if (labels) {
        let dx = o.velocity.x * h * 0.17,
          dy = -o.velocity.y * h * 0.17,
          ang = Math.atan2(dy, dx)
        if (Math.hypot(dx, dy) > r + 9) {
          line(X, Y, X + dx, Y + dy, ink, 1.8)
          for (let j of [-1, 1])
            line(
              X + dx,
              Y + dy,
              X + dx - 8 * cos(ang + j * 0.48),
              Y + dy - 8 * sin(ang + j * 0.48),
              ink,
              2,
            )
        }
      }
      txt(X, Y - r - 7, (i == selected ? '▾ ' : '') + (i + 1), ink)
    })
    data = [objects.length, mass, energy]
  } else if (m == 9) {
    let [A, B, P, Q] = rx[ri],
      D = amount(ri, a, b),
      col = P.startsWith('Cu') ? '#248cd9' : P.startsWith('Fe') ? '#af562c' : '#e5edf2'
    function beaker(X, base, h, r, color, n, solid) {
      let e = dim == 3 ? 0.16 * u : 0,
        Y = base - h
      s +=
        '<rect x="' +
        (X - r) +
        '" y="' +
        Y +
        '" width="' +
        2 * r +
        '" height="' +
        h +
        '" fill="' +
        color +
        '" opacity=".52"/>'
      if (solid)
        for (let i = 0; i < Math.min(100, D[2] * 18 + 5); i++)
          s +=
            '<circle cx="' +
            (X + 0.87 * r * sin(i * 2.3)) +
            '" cy="' +
            (base - 4 - (i % 9)) +
            '" r="3" stroke="#7899a3" fill="' +
            col +
            '"/>'
      for (let j of [-1, 1]) line(X + j * r, base, X + j * r, base - 2.5 * u, mut, 2)
      for (let yy of [base, Y, base - 2.5 * u])
        s +=
          '<ellipse cx="' +
          X +
          '" cy="' +
          yy +
          '" rx="' +
          r +
          '" ry="' +
          e +
          '" fill="none" stroke="' +
          mut +
          '"/>'
      line(X - r, base, X + r, base, mut, 1)
      txt(X, base + 0.54 * u, n, ink)
    }
    beaker(
      x - 2.6 * u,
      cy + u,
      mix ? 0 : u * (0.35 + c / 260),
      0.78 * u,
      ri == 8 ? '#38a4e5' : '#83d9ed',
      A,
    )
    beaker(x + 2.6 * u, cy + u, mix ? 0 : u * (0.35 + v[3] / 260), 0.78 * u, '#9bddf1', B)
    beaker(
      x,
      cy + u,
      mix ? u * (0.35 + (v[3] + c) / 510) : 0,
      1.12 * u,
      '#9ce6e0',
      mix ? P : '?',
      mix && ri >= 6,
    )
    txt(x, cy - 2.1 * u, reactions())
    data = mix ? D : [a, b, 0]
  } else if (m == 10) {
    let r = 2.6 * u,
      h = (1 + c * 0.07) * u,
      B = cy + 2 * u
    for (let j of [-1, 1]) line(x + j * r, B, x + j * r, B - 4.6 * u, mut, 3)
    line(x - r, B, x + r, B, mut, 3)
    line(x - r, B - h, x + r, B - h, ink, 9)
    for (let i = 0; i < Math.round(a * 16); i++)
      ball(
        x + (r - 7) * sin(37 * i + t * sqrt(b / 150)),
        B - h / 2 + (h / 2 - 9) * cos(i * 5 + t * sqrt(b / 90)),
        0.085 * u,
        i % 2 ? '#598cf1' : '#00bd99',
      )
    data = [(a * 8.314462618 * b) / c, c, b]
    txt(x, B - h - 17, data[0].toFixed(2) + ' kPa')
  } else if (m == 11) {
    let f = Math.min(1, a / b),
      Y = a > b ? cy + 1.7 * u : cy + (f - 0.5) * 1.6 * u
    s +=
      '<rect x="' +
      (x - 0.8 * u) +
      '" y="' +
      (Y - 0.8 * u) +
      '" width="' +
      1.6 * u +
      '" height="' +
      1.6 * u +
      '" fill="#d78944"/><rect x="' +
      (x - 3.4 * u) +
      '" y="' +
      cy +
      '" width="' +
      6.8 * u +
      '" height="' +
      2.5 * u +
      '" fill="#228fea66"/>'
    line(x - 3.4 * u, cy, x + 3.4 * u, cy, '#228fea', 2)
    txt(x, cy - 2 * u, 'V₀ = 1 L')
    data = [(b * c * f) / 1000, (a * c) / 1000, 100 * f]
  } else if (m == 12) {
    let A = (a * pi) / 180,
      q = (b * sin(A)) / c,
      B = q <= 1 + 1e-14 ? Math.asin(Math.min(1, q)) : NaN,
      R = u * 2.85
    s += '<rect width="' + W + '" height="' + H / 2 + '" y="' + cy + '" fill="#4285ff21"/>'
    line(0, cy, W, cy, mut)
    line(x, cy - R, x, cy + R, mut, 1, '5 5')
    line(x - R * sin(A), cy - R * cos(A), x, cy, '#f55252', 3)
    line(x, cy, x + R * sin(A), cy - R * cos(A), '#f55252', Number.isNaN(B) ? 3 : 1)
    if (Number.isFinite(B)) line(x, cy, x + R * sin(B), cy + R * cos(B), '#f55252', 3)
    txt(x - 2.75 * u, cy - 18, 'n₁ = ' + b)
    txt(x - 2.75 * u, cy + 30, 'n₂ = ' + c)
    data = [a, (B * 180) / pi, b > c ? (Math.asin(c / b) * 180) / pi : NaN]
  }
  tip()
  if (m == 8 && (!run || Math.floor(t * 10) != world.shown)) {
    particles()
    world.shown = Math.floor(t * 10)
  }
  if (d3) renderer.render(scene, cam)
  $('#overlay').innerHTML =
    s +
    shapes
      .sort((a, b) => a[0] - b[0])
      .map((o) => o[1])
      .join('')
  if ($('.time')) $('.time').textContent = t.toFixed(2) + ' s'
  if (!history.length || t - history.at(-1)[0] >= 0.03 || !run) {
    if (
      history.length &&
      history.at(-1)[0] === t &&
      (m != 9 || data.every((d, i) => d === history.at(-1)[i + 1]))
    )
      history.pop()
    history.push([t, ...data])
    if (history.length > 10000) history.shift()
  }
  document.querySelectorAll('.num b').forEach((el, i) => {
    el.textContent = !Number.isFinite(data[i])
      ? '—'
      : m == 3
        ? Math.round(data[i])
        : data[i].toFixed([4, 6, 9].includes(m) ? 3 : 2)
    let ar = history.slice(-150).map((row) => row[i + 1]),
      min = Math.min(...ar),
      max = Math.max(...ar)
    if (ar.some((n) => !Number.isFinite(n))) {
      document.querySelectorAll('.stat path')[i].setAttribute('d', '')
      return
    }
    if (ar.length == 1) ar.push(ar[0])
    document
      .querySelectorAll('.stat path')
      [i].setAttribute(
        'd',
        'M' +
          ar
            .map((n, j) => [
              (150 * j) / (ar.length - 1),
              max == min ? 23 : 42 - (38 * (n - min)) / (max - min),
            ])
            .join(' L'),
      )
  })
}
let last = 0
function tick(now) {
  if (run) advance(Math.min(0.1, (now - last) / 1000) * rate)
  last = now
  if (dirty) {
    draw()
    dirty = false
  }
  requestAnimationFrame(tick)
}
document.onkeydown = (e) => {
  if (research || schoolOn || dialog.open || e.target.matches('input,select,button')) return
  if (e.code == 'Space' && playing()) {
    e.preventDefault()
    toggle()
  }
  if (e.key == '1' || e.key == '2') $('#d' + (+e.key + 1))?.click()
}
const deepLink = location.hash.match(/^#research\/([a-z]+)$/)?.[1]
if (location.hash === '#school' || location.hash === '#journal') {
  v = configs[0].map((c) => c[4])
  objects = seed()
  note = readSetting('sessionStorage', 'notes0')
  schoolMode(location.hash.slice(1))
} else if (ids.includes(deepLink)) {
  v = configs[0].map((c) => c[4])
  objects = seed()
  note = readSetting('sessionStorage', 'notes0')
  route(deepLink)
} else choose(0)
window.addEventListener('hashchange', () => {
  let id = location.hash.match(/^#research\/([a-z]+)$/)?.[1]
  if (location.hash === '#school' || location.hash === '#journal') schoolMode(location.hash.slice(1))
  else if (ids.includes(id)) route(id)
  else if (research || schoolOn) choose(m)
})
requestAnimationFrame(tick)
let atoms = [
    ['O', 0, 0, 0],
    ['H', -1.42, 1.1, 0],
    ['H', 1.42, 1.1, 0],
  ],
  edges = [
    [0, 1, 1],
    [0, 2, 1],
  ],
  target = 0,
  rot = 0
const palette = {
  C: ['#344651', 4],
  H: ['#ccd9e1', 1],
  O: ['#e54053', 2],
  N: ['#467cf0', 3],
  F: ['#52ca95', 1],
  Cl: ['#13aa52', 1],
  S: ['#efbd3e', 2],
}
function builder() {
  let title = l[7] + ' · ' + w[3]
  menu(
    title,
    '<div class=row id=palette></div><div id=build dir=ltr><svg viewBox="-5 -3.5 10 7"></svg></div><div class=row id=edits></div><p id=molInfo dir=ltr></p>',
  )
  dialog.classList.add('wide')
  let svg = $('#build svg'),
    drag = -1
  function coord(e) {
    let p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse())
    return [Math.max(-4.5, Math.min(4.5, p.x)), Math.max(-3, Math.min(3, p.y))]
  }
  function used(i) {
    return edges.reduce((n, [a, b, k]) => n + (a == i || b == i ? k : 0), 0)
  }
  function drawMol() {
    let dots = atoms.map(([sym, x, y, z], i) => [
      x * cos(rot) + z * sin(rot),
      y,
      z * cos(rot) - x * sin(rot),
      sym,
      i,
    ])
    let s = ''
    for (let [a, b, k] of edges) {
      let [x, y] = dots[a],
        [X, Y] = dots[b],
        A = Math.atan2(Y - y, X - x)
      for (let i = 0; i < k; i++) {
        let d = (i - (k - 1) / 2) * 0.14,
          dx = d * sin(A),
          dy = -d * cos(A)
        s +=
          '<line x1="' +
          (x + dx) +
          '" y1="' +
          (y + dy) +
          '" x2="' +
          (X + dx) +
          '" y2="' +
          (Y + dy) +
          '" stroke="#7c929c" stroke-width=".075"/>'
      }
    }
    for (let [x, y, z, sym, i] of dots.sort((a, b) => a[2] - b[2]))
      s +=
        '<g data-atom="' +
        i +
        '" transform="translate(' +
        x +
        ' ' +
        y +
        ')"><circle r="' +
        (sym == 'H' ? 0.29 : 0.42) +
        '" fill="' +
        palette[sym][0] +
        '" stroke="' +
        (target == i ? '#00d893' : '#8798a3') +
        '" stroke-width="' +
        (target == i ? 0.08 : 0.025) +
        '"/><text y=".09" font-size=".27" text-anchor="middle" fill="' +
        (sym == 'H' ? '#14212a' : 'white') +
        '">' +
        sym +
        '</text></g>'
    svg.innerHTML = s
    let counts = {},
      mass = 0
    for (let [sym] of atoms) {
      counts[sym] = (counts[sym] || 0) + 1
      mass += parseFloat(elements.find((e) => e.symbol == sym).atomicMass)
    }
    $('#molInfo').textContent =
      Object.entries(counts)
        .sort(([a], [b]) => {
          let rank = (k) => (counts.C ? (k == 'C' ? 0 : k == 'H' ? 1 : 2) : 2)
          return rank(a) - rank(b) || a.localeCompare(b)
        })
        .map(([k, n]) => k + (n == 1 ? '' : String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d])))
        .join('') +
      '　 ≈ ' +
      mass.toFixed(3) +
      ' g/mol　 ' +
      l[31] +
      ' ' +
      atoms.length +
      '　 ' +
      l[32] +
      ' ' +
      edges.reduce((n, e) => n + e[2], 0) +
      '　 ' +
      atoms[target][0] +
      ': ' +
      used(target) +
      ' / ' +
      palette[atoms[target][0]][1]
  }
  function action(el, name, fn) {
    let b = document.createElement('button')
    b.textContent = name
    b.onclick = () => {
      fn()
      drawMol()
    }
    $(el).append(b)
  }
  for (let k of Object.keys(palette))
    action('#palette', '+ ' + k, () => {
      if (atoms.length >= 36) return
      rot = 0
      let [, x, y] = atoms[target],
        p
      for (let j = 0; j < 60; j++) {
        let a = (2 * pi * j) / 60,
          X = x + 1.55 * cos(a),
          Y = y + 1.55 * sin(a)
        if (
          Math.abs(X) < 4.5 &&
          Math.abs(Y) < 3 &&
          atoms.every(([, u, v]) => Math.hypot(u - X, v - Y) > 0.85)
        ) {
          p = [X, Y]
          break
        }
      }
      if (!p) return
      if (used(target) < palette[atoms[target][0]][1]) edges.push([target, atoms.length, 1])
      atoms.push([k, ...p, 0])
      target = atoms.length - 1
    })
  svg.onpointerdown = (e) => {
    let node = e.target.closest('[data-atom]')
    if (!node) return
    let i = +node.dataset.atom
    if (e.shiftKey && target != i) {
      let j = edges.findIndex(([a, b]) => (a == i && b == target) || (a == target && b == i))
      if (j < 0) {
        if (used(i) < palette[atoms[i][0]][1] && used(target) < palette[atoms[target][0]][1])
          edges.push([target, i, 1])
      } else if (
        edges[j][2] < 3 &&
        used(i) < palette[atoms[i][0]][1] &&
        used(target) < palette[atoms[target][0]][1]
      )
        edges[j][2]++
      else edges.splice(j, 1)
    } else {
      target = i
      drag = i
      svg.setPointerCapture(e.pointerId)
    }
    drawMol()
  }
  svg.onpointermove = (e) => {
    if (drag < 0) return
    let [x, y] = coord(e),
      a = atoms[drag],
      d = x - a[1] * cos(rot) - a[3] * sin(rot)
    a[1] += d * cos(rot)
    a[2] = y
    a[3] += d * sin(rot)
    drawMol()
  }
  svg.onlostpointercapture = () => (drag = -1)
  for (let j of [-1, 1])
    action('#edits', 'Z ' + (j > 0 ? '+' : '−'), () => {
      atoms[target][3] = Math.max(-3, Math.min(3, atoms[target][3] + j * 0.3))
    })
  action('#edits', '↻ 15°', () => (rot += pi / 12))
  action('#edits', w[37], () => {
    if (atoms.length == 1) return
    atoms.splice(target, 1)
    edges = edges
      .filter(([a, b]) => a != target && b != target)
      .map(([a, b, n]) => [a - (a > target), b - (b > target), n])
    target = 0
  })
  action('#edits', w[29], () => {
    atoms = [['C', 0, 0, 0]]
    target = rot = 0
    edges = []
  })
  action('#edits', 'XYZ ↓', () => {
    let a = document.createElement('a')
    a.href = URL.createObjectURL(
      new Blob([
        atoms.length +
          '\nLabion schematic coordinates, arbitrary units\n' +
          atoms.map((o) => o.join(' ')).join('\n'),
      ]),
    )
    a.download = 'Labion.xyz'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 10000)
  })
  $('#edits').insertAdjacentHTML(
    'beforeend',
    '<small>Shift + ' + l[31] + ' → ' + l[32] + ' (1 → 2 → 3 → 0)</small>',
  )
  drawMol()
}
