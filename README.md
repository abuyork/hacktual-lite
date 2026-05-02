# Hacktual Lite

**Sun'iy intellekt yordamida web-saytlarning xavfsizligini tekshiruvchi platforma**

Hacktual Lite — bu AI agentlar asosida ishlovchi, web ilovalarning xavfsizlik zaifliklarini avtomatik ravishda topadigan ochiq platforma. Brauzer orqali ishlatiladi: nishon manzilini kiritasiz, "Skan" tugmasini bosasiz va AI agent o'zicha tekshiruv o'tkazadi.

---

## Muammo

Web ilovalarning xavfsizligini ta'minlash bugungi kunda muhim vazifa, ammo sifatli penetration testing:

- **Qimmat** — bitta audit odatda $5,000 dan $50,000 gacha turadi
- **Sekin** — natijalarni olish uchun haftalar, ba'zan oylar kerak
- **Cheklangan** — tajribali mutaxassislar kam, navbat uzun
- **Kichik bizneslarga deyarli erishilmas**

Natijada startaplar, mustaqil dasturchilar va kichik kompaniyalar o'z ilovalarini tegishlicha tekshira olmasdan ishga tushiradi. Zaifliklar topilganda esa juda kech bo'ladi.

## Yechim

Hacktual Lite tajribali pentester'ning fikrlash jarayonini AI agent yordamida takrorlaydi:

- **Avtomatik tahlil** — agent nishonni mustaqil ravishda o'rganadi, qaysi yo'nalishda tekshirish kerakligini o'zi qaror qiladi
- **Bosqichma-bosqich ishlash** — recon → probe → scan → exploit → report
- **Aqlli moslashuv** — bir usul ish bermaganida boshqasini sinab ko'radi, takrorlanishlardan qochadi
- **Real vaqtdagi natijalar** — har bir qadam web interfeysda jonli ko'rsatiladi
- **Tushunarli hisobot** — topilgan zaifliklar oddiy tilda izohlanadi

## Kimga foydali

- **Startaplar va kichik bizneslar** — qimmat audit xizmatlariga muqobil, hamyonbop yechim
- **Dasturchilar** — deploy oldidan o'z kodini tekshirib olish imkoniyati
- **Bug bounty ovchilari** — dastlabki tekshiruvni avtomatlashtirish vositasi
- **Talabalar va o'qituvchilar** — kiberxavfsizlik bo'yicha o'rganish va tajriba olish uchun
- **Xavfsizlik mutaxassislari** — qo'l mehnatini kamaytiruvchi yordamchi

## Asosiy imkoniyatlar

- Web interfeys orqali bir bosish bilan skan ishga tushirish
- Bir nechta sessiyalarni parallel yuritish
- Skan natijalarini avtomatik saqlash va eksport qilish
- Docker konteynerida xavfsiz, izolyatsiyalangan ishlash
- WebSocket orqali real vaqtdagi yangilanishlar

## Texnologiyalar

- **Backend** — Python, FastAPI
- **Frontend** — React, TypeScript, Vite, TailwindCSS
- **AI** — zamonaviy katta til modellari (LLM) asosidagi avtonom agentlar
- **Konteynerizatsiya** — Docker, Docker Compose

## O'rnatish va ishga tushirish

Talablar:
- Docker va Docker Compose o'rnatilgan bo'lishi kerak
- AI provayderning API kaliti (.env faylida sozlanadi)

```bash
git clone <repository-url>
cd hacktual-lite
bash hacktual-framework/webui/run.sh
```

Skript Python muhitini va frontendni avtomatik tayyorlaydi, so'ngra web serverni ishga tushiradi. Brauzeringizda quyidagi manzilni oching:

```
http://127.0.0.1:1337
```

## Foydalanish

1. Web interfeysni oching
2. Tekshirilishi kerak bo'lgan sayt manzilini kiriting
3. "Skan" tugmasini bosing
4. AI agentning ishini real vaqtda kuzating
5. Skan tugagach, hisobotni yuklab oling

## Muhim ogohlantirish

Ushbu vositadan **faqat** sizga rasmiy yozma ruxsat berilgan saytlarni tekshirish uchun foydalaning. Begona saytlarni ruxsatsiz tekshirish ko'pchilik mamlakatlarda, jumladan O'zbekistonda, jinoiy javobgarlikka tortilishi mumkin (O'zR JK 278-modda).

Foydalanuvchi platformadan qonuniy foydalanish uchun shaxsan javobgar.

## Loyiha holati

Hozirgi versiya — hackathon uchun ishlab chiqilgan demo. Faol rivojlanmoqda.

## Mualliflar

Hackathon uchun yaratildi.
