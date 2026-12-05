import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

const out = 'dist'
const origin = 'https://a75m3d.github.io'
const project = '/radio-sd'
const routes = [
  { path: '/', title: 'كل الإذاعات السودانية في مكان واحد', description: 'radio.sd — الإذاعات السودانية أونلاين. صوت السودان يجمعنا. استمع عبر مشغل Caster.fm الرسمي واكتشف المحتوى المنشور.', heading: 'radio.sd', body: 'الإذاعات السودانية أونلاين — صوت السودان يجمعنا. استخدم المشغل الرسمي للاستماع، وتصفّح البرامج والأخبار المنشورة من إدارة المحطة.', links: [['/programs/', 'البرامج'], ['/news/', 'الأخبار'], ['/about/', 'عن radio.sd']] },
  { path: '/programs/', title: 'البرامج', description: 'تصفّح البرامج المنشورة وجدول البث على radio.sd.', heading: 'البرامج', body: 'تعرّف على البرامج المنشورة وجدولها. تظهر هنا المعلومات التي أضافتها إدارة radio.sd واعتمدتها للنشر.', links: [['/news/', 'الأخبار'], ['/presenters/', 'المذيعون']] },
  { path: '/presenters/', title: 'المذيعون', description: 'ملفات التعريف المنشورة لفريق التقديم على radio.sd.', heading: 'المذيعون', body: 'تعرّف على فريق التقديم من خلال الملفات التعريفية التي تنشرها إدارة radio.sd. لا تُعرض أسماء غير موثقة.', links: [['/programs/', 'البرامج'], ['/about/', 'عن الإذاعة']] },
  { path: '/news/', title: 'الأخبار', description: 'الأخبار والمواد الإعلامية المنشورة على radio.sd.', heading: 'الأخبار', body: 'اقرأ الأخبار والمواد الإعلامية المنشورة من إدارة radio.sd. لا تُعرض مواد تجريبية أو غير معتمدة.', links: [['/programs/', 'البرامج'], ['/contact/', 'تواصل معنا']] },
  { path: '/more/', title: 'المزيد', description: 'معلومات وخدمات radio.sd.', heading: 'المزيد', body: 'اكتشف المعلومات والخدمات المتاحة في radio.sd، بما في ذلك التثبيت والتواصل والتعريف بالمنصة.', links: [['/about/', 'عن الإذاعة'], ['/contact/', 'تواصل معنا']] },
  { path: '/about/', title: 'عن radio.sd', description: 'تعرف على radio.sd، الإذاعات السودانية أونلاين، وصوت السودان يجمعنا.', heading: 'عن radio.sd', body: 'radio.sd منصة للاستماع إلى الإذاعات السودانية عبر الإنترنت. هويتنا: الإذاعات السودانية أونلاين — صوت السودان يجمعنا.', links: [['/contact/', 'تواصل معنا'], ['/programs/', 'البرامج']] },
  { path: '/contact/', title: 'تواصل معنا', description: 'قنوات التواصل المنشورة لمنصة radio.sd.', heading: 'تواصل معنا', body: 'تجد في هذه الصفحة قنوات التواصل التي أتاحتها إدارة radio.sd. استخدم المعلومات المنشورة داخل الموقع فقط.', links: [['/about/', 'عن radio.sd'], ['/news/', 'الأخبار']] },
  { path: '/admin/', title: 'دخول الإدارة', description: 'بوابة إدارة radio.sd.', heading: 'بوابة الإدارة', body: 'هذه بوابة الإدارة. يلزم تسجيل الدخول للوصول إلى أدوات إدارة المحتوى.', links: [['/', 'الرئيسية']], index: false },
]

const escapeHtml = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;')
const template = await readFile(join(out, 'index.html'), 'utf8')
const base = template.includes('src="/radio-sd/assets/') || template.includes('href="/radio-sd/assets/') ? `${project}/` : '/'
const asset = (path) => `${base}${path}`

for (const route of routes) {
  const url = `${origin}${project}${route.path === '/' ? '/' : route.path}`
  const links = route.links.map(([path, label]) => `<a href="${base}${path.replace(/^\//, '')}">${escapeHtml(label)}</a>`).join(' · ')
  const fallback = `<main id="content" class="seo-fallback"><h1>${escapeHtml(route.heading)}</h1><p>${escapeHtml(route.body)}</p><nav aria-label="روابط الموقع">${links}</nav><p><a href="${base}">العودة إلى الرئيسية</a></p></main>`
  let html = template
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(route.title)} | radio.sd — sudanese radio online</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${escapeHtml(route.description)}" />`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${escapeHtml(route.title)} | radio.sd" />`)
    .replace(/<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${escapeHtml(route.description)}" />`)
    .replace(/<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${url}" />`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${url}" />`)
    .replace(/<div id="root"><\/div>/, `<div id="root">${fallback}</div>`)
  if (route.index === false) html = html.replace('</head>', '<meta name="robots" content="noindex,nofollow" /></head>')
  const target = route.path === '/' ? join(out, 'index.html') : join(out, route.path, 'index.html')
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, html)
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.filter(({ index }) => index !== false).map(({ path }) => `  <url><loc>${origin}${project}${path === '/' ? '/' : path}</loc></url>`).join('\n')}\n</urlset>\n`
await writeFile(join(out, 'sitemap.xml'), sitemap)
await writeFile(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /radio-sd/admin/\nSitemap: ${origin}${project}/sitemap.xml\n`)
await writeFile(join(out, '404.html'), `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><meta name="theme-color" content="#123B5D"><title>الصفحة غير موجودة | radio.sd</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f3f8fc;color:#123b5d;font:16px/1.9 system-ui,sans-serif}main{max-width:620px;margin:24px;padding:36px;background:white;border:1px solid #dce8f1;border-radius:24px}h1{font-size:clamp(28px,6vw,44px);margin:0 0 12px}a{color:#c1123e;font-weight:700}</style></head><body><main><p>radio.sd · الإذاعات السودانية أونلاين</p><h1>هذه الصفحة غير موجودة</h1><p>ربما تغيّر الرابط أو لم تعد الصفحة متاحة.</p><a href="${base}">العودة إلى radio.sd</a></main></body></html>`)
