import { ids } from './science.js'
const codes = ['en', 'uz', 'ru', 'es', 'de', 'fr', 'tr', 'zh', 'ar', 'hi']
const copy = `Research|Tadqiqot|Исследование|Investigación|Forschung|Recherche|Araştırma|研究|بحث|अनुसंधान
Sequential kinetics|Ketma-ket reaksiyalar|Последовательные реакции|Cinética consecutiva|Folgereaktionen|Réactions successives|Ardışık tepkimeler|连续反应|التفاعلات المتتابعة|क्रमिक अभिक्रियाएँ
Weak acid titration|Kuchsiz kislotani titrlash|Титрование слабой кислоты|Valoración de ácido débil|Titration schwacher Säuren|Titrage d’un acide faible|Zayıf asit titrasyonu|弱酸滴定|معايرة حمض ضعيف|दुर्बल अम्ल अनुमापन
Arrhenius|Arrhenius|Аррениус|Arrhenius|Arrhenius|Arrhenius|Arrhenius|阿伦尼乌斯|أرهينيوس|आरेनियस
Van ’t Hoff|Van ’t Hoff|Вант-Гофф|Van ’t Hoff|Van ’t Hoff|Van ’t Hoff|Van ’t Hoff|范特霍夫|فانت هوف|वांट हॉफ
Driven resonance|Majburiy tebranishlar|Вынужденные колебания|Resonancia forzada|Erzwungene Schwingung|Résonance forcée|Zorlanmış salınım|受迫振动|الاهتزاز القسري|प्रणोदित दोलन
Quantum well|Kvant potensial chuquri|Квантовая яма|Pozo cuántico|Quantentopf|Puits quantique|Kuantum kuyusu|量子阱|بئر كمومي|क्वांटम कूप
Ring-down|Tebranishning so‘nishi|Затухание|Amortiguamiento|Abklingen|Amortissement|Sönüm|振动衰减|اضمحلال السعة|क्षय
Diffusion|Diffuziya|Диффузия|Difusión|Diffusion|Diffusion|Difüzyon|扩散|الانتشار|विसरण
Model|Model|Модель|Modelo|Modell|Modèle|Model|模型|نموذج|मॉडल
Fit data|Ma’lumotlarni moslash|Аппроксимация|Ajustar datos|Anpassung|Ajustement|Veri uydurma|拟合数据|ملاءمة البيانات|डेटा फ़िट
Synthetic data|Sun’iy ma’lumotlar|Модельные данные|Datos simulados|Simulierte Daten|Données simulées|Sentetik veri|模拟数据|بيانات محاكاة|कृत्रिम डेटा
Input data|Kiritilgan ma’lumotlar|Входные данные|Datos de entrada|Eingabedaten|Données saisies|Giriş verileri|输入数据|البيانات المدخلة|इनपुट डेटा
Residuals|Qoldiqlar|Остатки|Residuos|Residuen|Résidus|Artıklar|残差|البواقي|अवशेष
Method & limits|Usul va cheklovlar|Метод и ограничения|Método y límites|Methode und Grenzen|Méthode et limites|Yöntem ve sınırlar|方法与限制|الطريقة والحدود|विधि और सीमाएँ
Reference|Manba|Источник|Fuente|Quelle|Source|Kaynak|参考资料|المرجع|संदर्भ
Data table|Qiymatlar jadvali|Таблица данных|Tabla de datos|Datentabelle|Tableau|Veri tablosu|数据表|جدول البيانات|डेटा तालिका
Pin curve|Egri chiziqni saqlab turish|Закрепить кривую|Fijar curva|Kurve fixieren|Épingler la courbe|Eğriyi sabitle|固定曲线|تثبيت المنحنى|वक्र पिन करें
Baseline|Avvalgi natija|Исходная кривая|Referencia|Referenz|Référence|Referans|基准|المرجع|आधार
Invalid row|Xato qator|Ошибка в строке|Fila no válida|Ungültige Zeile|Ligne invalide|Geçersiz satır|无效行|صف غير صالح|अमान्य पंक्ति
Use distinct x values|Turli x qiymatlarini kiriting|Нужны разные x|Usa distintos valores de x|Unterschiedliche x nötig|Variez les x|Farklı x değerleri girin|请使用不同的 x 值|أدخل قيم x مختلفة|अलग x मान दें
3–2000 rows|3–2000 qator|3–2000 строк|3–2000 filas|3–2000 Zeilen|3–2000 lignes|3–2000 satır|3–2000 行|٣–٢٠٠٠ صف|3–2000 पंक्तियाँ
Incompatible slope|Qiyalik modelga mos emas|Наклон не соответствует модели|Pendiente incompatible|Unpassende Steigung|Pente incompatible|Uyumsuz eğim|斜率不符合模型|ميل غير متوافق|असंगत ढाल
Optional|Ixtiyoriy|Необязательно|Opcional|Optional|Facultatif|İsteğe bağlı|可选|اختياري|वैकल्पिक
Storage full|Xotira to‘ldi|Память заполнена|Almacenamiento lleno|Speicher voll|Stockage plein|Depolama dolu|存储已满|التخزين ممتلئ|संग्रहण भर गया`
  .split('\n')
  .map((row) => row.split('|'))
