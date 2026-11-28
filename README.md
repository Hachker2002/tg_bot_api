# Telegram avtomatlashtirish loyihasidagi asosiy fayllar va papkalarning vazifasi quyidagicha.

1. Loyiha ildizi (tg-poster/)
.gitignore — GitHub’ga yuborilmasligi kerak bo‘lgan fayl va papkalarni (.env, node_modules/, .idea/, uploads/) ajratadi.

README.md — loyiha haqida qisqacha ma’lumot fayli.

backend/ — server, autentifikatsiya, Telegram ulanishi va avtomatik xabar yuborish kodi joylashgan papka.

frontend/ — foydalanuvchi va admin interfeysi (Vue.js + Vite) joylashgan papka.

2. Backend sozlama va ma’lumot modellari (backend/)
package.json va package-lock.json — o‘rnatilgan kutubxonalar (express, mongoose, telegram, multer, jsonwebtoken) va ishga tushirish buyruqlari (dev, build, start).

tsconfig.json — TypeScript kodini tekshirish va kompilyatsiya qilish sozlamalari.

.env — server porti, MongoDB ulanish manzili, JWT kaliti va admin ma’lumotlari saqlanadigan maxfiy fayl.

src/config/db.ts — MongoDB bazasiga ulanish funksiyasi.

src/config/upload.ts — multer orqali yuklangan rasmlarni uploads/ papkasiga saqlash qoidasi.

src/models/User.ts — foydalanuvchi ma’lumotlari sxemasi (name, email, passwordHash, role, plan, planExpiresAt, tgSession).

src/models/Task.ts — xabar yuborish vazifasi sxemasi (groupId, message, altMessage, imagePath, intervalSec, isActive).

3. Backend mantiqi va marshrutlari (backend/src/)
src/middleware/auth.ts — parolni crypto.scryptSync bilan xeshlash/tekshirish, JWT tokenni tekshirish, pro tarif muddatini nazorat qilish va admin huquqini tekshirish.

src/services/runner.ts — GramJS orqali Telegram akkauntdagi guruh/kanal/odamlarni olish va fon intervalida xabar yuborish (oxirgi xabar "salom" ekanini tekshirish va FloodWaitError kutish vaqtini hisobga olish).

src/routes/auth.ts — ro‘yxatdan o‘tish (/register), tizimga kirish (/login) va joriy foydalanuvchini olish (/me).

src/routes/admin.ts — foydalanuvchilar ro‘yxatini ko‘rish va free / pro tarifni boshqarish.

src/routes/telegram.ts — apiId, apiHash, telefon/kod va sessiya orqali Telegram dialoglarni olish.

src/routes/tasks.ts — vazifa yaratish, ro‘yxatini olish, yoqish/o‘chirish va o‘chirish.

src/server.ts — Express serverni ishga tushiradi, /uploads papkasini ochadi, marshrutlarni ulaydi va server yonganda faol vazifalarni qayta ishga tushiradi.

4. Ishchi va vaqtinchalik papkalar
node_modules/ — npm o‘rnatgan kutubxonalar papkasi (qo‘lda o‘zgartirilmaydi).

uploads/ — xabar bilan yuboriladigan rasm fayllari saqlanadigan papka.

Agar aniq bitta fayl (masalan, runner.ts yoki auth.ts) ichidagi kodni satrma-satr ko‘rib chiqmoqchi bo‘lsangiz, o‘sha fayl nomini ayting.



src/
├── types/
│   └── broadcast.ts      <-- Shu yerga qo'ying
├── models/
│   └── broadcastJob.ts   <-- Agar Mongoose sxemasi ham bo'lsa, shu yerda
└── services/
    └── broadcastService.ts <-- Yuborish va tarif tekshirish logikasi