# Eco Pharma · Yangi yil 2027

30-dekabr 2026, Toshkent vaqti bilan 10:00–15:00. Dolce Vita, mo‘ljal — eski Qamishbar.

Next.js va Three.js asosidagi mobil taklifnoma. Musiqa takrorlanadi. Avtomatik ijro cheklangan brauzerlarda kuy birinchi teginishdan boshlanadi. Mehmon ovozni o‘chirishi mumkin.

## Ishga tushirish

Node.js 22.18 yoki yangiroq versiyada `npm ci`, `npm test` va `npm run dev`. Ishlab chiqarish uchun `npm run build` va `npm start`. Mahalliy sozlamalarni `.env.example` namunasi asosida `.env.local` fayliga yozing. Sinovlarda haqiqiy Telegram xabarlari yuborilmaydi.

## Server sozlamalari

Vercel loyihasining Production muhitida quyidagi o‘zgaruvchilar ishlatiladi. Ularga `NEXT_PUBLIC_` prefiksini qo‘shmang.

| Nom | Vazifasi |
| --- | --- |
| TELEGRAM_BOT_TOKEN | BotFather bergan maxfiy token |
| TELEGRAM_CHAT_ID | Tashkilotchilar kanalining raqamli ID qiymati |
| RSVP_STORE_URL | Amaldagi Eco Pharma javoblar xizmatining HTTPS manzili |
| RSVP_SYNC_SECRET | Javoblar xizmati bilan umumiy maxfiy kalit |

Botga kanalda xabar joylash hamda tahrirlash ruxsatini bering. Muhit o‘zgaruvchilarini yangilagach Production versiyasini qayta joylang va saytni oching.

## Javoblar

- Brauzer faqat shu mehmonning ismi, javobi va tasodifiy identifikatorini localStorage’da saqlaydi. Xuddi shu brauzer va manzil orqali javobni tahrirlash mumkin.
- Ro‘yxat va Telegramga yuborish navbati mavjud alohida serverda saqlanadi. Vercel manzilidagi `/javoblar` tashkilotchining himoyalangan sahifasiga yo‘naltiradi.
- Sayt `/api/javob` orqali `check` va `answer` so‘rovlarini uzatadi. Maxfiy kalit bilan ishlovchi `/api/outbox` yangi javobni ajratadi, yetkazilganini qayd qiladi yoki qayta yuborishga qoldiradi.
- Token yoki kanal sozlanmagan bo‘lsa, navbatdagi javoblar qoladi. Keyingi sayt ochilishida yoki yangi javob kelganida ular qayta ishlanadi. Telegramdagi mavjud xabar tahrirlanadi.
- Bu GitHub repozitoriysi Vercel ilovasini o‘z ichiga oladi. Alohida javoblar xizmatining bazasi, haqiqiy mehmon ma’lumotlari va maxfiy kalitlar unga kirmaydi.
