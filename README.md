# radio.sd — sudanese radio online

منصة radio.sd ويب عربية بتخطيط RTL ومتوافقة مع الهاتف والحاسوب. «radio.sd» هو الاسم الأساسي و«sudanese radio online» وصفه المساند. تشمل الصفحة الرئيسية، جدول البرامج، ملفات المذيعين، الأخبار، معلومات الإذاعة، التواصل، لوحة إدارة محمية عبر Firebase، وتجربة PWA قابلة للتثبيت.

## التشغيل المحلي

```bash
pnpm install --frozen-lockfile
pnpm dev
```

## البناء والتحقق

```bash
pnpm build
```

يُنتج البناء الموقع في `dist/`. الأمر `pnpm build:pages` ينسخ ناتج GitHub Pages إلى ملفات الجذر المتتبعة؛ استخدمه عند تحديث نسخة الملفات الثابتة الموجودة في المستودع.

## مشغل Caster.fm

يستخدم الموقع المشغل الرسمي المضمّن من Caster.fm، ولا يستخدم رابط بث مستقل أو عنصر `<audio>` خاصاً به. لا يبدأ الصوت تلقائياً؛ يبدأ بعد تفاعل المستمع مع المشغل. خطة Caster.fm المجانية تعتمد على المشغل المضمّن، بينما روابط البث المستقلة تتطلب خطة أخرى. يحتفظ المشروع بروابط الإسناد التي يتطلبها كود المشغل.

المعرّف العام للقناة موجود في `src/components/CloudCasterPlayer.tsx` مع رمز Public Token الكامل المستعمل سابقاً في إعداد المشروع. يمكن استبدال القيمتين عبر `VITE_CASTER_PUBLIC_TOKEN` و`VITE_CASTER_CHANNEL_ID` في بيئة البناء. الـ Public Token مخصص لعرض الودجت وليس رمزاً إدارياً خاصاً. يعرض مشغل Caster.fm نفسه حالة البث والبيانات الصوتية؛ أما اختيار «مباشر/متوقف» في لوحة الموقع فهو بيان يدوي من الإدارة وليس فحصاً آلياً لحالة الخادم.

مراجع المزوّد: [التضمين والـ players](https://www.caster.fm/help/cloud/api-documentation/widgets-players/) و[حالة الخادم والبث](https://www.caster.fm/help/cloud/api-documentation/streaming-server-broadcast-status/).

## المحتوى

تبدأ البيانات العامة ببرامج وأخبار ومذيعين فارغين. لا تُعرض أسماء أو أخبار نموذجية على الجمهور. أضف المحتوى المعتمد من المحطة عبر لوحة الإدارة، ثم انشره بعد مراجعته. تُقرأ ملفات المذيعين من مجموعة Firestore `presenters`، والبرامج من `programs`، والأخبار من `news`، والإعدادات من `settings/site`.

## إدارة Firebase

يحتفظ المشروع بتكامل Firebase الحالي. فعّل Email/Password في Firebase Authentication، واستخدم حساب مسؤول مخول بمطالبة `admin: true` أو مستند `admins/{uid}` بدور `admin`، مع مراعاة هوية المسؤول القائمة في قواعد `firestore.rules`. تسجل اللوحة خروجاً لأي مستخدم لا يطابق أحد مسارات التفويض. لا توجد بيانات دخول افتراضية أو وضع إدارة تجريبي.

انشر القواعد بعد مراجعتها في Firebase Console. القراءة العامة تقتصر على الإعدادات المنشورة والمحتوى المنشور؛ عمليات الكتابة محصورة بالمسؤولين. يجب أن تتطابق صلاحيات Firebase Storage/Cloudinary مع سياسة الإدارة قبل تفعيل رفع الصور.

## رفع الصور

رفع الصور اختياري ويحتاج Cloudflare Worker لتوقيع طلبات Cloudinary. راجع [`IMAGE_UPLOAD_SETUP.md`](IMAGE_UPLOAD_SETUP.md)، ثم عرّف `VITE_IMAGE_SIGNER_URL` ضمن إعدادات GitHub Actions إذا كان الرفع مهيأً. سر Cloudinary لا يوضع في المتصفح أو المستودع.

## GitHub Pages

المستودع المقصود هو `A75M3D/radio-sd`. يبني GitHub Actions التطبيق وينشر `dist/` إلى GitHub Pages عند الدفع إلى فرع `main` إذا كانت Pages مهيأة للنشر بواسطة Actions. المسارات الأساسية وعمليات استعادة المسارات العميقة مهيأة للاسم `radio-sd`.

يمكن وضع متغيرات `VITE_FIREBASE_*` و`VITE_CASTER_*` و`VITE_IMAGE_SIGNER_URL` كـ Actions Variables أو Secrets حسب طبيعتها. إعدادات Firebase Web ورمز Caster Public Token قيم مخصصة للعميل؛ أسرار Cloudinary ومفاتيح الإدارة الخاصة تبقى في بيئة الخادم.

## SEO وPWA

تتضمن الصفحة عنواناً ووصفاً وبيانات Open Graph وTwitter وCanonical افتراضياً لرابط GitHub Pages، وتُحدّث بيانات وصف الصفحة حسب المسار. عند اعتماد نطاق إنتاج مخصص، حدّث عنوان canonical و`og:url` و`og:image` في `index.source.html`.

الـ PWA يخزن غلاف الواجهة والأيقونات فقط؛ لا يخزن الصوت أو رابط البث للاستخدام دون اتصال. يحتاج Service Worker إلى HTTPS.
