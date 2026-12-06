# Hesham Yonis Lifestyle

منظومة شخصية بتشتغل من المتصفح — كل الداتا بتتحفظ على جهازك في localStorage. مفيش سيرفر، مفيش حسابات، ومفيش داتا بتطلع من جهازك.

## إيه اللي فيها

- لوحة النهاردة: سكور اليوم، سكور الأسبوع، السلسلة، وتقدّم أهداف الشهر.
- ٨ أقسام: مساحتي، الأهداف، الشهر، الصحة، التطوير، الشغل، الفلوس، السجل.
- رسمة اليوم: تايملاين ٢٤ ساعة (نوم / شغل / دراسة / عائلة / رياضة / وقت حر).
- روتين النهاردة، التساكات، الماية، وتايمر اليوم.
- ملاحظات صوتية حقيقية (تسجيل من المايك وتشغيله من نفس الجهاز).
- مواقيت الصلاة للجيزة + تنبيهات محلية على الجهاز (Alarm + Notification) شغالة حتى لو التطبيق مقفول.
- تنبيهات push حقيقية للصلوات والتذكيرات (اختيارية — لازم تتفعّل من تاب الصحة).
- تصدير واسترجاع باك أب JSON في أي وقت.

## التشغيل

- التطبيق: https://heshamyonis-sketch.github.io/hesham-yonis-lifestyle/ (GitHub Pages من الفرع main).
- أي سيرفر ستاتيك برضه بيفتح من غير أي build.

## التقنية

HTML + CSS + JavaScript من غير أي مكتبات خارجية.
Service Worker و manifest عشان التطبيق يشتغل أوفلاين ويتثبّت على شاشة الموبايل (PWA).

## خدمة التنبيهات (push) — البنية والموارد

التطبيق نفسه مابيعتمدش على أي سيرفر. التنبيهات الـpush اختيارية، وبتستخدم حساب Cloudflare بتاع صاحب المشروع على الخطة المجانية:

| الحاجة | القيمة |
| --- | --- |
| Pages project (الـAPI اللي التطبيق بيكلمه) | `hesham-lifestyle-push` → https://hesham-lifestyle-push.pages.dev |
| الـendpoints | `POST /subscribe`, `POST /sync`, `POST /unsubscribe`, `POST /test`, `GET /` (بترجع عدد الاشتراكات) |
| Worker (الكرون والإرسال) | `hyl-push` → https://hyl-push.heshamyonis.workers.dev (cron `* * * * *`) |
| KV namespace | `hyl-push-subs` (id `35076fca07824e61b05181445d955791`) — مربوط في الاتنين باسم `SUBS` |
| كود الـworker | `push-worker/src/index.js` في الريبو |
| VAPID public key | `BCEi3RfhOAppU5xpxT8dhj_FSfyL7-xdRki7377kElZ5PvsZHQnmNqbouq_JIsoCXmaHASzgY81a0Vv_YlvQb4o` |

الأسرار (مش في الريبو، ومش بتتكتب في أي ملف):

- `VAPID_PRIVATE` — مفتاح ECDSA P-256 الخاص بصيغة JWK. موجود كـsecret في الـworker `hyl-push` وكـsecret في Pages project.
- `VAPID_PUBLIC` — نفس المفتاح العام اللي فوق، كـsecret في الاتنين.
- `VAPID_SUBJECT` — جهة الاتصال (URL أو mailto)، متخزنة في Cloudflare بس.

مفيش أي توكن أو مفتاح خاص في الريبو. الـpublic key بس هو اللي بيظهر في `app.js` (وهو أصلاً بيتبعت لكل متصفح بيعمل subscribe).

إزاي بيتنشر: Pages project بيتبني بـDirect Upload من ملفات `_worker.js` + `index.html` عن طريق Cloudflare API (الـdashboard upload معلّق أحياناً). الـworker `hyl-push` بيتنشر لوحده وبيعمل الكرون كل دقيقة ويقرأ من نفس الـKV.
