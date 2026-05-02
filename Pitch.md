# Hacktual Lite — Pitch

**O'zbek bozori uchun yaratilgan AI-asosidagi web xavfsizlik platformasi.**

---

## Tasavvur qiling

Click orqali to'lov qilasiz. Uzum'dan buyurtma berasiz. my.gov.uz orqali davlat xizmati olasiz. Payme'da kartangizni saqlaysiz. Bularning hammasi — web ilovalar. Har birida sizning shaxsiy va moliyaviy ma'lumotlaringiz bor.

Ulardagi bitta zaiflik — millionlab foydalanuvchi uchun xavf.

**Lekin ularni kim, qachon va qanday tekshiradi?**

---

## Muammo

- **Pentester'lar yetishmaydi** — O'zbekistonda jiddiy xavfsizlik audit'ini bajara oladigan kompaniyalar barmoq bilan sanaladi
- **Audit narxlari mahalliy bozorga to'g'ri kelmaydi** — bitta professional pentest startupning yillik byudjetiga teng bo'lishi mumkin
- **PD Law ZRU-547 (2019)** — kompaniyalar shaxsga doir ma'lumotlarni himoya qilishga majbur, lekin amalda ko'pchilik tekshiruv o'tkaza olmaydi
- **O'zbek tilidagi xavfsizlik vositalari yo'q** — barcha asosiy tools faqat ingliz tilida, bu mahalliy IT-jamoalar uchun jiddiy to'siq
- **IT Park rezidentlari** soni o'sib bormoqda — 1500+ kompaniya, har biri texnik xavfsizlikni o'zi yechishga majbur
- **Bug bounty madaniyati** endi shakllanmoqda — lokal platforma yo'q, talant va fursat birga kelmagan

Natija: zaifliklar productionda topiladi, ma'lumotlar oqib chiqadi, foydalanuvchi va brend ishonchi yo'qoladi.

## Yechim

Hacktual Lite — tajribali pentester kabi fikrlovchi AI agent. Brauzerni ochasiz, sayt manzilini kiritasiz, "Skan" tugmasini bosasiz — qolganini agent o'zi bajaradi.

- **Avtonom** — qaysi tekshiruvni qachon bajarishni o'zi tanlaydi
- **Tez** — bir necha daqiqada haqiqiy zaifliklarni topadi va PoC bilan tasdiqlaydi
- **O'zbek tilida** — natijalar tushunarli, texnik bilim shart emas
- **Xavfsiz** — Docker konteynerida izolyatsiyalangan, ma'lumot tashqariga chiqmaydi
- **Shaffof** — har bir qadam real vaqtda web interfeysda ko'rinadi

## Bizning farqimiz

| An'anaviy yondashuvlar | Hacktual Lite |
| --- | --- |
| Ingliz tilida, mutaxassis kerak | O'zbek tilida, har kim foydalanadi |
| Audit firmasi $5,000+ so'raydi | Internet va Docker yetarli |
| 2–8 hafta kutish | 5 daqiqada birinchi natijalar |
| Statik PDF hisobot | Real vaqtda jonli kuzatuv |
| Faqat skan qiladi | O'zi rejalashtiradi va qaror qabul qiladi |

## Bozor va mijozlar

**Bevosita foyda oluvchilar:**

- **Fintech va to'lov tizimlari** — Click, Payme, Uzum, Uzcard, Humo darajasidagi platformalar har kuni millionlab tranzaksiyani himoya qilishi kerak
- **Davlat raqamli xizmatlari** — my.gov.uz, soliq.uz, ASAN xizmat: fuqaro ma'lumotlari xavfsizligi
- **IT Park rezidentlari** (1,500+ kompaniya) — startup'lar uchun arzon va tezkor xavfsizlik tekshiruvi
- **Banklar va mikromoliya tashkilotlari** — ZRU-547 va Markaziy bank talablariga muvofiqlik
- **Universitetlar** — TUIT, INHA, Webster, KIMYO talabalari uchun amaliy o'rganish vositasi
- **Bug bounty va mustaqil tadqiqotchilar** — lokal talantlar uchun professional asbob

## Strategik kontekst

**"Raqamli O'zbekiston 2030"** strategiyasi mamlakatni raqamli iqtisodiyotga o'tkazmoqda. Davlat xizmatlari, ta'lim, sog'liqni saqlash, moliya — hammasi onlayn ko'chmoqda.

Lekin raqamlashtirish xavfsizliksiz — bu vaqt bombasi. Bugun yaratilgan har bir tizim ertaga hujum nishoniga aylanadi.

**Hacktual Lite bu bo'shliqni to'ldiradi** — milliy miqyosdagi xavfsizlikni har bir biznes va davlat tashkilotiga ochiq qiladi.

## Demo (5 daqiqa)

Ruxsat berilgan test saytida AI agent jonli ishlaydi:

1. Tex stack'ni aniqlaydi (server, framework, ma'lumotlar bazasi)
2. SQL injection topadi va PoC payload bilan tasdiqlaydi
3. Qo'shimcha zaifliklarni surfaz qiladi (XSS, ochiq endpoint'lar)
4. Yakunda 3 punktli executive summary yozib chiqadi

## Texnologiyalar

React · TypeScript · Python (FastAPI) · Docker · zamonaviy AI agent'lar

---

**Bizning maqsadimiz** — kiberxavfsizlikni har bir o'zbekistonlik biznes, dasturchi va talaba uchun ochiq, arzon va o'zbek tilida qilish.

**"Raqamli O'zbekiston" — faqat raqamli xavfsizlik bilan haqiqiy bo'ladi.**
