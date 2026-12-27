// Each notebook receives its own reproducible simulation settings.
// Random scatter is illustrative, not measured laboratory uncertainty.
import { kinetics, titration, resonance, quantum, fit, models } from './science.js'
import { fmt } from './chart.js'
const R = 8.31446261815324
const round = (x) => +x.toPrecision(7)
const range = (a, h, n = 6) => Array.from({ length: n }, (_, i) => round(a + i * h))
export const courses = [
  'pendulum',
  'dilution',
  'ohm',
  'gas',
  'resonance',
  'titration',
  'decay',
  'kinetics',
  'diffusion',
  'arrhenius',
  'quantum',
  'vanthoff',
]
export const grade = (i) => (i < 4 ? '7–9' : i < 10 ? '9–11' : '11–12+')
export function plan(id, seed) {
  let v = seed >>> 0
  const rand = () => {
    v = (Math.imul(1664525, v) + 1013904223) >>> 0
    return v / 4294967296
  }
  const int = (a, b) => a + Math.floor(rand() * (b - a + 1))
  const out = (x, y, axis, control, formula, calc, question, scatter = 0) => ({
    x,
    y,
    axis,
    control,
    formula,
    calc,
    question,
    scatter,
  })
  let p
  switch (id) {
    case 'pendulum': {
      const g = int(960, 999) / 100
      p = out(
        'L (m)',
        '10T (s)',
        range(int(50, 70) / 100, 0.2),
        'θ₀ = 5° · m = 0.1 kg · g = ?',
        'g ≈ 4π²L / T²',
        (L) => 20 * Math.PI * Math.sqrt(L / g),
        [
          'g',
          'm/s²',
          (rows) =>
            rows.reduce((s, [x, y]) => s + (4 * Math.PI ** 2 * x) / (y / 10) ** 2, 0) / rows.length,
        ],
        0.004,
      )
      break
    }
    case 'ohm': {
      const r = int(50, 220)
      p = out(
        'U (V)',
        'I (mA)',
        range(int(5, 15) / 10, 1),
        'R = ? · 20 °C',
        'R = 1000 U / I (mA)',
        (u) => (1000 * u) / r,
        ['R', 'Ω', (rows) => rows.reduce((s, [x, y]) => s + (1000 * x) / y, 0) / rows.length],
        0.008,
      )
      break
    }
    case 'dilution': {
      const c = int(15, 80) / 100,
        v = int(5, 12) * 10
      p = out(
        'V H₂O (mL)',
        'C (mol/L)',
        range(0, v / 2),
        'C₀ = ' + c + ' M · V₀ = ' + v + ' mL',
        'C = C₀V₀ / (V₀ + V H₂O)',
        (x) => (c * v) / (v + x),
        ['n', 'mmol', (rows) => rows.reduce((s, [x, y]) => s + (v + x) * y, 0) / rows.length],
        0.005,
      )
      break
    }
    case 'gas': {
      const t = int(280, 340),
        n = int(5, 15) / 10
      p = out(
        'V (L)',
        'P (kPa)',
        range(int(8, 16), 4),
        'n = ' + n + ' mol · T = ' + t + ' K',
        'PV = nRT',
        (x) => (n * R * t) / x,
        ['PV', 'kPa·L', (rows) => rows.reduce((s, [x, y]) => s + x * y, 0) / rows.length],
        0.004,
      )
      break
    }
    case 'titration': {
      const c = int(2, 9) / 100,
        va = int(15, 35),
        pk = int(360, 600) / 100
      p = out(
        'C NaOH (M)',
        'Vₑ (mL)',
        range(0.02, 0.015),
        'V HA = ' + va + ' mL · pKₐ = ' + pk + ' · 25 °C',
        'CₐVₐ = CᵦVₑ',
        (cb) => titration([pk, c, va, cb]).metrics[0][1],
        ['C HA', 'mol/L', (rows) => rows.reduce((s, [x, y]) => s + (x * y) / va, 0) / rows.length],
      )
      break
    }
    case 'kinetics': {
      const c = int(30, 90) / 10,
        k = int(20, 80) / 100
      p = out(
        'k₂ (s⁻¹)',
        'Bₘₐₓ (mM)',
        range(0.1, 0.2),
        'A₀ = ' + c + ' mM · k₁ = ' + k + ' s⁻¹ · B₀ = C₀ = 0',
        'A → B → C',
        (k2) => kinetics([c, k, k2]).metrics[1][1],
        ['100 Bₘₐₓ / A₀ · k₂ = 0.1 s⁻¹', '%', (rows) => (100 * rows[0][1]) / c],
      )
      break
    }
    case 'resonance': {
      const m = int(7, 18) / 10,
        k = int(35, 75)
      p = out(
        'b (N·s/m)',
        'fₚ (Hz)',
        range(0.5, 1),
        'm = ' + m + ' kg · k = ' + k + ' N/m · F₀ = 2 N',
        'fₚ = √(k/m − b²/(2m²)) / (2π)',
        (b) => resonance([m, k, b, 2]).metrics[1][1],
        ['Δf = fₚ₁ − fₚ₆', 'Hz', (rows) => rows[0][1] - rows.at(-1)[1]],
      )
      break
    }
    case 'quantum': {
      const s = int(8, 18) / 20
      p = out(
        'B',
        'E₁ − E₀',
        range(0, 1),
        's = ' + s + ' · N = 512 · ℏ = m = ω = 1',
        'V = x²/2 + B exp(−x²/(2s²))',
        (b) => quantum([b, s, 0, 1]).metrics[1][1],
        ['ΔE(B=0) / ΔE(B=5)', '×', (rows) => rows[0][1] / rows.at(-1)[1]],
      )
      break
    }
    case 'arrhenius':
    case 'vanthoff':
    case 'diffusion':
    case 'decay': {
      const thermal = ['arrhenius', 'vanthoff'].includes(id),
        model = models[id]
      const rate = int(35, 65) / 100,
        energy = id === 'arrhenius' ? int(400, 560) / 10 : -int(120, 270) / 10
      const f = (x) =>
        thermal
          ? Math.exp(
              (id === 'arrhenius' ? Math.log(0.03) : Math.log(8)) -
                ((energy * 1000) / R) * (1 / x - 1 / 300),
            )
          : id === 'decay'
            ? 5 * Math.exp(-rate * x)
            : 4 * rate * x + 0.08
      const q = {
        arrhenius: ['Eₐ', 'kJ/mol'],
        vanthoff: ['ΔH°', 'kJ/mol'],
        decay: ['1/τ', 's⁻¹'],
        diffusion: ['D', 'μm²/s'],
      }[id]
      p = out(
        model.x,
        model.y,
        thermal ? range(int(278, 292), 6, 8) : range(0.1, id === 'decay' ? 0.5 : 0.2, 8),
        {
          arrhenius: 'A, Eₐ = const',
          vanthoff: 'ΔH°, ΔS° = const',
          diffusion: 'd = 2 · c = const',
          decay: 'A₀ = 5 mm',
        }[id],
        model.formula,
        f,
        [...q, (rows) => regress(id, rows).metrics[0][1]],
        0.04,
      )
      p.fit = true
      break
    }
    default:
      throw Error('Unknown lab')
  }
  const rows = p.axis.map((x) => {
    const y = p.calc(x)
    const values = p.scatter
      ? Array.from({ length: 3 }, () => round(y * (1 + p.scatter * (2 * rand() - 1))))
      : [round(y)]
    const mean = values.reduce((s, v) => s + v, 0) / values.length
    const sd =
      values.length > 1
        ? Math.sqrt(values.reduce((s, v) => s + (v - mean) ** 2, 0) / (values.length - 1))
        : null
    return [x, mean, sd, ...values]
  })
  return { ...p, rows, target: p.question[2](rows) }
}
export const regress = (id, rows) => fit(id, rows.map(([x, y]) => x + ',' + y).join('\n'), [2])
export const tableHeads = (p) =>
  p.scatter ? [p.x, '1', '2', '3', 'x̄ · ' + p.y, 's · ' + p.y] : [p.x, p.y]
