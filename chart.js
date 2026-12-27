export function fmt(x, n = 5) {
  if (x == null || !Number.isFinite(x)) return '—'
  return x === 0
    ? '0'
    : Math.abs(x) < 0.001 || Math.abs(x) >= 1e5
      ? x.toExponential(n - 1)
      : String(+x.toPrecision(n))
}
const colors = ['var(--green)', '#537fef', '#d88128']
const path = (rows, x, y, j) => rows.map((r) => x(r[0]).toFixed(2) + ',' + y(r[j]).toFixed(2)).join(' ')
export function plot(el, result, view, base, tr) {
  const { rows, head, views, band, focus, weighted } = result
  const [ylabel, ...cols] = views[view],
    residual = band && view === 1
  const prev = band && view ? [] : base?.rows || [],
    fit = !!band
  const W = Math.max(250, el.clientWidth),
    H = W < 520 ? 295 : 365
  const L = W < 520 ? 63 : 82,
    R = W - 22,
    T = 30,
    B = H - 49
  const data = [...rows, ...prev],
    numbers = rows.flatMap((r) => cols.map((j) => r[j]))
  if (prev.length) numbers.push(...prev.flatMap((r) => base.views[view].slice(1).map((j) => r[j])))
  if (fit && !view) for (const r of band) numbers.push(r[1], r[2])
  if (fit && weighted && !view) for (const r of rows) numbers.push(r[cols[0]] + r[5], r[cols[0]] - r[5])
  const minX = Math.min(...data.map((r) => r[0])),
    maxX = Math.max(...data.map((r) => r[0]))
  let minY = Math.min(...numbers),
    maxY = Math.max(...numbers)
  if (residual) {
    maxY = Math.max(Math.abs(minY), Math.abs(maxY))
    minY = -maxY
  }
  if (fit && view === 2) {
    minY = 0
    maxY = 1
  }
  const pad = (maxY - minY || Math.abs(maxY) || 1) * 0.08
  maxY += pad
  minY -= pad
  const x = (t) => L + (R - L) * ((t - minX) / (maxX - minX)),
    y = (v) => B - (B - T) * ((v - minY) / (maxY - minY))
  const line = (x1, y1, x2, y2, col = 'var(--line)', dash = '') =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-dasharray="${dash}"/>`
  const txt = (u, v, str, anchor = 'middle') =>
    `<text x="${u}" y="${v}" text-anchor="${anchor}">${str}</text>`
  let content = txt(L, 16, ylabel, 'start') + txt((L + R) / 2, H - 4, head[0])
  const nx = W < 520 ? 2 : 5
  for (let i = 0; i <= nx; i++) {
    const t = minX + ((maxX - minX) * i) / nx
    content += line(x(t), T, x(t), B) + txt(x(t), B + 20, fmt(t, 4), i === nx ? 'end' : 'middle')
  }
  for (let i = 0; i <= 4; i++) {
    const v = minY + ((maxY - minY) * i) / 4
    content += line(L, y(v), R, y(v)) + txt(L - 8, y(v) + 5, fmt(v, 3), 'end')
  }
  if (residual) content += line(L, y(0), R, y(0), 'var(--mut)', '5 4')
  else if (fit && !view)
    content += `<polygon points="${path(band, x, y, 1)} ${path([...band].reverse(), x, y, 2)}" fill="${colors[1]}" opacity=".16"/>`
  if (prev.length)
    for (const [i, j] of cols.entries())
      if (!fit || j === 2)
        content += `<polyline points="${path(prev, x, y, head[j].startsWith('E') ? base.views[view][i + 1] : j)}" stroke="${colors[i]}" opacity=".62" stroke-width="2" fill="none" stroke-dasharray="6 5"/>`
  for (const [i, j] of cols.entries()) {
    const c = colors[i]
    if (fit && j !== 2) {
      for (const r of rows) {
        const px = x(r[0])
        if (weighted && !view) content += line(px, y(r[j] - r[5]), px, y(r[j] + r[5]), c)
        content += `<circle cx="${px}" cy="${y(r[j])}" r="${rows.length > 200 ? 2 : 4}" fill="${c}"/>`
      }
    } else
      content += `<polyline points="${path(rows, x, y, j)}" stroke="${c}" stroke-width="2.6" stroke-linejoin="round" fill="none"/>`
  }
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${head[0]} · ${ylabel}">${content}<g class="probe"></g></svg><div class="readout"></div><input type="range" min="0" max="${rows.length - 1}" aria-label="${head[0]}" dir="ltr">`
  const slider = el.querySelector('input'),
    svg = el.querySelector('svg')
  function show(i) {
    const r = rows[i],
      px = x(r[0])
    slider.value = i
    svg.querySelector('.probe').innerHTML =
      line(px, T, px, B, 'var(--mut)', '3 4') +
      cols
        .map(
          (j, k) =>
            `<circle cx="${px}" cy="${y(r[j])}" fill="${colors[k]}" r="5" stroke="var(--paper)" stroke-width="2"/>`,
        )
        .join('')
    el.querySelector('.readout').innerHTML =
      [0, ...cols]
        .map(
          (j, k) =>
            `<span style="--c:${colors[k - 1] || 'var(--mut)'}">${head[j]} <b>${fmt(r[j], 6)}</b></span>`,
        )
        .join('') +
      (prev.length ? '<span class="basekey">┄ ' + tr.baseline + '</span>' : '') +
      (fit && !view ? '<span>± 1 SE</span>' : '')
  }
  function probe(t) {
    let idx = 0
    for (let i = 1; i < rows.length; i++)
      if (Math.abs(rows[i][0] - t) < Math.abs(rows[idx][0] - t)) idx = i
    show(idx)
  }
  slider.oninput = () => show(+slider.value)
  svg.onpointerdown = svg.onpointermove = (e) => {
    const rect = svg.getBoundingClientRect()
    probe(minX + ((maxX - minX) * (((e.clientX - rect.left) * W) / rect.width - L)) / (R - L))
  }
  probe(focus)
}
