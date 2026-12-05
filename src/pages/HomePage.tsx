import { ArrowLeft, CalendarDays, Clock3, Headphones, Mic2, Newspaper, Radio, ShieldCheck, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '../app/AppContext'
import { BRAND_AR_TAGLINE, BRAND_NAME, BRAND_TAGLINE } from '../data/brand'
import { formatScheduleDate, getProgramSchedule } from '../lib/schedule'

function formatNewsDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const [year, month, day] = value.split('-').map(Number)
  return new Intl.DateTimeFormat('ar-SD', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(Date.UTC(year, month - 1, day, 12)))
}

export function HomePage() {
  const { data } = useApp()
  const schedule = getProgramSchedule(data.programs)
  const featuredProgram = schedule.conflict ? undefined : schedule.current ?? schedule.upcoming
  const latestNews = [...data.news]
    .filter((item) => item.published)
    .sort((a, b) => b.date.localeCompare(a.date))[0]
  const publishedPrograms = data.programs.filter((program) => program.published)
  const orderedPrograms = [...publishedPrograms].sort((a, b) => {
    if (featuredProgram && a.id === featuredProgram.id) return -1
    if (featuredProgram && b.id === featuredProgram.id) return 1
    return a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime)
  })
  const isAnnouncedLive = data.settings.streamStatus === 'live'
  const streamStatusLabel = isAnnouncedLive ? 'مباشر حسب الحالة المعلنة' : 'متوقف حسب الحالة المعلنة'

  const openOfficialPlayer = () => {
    const player = document.getElementById('radio-player')
    window.dispatchEvent(new Event('radio:open-player'))
    player?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    player?.classList.add('caster-player-shell--highlight')
    window.setTimeout(() => player?.classList.remove('caster-player-shell--highlight'), 1400)
  }

  return <div className="app-page app-home">
    <section className="radio-hero" aria-labelledby="radio-hero-title">
      <div className="radio-hero__copy">
        <div className="radio-hero__eyebrow"><span className="radio-hero__eyebrow-en" dir="ltr">{BRAND_TAGLINE}</span><span>{BRAND_AR_TAGLINE}</span></div>
        <h1 id="radio-hero-title" dir="ltr">{BRAND_NAME}</h1>
        <p className="radio-hero__tagline">صوت السودان يجمعنا.</p>
        <p className="radio-hero__description">استمع عبر مشغل البث الرسمي، واكتشف البرامج والأخبار التي تنشرها إدارة المحطة. لا يبدأ الصوت إلا باختيارك.</p>
        <div className="radio-hero__actions">
          <button className="radio-hero__primary" type="button" onClick={openOfficialPlayer}><Headphones size={18} /> استمع الآن</button>
          <Link className="radio-hero__secondary" to="/programs">استكشف البرامج <ArrowLeft size={16} /></Link>
        </div>
        <div className="radio-hero__meta">
          <span className={`radio-hero__status ${isAnnouncedLive ? 'radio-hero__status--live' : ''}`}><i />{streamStatusLabel}</span>
          <span className="radio-hero__official"><ShieldCheck size={14} /> Caster.fm الرسمي</span>
        </div>
      </div>
      <div className="radio-hero__visual" aria-hidden="true">
        <span className="radio-hero__ring radio-hero__ring--outer" />
        <span className="radio-hero__ring radio-hero__ring--inner" />
        <div className="radio-hero__record"><div className="radio-hero__record-core"><Radio size={35} strokeWidth={1.8} /></div><span dir="ltr">SD</span></div>
        <div className="radio-hero__wave">{[18, 31, 22, 43, 28, 51, 34, 46, 20, 38, 26, 16].map((height, index) => <i key={index} style={{ height }} />)}</div>
        <div className="radio-hero__visual-caption"><span>OFFICIAL PLAYER</span><b dir="ltr">radio.sd</b></div>
      </div>
      <div className="radio-hero__foot"><span>استمع من داخل المشغل؛ لا يبدأ الصوت تلقائياً.</span><span dir="ltr">DIGITAL RADIO · SUDAN</span></div>
    </section>

    <section className="app-section app-section--programs">
      <div className="app-section__heading"><div><span className="eyebrow">على جدول الإذاعة</span><h2>البرامج</h2></div><Link to="/programs" className="app-section__link">كل البرامج <ArrowLeft size={15} /></Link></div>
      {orderedPrograms.length ? <div className="app-program-grid">
        {orderedPrograms.slice(0, 2).map((program) => {
          const isCurrent = schedule.current?.id === program.id
          const isUpcoming = !isCurrent && schedule.upcoming?.id === program.id
          const isFeatured = isCurrent || isUpcoming
          return <article className={`app-program-card ${isFeatured ? 'app-program-card--featured' : ''}`} key={program.id}>
            <div className="app-program-card__icon">{isCurrent ? <Mic2 size={19} /> : <CalendarDays size={19} />}</div>
            <span className="eyebrow">{isCurrent ? 'على جدول البث الآن' : isUpcoming ? 'التالي على جدول اليوم' : 'برنامج مجدول'}</span>
            <h3>{program.title}</h3>
            <p>{program.topic || program.description}</p>
            <div className="app-program-card__footer"><span><Clock3 size={14} /> {program.startTime} — {program.endTime}</span><span><UserRound size={14} /> {program.presenter}</span></div>
          </article>
        })}
      </div> : <div className="empty-state"><CalendarDays size={22} /><p>لا توجد برامج منشورة حالياً. سيظهر الجدول هنا عند إضافته من الإدارة.</p></div>}
    </section>

    <section className="app-section app-section--news">
      <div className="app-section__heading"><div><span className="eyebrow">من غرفة الأخبار</span><h2>الأخبار</h2></div><Link to="/news" className="app-section__link">كل الأخبار <ArrowLeft size={15} /></Link></div>
      {latestNews ? <Link to="/news" className="app-news-preview">
        <span className="app-news-preview__icon"><Newspaper size={20} /></span>
        <span className="app-news-preview__body"><small>{latestNews.category} · {formatNewsDate(latestNews.date)}</small><strong>{latestNews.title}</strong><span>{latestNews.excerpt}</span></span>
        <ArrowLeft size={17} className="app-news-preview__arrow" />
      </Link> : <div className="empty-state"><Newspaper size={22} /><p>لا توجد أخبار منشورة حالياً.</p></div>}
    </section>
  </div>
}
