import { rx } from './extra.js'
export function amount(i, a, b) {
  let r = rx[i],
    n = Math.min(a / r[4], b / r[5])
  return [a - n * r[4], b - n * r[5], n * r[6]].map((x) => Math.max(0, x))
}
export function acidity(acid, base, volume) {
  let delta = (acid - base) / volume
  let excess = (Math.abs(delta) + Math.hypot(delta, 2e-7)) / 2
  return delta >= 0 ? -Math.log10(excess) : 14 + Math.log10(excess)
}
export function validate() {
  let nums = '₀₁₂₃₄₅₆₇₈₉'
  function sum(formula, coeff, counts) {
    let f = formula.replace(/[₀-₉]/g, (d) => nums.indexOf(d)).replace('↓', '')
    let multiple = +(f.match(/^\d+/)?.[0] || 1)
    f = f.replace(/^\d+/, '')
    f = f.replace(/\(([^()]+)\)(\d+)/g, (_, unit, n) => unit.repeat(+n))
    if (!/^([A-Z][a-z]?\d*)+$/.test(f)) throw Error(f)
    for (let [, symbol, n] of f.matchAll(/([A-Z][a-z]?)(\d*)/g))
      counts[symbol] = (counts[symbol] || 0) + coeff * multiple * +(n || 1)
  }
  for (let [A, B, P, Q, a, b, c] of rx) {
    let counts = {}
    for (let [f, n] of [
      [A, a],
      [B, b],
      [P, -c],
      [Q, -1],
    ])
      sum(f, n, counts)
    if (Object.values(counts).some((x) => x !== 0)) throw Error(A + ' ' + B)
  }
}