export const tableRow = ([x, mean, sd, ...raw]) => (sd === null ? [x, mean] : [x, ...raw, mean, sd])
export const displayRow = (r) => tableRow(r).map((x) => fmt(x, 7))
export const lessonTexts = {
  // Title, question, hypothesis, analysis procedure, limitation and improvement.
  pendulum: [
    [
      'Mayatnik bilan g ni topish',
      'Ip uzunligi 10 ta to‘liq tebranish vaqtiga qanday ta’sir qiladi?',
      'Uzunlik to‘rt baravar oshsa, davr ikki baravar ortishi kerak.',
      'Har uzunlik uchun o‘rtacha vaqtni 10 ga bo‘ling. Har bir T dan g ni hisoblang va oltita g ning o‘rtachasini oling.',
      'Kichik burchak modeli katta amplitudada davrni kam baholaydi. 5° va 35° natijalarini erkin tajribada solishtiring.',
    ],
    [
      'Gravity from a pendulum',
      'How does length affect the time for ten full oscillations?',
      'Quadrupling length should double the period.',
      'Divide each mean time by 10. Calculate g at every length, then average the six estimates.',
      'The small-angle model underestimates the period at large amplitudes. Compare 5° and 35° in the free lab.',
    ],
  ],
  dilution: [
    [
      'Suyultirish va modda miqdori',
      'Suv qo‘shilsa, eritmaning konsentratsiyasi va erigan modda miqdori qanday o‘zgaradi?',
      'Umumiy hajm ikki baravar oshsa, konsentratsiya yarmiga tushadi, n saqlanadi.',
      'Har qator uchun o‘rtacha C ni umumiy hajmga (mL) ko‘paytiring. Natija mmol da chiqadi. Oltita n ni o‘rtachalang.',
      'Model hajmlarni qo‘shadi. Haqiqiy aralashmada hajm o‘zgarishi mumkin. Yakuniy hajmni mustaqil o‘lchash kerak.',
    ],
    [
      'Dilution and solute amount',
      'How do added water and total volume affect concentration and solute amount?',
      'Doubling total volume should halve concentration while preserving n.',
      'Multiply each mean C by total volume in mL to get mmol. Average the six n values.',
      'Volumes are additive in this model. Measure final volume independently to detect contraction in real mixtures.',
    ],
  ],
  ohm: [
    [
      'Noma’lum qarshilik',
      'Kuchlanish ortganda doimiy rezistordagi tok qanday o‘zgaradi?',
      'Harorat o‘zgarmasa, kuchlanish ikki baravar oshganda tok ikki baravar ortadi.',
      'Har qatorda R = 1000U / I ni hisoblang. I uchun mA dagi o‘rtachani ishlating. Oltita R ni o‘rtachalang.',
      'Rezistor qizishi qarshilikni o‘zgartirishi mumkin. Haroratni qayd etib, past va yuqori kuchlanishlarni solishtiring.',
    ],
    [
      'Unknown resistance',
      'How does current through a fixed resistor depend on voltage?',
      'At constant temperature, doubling voltage should double current.',
      'Use mean current in mA to compute R = 1000U / I in each row. Average the six resistances.',
      'Heating can change resistance. Monitor temperature and compare low and high voltages.',
    ],
  ],
  gas: [
    [
      'Boyl qonuni',
      'Gaz hajmi ortganda bosim qanday o‘zgaradi?',
      'Harorat va gaz miqdori bir xil bo‘lsa, PV o‘zgarmaydi.',
      'Har hajmni o‘sha qatordagi o‘rtacha bosimga ko‘paytiring. Oltita PV natijasini o‘rtachalang va nRT bilan solishtiring. R = 8.31446 kPa·L/(mol·K).',
      'Tez siqish gazni isitishi mumkin. Harorat barqarorlashgandan keyingina natijani oling.',
    ],
    [
      'Boyle’s law',
      'How does pressure respond to increasing gas volume?',
      'With fixed temperature and amount, PV should stay constant.',
      'Multiply each volume by its mean pressure. Average six PV values and compare with nRT. R = 8.31446 kPa·L/(mol·K).',
      'Rapid compression can warm the gas. Wait for stable temperature before taking a reading.',
    ],
  ],
  resonance: [
    [
      'Rezonans cho‘qqisi',
      'Qarshilik koeffitsiyenti ortsa, amplituda cho‘qqisi qaysi chastotaga siljiydi?',
      'Kuchliroq so‘nish cho‘qqini past chastotaga suradi.',
      'Birinchi va oxirgi fₚ farqini toping. Nega fₚ erkin tebranish chastotasidan farq qilishini tushuntiring.',
      'Faqat turg‘un rejim modellashtirilgan. O‘tkinchi tebranishlar so‘nguncha kutib, cho‘qqi yaqinida chastota qadamini kichraytiring.',
    ],
    [
      'Resonance peak',
      'How does damping shift the frequency of peak displacement?',
      'More damping should lower the peak frequency.',
      'Subtract the final peak frequency from the first. Explain why it differs from the undamped natural frequency.',
      'Only steady state is modelled. Let transients decay and reduce frequency spacing near the peak.',
    ],
  ],
  titration: [
    [
      'Titrlash orqali konsentratsiya',
      'Ishqor konsentratsiyasi ekvivalentlik hajmiga qanday ta’sir qiladi?',
      'Bir protonli kislota uchun kuchli asos konsentratsiyasi ikki baravar oshsa, kerakli hajm yarmiga kamayadi.',
      'Har qatorda Cₐ = CᵦVₑ / Vₐ dan foydalaning. Oltita bahoni o‘rtachalang. Ekvivalentlik nega doim pH 7 emasligini izohlang.',
      'Model ekvivalentlik nuqtasini aniq biladi. Amalda indikator rangi boshqa joyda o‘zgarishi mumkin. pH egri chizig‘ini solishtiring.',
    ],
    [
      'Titration of an unknown acid',
      'How does base concentration affect equivalence volume?',
      'For a monoprotic acid, doubling strong base concentration should halve the volume required.',
      'Compute Cₐ = CᵦVₑ / Vₐ for each row and average six estimates. Explain why equivalence need not occur at pH 7.',
      'The model locates equivalence exactly. A colour endpoint can differ. Compare it with the pH curve.',
    ],
  ],
  decay: [
    [
      'So‘nish tezligi',
      'Vaqt o‘tishi bilan tebranish amplitudasi qanday kamayadi?',
      'Eksponensial so‘nishda ln A vaqt bilan chiziqli kamayadi.',
      'ln A ning t ga bog‘liqligini moslang. Qiyalik ishorasini almashtirib 1/τ ni toping. Qoldiqlarda egri shakl bormi?',
      'Doimiy fon kichik amplitudalarni yuqori ko‘rsatadi. Fonni alohida o‘lchab ayiring.',
    ],
    [
      'Decay rate',
      'How does oscillation amplitude decrease over time?',
      'For exponential decay, ln A decreases linearly with time.',
      'Fit ln A against t. Negate the slope to get 1/τ. Inspect residuals for curvature.',
      'A constant background inflates small peaks. Measure and subtract the background independently.',
    ],
  ],
  kinetics: [
    [
      'Oraliq mahsulot',
      'B tezroq sarflansa, uning eng katta konsentratsiyasi qanday o‘zgaradi?',
      'k₂ ortsa, B ning eng katta konsentratsiyasi kamayadi.',
      'Birinchi qatordagi Bₘₐₓ ni boshlang‘ich A ga bo‘lib, 100 ga ko‘paytiring. Oxirgi qator bilan solishtiring.',
      'Model yon reaksiyalarni hisobga olmaydi. A, B va C yig‘indisini vaqt bo‘yicha tekshiring.',
    ],
    [
      'Intermediate yield',
      'How does faster consumption of B affect its peak concentration?',
      'Raising k₂ should lower the maximum concentration of B.',
      'Divide the first B peak by initial A and multiply by 100. Compare with the final row.',
      'The model omits side reactions. Check the sum of A, B and C over time.',
    ],
  ],
  diffusion: [
    [
      'Zarracha diffuziyasi',
      'Ikki o‘lchamda o‘rtacha kvadratik siljish vaqtga qanday bog‘liq?',
      'Normal diffuziyada MSD vaqtga chiziqli bog‘liq.',
      'MSD ning vaqtga nisbatan qiyaligini 4 ga bo‘ling. Kesishma nega noldan farq qilishi mumkin?',
      'Bir trayektoriyadan olingan oraliqlar bog‘liq bo‘lishi mumkin. Mustaqil zarrachalar guruhlarini solishtiring.',
    ],
    [
      'Particle diffusion',
      'How does mean squared displacement depend on time in two dimensions?',
      'For normal diffusion MSD should be linear in time.',
      'Divide the slope of MSD against time by four. Explain a possible nonzero intercept.',
      'Overlapping observations may be correlated. Compare independent particle ensembles.',
    ],
  ],
  arrhenius: [
    [
      'Aktivlanish energiyasi',
      'Harorat birinchi tartibli reaksiya tezlik konstantasiga qanday ta’sir qiladi?',
      'Musbat Eₐ uchun harorat ortganda k ortadi.',
      'ln k ni 1000 K/T ga nisbatan moslang. Qiyalikni −8.31446 ga ko‘paytiring, natija kJ/mol da. Chekka nuqtalardagi qoldiqlarni tekshiring.',
      'Harorat xatosi hisobga olinmagan. Haroratni tekshirib, eng past va eng yuqori nuqtalarni qayta o‘lchang.',
    ],
    [
      'Activation energy',
      'How does temperature affect a first-order rate constant?',
      'For positive Eₐ, k should increase with temperature.',
      'Fit ln k against 1000 K/T. Multiply the slope by −8.31446 for kJ/mol. Inspect residuals at the endpoints.',
      'Temperature error is absent. Calibrate temperature and repeat the two endpoints.',
    ],
  ],
  quantum: [
    [
      'Kvant sathlari',
      'Gauss to‘sig‘i balandlashsa, eng past ikki energiya sathi orasidagi farq qanday o‘zgaradi?',
      'To‘siq balandlashganda sathlar bir-biriga yaqinlashadi.',
      'B = 0 dagi farqni B = 5 dagi farqqa bo‘ling. B = 0 natijasini nazariy 1 bilan solishtiring.',
      'To‘r xatosi kichik farqlarni yashirishi mumkin. Tadqiqot rejimida N = 256, 512 va 1024 ni solishtiring.',
    ],
    [
      'Quantum energy levels',
      'How does a higher Gaussian barrier affect the lowest energy gap?',
      'The lowest levels should approach one another as the barrier rises.',
      'Divide the gap at B = 0 by the gap at B = 5. Compare the zero-barrier result with the exact value of 1.',
      'Grid error may obscure small gaps. Compare N = 256, 512 and 1024 in Research.',
    ],
  ],
  vanthoff: [
    [
      'Muvozanat entalpiyasi',
      'Harorat o‘zgarsa, muvozanat konstantasi qanday o‘zgaradi?',
      'Ekzotermik reaksiyada harorat ortganda K° kamayadi.',
      'ln K° ni 1000 K/T ga nisbatan moslang. Qiyalikni −8.31446 ga ko‘paytirib, ΔH° ni kJ/mol da oling. Ishora nimani bildiradi?',
      'Doimiy entalpiya taxmin qilingan. Harorat oralig‘ining ikki yarmi uchun alohida qiyaliklarni solishtiring.',
    ],
    [
      'Enthalpy of equilibrium',
      'How does temperature affect the equilibrium constant?',
      'K° should decrease with temperature for an exothermic reaction.',
      'Fit ln K° against 1000 K/T. Multiply the slope by −8.31446 for ΔH° in kJ/mol. Interpret its sign.',
      'Enthalpy is assumed constant. Compare separate slopes in the two halves of the temperature range.',
    ],
  ],
}
