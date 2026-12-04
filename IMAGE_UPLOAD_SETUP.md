# رفع صور لوحة الإدارة بأمان

لا يرفع الموقع الصور مباشرة إلى Firebase Storage. تستخدم لوحة الإدارة Cloudinary، ويوقّع Cloudflare Worker الطلب بعد التحقق من Firebase ID Token.

## تدفق الرفع

1. يسجل المسؤول الدخول عبر Firebase Authentication.
2. يرسل المتصفح Firebase ID Token إلى Worker.
3. يتحقق Worker من توقيع التوكن والجمهور والمشروع، ثم يفحص أحد مسارات المسؤول المعتمدة في قواعد Firebase.
4. ينشئ Worker توقيع Cloudinary ويعيد بيانات رفع قصيرة العمر.
5. يرفع المتصفح الصورة مباشرة إلى Cloudinary.
6. تحفظ لوحة الإدارة رابط `secure_url` في مستند برنامج أو خبر أو مذيع.

لا يوضع `CLOUDINARY_API_SECRET` في المتصفح أو مستودع GitHub. تحقق جهة الرفع من الحجم والنوع، ولا تعتمد على تحقق الواجهة وحده.

## إعداد Cloudinary وWorker

أنشئ حساب Cloudinary، ثم اضبط إعدادات Worker التالية في بيئة Cloudflare:

- `FIREBASE_PROJECT_ID`: معرف مشروع Firebase.
- `CLOUDINARY_CLOUD_NAME`: اسم Cloudinary.
- `CLOUDINARY_API_KEY`: مفتاح Cloudinary العام.
- `CLOUDINARY_API_SECRET`: سر Cloudinary في خانة Worker Secret.
- `ALLOWED_ORIGIN`: الأصل الدقيق للموقع؛ لمستودع Pages الحالي `https://a75m3d.github.io`.

يتبع Worker مسارات التفويض نفسها في قواعد Firebase: مطالبة Firebase المخصصة `admin: true`، أو هوية المسؤول الثابتة الموجودة في قواعد المحطة، أو مستند `admins/{uid}` الذي يقرأه المستخدم نفسه عبر قواعد Firestore. يجب إصدار المطالبة عبر Firebase Admin SDK من بيئة موثوقة، ثم على المسؤول تجديد تسجيل الدخول كي يحصل على توكن حديث.

## إعداد الموقع

عرّف `VITE_IMAGE_SIGNER_URL` ضمن GitHub Actions Variables أو Secrets، مثلاً رابط Worker المنتهي بـ `.workers.dev`. لا تضع أي من أسرار Cloudinary في إعدادات الواجهة. إذا لم يُضبط الرابط، تبقى ميزة رفع الصور معطلة مع رسالة توضيحية.

## حدود الرفع

- المجموعات: `programs` و`news` و`presenters`.
- الصيغ: JPEG وPNG وWebP وGIF.
- الحد الذي تفرضه الواجهة: 5 ميجابايت.
- لا يخزن Firestore الصور؛ يخزن الرابط فقط.
