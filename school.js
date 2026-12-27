import {
  courses,
  grade,
  plan,
  lessonTexts,
  regress,
  displayRow,
  tableHeads,
  tableRow,
} from './lessons.js'
import {
  fresh,
  current,
  replace,
  persist,
  readBook,
  attempt,
  addEvent,
  correct,
  replay,
  getPlan,
  fields,
  serialize,
  answerNumber,
  damagedSession,
} from './journal.js'
import { schoolStrings } from './school-copy.js'
import { fmt } from './chart.js'
import { models } from './science.js'
const $ = (s) => document.querySelector(s)
const esc = (x) =>
  String(x)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const code = (x) => x.toString(36).toUpperCase().padStart(7, '0')
const num = (x) => fmt(x, 6)
const time = (x) => new Date(x).toLocaleString()
const b = (id, label, c = 'border') => `<button type="button" class="${c}" id="${id}">${label}</button>`
const sources = `<a href="https://www.ibo.org/globalassets/new-structure/brochures-and-infographics/pdfs/myp-brief-sciences-en.pdf#page=2" target="_blank" rel="noopener">IB MYP Sciences · B, C</a> · <a href="https://ibo.org/globalassets/new-structure/university-admission/pdfs/subject-guides/chemistry-guide.pdf#page=83" target="_blank" rel="noopener">IB DP Chemistry</a> · <a href="https://www.ibo.org/globalassets/new-structure/recognition/pdfs/dp_sciences_physics_subject-brief_jan_2022_e.pdf" target="_blank" rel="noopener">IB DP Physics</a>`
const activity = (id, i) => lessonTexts[id][i]
const table = (p, indices, editable = false) =>
  `<div class="sScroll"><table dir="ltr"><thead><tr>${tableHeads(p)
    .map((h) => '<th>' + h + '</th>')
    .join('')}${editable ? '<th></th>' : ''}</tr></thead><tbody>${indices
    .map(
      (i) =>
        `<tr>${displayRow(p.rows[i])
          .map((v) => '<td>' + v + '</td>')
          .join(
            '',
          )}${editable ? '<td><button data-remove="' + i + '" aria-label="− ' + p.rows[i][0] + '">×</button></td>' : ''}</tr>`,
    )
    .join('')}</tbody></table></div>`
const samples = new Map()
function samplePlan(id) {
  if (!samples.has(id)) samples.set(id, plan(id, 42))
  return samples.get(id)
}
function graph(p, indices, mini = false) {
  if (indices.length < 2) return ''
  const rows = indices.map((i) => p.rows[i]),
    W = mini ? 140 : 520,
    H = mini ? 66 : 245,
    L = mini ? 6 : 77,
    R = mini ? 135 : 490,
    T = mini ? 8 : 34,
    B = mini ? 59 : 196
  const X = rows.map((r) => r[0]),
    Y = rows.flatMap((r) => r.slice(3))
  const xmin = Math.min(...X),
    xmax = Math.max(...X),
    ymin = Math.min(...Y),
    ymax = Math.max(...Y)
  const x = (u) => L + ((R - L) * (u - xmin)) / (xmax - xmin),
    y = (v) => B - ((B - T) * (v - ymin)) / (ymax - ymin || 1)
  const label = (u, v, t, align = 'middle') =>
    `<text x="${u}" y="${v}" text-anchor="${align}" font-size="14" fill="currentColor">${t}</text>`
  let marks = ''
  if (!mini) {
    marks = label(L, 16, p.y, 'start') + label((R + L) / 2, H - 3, p.x)
    for (let i = 0; i <= 4; i++) {
      const v = ymin + ((ymax - ymin) * i) / 4
      marks +=
        `<path d="M${L} ${y(v)} H${R}" stroke="currentColor" opacity=".14"/>` +
        label(L - 10, y(v) + 4, fmt(v, 4), 'end')
    }
    for (const [u, m, s, ...values] of rows) {
      const px = x(u)
      marks += label(px, B + 21, fmt(u, 4))
      if (s !== null)
        marks += values.map((z) => `<circle cx="${px}" cy="${y(z)}" r="2.4" fill="#d58128"/>`).join('')
    }
  }
  return `<svg class="sGraph" dir="ltr" viewBox="0 0 ${W} ${H}" role="img" aria-label="${p.x} · ${p.y}">${marks}<polyline points="${rows.map(([u, v]) => [x(u), y(v)]).join(' ')}" fill="none" stroke="var(--green,#007859)" stroke-width="2.2"/>${rows.map(([u, v]) => `<circle cx="${x(u)}" cy="${y(v)}" r="${mini ? 2.8 : 4}" fill="var(--green,#007859)"/>`).join('')}</svg>`
}
const readouts = (p, rows, edit, t) =>
  rows.length
    ? graph(p, rows) +
      (rows.length > 1 && p.scatter ? '<small>' + t.legend + '</small>' : '') +
      table(p, rows, edit)
    : '<p>' + t.noPlot + '</p>'