const keys = [
  'research',
  ...ids,
  'model',
  'fit',
  'sample',
  'input',
  'residual',
  'method',
  'ref',
  'table',
  'pin',
  'baseline',
  'row',
  'rank',
  'size',
  'sign',
  'optional',
  'storage',
]
const info = {
  leverage: [
    'hᵢ measures how strongly each observation determines its own fitted value. The final column gives its leave-one-out residual. A dash means the remaining fit is singular or numerically unstable.',
    'hᵢ har bir nuqta o‘zining hisoblangan qiymatiga qanchalik ta’sir qilishini ko‘rsatadi. Oxirgi ustunda shu nuqta chiqarib tashlangandagi bashorat xatosi beriladi. Hisob beqaror bo‘lsa, chiziqcha chiqadi.',
    'hᵢ показывает влияние наблюдения на его расчётное значение. Последний столбец содержит ошибку прогноза без этой точки. Прочерк означает неустойчивый расчёт.',
    'hᵢ mide el apalancamiento. Última columna, error al omitir el punto. Un guion indica inestabilidad.',
    'hᵢ ist der Hebelwert. Letzte Spalte zeigt den Fehler bei Auslassen des Punkts. Strich bei instabiler Schätzung.',
    'hᵢ mesure le levier. La dernière colonne donne l’erreur en omettant ce point. Un tiret indique une instabilité.',
    'hᵢ kaldıraç değeridir. Son sütun ilgili nokta dışarıda bırakıldığındaki hatayı gösterir. Çizgi kararsız sonuç demektir.',
    'hᵢ 为杠杆值。最后一列为留一法预测残差。短横线表示计算不稳定。',
    'hᵢ قيمة الرافعة. يعرض العمود الأخير خطأ التنبؤ عند حذف النقطة. الشرطة تعني عدم الاستقرار.',
    'hᵢ लीवरेज है। अंतिम स्तंभ में उस बिंदु को हटाकर प्राप्त भविष्यवाणी त्रुटि है। डैश अस्थिर गणना दर्शाता है।',
  ],
  kinetics: [
    'Two irreversible first-order steps in a closed, well-mixed system at constant volume. B₀ = C₀ = 0. Try k₁ = k₂ to see the limit [B] = [A]₀kt exp(−kt).',
    'Hajmi o‘zgarmaydigan, bir jinsli yopiq tizimda ikki qaytmas, birinchi tartibli bosqich. B₀ = C₀ = 0. k₁ = k₂ bo‘lganda [B] = [A]₀kt exp(−kt).',
    'Две необратимые реакции первого порядка в замкнутой однородной системе постоянного объёма. B₀ = C₀ = 0. При k₁ = k₂ получаем [B] = [A]₀kt exp(−kt).',
    'Dos etapas irreversibles de primer orden a volumen constante. Mezcla homogénea, B₀ = C₀ = 0.',
    'Zwei irreversible Schritte erster Ordnung bei konstantem Volumen. Homogene Mischung, B₀ = C₀ = 0.',
    'Deux étapes irréversibles du premier ordre à volume constant. Mélange homogène, B₀ = C₀ = 0.',
    'Sabit hacimde iki tersinmez birinci dereceden adım. Homojen karışım, B₀ = C₀ = 0.',
    '恒容、均匀混合体系中的两步不可逆一级反应。B₀ = C₀ = 0。',
    'خطوتان غير عكوستين من الرتبة الأولى عند حجم ثابت وفي مزيج متجانس. B₀ = C₀ = 0.',
    'स्थिर आयतन और समांगी मिश्रण में दो अपरिवर्तनीय प्रथम कोटि चरण। B₀ = C₀ = 0.',
  ],
  titration: [
    'Monoprotic HA and strong base at 25 °C. Solve the charge balance by bisection, with dilution and water autoionization. Ideal activities, additive volumes. Compare pH at half equivalence with pKₐ.',
    '25 °C da bir protonli HA va kuchli asos. Suyulish va suv ionlanishini hisobga olib, zaryad balansi oraliqni teng ikkiga bo‘lish orqali yechiladi. Ideal eritma, hajmlar qo‘shiladi. Yarim ekvivalentlikdagi pH ni pKₐ bilan solishtiring.',
    'Одноосновная кислота и сильное основание при 25 °C. Баланс зарядов решён бисекцией с учётом разбавления и ионизации воды. Идеальный раствор, объёмы аддитивны.',
    'HA monoprótico y base fuerte a 25 °C. Balance de carga por bisección, dilución y autoionización del agua. Disolución ideal.',
    'Einprotonige Säure und starke Base bei 25 °C. Ladungsbilanz durch Bisektion mit Verdünnung und Autoprotolyse. Ideale Lösung.',
    'Acide monoprotique et base forte à 25 °C. Bilan de charge par dichotomie avec dilution et autoprotolyse. Solution idéale.',
    '25 °C’de tek protonlu asit ve kuvvetli baz. İdeal çözeltide yük dengesi, seyreltme ve suyun iyonlaşması hesaba katılır.',
    '25 °C 下用强碱滴定一元酸。用二分法求解电荷平衡，考虑稀释和水的自电离。假设理想溶液。',
    'حمض أحادي البروتون وقاعدة قوية عند 25 °C. توازن الشحنة بالتنصيف مع التخفيف وتأين الماء في محلول مثالي.',
    '25 °C पर एकप्रोटिक अम्ल और प्रबल क्षार। आदर्श विलयन में तनुकरण और जल के स्वआयनीकरण सहित आवेश संतुलन का द्विभाजन से हल।',
  ],
  arrhenius: [
    'First-order k in s⁻¹. A and Eₐ are constant over the selected temperature range. Curvature in the residuals can indicate a change of regime.',
    'Birinchi tartibli reaksiya uchun k birligi s⁻¹. Tanlangan harorat oralig‘ida A va Eₐ o‘zgarmas. Qoldiqlardagi egri shakl model chegarasini ko‘rsatishi mumkin.',
    'k первого порядка в с⁻¹. A и Eₐ постоянны в выбранном диапазоне температур. Проверьте кривизну остатков.',
    'k de primer orden en s⁻¹. A y Eₐ constantes en el intervalo de temperatura.',
    'k erster Ordnung in s⁻¹. A und Eₐ im Temperaturbereich konstant.',
    'k du premier ordre en s⁻¹. A et Eₐ constants sur la plage thermique.',
    'Birinci derece k için birim s⁻¹. Sıcaklık aralığında A ve Eₐ sabittir.',
    '一级速率常数 k 的单位为 s⁻¹。假设温度范围内 A 和 Eₐ 不变。',
    'ثابت سرعة من الرتبة الأولى بوحدة s⁻¹. نفترض ثبات A و Eₐ في المجال الحراري.',
    'प्रथम कोटि का k, s⁻¹ में। तापमान सीमा में A और Eₐ स्थिर हैं।',
  ],
  vanthoff: [
    'Use dimensionless equilibrium constants with consistent standard states. Assumes constant standard enthalpy and entropy across the temperature range.',
    'Bir xil standart holatlarga tegishli o‘lchovsiz muvozanat konstantalarini kiriting. Harorat oralig‘ida standart entalpiya va entropiya o‘zgarmas deb olinadi.',
    'Безразмерные константы равновесия, единые стандартные состояния. Стандартная энтальпия и энтропия приняты постоянными.',
    'K° adimensional con estados estándar coherentes. ΔH° y ΔS° constantes.',
    'Dimensionsloses K° bei einheitlichen Standardzuständen. ΔH° und ΔS° konstant.',
    'K° sans dimension, mêmes états standard. ΔH° et ΔS° constants.',
    'Tutarlı standart haller için boyutsuz K°. ΔH° ve ΔS° sabit.',
    '使用标准态一致的无量纲平衡常数。假设 ΔH° 和 ΔS° 不变。',
    'ثوابت اتزان بلا أبعاد وحالات قياسية متسقة. نفترض ثبات ΔH° و ΔS°.',
    'एक समान मानक अवस्थाओं के लिए विमाहीन K°। ΔH° और ΔS° स्थिर हैं।',
  ],
  resonance: [
    'Linear steady state with viscous damping. φ is displacement lag and ⟨P⟩ is mean dissipated power. For ζ ≥ 1/√2 the maximum displacement occurs at zero frequency.',
    'Chiziqli tizimning turg‘un rejimi, qarshilik kuchi tezlikka mutanosib. φ faza kechikishi, ⟨P⟩ o‘rtacha yo‘qotilgan quvvat. ζ ≥ 1/√2 bo‘lsa, amplituda nol chastotada eng katta.',
    'Стационарный режим с вязким трением. φ — запаздывание, ⟨P⟩ — средняя мощность потерь. При ζ ≥ 1/√2 максимум амплитуды достигается на нулевой частоте.',
    'Régimen estacionario lineal con fricción viscosa. φ indica el desfase y ⟨P⟩ la potencia media disipada.',
    'Stationärer linearer Fall mit viskoser Dämpfung. φ ist die Phasenverzögerung, ⟨P⟩ die mittlere Verlustleistung.',
    'Régime permanent linéaire avec frottement visqueux. φ est le retard de phase, ⟨P⟩ la puissance moyenne dissipée.',
    'Viskoz sönümlü doğrusal kararlı durum. φ faz gecikmesi, ⟨P⟩ ortalama kayıp güçtür.',
    '线性黏性阻尼稳态。φ 表示相位滞后，⟨P⟩ 表示平均耗散功率。',
    'حالة مستقرة خطية بتخميد لزج. φ تأخر الطور و⟨P⟩ متوسط القدرة المبددة.',
    'श्यान अवमंदन वाली रैखिक स्थिर अवस्था। φ कला विलंब और ⟨P⟩ औसत क्षय शक्ति है।',
  ],
  quantum: [
    'Oscillator units, ℏ = m = ω = 1. Harmonic trap with a Gaussian barrier, ψ(±8) = 0. Second-order differences, Sturm bisection and inverse iteration. N counts intervals. Grid change excludes boundary error. At B = 0 compare Eₙ with n + ½.',
    'O‘lchovsiz birliklar, ℏ = m = ω = 1. Garmonik potensial va Gauss to‘sig‘i, ψ(±8) = 0. Ikkinchi tartibli chekli ayirmalar, Shturm usuli va teskari iteratsiya. N oraliqlar soni. To‘r farqi chegara xatosini qamramaydi. B = 0 da Eₙ ni n + ½ bilan solishtiring.',
    'ℏ = m = ω = 1. Гармоническая ловушка с гауссовым барьером, ψ(±8) = 0. Разности второго порядка, бисекция Штурма и обратная итерация. N интервалов. Разность сеток не учитывает ошибку границ. При B = 0 сравните с n + ½.',
    'Trampa armónica y barrera gaussiana. ψ(±8) = 0. Diferencias de segundo orden con N intervalos. El cambio de malla excluye el error de frontera.',
    'Harmonische Falle mit Gaußbarriere. ψ(±8) = 0. Differenzen zweiter Ordnung mit N Intervallen. Gittervergleich ohne Randfehler.',
    'Piège harmonique avec barrière gaussienne. ψ(±8) = 0. Différences d’ordre deux sur N intervalles. L’écart entre maillages exclut l’erreur de bord.',
    'Gauss bariyerli harmonik tuzak. ψ(±8) = 0. N aralıkta ikinci mertebeden farklar. Ağ farkı sınır hatasını içermez.',
    '谐振势阱与高斯势垒，ψ(±8) = 0。N 个区间上的二阶差分。网格差不含边界截断误差。',
    'بئر توافقي بحاجز غاوسي. ψ(±8) = 0. فروق من الرتبة الثانية على N فترات. فرق الشبكتين لا يشمل خطأ الحدود.',
    'गाउसी अवरोध वाला हार्मोनिक विभव। ψ(±8) = 0. N अंतरालों पर द्वितीय कोटि के अंतर। जाल के अंतर में सीमा त्रुटि शामिल नहीं है।',
  ],
  decay: [
    'Enter positive peak amplitudes of a single exponentially damped mode in mm. Remove the background offset first. τ is the amplitude decay time.',
    'Bitta eksponensial so‘nuvchi modaning musbat cho‘qqi amplitudalarini mm da kiriting. Avval fon siljishini ayiring. τ amplitudaning e marta kamayish vaqti.',
    'Введите положительные амплитуды пиков одной затухающей моды в мм после вычитания фона. τ — время спада амплитуды в e раз.',
    'Use picos positivos de un modo con decaimiento exponencial en mm, sin fondo. τ es el tiempo de caída a 1/e.',
    'Positive Spitzen eines exponentiell abklingenden Modus in mm ohne Untergrund. τ ist die Abklingzeit auf 1/e.',
    'Pics positifs en mm d’un seul mode exponentiel après soustraction du fond. τ est le temps de décroissance à 1/e.',
    'Taban çizgisi çıkarılmış tek modun pozitif tepe değerleri (mm). τ genliğin 1/e düzeyine inme süresidir.',
    '扣除背景后输入单一指数衰减模式的正峰值，单位为 mm。τ 是振幅降到初值 1/e 所需的时间。',
    'أدخل القمم الموجبة لنمط أسي واحد بالملليمتر بعد طرح الخلفية. τ زمن انخفاض السعة إلى 1/e.',
    'पृष्ठभूमि हटाकर एक घातीय मोड के धनात्मक शिखर mm में दें। τ आयाम के 1/e तक घटने का समय है।',
  ],
  diffusion: [
    'Normal diffusion in d dimensions with a fitted offset. Use independent ensemble mean squared displacements. Overlapping time lags can correlate errors and invalidate standard errors.',
    'd o‘lchamdagi normal diffuziya, erkin kesishma. Mustaqil guruhlar uchun siljish kvadratining o‘rtachasini kiriting. Ustma-ust vaqt oraliqlarida xatolar bog‘liq bo‘lishi va standart xatolar noto‘g‘ri chiqishi mumkin.',
    'Нормальная диффузия в d измерениях со свободным смещением. Нужны независимые ансамблевые средние квадратов смещений. Перекрытие интервалов может сделать стандартные ошибки недостоверными.',
    'Difusión normal en d dimensiones con intercepto libre. Use medias independientes. Los intervalos solapados pueden invalidar los errores estándar.',
    'Normale Diffusion in d Dimensionen mit freiem Achsenabschnitt. Unabhängige Mittelwerte verwenden. Überlappungen können Standardfehler verfälschen.',
    'Diffusion normale en d dimensions à ordonnée libre. Utilisez des moyennes indépendantes. Les intervalles imbriqués peuvent fausser les erreurs types.',
    'd boyutta normal difüzyon ve serbest sabit terim. Bağımsız ortalamalar kullanın. Örtüşen aralıklar standart hatayı bozabilir.',
    'd 维正常扩散，截距自由拟合。请使用独立的系综均值。时间段重叠可能导致标准误失效。',
    'انتشار عادي في d أبعاد مع مقطع حر. استخدم متوسطات مستقلة. قد يؤدي تداخل الفترات إلى أخطاء معيارية غير موثوقة.',
    'd आयामों में सामान्य विसरण और मुक्त अंतःखंड। स्वतंत्र औसत लें। अतिव्यापी अंतराल मानक त्रुटि को अविश्वसनीय बना सकते हैं।',
  ],
  fit: [
    'Independent errors in y, negligible error in x. Supply absolute 1σ in original units for inverse-variance weighting. Without σ, variance is estimated from residuals. Shading and ± show one standard error of the mean fit and parameters.',
    'y xatolari mustaqil, x xatosi juda kichik deb olinadi. Asl birlikdagi mutlaq 1σ berilsa, vazn dispersiyaga teskari bo‘ladi. σ bo‘lmasa, dispersiya qoldiqlardan baholanadi. Soyali soha va ± mos ravishda o‘rtacha chiziq va parametrlarning bitta standart xatosini bildiradi.',
    'Ошибки y независимы, погрешностью x пренебрегаем. Для весов по обратной дисперсии укажите абсолютные 1σ в исходных единицах. Без σ дисперсия оценивается по остаткам. Заливка и ± показывают одну стандартную ошибку среднего и параметров.',
    'Errores independientes en y, x exacta. Use σ absoluta en unidades originales o se estima la varianza de los residuos. Sombreado y ± indican un error estándar.',
    'Unabhängige Fehler in y, x fehlerfrei. Absolutes σ in Originaleinheiten, sonst Varianz aus Residuen. Schattierung und ± zeigen einen Standardfehler.',
    'Erreurs indépendantes sur y, x exact. σ absolu en unités initiales, sinon variance estimée à partir des résidus. Zone colorée et ± indiquent une erreur type.',
    'y hataları bağımsız, x hatasızdır. Orijinal birimlerde mutlak σ verin, yoksa varyans artıklardan kestirilir. Gölge ve ± bir standart hatayı gösterir.',
    '假设 y 误差独立，忽略 x 误差。提供原单位的绝对标准差 σ，否则用残差估计方差。阴影及 ± 表示一个标准误。',
    'أخطاء y مستقلة وخطأ x مهمل. أدخل σ المطلق بالوحدات الأصلية وإلا يُقدر التباين من البواقي. التظليل و± يمثلان خطأ معيارياً واحداً.',
    'y की त्रुटियाँ स्वतंत्र हैं और x की त्रुटि नगण्य है। मूल इकाइयों में निरपेक्ष σ दें, अन्यथा विचरण अवशेषों से निकलेगा। छाया और ± एक मानक त्रुटि दर्शाते हैं।',
  ],
}
export function strings(lang) {
  const i = Math.max(0, codes.indexOf(lang))
  return {
    ...Object.fromEntries(keys.map((key, j) => [key, copy[j][i]])),
    info: (key) => info[key][i] || 'EN · ' + info[key][0],
  }
}
