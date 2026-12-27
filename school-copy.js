export const schoolName = {
  en: 'School',
  uz: 'Maktab',
  ru: 'Школа',
  es: 'Escuela',
  de: 'Schule',
  fr: 'École',
  tr: 'Okul',
  zh: '学校',
  ar: 'المدرسة',
  hi: 'विद्यालय',
}
const labels = `home|Maktab laboratoriyasi|School laboratory
catalog|Tajribalar|Experiments
book|Mening jurnalim|My journal
all|Barchasi|All
phy|Fizika|Physics
chem|Kimyo|Chemistry
start|Boshlash|Start
resume|Davom etish|Continue
new|Yangi variant|New variant
variant|Variant|Variant
journal|Jurnal|Journal
download|Jurnalni saqlash|Save journal
upload|Jurnalni ochish|Open journal
report|Hisobot|Report
finish|Ishni yakunlash|Finish investigation
close|Seansni yopish|End session
closeNote|Avval jurnalni faylga saqlang. Hozirgi daftar bu oynadan o‘chadi. Yuklangan fayllar saqlanib qoladi.|Save your journal first. This clears the current notebook from this tab. Downloaded files are kept.
replace|Ochilgan fayl hozirgi jurnalni almashtiradi. Davom etishdan oldin hozirgi jurnalni saqlang.|Opening this file replaces your current notebook. Save the current notebook first.
cancel|Bekor qilish|Cancel
confirm|Davom etish|Continue
bad|Jurnal fayli yaroqsiz. Hozirgi yozuvlar saqlandi.|Invalid journal file. Current entries kept.
full|Brauzer xotirasi yetmadi. Jurnalni hozir faylga yuklab oling.|Browser storage full. Download your journal now.
saveInfo|Bu oynada avtomatik saqlanadi. Boshqa qurilmada davom etish uchun JSON faylni saqlang. Umumiy kompyuterda seansni yoping va shaxsiy faylingizni olib keting.|Autosaved in this tab. Save the JSON file to continue on another device. End your session on shared computers and take your file with you.
downloadInfo|JSON bilan davom etasiz. Hisobotni chop etish oynasida PDF sifatida saqlashingiz mumkin.|Reopen JSON to continue working. To save a PDF, use the print option in the report.
saved|Shu oynada saqlandi|Saved in this tab
intro|Savolni tanlang, o‘z taxminingizni yozing va uni virtual o‘lchovlar bilan tekshiring.|Pick a question, state your prediction and test it with virtual readings.
personal|Shaxsiy daftar|Personal notebook
empty|Birinchi tajribani tanlasangiz, uning bosqichlari va tuzatishlari shu yerda saqlanadi.|Choose your first investigation to start recording steps and corrections here.
worked|Ishlangan misol|Worked example
exampleNote|Bu alohida namuna. O‘z variantingizdagi qiymatlardan foydalaning.|Separate example. Use the values from your own variant.
example|Namunani ko‘rdi|Viewed example
read|O‘lchov|Reading
remove|O‘lchovni olib tashladi|Removed reading
fit|Hisoblangan qiyalik|Calculated slope
check|Hisobni tekshirish|Check calculation
startLog|Ish boshlandi|Started investigation
finishLog|Hisobot yakunlandi|Report completed
data|Natijalar|Results
plot|Grafik|Graph
measure|O‘lchash|Measure
recorded|Jadvalga qo‘shilgan|Already recorded
select|Qiymatni tanlang va o‘lchang. Har bir qiymatni bir marta qayd eting.|Choose a setting and measure. Record each setting once.
missing|Barcha qiymatlarni o‘lchagach, hisobni tekshiring.|Record all settings before checking your calculation.
hypothesis|Gipoteza|Hypothesis
design|Tajriba rejasi|Investigation design
analysis|Tahlil|Analysis
conclusion|Xulosa|Conclusion
limits|Cheklovlar va yaxshilash|Evaluation and improvements
note|Xato va tuzatish sababi|Reason for a correction
hypothesisTip|Nima o‘zgaradi? Nima sababdan?|What will change and why?
designTip|Qaysi kattalikni o‘zgartirasiz? Nimani o‘lchaysiz va nimalarni o‘zgarmas saqlaysiz?|What will you vary, measure and keep constant?
analysisTip|Bitta hisobni birliklari bilan ko‘rsating. Tarqalish yoki model aniqligini baholang.|Show a calculation with units. Discuss scatter or model precision.
conclusionTip|Ikki sonli dalil bilan savolga javob bering. Gipoteza tasdiqlandimi?|Use two numerical results to answer the question. Did they support your prediction?
limitsTip|Asosiy cheklov qaysi? U natijani qanday o‘zgartiradi va buni qanday tekshirasiz?|Identify a limitation, its effect on the result and a specific test or improvement.
noteTip|Avval nima noto‘g‘ri edi? Nimani o‘zgartirdingiz va qanday tekshirdingiz?|What went wrong? What did you change and how did you verify it?
changed|Tahrir|Revision
wrong|Xato|Incorrect
right|To‘g‘ri|Correct
fixed|Tuzatildi|Corrected
errors|Xatolar|Errors
corrections|Tuzatishlar|Corrections
retry|Birliklarni va formulani tekshirib, qayta urinib ko‘ring. Avvalgi javob jurnalda saqlanadi.|Check units and the formula, then retry. The earlier answer stays in the journal.
answer|Hisoblangan qiymat|Calculated value
tol|Ruxsat etilgan farq ±1%. Bu mashq chegarasi, o‘lchov noaniqligi alohida baholanadi.|Exercise tolerance ±1%. Evaluate measurement uncertainty separately.
pending|Hisobni to‘g‘ri bajaring va beshta asosiy yozuvni to‘ldiring.|Check the calculation successfully and fill in all five main responses.
time|Vaqt|Time
ready|Yakunlandi|Completed
history|Ish tarixi|Activity history
other|Erkin tajribalar va tadqiqotlardan qaydlar|Records from free experiments and research
sim|Virtual tajriba|Virtual experiment
sample|Har nuqtada uchta sun’iy o‘lchov. x̄ o‘rtacha qiymat, s tanlanmaning standart og‘ishi. s/√3 o‘rtachaning standart xatosini baholaydi. Haqiqiy o‘lchovlar olinmagan.|Three synthetic readings per point. x̄ is the mean, s is the sample standard deviation. s/√3 estimates the standard error of the mean. No physical measurements were made.
exact|Bu model hisobi. Bir xil parametrlar bir xil natija beradi. Noaniqlikni model taxminlari va sonli aniqlik orqali muhokama qiling.|Model values repeat exactly at fixed settings. Discuss assumptions and numerical precision as sources of uncertainty.
control|O‘zgarmas shartlar|Controlled conditions
ind|O‘zgartiriladi|Vary
dep|O‘lchanadi|Measure
rubric|O‘zini baholash mezonlari|Self-assessment criteria
ib|7–9-sinflar uchun IB MYP Sciences B va C mezonlari, yuqori sinflar uchun IB DP fanlaridagi tadqiqot tuzilmasi asos qilib olindi. Sinf tavsiyalari Labionga tegishli. Bu rasmiy IB bahosi emas.|Based on IB MYP Sciences B and C for earlier grades and the IB DP scientific investigation structure for advanced work. Grade recommendations are Labion’s. This is not an official IB assessment.
source|Metodik manbalar|Framework sources
slope|Qiyalikni hisoblash|Calculate slope
reg|Qiyalik va uning standart xatosi|Slope and its standard error
regNote|Har qatordagi o‘rtacha qiymat asosida oddiy eng kichik kvadratlar usuli. Xatolar mustaqil va moslash shkalasida bir xil dispersiyali deb olindi.|Ordinary least squares using row means. Errors are assumed independent with equal variance on the fitted scale.
print|Chop etish / PDF|Print / PDF
copy|Hisobotni yuklab olish|Download report
grade|sinf|Grades
try|Urinish|Attempt
detail|Batafsil model|Explore model
toggle|Izohlar tili|Lesson language
result|Namuna natijasi|Example result
noPlot|Grafik uchun kamida ikkita nuqtani o‘lchang.|Measure at least two points to draw the graph.
updated|Oldingi yozuvlar tarixda saqlanadi.|Earlier entries remain in the history.
errorGuide|Natija kutilganidan|Your value is
high|katta|too high
low|kichik|too low
finishedNote|Yakunlangan ish saqlanadi. Yangi variant alohida yozuv ochadi.|Completed work is kept. A new variant creates a separate entry.
invalid|Son kiriting|Enter a number
unchecked|Qoralama. Yangi qiymatni tekshiring.|Draft. Check the new value.
damaged|Avvalgi jurnalni o‘qib bo‘lmadi. Zaxira nusxasini yuklab oling. Boshqa faylni ochguncha yoki seansni yopguncha yangi ishni JSON faylga saqlang.|The previous journal could not be read. Download a backup. Save new work to JSON until you open another file or end the session.
backup|Avvalgi jurnal nusxasi|Download previous journal
legend|Yashil chiziq o‘rtacha qiymatlarni bog‘laydi. Sariq nuqtalar alohida o‘lchovlar.|Green joins the means. Orange points are individual readings.
completion|Hisob avtomatik tekshiriladi. Matnli javoblarni pastdagi mezonlar orqali o‘zingiz baholang.|The calculation is checked automatically. Use the criteria below to assess your written responses.
`
  .trim()
  .split('\n')
  .map((r) => r.split('|'))
export const schoolStrings = (i) => Object.fromEntries(labels.map(([key, ...pair]) => [key, pair[i]]))
