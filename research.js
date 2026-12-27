import { models, ids, fit } from './science.js'
import { strings } from './research-text.js'
import { plot, fmt } from './chart.js'
const $ = (q) => document.querySelector(q)
const drafts = new Map()
const paramValue = (p, v) => (p[0] === 'N' ? 256 * 2 ** v : v)
const defaults = (model) => ({
  values: (model.params || []).map((p) => p[5]),
  text: model.sample || '',
  view: 0,
})
const evaluate = (id, state) =>
  models[id].fn ? models[id].fn(state.values) : fit(id, state.text, state.values)
const parameterList = (model, state) =>
  (model.params || []).map((p, i) => [p[0], paramValue(p, state.values[i]), p[1]])
function download(file, text, type) {
  const a = document.createElement('a')
  a.download = file
  a.href = URL.createObjectURL(new Blob([text], { type }))
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10000)
}
function check(id, state) {
  const params = models[id].params || []
  if (
    !state ||
    !Array.isArray(state.values) ||
    state.values.length !== params.length ||
    !params.every((p, i) => {
      const v = state.values[i]
      return (
        Number.isFinite(v) &&
        v >= p[2] &&
        v <= p[3] &&
        Math.abs((v - p[2]) / p[4] - Math.round((v - p[2]) / p[4])) < 1e-7
      )
    }) ||
    typeof state.text !== 'string' ||
    state.text.length > 100000
  )
    throw Error()
  const clean = { text: state.text, values: state.values, view: state.view }
  if (!Number.isInteger(clean.view) || !evaluate(id, clean).views[clean.view]) throw Error()
  return clean
}
export function restore(project) {
  const id = project.research
  if (!ids.includes(id) || project.version !== 1) throw Error()
  const state = check(id, project.state)
  if (project.baseline) state.baseline = check(id, project.baseline)
  drafts.set(id, state)
  return id
}
export function workspace({ id, lang: l, words: w, icons: I, route, back, save, openLesson }) {
  const tr = strings(l[0]),
    model = models[id],
    isFit = !!model.sample,
    chem = ids.indexOf(id) < 4
  const st = drafts.get(id) || defaults(model)
  drafts.set(id, st)
  const params = model.params || []
  const button = (action, label, icon, cls = '') =>
    `<button class="${cls}" id="${action}">${icon ? I(icon) : ''}${label}</button>`
  const tabs = ids
    .slice(chem ? 0 : 4, chem ? 4 : 8)
    .map(
      (key) =>
        `<button data-model="${key}" aria-pressed="${id === key}" class="${id === key ? 'active' : ''}">${tr[key]}</button>`,
    )
    .join('')
  const inputs = params
    .map(
      ([symbol, unit, min, max, step], i) => `
 <div class="parameter" dir="ltr"><label for="par${i}"><span>${symbol} <small>${unit}</small></span>
 ${symbol === 'N' ? '<output></output>' : `<input aria-label="${symbol} ${unit}" type="number" step="${step}" min="${min}" max="${max}" value="${st.values[i]}">`}</label>
 <input type="range" id="par${i}" min="${min}" max="${max}" step="${step}" value="${st.values[i]}"></div>`,
    )
    .join('')
  const entry = isFit
    ? `<div class="row datahead"><small id="origin"></small><button class="end" id="csvIn">${w[24]} CSV</button></div>
 <input hidden type="file" accept=".csv,.tsv,.txt" id="dataFile">
 <label for="points" dir="ltr">${model.x}, ${model.y} [, σ]</label>
 <textarea id="points" dir="ltr" maxlength="100000" spellcheck="false"></textarea>
 <small dir="ltr">${tr.size} · σ &gt; 0 (${tr.optional})<br>${id === 'diffusion' ? 't ≥ 0, MSD ≥ 0' : id === 'decay' ? 't ≥ 0, A > 0' : 'T > 0, ' + model.y.split(' ')[0] + ' > 0'}</small>`
    : ''
  const summary =
    id === 'quantum'
      ? 'ℏ = m = ω = 1 · x ∈ [−8, 8]'
      : id === 'titration'
        ? '25 °C · Kw = 10⁻¹⁴'
        : id === 'kinetics'
          ? '[A] + [B] + [C] = [A]₀'
          : id === 'resonance'
            ? 'ω₀ = √(k/m) · ζ = b/(2mω₀)'
            : model.x === 'T (K)'
              ? 'R = 8.314462618 J/(mol·K)'
              : ''
  $('main').innerHTML = `<section class="research">
 <div class="row rtop">${button('classic', w[34], 'grid-2x2', 'border')}<span>${l[chem ? 2 : 1]} / ${tr.research}</span>
 <div class="row end">${button('rImport', w[24] + ' JSON', null, 'border')}${button('rJson', 'JSON', 'download', 'border')}${button('rSave', l[35], 'save', 'solid')}</div></div>
 <div class="row modeltabs">${tabs}${button('openLesson', l[0] === 'uz' ? 'Maktab tajribasi' : l[0] === 'ru' ? 'Практикум' : 'School lab', 'notebook-pen', 'end border')}</div>
 <div class="rlayout">
 <section class="box graphbox"><div class="row rheading"><h1>${tr[id]}</h1>${button('rCsv', 'CSV', 'download', 'border end')}</div>
 <div class="row views" dir="ltr"></div>
 <div id="graph" dir="ltr"></div><div class="alert" role="alert" hidden></div>
 <div class="rstats" dir="ltr"></div></section>
 <aside class="box"><h2>${I('sliders-horizontal')}${isFit ? tr.fit : l[9]}<button id="rReset" class="end" title="${l[38]}" aria-label="${l[38]}">${I('rotate-ccw')}</button></h2>
 ${inputs}${entry}<div class="asideFoot"><div class="formula">${model.formula}</div>
 <div class="row"><button id="rPin" class="active"></button><small id="methodTag" dir="ltr"></small></div>
 <small id="pinInfo" dir="ltr"></small></div></aside></div>
 <div role="status" id="feedback"></div>
 <details class="box method" open><summary>${tr.method}</summary><p>${tr.info(id)}</p>${summary ? '<p dir="ltr">' + summary + '</p>' : ''}
 ${isFit ? `<p>${tr.info('fit')}</p><p dir="ltr">ŷ = mx + c · wᵢ = 1/σᵢ² · sᵣ = √(Σrᵢ²/(N − 2))${id === 'diffusion' ? '' : ' · σ(ln y) ≈ σ(y)/y'}</p><p>${tr.info('leverage')}</p>` : ''}
 <a target="_blank" rel="noopener" href="${model.ref}">${tr.ref} · ${new URL(model.ref).hostname}</a>
 ${isFit ? '<a target="_blank" rel="noopener" href="https://itl.nist.gov/div898/handbook/pmd/section4/pmd452.htm">NIST · WLS</a><a target="_blank" rel="noopener" href="https://itl.nist.gov/div898/software/dataplot/refman1/auxillar/regrdiag.htm">NIST · hᵢ</a>' : ''}</details>
 <details class="box results"><summary>${tr.table}</summary><div class="scroll" dir="ltr"></div></details>
 <input type="file" accept=".json" id="jsonFile" hidden></section>`
  $('#openLesson').onclick = () => openLesson(id)
  $('#classic').onclick = () => back(chem)
  document.querySelectorAll('[data-model]').forEach((b) => (b.onclick = () => route(b.dataset.model)))
  let result, base
  function table() {
    const el = $('.results .scroll')
    el.innerHTML =
      !result || !$('.results').open
        ? ''
        : `<table><thead><tr>${result.head.map((h) => '<th>' + h + '</th>').join('')}</tr></thead><tbody>${result.rows.map((row) => '<tr>' + row.map((v) => '<td>' + fmt(v, 8) + '</td>').join('') + '</tr>').join('')}</tbody></table>`
  }
  $('.results').ontoggle = table
  function draw() {
    if (result) plot($('#graph'), result, st.view, base, tr)
  }
  let prevWidth = 0
  const observer = new ResizeObserver(() => {
    if (result && $('#graph') === graph && graph.clientWidth !== prevWidth) {
      prevWidth = graph.clientWidth
      draw()
    }
  })
  const graph = $('#graph')
  observer.observe($('.graphbox'))
  function update() {
    $('#feedback').textContent = ''
    $('#rSave').lastChild.textContent = l[35]
    if (isFit) $('#origin').textContent = st.text === model.sample ? tr.sample : tr.input
    let error = ''
    try {
      result = evaluate(id, st)
      base = st.baseline ? evaluate(id, st.baseline) : null
    } catch (e) {
      const [key, ln] = e.message.split(':')
      error = key === 'domain' || key === 'row' ? tr.row + ' · ' + ln : tr[key] || w[26]
      result = null
    }
    $('.alert').hidden = !!result
    $('.alert').textContent = error
    for (const key of ['rPin', 'rCsv', 'rSave', 'rJson']) $('#' + key).disabled = !result
    $('#rPin').textContent = st.baseline ? w[37] + ' · ' + tr.baseline : tr.pin
    $('#pinInfo').textContent =
      base && st.baseline
        ? parameterList(model, st.baseline)
            .map(([s, v, u]) => s + ' = ' + v + ' ' + u)
            .join(' · ') +
          (isFit
            ? ' N = ' + base.rows.length + ' · ' + base.metrics[0][0] + ' = ' + fmt(base.metrics[0][1])
            : '')
        : ''
    $('#methodTag').textContent = !result
      ? ''
      : (isFit ? (result.weighted ? 'WLS' : 'OLS') + ' · ' : '') + '# ' + result.rows.length
    table()
    if (!result) {
      for (const sel of ['.views', '#graph', '.rstats']) $(sel).replaceChildren()
      return
    }
    $('.views').innerHTML = result.views
      .map(
        ([name], i) =>
          `<button aria-pressed="${st.view === i}" class="${st.view === i ? 'active' : ''}">${isFit ? (i === 2 ? 'hᵢ' : i ? tr.residual : tr.fit) : name}</button>`,
      )
      .join('')
    $('.views')
      .querySelectorAll('button')
      .forEach(
        (b, i) =>
          (b.onclick = () => {
            st.view = i
            update()
          }),
      )
    $('.rstats').innerHTML = result.metrics
      .map(
        ([name, v, u, se]) =>
          `<div><small>${name} ${u ? '· ' + u : ''}</small><b>${fmt(v, id === 'quantum' ? 8 : 6)}</b>${se != null ? '<small>± ' + fmt(se, 4) + '</small>' : ''}</div>`,
      )
      .join('')
    if (result.warning)
      $('#feedback').textContent = result.warning === 'sign' ? tr.sign : 'σ/y > 10% · σ(ln y) ≈ σ(y)/y'
    draw()
  }
  document.querySelectorAll('.parameter').forEach((el, i) => {
    const field = el.querySelector('input[type=number]'),
      range = el.querySelector('input[type=range]')
    const show = () => {
      if (field) field.value = range.value
      else el.querySelector('output').textContent = paramValue(params[i], +range.value)
    }
    show()
    range.oninput = () => {
      st.values[i] = +range.value
      show()
      update()
    }
    if (field) {
      field.onchange = () => {
        if (field.value && field.validity.valid) {
          range.value = field.value
          range.oninput()
        } else show()
      }
      field.onkeydown = (e) => {
        if (e.key === 'Enter') field.blur()
      }
    }
  })
  if (isFit) {
    const input = $('#points'),
      f = $('#dataFile')
    input.value = st.text
    input.oninput = () => {
      st.text = input.value
      update()
    }
    $('#csvIn').onclick = () => f.click()
    f.onchange = async () => {
      if (!f.files[0]) return
      try {
        if (f.files[0].size > 100000) throw Error()
        const raw = await f.files[0].text()
        if (!input.isConnected) return
        input.value = raw
        input.oninput()
      } catch {
        $('#feedback').textContent = tr.size + ' · ≤ 100 kB'
      }
      f.value = ''
    }
  }
  $('#rPin').onclick = () => {
    if (st.baseline) delete st.baseline
    else st.baseline = structuredClone(st)
    update()
  }
  $('#rReset').onclick = () => {
    drafts.delete(id)
    route(id)
  }
  const pack = () => {
    const { baseline, ...state } = st
    return structuredClone({
      version: 1,
      research: id,
      state,
      baseline,
      summary: parameterList(model, st)
        .map((z) => z.join(' '))
        .concat(result.metrics.map(([k, v, u]) => k + ' = ' + fmt(v) + ' ' + (u || '')))
        .join(' · '),
      date: new Date().toLocaleString(),
    })
  }
  $('#rSave').onclick = () => {
    if (save(pack())) $('#rSave').lastChild.textContent = l[36]
    else $('#feedback').textContent = tr.storage
  }
  $('#rJson').onclick = () =>
    download(
      'Labion-' + id + '.json',
      JSON.stringify(
        {
          ...pack(),
          parameters: parameterList(model, st),
          metrics: result.metrics,
          formula: model.formula,
          source: model.ref,
          synthetic: isFit ? st.text === model.sample : undefined,
          regression: result.regression,
          columns: result.head,
          rows: result.rows,
        },
        null,
        2,
      ),
      'application/json',
    )
  $('#rCsv').onclick = () =>
    download(
      'Labion-' + id + '.csv',
      '\ufeff' + [result.head, ...result.rows].map((row) => row.join(',')).join('\r\n'),
      'text/csv',
    )
  const jf = $('#jsonFile')
  $('#rImport').onclick = () => jf.click()
  jf.onchange = async () => {
    if (!jf.files[0]) return
    try {
      if (jf.files[0].size > 1500000) throw Error()
      const project = JSON.parse(await jf.files[0].text())
      if (jf.isConnected) route(restore(project))
    } catch {
      $('#feedback').textContent = w[26]
    }
    jf.value = ''
  }
  update()
  return () => observer.disconnect()
}