function download(filename, data, mime) {
  const link = document.createElement('a')
  link.download = filename
  link.href = URL.createObjectURL(new Blob([data], { type: mime }))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 15000)
}
function timeline(a, p, t, latest = false) {
  let prior = {},
    lastError = false
  const events = a.events.map(([ts, k, x]) => {
    let title = t[k],
      desc = ''
    if (k === 'start' || k === 'finish') title = t[k + 'Log']
    if (k === 'invalid') {
      title = t.invalid
      desc = esc(x)
      lastError = true
    }
    if (k === 'check') {
      const ok = correct(p, x)
      title = ok ? (lastError ? t.fixed : t.right) : t.wrong
      desc = p.question[0] + ' = ' + esc(x) + ' ' + p.question[1]
      lastError = !ok
    }
    if (k === 'read' || k === 'remove')
      desc =
        p.x +
        ' = ' +
        p.rows[x][0] +
        ' · ' +
        p.y +
        ' = ' +
        num(p.rows[x][1]) +
        (p.scatter ? ' (' + p.rows[x].slice(3).join(', ') + ')' : '')
    if (k === 'fit') desc = esc(x)
    if (fields.includes(k)) {
      if (k in prior) title = t.changed + ' · ' + title
      desc = esc(x) || '—'
      prior[k] = x
    }
    return `<li><time datetime="${ts}">${time(ts)}</time><div><b>${title}</b> <span dir="auto">${desc}</span></div></li>`
  })
  return '<ol class="sLog">' + (latest ? events.reverse() : events).join('') + '</ol>'
}
const indices = (s) => [...s.rows].sort((a, b) => a - b)
function fitSummary(p, id, t) {
  const r = regress(id, p.rows),
    { slope, slopeSE } = r.regression
  return `<p>${t.reg} <b dir="ltr">${num(slope)} ± ${num(slopeSE)}</b></p><small>${r.head[1]} ∼ ${r.head[0]} · R² = ${num(r.metrics[2][1])}. ${t.regNote}</small>
 <div class="sScroll"><table dir="ltr"><thead><tr>${r.head
   .slice(0, 4)
   .map((h) => '<th>' + h + '</th>')
   .join('')}</tr></thead><tbody>${r.rows
   .map(
     (row) =>
       '<tr>' +
       row
         .slice(0, 4)
         .map((v) => '<td>' + num(v) + '</td>')
         .join('') +
       '</tr>',
   )
   .join('')}</tbody></table></div>`
}
function evidence(p, id, i) {
  const a = p.rows[0],
    z = p.rows.at(-1)
  const ratio = num(z[1] / a[1])
  const text = {
    pendulum: [
      `Vaqtlar nisbati ${ratio}. Model √(L₂/L₁) = ${num(Math.sqrt(z[0] / a[0]))} ni beradi. Farqni vaqt o‘lchovlarining tarqalishi bilan solishtirish mumkin.`,
      `The time ratio is ${ratio}. The model predicts √(L₂/L₁) = ${num(Math.sqrt(z[0] / a[0]))}. Compare their difference with timing scatter.`,
    ],
    dilution: [
      `Umumiy hajm ikki baravar bo‘lganda C ≈ ${num(p.rows[2][1])} M. Bu dastlabki qiymatning ${num((100 * p.rows[2][1]) / a[1])}% iga teng. Natija modda miqdori saqlanishiga mos.`,
      `At twice the initial volume C ≈ ${num(p.rows[2][1])} M, or ${num((100 * p.rows[2][1]) / a[1])}% of its original value. This supports conservation of solute.`,
    ],
    ohm: [
      `Kuchlanish ${num(z[0] / a[0])} marta, tok ${ratio} marta ortdi. Nisbatlar yaqinligi doimiy qarshilik modelini qo‘llab-quvvatlaydi.`,
      `Voltage rose by a factor of ${num(z[0] / a[0])} and current by ${ratio}. Their similar factors support constant resistance.`,
    ],
    gas: [
      `Birinchi va oxirgi PV qiymatlari ${num(a[0] * a[1])} va ${num(z[0] * z[1])} kPa·L. Kichik farq simulyatsiyadagi tarqalish bilan mos.`,
      `The first and final PV products are ${num(a[0] * a[1])} and ${num(z[0] * z[1])} kPa·L. Their small difference is consistent with simulated scatter.`,
    ],
    resonance: [
      'Cho‘qqi past chastotaga siljidi. m va k o‘zgarmagani uchun bu modelda siljish so‘nishdan kelib chiqadi.',
      'The peak moved to lower frequency. Fixed mass and stiffness isolate damping as the cause in this model.',
    ],
    titration: [
      'CᵦVₑ ko‘paytmasi o‘zgarmaydi. HA va NaOH 1 ∶ 1 nisbatda reaksiyaga kirishadi.',
      'CᵦVₑ stays constant because HA and NaOH react in a 1 ∶ 1 ratio.',
    ],
    kinetics: [
      'A dan B hosil bo‘lish tezligi bir xil qoladi. B tezroq sarflangani uchun cho‘qqi pasayadi.',
      'A supplies B at the same rate. Faster consumption of B lowers the peak.',
    ],
    quantum: [
      `B = 0 da mutlaq farq ${num(Math.abs(1 - a[1]))}. Sathlar orasidagi farqning kamayishi to‘siq orqali o‘tish zaiflashishiga mos.`,
      `At B = 0 the absolute error is ${num(Math.abs(1 - a[1]))}. A smaller splitting is consistent with weaker tunnelling.`,
    ],
    arrhenius: [
      'Musbat aktivlanish energiyasi va k ning ortishi tanlangan haroratlarda gipotezaga mos.',
      'Positive activation energy and increasing k support the prediction within this temperature interval.',
    ],
    vanthoff: [
      'Manfiy entalpiya va K° ning pasayishi ekzotermik modelga mos.',
      'Negative enthalpy and a falling K° support the exothermic model.',
    ],
    decay: [
      'Logarifmik shkaladagi manfiy qiyalik so‘nish modeliga mos. Boshqa modalar yo‘qligini bu natijaning o‘zi isbotlamaydi.',
      'The negative log-scale slope supports decay. It cannot rule out other modes by itself.',
    ],
    diffusion: [
      'Musbat qiyalikdan ikki o‘lchamdagi D baholandi. Chiziqlilikni tekshirish uchun qoldiqlarda tizimli egri shakl izlang.',
      'A positive slope gives the two-dimensional D estimate. Check residuals for systematic curvature before accepting linearity.',
    ],
  }
  return text[id][i]
}
function uncertainty(p, id, i) {
  if (p.fit) {
    const est = regress(id, p.rows).metrics[0]
    return (
      (i ? 'Estimate ± one model-based standard error' : 'Baho ± model bo‘yicha bitta standart xato') +
      ' · ' +
      est[0] +
      ' = ' +
      fmt(est[1], 4) +
      ' ± ' +
      fmt(est[3], 2) +
      ' ' +
      est[2] +
      '. ' +
      (i
        ? 'The simulated scatter is relative. Constant absolute variance is an approximation, particularly for raw MSD.'
        : 'Sun’iy tarqalish nisbiy. Ayniqsa MSD uchun mutlaq dispersiya bir xil degan taxmin cheklangan.')
    )
  }
  if (p.scatter) {
    const a = p.rows[0]
    return (
      (i
        ? 'First row, mean ± estimated standard error'
        : 'Birinchi qatorda o‘rtacha qiymat ± baholangan standart xato') +
      ' · ' +
      p.y +
      ' = ' +
      num(a[1]) +
      ' ± ' +
      fmt(a[2] / Math.sqrt(3), 2) +
      '. ' +
      (i
        ? 'Three repeats do not detect a common calibration bias.'
        : 'Uchta takror bir xil kalibrlash xatosini aniqlamaydi.')
    )
  }
  return i
    ? 'These are numerical predictions. Repeating identical inputs cannot estimate experimental precision.'
    : 'Bu sonli bashoratlar. Bir xil kirish qiymatlarini takrorlab, tajriba aniqligini baholab bo‘lmaydi.'
}
export function sample(id, i, t) {
  const p = samplePlan(id),
    [, question, hyp, method, limit] = activity(id, i),
    r = p.rows
  const first = r[0],
    last = r.at(-1)
  const substitution = {
    pendulum: () =>
      `4π² × ${first[0]} / (${num(first[1])}/10)² ≈ ${num((4 * Math.PI ** 2 * first[0]) / (first[1] / 10) ** 2)} m/s²`,
    ohm: () => `1000 × ${first[0]} / ${num(first[1])} ≈ ${num((1000 * first[0]) / first[1])} Ω`,
    gas: () => `${first[0]} × ${num(first[1])} ≈ ${num(first[0] * first[1])} kPa·L`,
    dilution: () =>
      `${num(first[1])} × ${p.control.match(/V₀ = (\d+)/)[1]} ≈ ${num(first[1] * Number(p.control.match(/V₀ = (\d+)/)[1]))} mmol`,
    titration: () =>
      `${first[0]} × ${num(first[1])} / ${p.control.match(/= (\d+)/)[1]} ≈ ${num(p.target)} M`,
    kinetics: () => `100 × ${num(first[1])} / ${p.control.match(/= ([.\d]+)/)[1]} ≈ ${num(p.target)} %`,
    quantum: () => `${num(first[1])} / ${num(last[1])} ≈ ${num(p.target)}`,
    resonance: () => `${num(first[1])} − ${num(last[1])} ≈ ${num(p.target)} Hz`,
  }
  const trend = i ? (first[1] > last[1] ? 'fell' : 'rose') : first[1] > last[1] ? 'kamaydi' : 'ortdi'
  const conclusion = i
    ? `From ${p.x} = ${first[0]} to ${last[0]}, ${p.y} ${trend} from ${num(first[1])} to ${num(last[1])}.`
    : `${p.x} qiymati ${first[0]} dan ${last[0]} gacha oshganda, ${p.y} qiymati ${num(first[1])} dan ${num(last[1])} gacha ${trend}.`
  return `<p>${t.exampleNote}</p><b>${question}</b><p>${hyp}</p><p dir="ltr">${p.control} · ${p.formula}</p><p>${p.scatter ? t.sample : t.exact}</p>${readouts(
    p,
    p.axis.map((_, k) => k),
    false,
    t,
  )}
 <h3>${t.analysis}</h3><p>${method}</p>${p.fit ? fitSummary(p, id, t) : '<p dir="ltr">' + substitution[id]() + '</p>'}
 <strong>${t.result} · ${p.question[0]} = ${num(p.target)} ${p.question[1]}</strong>
 <p>${uncertainty(p, id, i)}</p><h3>${t.conclusion}</h3><p>${conclusion} ${evidence(p, id, i)}</p><h3>${t.limits}</h3><p>${limit}</p>`
}
export function reportBody(list, i, t, full) {
  const book = current()
  return (
    `<h1>Labion · ${t.journal} ${code(book.key)}</h1><small>${time(book.started)} · ${t.sim}</small>` +
    list
      .map((a) => {
        const p = getPlan(a),
          state = replay(a, p),
          [title, q, , method] = activity(a.id, i)
        return `<section><h2>${title} · ${code(a.seed)}</h2><p>${q}</p><p>${p.control} · ${p.formula}</p><p>${p.scatter ? t.sample : t.exact}</p>
   ${fields
     .slice(0, 2)
     .map((k) => '<h3>' + t[k] + '</h3><p dir="auto">' + esc(state.text[k] || '—') + '</p>')
     .join('')}
   ${readouts(p, indices(state), false, t)}
   ${p.fit && state.rows.size === p.rows.length && a.events.some((e) => e[1] === 'fit') ? fitSummary(p, a.id, t) : ''}
   <p>${method}</p><p>${p.question[0]} = ${esc((a.draft ?? state.answer) || '—')} ${p.question[1]} · ${a.draft !== undefined ? t.unchecked : state.tries ? (state.ok ? t.right : t.wrong) : '—'}</p>
   ${fields
     .slice(2)
     .map((k) => '<h3>' + t[k] + '</h3><p dir="auto">' + esc(state.text[k] || '—') + '</p>')
     .join('')}
   <h3>${t.history} · ${t.errors} ${state.errors} · ${t.corrections} ${state.fixed}</h3>${timeline(a, p, t)}</section>`
      })
      .join('') +
    (full && book.log.length
      ? '<h2>' +
        t.other +
        '</h2>' +
        book.log.map(([ts, x]) => '<p>' + time(ts) + ' · ' + esc(x) + '</p>').join('')
      : '') +
    '<p>' +
    t.ib +
    '</p>' +
    sources
  )
}
const printStyle = `body{font:16px/1.5 Arial,sans-serif;color:#183332;background:white;max-width:950px;margin:30px auto;padding:0 16px}h1,h2,h3{color:#006850;break-after:avoid}p,li{overflow-wrap:anywhere;white-space:pre-wrap}svg{width:100%;max-width:570px;display:block;margin:auto}table{border-collapse:collapse;font-size:14px;width:100%}th,td{padding:5px;text-align:right;border-bottom:1px solid #ccc}li{margin:10px 0;break-inside:avoid}small,time{color:#465d5b}section+section{break-before:page}@media print{body{font-size:11pt}table{font-size:9pt}svg{max-width:125mm}}.sScroll{overflow:auto}`
let mode = 'catalog',
  active = null,
  subject = 'all',
  preferred = null
