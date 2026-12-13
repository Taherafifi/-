تشغيل البرنامج كتطبيق (PWA)

1) ارفع محتويات المجلد كله (index.html, manifest.webmanifest, sw.js, icon-192.png, icon-512.png) على أي استضافة HTTPS:
   - GitHub Pages / Cloudflare Pages / Netlify Drop.
2) افتح الرابط من الموبايل:
   - أندرويد (Chrome): القائمة ⋮ ثم «تثبيت التطبيق».
   - آيفون (Safari): زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».
3) بعد أول فتح بالنت بيشتغل بدون نت (ما عدا أول مرة بتعمل PDF، بتحتاج نت لتحميل أدوات الـPDF).

النسخ الاحتياطي: من «الإعدادات» ← «نسخة احتياطية ونقل البيانات». تقدر تحفظها كملف أو تبعتها لنفسك على واتساب، وتسترجعها من نفس الخانة.

التحديث: عدّل index.html وارفعه تاني. لو غيّرت أي ملف من الملفات الجانبية، غيّر رقم الإصدار في أول سطر من sw.js (حالياً sofra-v29) علشان الكاش يتجدد.

== Cloudflare Turnstile (robot check on sign-in / sign-up / password reset) ==
Site key lives in app-sync.js as TURNSTILE_KEY. The secret key lives only in the
Supabase dashboard (Authentication -> Attack Protection), never in this repo.
The widget is restricted to hostname taherafifi.github.io. If the app ever moves to
a custom domain (sufra.pages.dev, a bought domain, or anything else), that hostname
MUST be added to the widget in the Cloudflare dashboard first, or every check fails
with a domain error and nobody can sign in.
