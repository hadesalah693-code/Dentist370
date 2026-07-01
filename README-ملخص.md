# dentist370 + dentistsbook — ملخص للمراجعة | Review Summary

> افتح ملف **`00-ARCHITECTURE-البنية-المعمارية.html`** في المتصفح للوثيقة الكاملة المنسّقة.
> Open **`00-ARCHITECTURE-البنية-المعمارية.html`** in a browser for the full formatted document.

---

## ما هذا؟ / What is this?

حزمة للنقاش مع الخبراء، تحتوي:
A package for expert discussion, containing:

1. **الوثيقة المعمارية** (HTML ثنائي اللغة) — الرؤية، الأطراف، المعمارية، قاعدة البيانات، المخاطر، خارطة الطريق.
   **Architecture document** (bilingual HTML) — vision, actors, architecture, DB schema, risks, roadmap.
2. **ملفات المختصر v2.10.3** كاملة (مجلد `app/`) — الأساس الذي نبني عليه.
   **Full v2.10.3 app files** (folder `app/`) — the base we build on.

---

## الفكرة في سطور / The idea in brief

- **dentist370** = تطبيق إدارة عيادة أسنان (ناضج، يعمل، v2.10.3).
  A mature clinic-management app.
- **dentistsbook** = منصة عالمية **منفصلة تقنياً**، مرتبطة بالتطبيق عبر توكن اشتراك.
  A technically separate global platform, linked via a subscription token.
- الاشتراك بالتطبيق = صلاحية إنشاء ملف على المنصة (حصراً للأطباء المشتركين).
  App subscription = the right to create a platform profile (subscribed dentists only).

### المنصة تخدم ثلاث وظائف / The platform serves three functions
1. 🎓 **تعليم** — قنوات فيديو مجانية/مدفوعة، استقطاع 20%.
   Education — free/paid video channels, 20% platform fee.
2. 💼 **توظيف** — ملف الطبيب (CV + أفضل الحالات + التفرّغ + المناطق + تواصل)، وأصحاب العيادات يتصفحون حسب المنطقة.
   Recruitment — dentist profile, clinic owners browse by area.
3. 💳 **محتوى مدفوع** — عبر Stripe Connect (عالمي) و ZainCash (عراقي).
   Paid content — via Stripe Connect (global) and ZainCash (Iraq).

> ⚠️ **خدمة الكشف عن بُعد أُلغيت** من نسخة الإطلاق (مسؤولية طبية/قانونية)، وتُدرس لاحقاً.
> Teledentistry was removed from launch (medical-legal liability); studied later.

---

## نقطة الربط الوحيدة / The single link
المنصة تتحقق فقط من توقيع التوكن باستخدام `LICENSE_SIGNING_SECRET` المشترك. لا تصل أبداً إلى قاعدة بيانات التطبيق. هذا يحفظ الفصل التقني والأمني.
The platform only verifies the token signature with the shared signing secret — it never touches the app's database.

---

## خارطة الطريق المقترحة / Proposed roadmap
1. الهيكل + التوظيف (الأبسط، ابدأ هنا) / Core + Recruitment (simplest, start here)
2. جسر التوكن / Token bridge
3. التعليم (فيديو) / Education (video)
4. الدفع (20%) / Payments (20%)
5. الرسائل والتقييم / Messaging & ratings

---

## أسئلة مفتوحة للخبراء / Open questions
1. تواصل مباشر (رقم) أم رسائل داخلية؟ / Direct phone or internal messaging?
2. كيف يُدار اشتراك التطبيق اليوم؟ / How are app subscriptions managed today?
3. backend منفصل تماماً أم بنية مشتركة؟ / Fully separate backend or shared infra?
4. تأكيد Stripe Connect؟ / Confirm Stripe Connect?
5. أين تُسجّل موافقة المريض على نشر حالته؟ / Where is patient consent recorded?

---

## محتويات الحزمة / Package contents
```
dentist370-dentistsbook-blueprint/
├── 00-ARCHITECTURE-البنية-المعمارية.html   ← الوثيقة الكاملة / full document
├── README-ملخص.md                          ← هذا الملف / this file
└── app/                                     ← المختصر v2.10.3 (الأساس)
    ├── app.js  (11,514 lines)
    ├── app.css (4,631 lines)
    ├── index.html
    ├── clinical-nlp.js
    ├── portal.{js,html,css}  +  patient-portal.html
    ├── qr.js · sw.js · manifest.json · icon.svg · privacy.html
    └── _worker-separate/ai-xray-worker.js   ← وكيل أشعة Gemini
```

---
*دار الإبداع للحلول البرمجية — Dar Al-Ibdaa for Software Solutions*
*مسودّة v1.0 للمراجعة — Draft v1.0 for review*
