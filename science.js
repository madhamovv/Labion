// Labion research models. All input and output units are explicit in the schema.
const R = 8.31446261815324
const { exp, log, sqrt, PI, hypot, abs } = Math
const grid = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n, i))
const curve = (head, rows, views, metrics, focus) => ({ head, rows, views, metrics, focus })

export function kinetics([c, k1, k2]) {
  const gap = abs(k2 - k1)
  const peak = gap ? Math.log1p(gap / Math.min(k1, k2)) / gap : 1 / k1
  const row = (t) => {
    const a = c * exp(-k1 * t)
    // Stable divided difference, including the repeated rate limit.
    const b = c * k1 * exp(-Math.min(k1, k2) * t) * (gap ? -Math.expm1(-gap * t) / gap : t)
    return [t, a, b, Math.max(0, c - a - b), k1 * a, k2 * b]
  }
  const end = 6 / Math.min(k1, k2)
  const rows = [...new Set([...grid(360, (x) => x * end), ...grid(160, (x) => x * peak * 2), peak])]
    .sort((a, b) => a - b)
    .map(row)
  return curve(
    ['t (s)', '[A] (mM)', '[B] (mM)', '[C] (mM)', 'v₁ (mM/s)', 'v₂ (mM/s)'],
    rows,
    [
      ['c (mM)', 1, 2, 3],
      ['v (mM/s)', 4, 5],
    ],
    [
      ['t Bₘₐₓ', peak, 's'],
      ['Bₘₐₓ', row(peak)[2], 'mM'],
      ['Bₘₐₓ / A₀', (100 * row(peak)[2]) / c, '%'],
    ],
    peak,
  )
}

export function titration([pKa, ca, va, cb]) {
  const eq = (ca * va) / cb,
    ka = 10 ** -pKa
  function row(r) {
    const vb = r * eq,
      ct = (ca * va) / (va + vb),
      na = (cb * vb) / (va + vb)
    let low = -2,
      high = 16
    for (let i = 0; i < 60; i++) {
      const p = (low + high) / 2,
        h = 10 ** -p
      if (h + na > 1e-14 / h + (ct * ka) / (ka + h)) low = p
      else high = p
    }
    const p = (low + high) / 2,
      h = 10 ** -p
    return [vb, p, (ct * h) / (ka + h), (ct * ka) / (ka + h), h, 1e-14 / h, na]
  }
  const steps = new Set(grid(320, (x) => 2 * x))
  for (let i = 0; i < 90; i++) for (const sign of [-1, 1]) steps.add(1 + sign * 10 ** (-1 - i / 15))
  return curve(
    ['V NaOH (mL)', 'pH', '[HA] (M)', '[A⁻] (M)', '[H⁺] (M)', '[OH⁻] (M)', '[Na⁺] (M)'],
    [...steps].sort((a, b) => a - b).map(row),
    [
      ['pH', 1],
      ['c (M)', 2, 3],
    ],
    [
      ['Vₑ', eq, 'mL'],
      ['pH (Vₑ / 2)', row(0.5)[1]],
      ['pH (Vₑ)', row(1)[1]],
    ],
    eq,
  )
}

export function resonance([m, k, b, F]) {
  const w0 = sqrt(k / m),
    z = b / (2 * m * w0),
    peak = w0 * sqrt(Math.max(0, 1 - 2 * z * z))
  const row = (w) => {
    const a = F / hypot(k - m * w * w, b * w)
    return [w / (2 * PI), a, (Math.atan2(b * w, k - m * w * w) * 180) / PI, (b * (a * w) ** 2) / 2]
  }
  const axis = new Set([...grid(600, (x) => 2.5 * x * w0), peak, w0])
  for (let i = -100; i <= 100; i++) {
    const w = w0 + (i * b) / (20 * m)
    if (w > 0 && w < 2.5 * w0) axis.add(w)
  }
  return curve(
    ['f (Hz)', 'A (m)', 'φ (°)', '⟨P⟩ (W)'],
    [...axis].sort((a, b) => a - b).map(row),
    [
      ['A (m)', 1],
      ['φ (°)', 2],
      ['⟨P⟩ (W)', 3],
    ],
    [
      ['f₀', w0 / (2 * PI), 'Hz'],
      ['f (Aₘₐₓ)', peak / (2 * PI), 'Hz'],
      ['Q', 1 / (2 * z)],
      ['ζ', z],
    ],
    peak / (2 * PI),
  )
}

