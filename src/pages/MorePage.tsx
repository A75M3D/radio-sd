import { ChevronLeft, ContactRound, FileText, Info, LayoutDashboard, Radio, ShieldCheck, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PwaInstallButton } from '../components/PwaInstallButton'
import { useApp } from '../app/AppContext'
import { BRAND_NAME, BRAND_TAGLINE, publicBrandCopy } from '../data/brand'

const destinations = [
  { to: '/about', title: 'عن الإذاعة', description: 'معلومات المحطة المحفوظة في الإعدادات الرسمية.', icon: Info },
  { to: '/presenters', title: 'المذيعون', description: 'ملفات التعريف المنشورة من إدارة الإذاعة.', icon: UserRound },
  { to: '/contact', title: 'تواصل معنا', description: 'قنوات التواصل الرسمية المتاحة.', icon: ContactRound },
  { to: '/admin', title: 'استوديو الإدارة', description: 'إدارة البث والبرامج والأخبار والمذيعين.', icon: LayoutDashboard },
]

export function MorePage() {
  const { data } = useApp()
  const tagline = publicBrandCopy(data.settings.tagline, BRAND_TAGLINE)
  return <div className="app-page more-page">
    <section className="page-intro app-page-intro">
      <div><span className="eyebrow">مساحة radio.sd</span><h1>المزيد <em>عن إذاعتنا</em></h1><p>إعدادات المحطة وخدماتها في مكان واحد.</p></div>
      <span className="more-page__seal"><Radio size={20} /> <bdi dir="ltr">RADIO.SD</bdi></span>
    </section>

    <section className="more-install-card">
      <div className="more-install-card__copy">
        <span className="more-install-card__icon"><ShieldCheck size={21} /></span>
        <div><span className="eyebrow">استمع بلمسة واحدة</span><h2>أضف <bdi dir="ltr">radio.sd</bdi> إلى شاشتك</h2><p>ثبّت نسخة الويب كتطبيق مستقل على هاتفك أو حاسوبك.</p></div>
      </div>
      <PwaInstallButton />
    </section>

    <section className="more-contact-spotlight" aria-label="بيانات التواصل">
      <div className="more-contact-spotlight__identity">
        <Radio size={24} />
        <div><span className="eyebrow">قنوات التواصل</span><h2>بيانات الإذاعة</h2><p>الوصول إلى معلومات التواصل المنشورة.</p></div>
      </div>
      <div className="more-contact-spotlight__actions"><Link to="/contact">كل بيانات التواصل <ChevronLeft size={16} /></Link></div>
    </section>

    <section className="more-destinations" aria-label="روابط التطبيق">
      {destinations.map(({ to, title, description, icon: Icon }) => <Link className="more-tile" to={to} key={to}>
        <span className="more-tile__icon"><Icon size={20} /></span>
        <span className="more-tile__copy"><strong>{title}</strong><small>{description}</small></span>
        <ChevronLeft size={18} aria-hidden="true" />
      </Link>)}
      <a className="more-tile" href={`${import.meta.env.BASE_URL}dev.html`}>
        <span className="more-tile__icon"><FileText size={20} /></span>
        <span className="more-tile__copy"><strong>الملف المهني للمطور</strong><small>صفحة مستقلة محفوظة ضمن المشروع.</small></span>
        <ChevronLeft size={18} aria-hidden="true" />
      </a>
    </section>

    <section className="more-contact-note">
      <span className="eyebrow" dir="ltr">{BRAND_TAGLINE}</span>
      <strong dir="ltr">{tagline}</strong>
      <span>© {new Date().getFullYear()} {BRAND_NAME}</span>
    </section>
  </div>
}
