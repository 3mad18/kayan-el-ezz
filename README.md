# كيان العز | Kayan El-Ezz — Next.js + React + TypeScript

موقع إلكتروني تعريفي وتسويقي احترافي باللغة العربية واتجاه RTL كامل، مبني باستخدام **Next.js (App Router)** و **React 19** و **TypeScript**.

## متطلبات التشغيل

تأكد من تثبيت **Node.js LTS** (يأتي معه `npm`):
```powershell
winget install OpenJS.NodeJS.LTS
```
(أعد فتح الطرفية بعد التثبيت).

## تشغيل المشروع

```bash
npm install
npm run dev
```

ثم افتح: `http://localhost:3000`

## بناء نسخة الإنتاج

```bash
npm run build
npm run start
```

## هيكل المشروع

- `src/app/layout.tsx` — إعداد RTL (`lang="ar" dir="rtl"`), خطوط Google عبر `next/font/google` (`Alexandria` + `IBM Plex Sans Arabic`), SEO metadata و JSON-LD.
- `src/app/page.tsx` — الصفحة الرئيسية.
- `src/data/site-content.ts` — مصدر واحد مركزي لجميع النصوص والخدمات وبيانات التواصل ورقم الواتساب.
- `src/components/` — مكونات React قابلة لإعادة الاستخدام (`Header`, `Hero`, `About`, `Services`, `ServiceDrawer`, `WhyUs`, `HowWeWork`, `CtaBanner`, `ContactSection`, `Footer`, `Toast`, `Reveal`, `Icons`).
- `src/styles/` — نظام التصميم (`tokens.css`, `base.css`, `components.css`, `sections.css`).
- `public/images/` — الصور المعمارية المخصصة والأيقونة (`favicon.svg`).

## لوحة الإدارة واستقبال الطلبات

لوحة المدير متاحة على `/mido` وغير مضافة إلى روابط الموقع، ولا يوجد فيها إنشاء حسابات. دخول المدير يعتمد على Supabase Auth وسياسات قاعدة البيانات؛ إخفاء الرابط وحده ليس حماية.

1. أنشئ مشروعًا في Supabase وشغّل ملف `supabase/migrations/20261222160000_admin_dashboard.sql` من SQL Editor.
2. شغّل بعده ملف `supabase/migrations/20261223120000_admin_content_controls.sql` لتفعيل إعدادات نصوص الموقع والخدمات وروابط التواصل.
3. من Authentication، أنشئ حساب المدير يدويًا بالبريد الداخلي `mido@kayan-el-ezz.local` وكلمة مرور تختارها، وأوقف السماح بتسجيل المستخدمين الجدد. انسخ معرّف المستخدم UUID ثم أضفه في SQL Editor:
   ```sql
   insert into public.admin_users (user_id)
   values ('UUID-OF-THE-ADMIN')
   on conflict (user_id) do nothing;
   ```
4. انسخ `.env.example` إلى `.env.local` وأضف رابط المشروع ومفتاح `anon`/publishable من إعدادات Supabase، ثم أعد تشغيل الموقع:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
   ```
5. افتح `/mido` وسجّل الدخول باسم المستخدم `Mido` وكلمة المرور التي اخترتها. تعرض اللوحة أحدث 100 طلب، وتدعم البحث والتصفية والتصدير بصيغة CSV المتوافقة مع Excel، مع فحص الطلبات الجديدة تلقائيًا كل دقيقة. كما تسمح بتعديل نصوص الواجهة الرئيسية والخدمات ورسالة واتساب وروابط التواصل الاجتماعي وبيانات الهاتف والدولة. تظهر الخدمات كأسماء مختصرة، ويمكن فتح تفاصيل خدمة واحدة للتعديل أو الإزالة، أو فتح نموذج منفصل لإضافة خدمة.

مفتاح `anon` مخصص للواجهة العامة وتقيّده سياسات RLS الموجودة في ملف الترحيل. لا تضع مفتاح `service_role` في أي متغير يبدأ بـ `NEXT_PUBLIC_` أو في ملفات الواجهة؛ الطلبات لا يستطيع قراءتها أو تعديلها إلا المدير المدرج في `admin_users`.
