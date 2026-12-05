import { ExternalLink, Radio, Send } from 'lucide-react'
import { useApp } from '../app/AppContext'
import { BRAND_DESCRIPTION, BRAND_TAGLINE, publicBrandCopy } from '../data/brand'

export function AboutPage() {
  const { data } = useApp()
  const description = publicBrandCopy(data.settings.description, BRAND_DESCRIPTION)
  const tagline = publicBrandCopy(data.settings.tagline, BRAND_TAGLINE)
  return <div className="container page-container">
    <section className="page-intro page-intro--wide">
      <div><span className="eyebrow">من نحن</span><h1><bdi dir="ltr">radio.sd</bdi> <em>· {BRAND_TAGLINE}</em></h1><p>{description}</p></div>
      <div className="about-seal" aria-hidden="true"><Radio size={22} /><span>SD<br /><b>RADIO</b></span></div>
    </section>
    <section className="about-identity-card">
      <span className="about-identity-card__icon"><Radio size={24} /></span>
      <div><span className="eyebrow">العبارة التعريفية</span><h2 dir="ltr">{tagline}</h2><p>هوية radio.sd الرقمية؛ وتُدار معلومات المحطة من لوحة الإدارة.</p></div>
    </section>
    <div className="about-banner"><div><span className="eyebrow">البث الإذاعي</span><h2>استمع عبر مشغل Caster.fm الرسمي.</h2></div><span className="about-banner__waves" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ height: `${18 + (i * 13) % 48}px` }} />)}</span></div>
  </div>
}

export function ContactPage() {
  const contactUrl = `${import.meta.env.BASE_URL}contact.html`
  return <div className="container page-container contact-page">
    <section className="page-intro">
      <div><span className="eyebrow">نحن نسمعك</span><h1>تواصل <em>مع الإذاعة</em></h1><p>قنوات التواصل الرسمية المنشورة لمنصة radio.sd.</p></div>
      <Send size={40} className="page-intro__icon" />
    </section>
    <section className="contact-static-card">
      <div className="contact-static-card__icon"><Radio size={26} /></div>
      <div><span className="eyebrow">قنوات الإذاعة</span><h2>بيانات التواصل الرسمية</h2><p>تُعرض القنوات المتاحة في صفحة التواصل المخصصة.</p></div>
      <a className="button button--primary" href={contactUrl}>فتح صفحة التواصل <ExternalLink size={16} /></a>
    </section>
  </div>
}