// Symmetric tridiagonal Hamiltonian, N intervals, zero Dirichlet endpoints.
// Count eigenvalues below a trial energy by inertia of the LDLᵀ factorization.
function spectrum(N, barrier, width) {
  const h = 16 / N,
    off = -0.5 / (h * h)
  const V = grid(N, (s) => {
    const x = 16 * s - 8
    return (x * x) / 2 + barrier * exp(-0.5 * (x / width) ** 2)
  })
  const diag = V.slice(1, -1).map((x) => x - 2 * off)
  function eigen(n) {
    let lo = 0,
      hi = barrier + 12
    for (let it = 0; it < 55; it++) {
      let mid = (lo + hi) / 2,
        d = Infinity,
        count = 0
      for (const v of diag) {
        d = v - mid - (off * off) / d
        if (abs(d) < 1e-15) d = -1e-15
        if (d < 0) count++
      }
      if (count <= n) lo = mid
      else hi = mid
    }
    return (lo + hi) / 2
  }
  return { E: grid(5, (_, n) => eigen(n)), V, diag, off, h }
}
export function quantum([B, s, n, level]) {
  const N = 256 * 2 ** level,
    { E, V, diag, off, h } = spectrum(N, B, s),
    coarse = spectrum(N / 2, B, s)
  const d = [],
    parity = n % 2 ? -1 : 1
  let a = diag.map((_, j) => Math.sin(((n + 1) * PI * (j + 1)) / N))
  // Shifted inverse iteration. Enforce parity to resolve near-degenerate pairs.
  for (let k = 0; k < 4; k++) {
    for (let i = 0; i < a.length; i++) {
      const w = i ? off / d[i - 1] : 0
      d[i] = diag[i] - E[n] + 1e-7 - w * off
      if (i) a[i] -= w * a[i - 1]
    }
    for (let i = a.length - 1; i >= 0; i--) a[i] = (a[i] - off * (a[i + 1] ?? 0)) / d[i]
    a = a.map((v, i) => v + parity * a[a.length - 1 - i])
    const norm = sqrt(h * a.reduce((sum, v) => sum + v * v, 0))
    a = a.map((v) => v / norm)
  }
  const psi = [0, ...a, 0]
  const err = sqrt(
    h * a.reduce((sum, v, j) => sum + ((diag[j] - E[n]) * v + off * (psi[j] + psi[j + 2])) ** 2, 0),
  )
  if (!Number.isFinite(err) || err > 1e-6) throw Error('solver')
  const rows = grid(N, (_, i) => [i * h - 8, psi[i] ** 2, psi[i], V[i], ...E])
  return curve(
    ['x', '|ψₙ|²', 'ψₙ', 'V(x)', 'E₀', 'E₁', 'E₂', 'E₃', 'E₄', 'E₅'],
    rows,
    [
      ['|ψₙ|²', 1],
      ['ψₙ', 2],
      ['V, E', 3, 4 + n],
    ],
    [
      ['Eₙ', E[n]],
      ['E₁ − E₀', E[1] - E[0]],
      ['|Eₙ(N) − Eₙ(N/2)|', abs(E[n] - coarse.E[n])],
      ['‖Hψ − Eψ‖₂', err],
    ],
    0,
  )
}