export function enterSchool(id) {
  if (courses.includes(id)) {
    active = current().attempts.find((a) => a.id === id) || attempt(current(), id)
    mode = 'lab'
    persist()
  } else if (id === 'journal') mode = 'journal'
  else mode = 'catalog'
}
export function school({ lang, refresh, leave, route, changeLang }) {
  const i = lang === 'uz' ? 0 : lang === 'en' ? 1 : (preferred ?? 1),
    t = schoolStrings(i),
    book = current()
  const save = () => {
    const ok = persist()
    if ($('#savedState')) $('#savedState').textContent = ok ? t.saved : t.full
  }
  const view = (key, a = null) => {
    mode = key
    active = a
    refresh()
    window.scrollTo(0, 0)
  }
  const write = () => download('Labion-' + code(book.key) + '.json', serialize(book), 'application/json')
  function modal(title, body) {
    const el = $('dialog')
    if (el.open) el.close()
    el.className = 'wide school sDialog'
    el.dir = 'ltr'
    el.innerHTML =
      '<div class="sRow"><h2>' + title + '</h2>' + b('xSchool', '×', 'end') + '</div>' + body
    $('#xSchool').onclick = () => el.close()
    el.onclose = () => {
      if (!el.open) {
        el.classList.remove('school', 'sDialog')
        el.removeAttribute('dir')
        el.onclose = null
      }
    }
    el.showModal()
    el.scrollTop = 0
  }
  function confirmChange(msg, fn) {
    modal(
      t.journal,
      '<p>' +
        msg +
        '</p><div class="sRow">' +
        b('backup', t.download, 'solid') +
        b('goChange', t.confirm) +
        b('cancel', t.cancel) +
        '</div>',
    )
    $('#backup').onclick = write
    $('#cancel').onclick = () => $('dialog').close()
    $('#goChange').onclick = () => {
      $('dialog').close()
      fn()
    }
  }
  function report(single) {
    const html = reportBody(single ? [single] : book.attempts, i, t, !single)
    modal(
      t.report,
      '<div class="sRow noPrint">' +
        b('printS', t.print, 'solid') +
        b('htmlS', t.copy) +
        '</div><div class="paperReport">' +
        html +
        '</div>',
    )
    $('#printS').onclick = () => window.print()
    $('#htmlS').onclick = () =>
      download(
        'Labion-' + code(single?.seed ?? book.key) + '.html',
        '<!DOCTYPE html><html lang="' +
          (i ? 'en' : 'uz') +
          '"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Labion · ' +
          t.report +
          '</title><style>' +
          printStyle +
          '</style><body>' +
          html +
          '</body></html>',
        'text/html',
      )
  }
  $('main').innerHTML =
    `<div class="school" dir="ltr" lang="${i ? 'en' : 'uz'}"><div class="sRow sTools">
 ${b('sCatalog', t.catalog, mode === 'catalog' ? 'active' : '')}${b('sBook', t.book, mode === 'journal' ? 'active' : '')}
 <small id="savedState"></small><div class="sRow end">${b('sLanguage', i ? 'O‘zbek' : 'English', '')}${b('sOpen', t.upload)}${b('sSave', t.download, 'solid')}</div>
 <input id="sFile" type="file" accept=".json" hidden></div><div id="pageS"></div>
 <div class="sRow sFoot"><span>${t.personal} · ${code(book.key)}</span>${b('sEnd', t.close, 'end border')}</div>
 <small>${t.saveInfo}</small></div>`
  if (damagedSession() !== null) {
    $('#pageS').insertAdjacentHTML(
      'beforebegin',
      '<div class="sPanel"><p>' + t.damaged + '</p>' + b('rawS', t.backup) + '</div>',
    )
    $('#rawS').onclick = () => download('Labion-recovery.json', damagedSession(), 'application/json')
  }
  if (!persist()) $('#savedState').textContent = t.full
  $('#sCatalog').onclick = () => view('catalog')
  $('#sBook').onclick = () => view('journal')
  $('#sLanguage').onclick = () => {
    preferred = 1 - i
    if (['uz', 'en'].includes(lang)) changeLang(i ? 'uz' : 'en')
    else refresh()
  }
  $('#sSave').onclick = write
  $('#sEnd').onclick = () =>
    confirmChange(t.closeNote, () => {
      replace(fresh())
      view('catalog')
    })
  $('#sOpen').onclick = () => $('#sFile').click()
  $('#sFile').onchange = async (e) => {
    const input = e.target,
      file = input.files[0]
    if (!file) return
    input.value = ''
    try {
      if (file.size > 20000000) throw Error()
      const loaded = readBook(await file.text())
      if (!input.isConnected) return
      const open = () => {
        const ok = replace(loaded)
        view('journal')
        if (!ok) $('#savedState').textContent = t.full
      }
      if (book.attempts.length || book.log.length || damagedSession() !== null)
        confirmChange(t.replace, open)
      else open()
    } catch {
      modal(t.journal, '<p>' + t.bad + '</p>')
    }
  }
  const page = $('#pageS')
  function start(id) {
    const a = attempt(book, id)
    view('lab', a)
    save()
  }
  const rubric = `<details class="sPanel standards"><summary>${t.rubric}</summary><p>${t.ib}</p><ol>${fields
    .slice(0, 5)
    .map((k) => '<li><b>' + t[k] + '</b> · ' + t[k + 'Tip'] + '</li>')
    .join('')}</ol>${sources}</details>`
  if (mode === 'catalog') {
    const list = courses.filter((id, n) => subject === 'all' || subject === (n % 2 ? 'chem' : 'phy'))
    page.innerHTML = `<h1>${t.home}</h1><p>${t.intro}</p><div class="sRow filters">${['all', 'phy', 'chem'].map((k) => b(k, t[k], subject === k ? 'active' : '')).join('')}</div>
   <div class="lessonList">${list
     .map((id) => {
       const n = courses.indexOf(id),
         [title, q] = activity(id, i),
         a = book.attempts.find((a) => a.id === id)
       const p = samplePlan(id),
         done = a?.events.at(-1)[1] === 'finish'
       return `<button class="lesson sPanel" data-lesson="${id}"><div><small>${t[n % 2 ? 'chem' : 'phy']} · ${i ? t.grade + ' ' + grade(n) : grade(n) + '-sinf'}</small><h2>${title}</h2><p>${q}</p><b>${a ? (done ? t.ready : t.resume) : t.start}</b></div><div class="mini" dir="ltr">${graph(
         p,
         p.axis.map((_, j) => j),
         true,
       )}<small>${p.y}</small></div></button>`
     })
     .join('')}</div>${rubric}`
    for (const k of ['all', 'phy', 'chem'])
      $('#' + k).onclick = () => {
        subject = k
        refresh()
      }
    page.querySelectorAll('[data-lesson]').forEach(
      (btn) =>
        (btn.onclick = () => {
          const id = btn.dataset.lesson,
            a = book.attempts.find((a) => a.id === id)
          if (a) view('lab', a)
          else start(id)
        }),
    )
  } else if (mode === 'journal') {
    page.innerHTML = `<div class="sRow"><h1>${t.book}</h1>${b('sReport', t.report, 'end solid')}</div><p>${t.downloadInfo}</p>
   ${book.attempts.length ? '' : '<p>' + t.empty + '</p>'}
   ${book.attempts
     .map((a, j) => {
       const p = getPlan(a),
         state = replay(a, p)
       return `<section class="sPanel savedLab"><div class="sRow"><h2>${activity(a.id, i)[0]}</h2><small>${t.variant} · ${code(a.seed)}</small>${b('resume' + j, a.events.at(-1)[1] === 'finish' ? t.ready : t.resume, 'end active')}</div>
     <p>${state.rows.size}/${p.axis.length} · ${t.errors} ${state.errors} · ${t.corrections} ${state.fixed} · ${time(a.events.at(-1)[0])}</p>
     <details><summary>${t.history} (${a.events.length})</summary>${timeline(a, p, t, true)}</details></section>`
     })
     .join(
       '',
     )}${book.log.length ? '<details class="sPanel standards"><summary>' + t.other + ' (' + book.log.length + ')</summary>' + book.log.map(([ts, x]) => '<p>' + time(ts) + ' · ' + esc(x) + '</p>').join('') + '</details>' : ''}`
    book.attempts.forEach((a, j) => ($('#resume' + j).onclick = () => view('lab', a)))
    $('#sReport').onclick = () => report()
  } else {
    const a = active,
      p = getPlan(a),
      id = a.id,
      [title, q, , method] = activity(id, i),
      state = replay(a, p),
      closed = a.events.at(-1)[1] === 'finish'
    const log = (k, v) => {
      addEvent(a, k, v)
      save()
      $('#historyS').innerHTML = timeline(a, p, t, true)
      $('#eventCount').textContent = a.events.length
    }
    const editor = (k) =>
      `<label for="s_${k}">${t[k]}</label><small>${t[k + 'Tip']}</small><textarea id="s_${k}" dir="auto" maxlength="1800" ${closed ? 'readonly' : ''}>${esc(state.text[k] || '')}</textarea>`
    page.innerHTML = `<div class="sRow"><small>${t.variant} · ${code(a.seed)} · ${t.sim}</small>${b('sNew', t.new, 'end border')}${b('sReport', t.report)}</div>
   <div class="sRow"><h1>${title}</h1>${b('exampleS', t.worked, 'end active')}</div><p class="sQuestion">${q}</p>
   <div class="schoolGrid"><div><section class="sPanel work"><div class="sRow"><h2>${t.sim}</h2><b class="end" id="sCount"></b></div>
   <div class="vars"><div><small>${t.ind}</small><b>${p.x}</b></div><div><small>${t.dep}</small><b>${p.y}</b></div></div>
   <small>${t.control}</small><div class="sControls">${p.control}</div>
   ${
     closed
       ? ''
       : `<p>${t.select}</p><div class="sRow levels">${p.axis.map((x, j) => b('x' + j, String(x))).join('')}</div>
   <div class="sRow capture"><span id="currentX"></span>${b('readS', t.measure, 'solid end')}</div>`
   }
   <div id="sData"></div><small>${p.scatter ? t.sample : t.exact}</small>
   <div class="sRow bottom">${b('sCSV', 'CSV')}${b('detailS', t.detail, 'end border')}</div></section>
   <section class="sPanel work"><h2>${t.analysis}</h2><div class="formula">${p.formula}</div><p>${method}</p>
   ${p.fit ? b('fitS', t.slope, 'active') + '<div id="fitOutput"></div>' : ''}
   <label for="sAnswer">${p.question[0]} · ${p.question[1]}</label><div class="sRow">
   <input type="text" inputmode="text" id="sAnswer" maxlength="60" value="${esc(a.draft ?? state.answer)}" ${closed ? 'readonly' : ''}>${closed ? '' : b('checkS', t.check, 'solid')}</div><small>${t.tol}</small>
   <p id="checkMsg" role="status"></p></section></div>
   <div><section class="sPanel work"><h2>${t.personal}</h2><small>${t.completion}</small>${fields.map(editor).join('')}<small>${t.updated}</small>
   <p role="status" id="sStatus"></p>${closed ? '<b>' + t.ready + '</b><p>' + t.finishedNote + '</p>' : b('finishS', t.finish, 'solid')}</section></div></div>
   <details class="sPanel standards"><summary>${t.history} (<span id="eventCount"></span>)</summary><div id="historyS"></div></details>${rubric}`
    $('#sNew').onclick = () => start(id)
    $('#sReport').onclick = () => report(a)
    $('#historyS').innerHTML = timeline(a, p, t, true)
    $('#eventCount').textContent = a.events.length
    $('#exampleS').onclick = () => {
      if (!closed) log('example')
      modal(t.worked, sample(id, i, t))
    }
    $('#detailS').onclick = () => {
      if (models[id]) route(id)
      else leave({ pendulum: 0, ohm: 6, gas: 10, dilution: 4 }[id])
    }
    $('#sCSV').onclick = () =>
      download(
        'Labion-' + id + '-' + code(a.seed) + '.csv',
        '\ufeff' +
          [tableHeads(p), ...indices(replay(a, p)).map((j) => tableRow(p.rows[j]))]
            .map((r) => r.join(','))
            .join('\r\n'),
        'text/csv',
      )
    let selected = p.axis.findIndex((_, j) => !state.rows.has(j))
    if (selected < 0) selected = 0
    function draw() {
      const s = replay(a, p),
        list = indices(s),
        full = list.length === p.rows.length
      $('#sCount').textContent = list.length + ' / ' + p.rows.length
      $('#sCSV').disabled = !list.length
      $('#sData').innerHTML = readouts(p, list, !closed, t)
      if (p.fit) {
        const fitted = a.events.some((e) => e[1] === 'fit')
        $('#fitS').disabled = !full
        $('#fitS').hidden = fitted || closed
        $('#fitOutput').innerHTML = fitted && full ? fitSummary(p, id, t) : ''
        $('#fitS').onclick = () => {
          log('fit', num(regress(id, p.rows).regression.slope))
          draw()
        }
      }
      $('#checkMsg').className = ''
      if (!full) $('#checkMsg').textContent = t.missing
      else if (a.draft !== undefined) $('#checkMsg').textContent = t.unchecked
      else if (s.tries && answerNumber(s.answer) !== null) feedback()
      else $('#checkMsg').textContent = s.tries ? t.invalid : ''
      if (closed) return
      $('#sData')
        .querySelectorAll('button[data-remove]')
        .forEach(
          (el) =>
            (el.onclick = () => {
              selected = +el.dataset.remove
              log('remove', selected)
              draw()
            }),
        )
      p.axis.forEach((x, j) => {
        const el = $('#x' + j)
        el.className = j === selected ? 'active' : 'border'
        el.setAttribute('aria-pressed', j === selected)
        el.textContent = (s.rows.has(j) ? '✓ ' : '') + x
        el.onclick = () => {
          selected = j
          draw()
        }
      })
      $('#currentX').textContent = p.x + ' = ' + p.axis[selected]
      $('#readS').disabled = s.rows.has(selected)
      $('#readS').textContent = s.rows.has(selected) ? t.recorded : t.measure
      $('#readS').onclick = () => {
        log('read', selected)
        const next = p.axis.findIndex((_, j) => j !== selected && !s.rows.has(j))
        if (next >= 0) selected = next
        draw()
      }
      $('#checkS').disabled = !full
    }
    function feedback() {
      const s = replay(a, p),
        x = answerNumber(s.answer)
      $('#checkMsg').textContent = s.ok
        ? s.errors
          ? t.fixed
          : t.right
        : t.wrong + ' · ' + t.errorGuide + ' ' + (x > p.target ? t.high : t.low) + '. ' + t.retry
      $('#checkMsg').className = s.ok ? 'positive' : 'negative'
    }

    if (!closed) {
      for (const k of fields) {
        const input = $('#s_' + k)
        // A focus session is one revision. Persist on every edit, including paste.
        let revision = null
        input.oninput = () => {
          if (!revision || revision !== a.events.at(-1)) {
            log(k, input.value)
            revision = a.events.at(-1)
          } else {
            revision[0] = new Date().toISOString()
            revision[2] = input.value
            save()
            $('#historyS').innerHTML = timeline(a, p, t, true)
          }
          $('#sStatus').textContent = ''
        }
        input.onblur = () => {
          revision = null
        }
      }
      $('#sAnswer').oninput = (e) => {
        a.draft = e.target.value
        $('#checkMsg').textContent = t.unchecked
        $('#checkMsg').className = ''
        save()
      }
      $('#checkS').onclick = () => {
        const x = $('#sAnswer').value.trim()
        if (answerNumber(x) === null) {
          if (x) log('invalid', x)
          $('#checkMsg').textContent = t.invalid
          $('#checkMsg').className = 'negative'
          return
        }
        log('check', x)
        feedback()
      }
      $('#finishS').onclick = () => {
        const s = replay(a, p)
        if (!s.done || $('#sAnswer').value.trim() !== s.answer) {
          $('#sStatus').textContent = t.pending
          return
        }
        log('finish')
        view('lab', a)
      }
    }
    draw()
  }
}
