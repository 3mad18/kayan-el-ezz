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