export const models = {
  kinetics: {
    fn: kinetics,
    params: [
      ['[A]₀', 'mM', 0.1, 20, 0.1, 5],
      ['k₁', 's⁻¹', 0.01, 3, 0.01, 0.52],
      ['k₂', 's⁻¹', 0.01, 3, 0.01, 0.16],
    ],
    formula: 'A → B → C   ·   d[B]/dt = k₁[A] − k₂[B]',
    ref: 'https://chem.libretexts.org/Bookshelves/Physical_and_Theoretical_Chemistry_Textbook_Maps/Physical_Chemistry_for_the_Biosciences_%28LibreTexts%29/09%3A_Chemical_Kinetics/9.04%3A_More_Complex_Reactions',
  },
  titration: {
    fn: titration,
    params: [
      ['pKₐ', '', 2, 12, 0.01, 4.76],
      ['C (HA)', 'M', 0.001, 0.1, 0.001, 0.05],
      ['V (HA)', 'mL', 1, 100, 0.5, 25],
      ['C (NaOH)', 'M', 0.001, 0.1, 0.001, 0.05],
    ],
    formula: '[H⁺] + [Na⁺] = [A⁻] + Kw/[H⁺]',
    ref: 'https://sites.usm.edu/electrochem/Analytical%20Chemistry/Lecture%20Notes/Applications%20of%20Excel%20in%20Anal.%20Chem..pdf#page=235',
  },
  arrhenius: {
    x: 'T (K)',
    y: 'k (s⁻¹)',
    formula: 'ln k = ln A − Eₐ / (RT)',
    ref: 'https://goldbook.iupac.org/terms/view/A00446',
    sample:
      '288,0.0121,0.0005\n293,0.0173,0.0006\n298,0.0232,0.001\n303,0.0356,0.0012\n308,0.0468,0.002\n313,0.0637,0.003\n318,0.0881,0.004\n323,0.114,0.006',
  },
  vanthoff: {
    x: 'T (K)',
    y: 'K°',
    formula: 'ln K° = ΔS°/R − ΔH°/(RT)',
    ref: 'https://chem.libretexts.org/Courses/Knox_College/Chem_321%3A_Physical_Chemistry_I/12%3A_Chemical_Equilibriium/12.05%3A_The_Van%27t_Hoff_Equation',
    sample: '280,16.7\n290,12.8\n300,9.35\n310,7.52\n320,5.76\n330,4.68\n340,3.98',
  },
  resonance: {
    fn: resonance,
    params: [
      ['m', 'kg', 0.1, 5, 0.1, 1],
      ['k', 'N/m', 1, 200, 1, 60],
      ['b', 'N·s/m', 0.05, 15, 0.05, 1.5],
      ['F₀', 'N', 0.1, 10, 0.1, 2],
    ],
    formula: 'm x″ + b x′ + k x = F₀ cos(2πft)',
    ref: 'https://phys.libretexts.org/Bookshelves/Classical_Mechanics/Graduate_Classical_Mechanics_%28Fowler%29/18%3A_Driven_Oscillator/18.02%3A_Damped_Driven_Oscillator',
  },
  quantum: {
    fn: quantum,
    params: [
      ['B', '', 0, 10, 0.1, 4],
      ['s', '', 0.25, 1.5, 0.05, 0.6],
      ['n', '', 0, 5, 1, 0],
      ['N', '', 0, 2, 1, 1],
    ],
    formula: 'H = −½ ∂²/∂x² + x²/2 + B exp(−x²/2s²)',
    ref: 'https://jduarte.physics.ucsd.edu/phys142/lectures/11_EigenvalueProblemDemo.html',
  },
  decay: {
    x: 't (s)',
    y: 'A (mm)',
    formula: 'ln A = ln A₀ − t / τ',
    ref: 'https://hedberg.ccnysites.cuny.edu/viewers/slides.php?course=introphysics&l=cal&topic=oscillations',
    sample: '0,5.05\n0.5,3.82\n1,3.11\n1.5,2.3\n2,1.86\n2.5,1.46\n3,1.09\n3.5,0.88\n4,0.66',
  },
  diffusion: {
    params: [['d', '', 1, 3, 1, 2]],
    x: 't (s)',
    y: 'MSD (μm²)',
    formula: 'MSD = 2dDt + c',
    ref: 'https://prancer.physics.louisville.edu/modules/random_walks/index.html',
    sample:
      '0.1,0.28,0.03\n0.2,0.46,0.04\n0.4,0.91,0.06\n0.6,1.19,0.09\n0.8,1.7,0.12\n1,1.95,0.15\n1.2,2.48,0.16',
  },
}
export const ids = Object.keys(models)
export function parse(text, validate) {
  if (text.length > 100000) throw Error('size')
  const rows = []
  let header = false
  const lines = text.split(/\r?\n/)
  for (const [i, line] of lines.entries()) {
    if (!line.trim()) continue
    const str = line.trim(),
      cells = str.split(/\s*[,;\t]\s*| +/).map((x) => x.trim())
    if (rows.length === 0 && /^(T|time|temperature|t_s|t_k|x)(\s|,|;|$)/i.test(str) && !header) {
      header = true
      continue
    }
    if (
      cells.length < 2 ||
      cells.length > 3 ||
      (rows.length && rows[0].length !== cells.length) ||
      cells.some(
        (x) =>
          !/^[-+]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(x) ||
          (+x === 0 && /[1-9]/.test(x.split(/e/i)[0])) ||
          abs(+x) > 1e30 ||
          (+x !== 0 && abs(+x) < 1e-30),
      ) ||
      (cells.length === 3 && +cells[2] <= 0)
    )
      throw Error('row:' + (i + 1))
    const row = cells.map(Number)
    if (validate && !validate(row)) throw Error('domain:' + (i + 1))
    rows.push(row)
  }
  if (rows.length < 3 || rows.length > 2000) throw Error('size')
  return rows
}

