# نشر منصة «يامال العز»

المنصة Full-Stack (Next.js + API routes + PostgreSQL عبر Drizzle)، لذلك تحتاج استضافة تدعم Node.js وقاعدة بيانات Postgres — ليست استضافة ملفات ثابتة فقط.

## الخيار الموصى به (مجاني): Render + Neon Postgres
1. أنشئي قاعدة Postgres على Neon (أو Render Postgres) وانسخي `DATABASE_URL`.
2. ارفعي هذا المشروع إلى GitHub.
3. على Render: New → Web Service → اختاري الـrepo.
4. الإعدادات:
   - Build Command: `npm ci && npm run build`
   - Start Command: `npm run start`
   - قبل أول تشغيل نفذي من Render Shell: `npx drizzle-kit push --force`
   - Environment:
     - `DATABASE_URL` = رابط قاعدة البيانات
     - `ADMIN_KEY` = مفتاح المدير الذي تريدينه
     - `NODE_ENV` = `production`
5. بعد النشر: افتحي `/admin`، أنشئي النسخة، وأرسلي رابط المشاهدة ورابط التعديل.

## بديل: Vercel + Neon
1. أنشئي قاعدة على Neon وانسخي `DATABASE_URL`.
2. اربطي المستودع بـ Vercel ثم أضيفي المتغيرات: `DATABASE_URL` و`ADMIN_KEY`.
3. بعد أول نشر نفذي محلياً أو من Vercel CLI مع نفس `DATABASE_URL`:
   - `npx drizzle-kit push --force`
4. ملاحظات مهمة: Vercel مناسب، لكن `drizzle-kit push` لا يعمل داخل كل بيئة نشر تلقائياً؛ نفذيه من جهازك أو CI بعد ضبط `DATABASE_URL`.

## Docker / VPS / أي استضافة تدعم Docker
```bash
docker build -t eatizaz-platform .
docker run -p 3000:3000 \
  -e DATABASE_URL="postgresql://..." \
  -e ADMIN_KEY="your-admin-key" \
  eatizaz-platform
```
الـcontainer ينفذ `npx drizzle-kit push --force` تلقائياً ثم يشغّل `npm run start`.

## روابط مهمة بعد النشر
- الرئيسية: `/`
- لوحة المدير: `/admin`
- المشاهدة: `/i/[slug]`
- التعديل: `/i/[slug]/manage/[manageToken]`
- التقرير: `/i/[slug]/report/[manageToken]`

## ملاحظات الأمان
- لا تشاركي رابط التعديل أو `ADMIN_KEY`.
- رابط التقرير يعمل فقط بنفس `manageToken` الخاص بالنسخة.
- غيّري `ADMIN_KEY` من `admin1234` قبل الاستخدام الرسمي.