export function fit(id, text, [dim]) {
  const model = models[id],
    thermal = id === 'arrhenius' || id === 'vanthoff',
    linear = id === 'diffusion'
  const raw = parse(text, ([x, y]) => (thermal ? x > 0 : x >= 0) && (linear ? y >= 0 : y > 0)),
    weighted = raw[0].length === 3,
    n = raw.length
  const data = raw
    .map(([x, y, s], i) => {
      return {
        x: thermal ? 1000 / x : x,
        y: linear ? y : log(y),
        s: weighted ? (linear ? s : s / y) : 1,
        raw: raw[i],
        index: i + 1,
      }
    })
    .sort((a, b) => a.x - b.x)
  const sum = (fn) => data.reduce((a, p) => a + fn(p), 0)
  const sw = sum((p) => 1 / p.s ** 2),
    mean = (fn) => sum((p) => fn(p) / p.s ** 2) / sw
  const mx = mean((p) => p.x),
    my = mean((p) => p.y)
  const xx = sum((p) => ((p.x - mx) / p.s) ** 2)
  if (!(xx > sw * (1e-12 * Math.max(abs(mx), 1e-20)) ** 2)) throw Error('rank')
  const slope = sum((p) => ((p.x - mx) * (p.y - my)) / p.s ** 2) / xx,
    intercept = my - slope * mx
  const predict = (x) => my + slope * (x - mx)
  const sse = sum((p) => ((p.y - predict(p.x)) / p.s) ** 2),
    sst = sum((p) => ((p.y - my) / p.s) ** 2)
  const scale = weighted ? 1 : sqrt(sse / (n - 2))
  const se = (x) => scale * sqrt(1 / sw + (x - mx) ** 2 / xx),
    sm = scale / sqrt(xx)
  const coeff = thermal ? -R : linear ? 1 / (2 * dim) : -1
  const name = { arrhenius: 'Eₐ', vanthoff: 'ΔH°', decay: '1 / τ', diffusion: 'D' }[id]
  const unit = thermal ? 'kJ/mol' : linear ? 'μm²/s' : 's⁻¹'
  const c = id === 'vanthoff' ? R : 1
  const metrics = [
    [name, slope * coeff, unit, sm * abs(coeff)],
    [
      { arrhenius: 'ln A', vanthoff: 'ΔS°', decay: 'ln A₀', diffusion: 'c' }[id],
      intercept * c,
      id === 'vanthoff' ? 'J/(mol·K)' : linear ? 'μm²' : '',
      se(0) * c,
    ],
    [
      weighted ? 'R² (w)' : 'R²',
      sst > 0 && !data.every((p) => p.y === data[0].y) ? 1 - sse / sst : null,
    ],
    [weighted ? 'χ² / (N − 2)' : 'sᵣ', weighted ? sse / (n - 2) : scale],
  ]
  const X = thermal ? '1000 K / T' : model.x,
    Y = linear ? model.y : 'ln ' + model.y.split(' ')[0]
  const head = [
    X,
    Y,
    'ŷ',
    'y − ŷ',
    'SE (ŷ)',
    ...(weighted ? ['σ (y fit)'] : []),
    ...(thermal ? [model.x] : []),
    ...(!linear ? [model.y] : []),
    ...(weighted && !linear ? ['σ (raw)'] : []),
  ]
  head.push('i', 'hᵢ', 'rᵢ / (1 − hᵢ)')
  const rows = data.map((p) => {
    const leverage = Math.min(1, (1 / sw + (p.x - mx) ** 2 / xx) / p.s ** 2)
    const loo = 1 - leverage > 1e-10 ? (p.y - predict(p.x)) / (1 - leverage) : null
    return [
      p.x,
      p.y,
      predict(p.x),
      p.y - predict(p.x),
      se(p.x),
      ...(weighted ? [p.s] : []),
      ...(thermal ? [p.raw[0]] : []),
      ...(!linear ? [p.raw[1]] : []),
      ...(weighted && !linear ? [p.raw[2]] : []),
      p.index,
      leverage,
      loo,
    ]
  })
  const band = grid(120, (t) => {
    let x = data[0].x + t * (data.at(-1).x - data[0].x)
    return [x, predict(x) - se(x), predict(x) + se(x)]
  })
  if (
    !rows
      .flat()
      .filter((x) => x !== null)
      .concat(
        band.flat(),
        metrics.flat().filter((x) => typeof x === 'number'),
      )
      .every(Number.isFinite)
  )
    throw Error('rank')
  return {
    ...curve(
      head,
      rows,
      [
        [Y, 1, 2],
        ['y − ŷ', 3],
        ['hᵢ', head.length - 2],
      ],
      metrics,
      mx,
    ),
    weighted,
    band,
    regression: {
      slope,
      intercept,
      slopeSE: sm,
      interceptSE: se(0),
      covariance: -mx * sm ** 2,
      df: n - 2,
    },
    warning:
      (linear || id === 'decay') && slope * coeff <= 0
        ? 'sign'
        : weighted && !linear && data.some((p) => p.s > 0.1)
          ? 'sigma'
          : '',
  }
}
