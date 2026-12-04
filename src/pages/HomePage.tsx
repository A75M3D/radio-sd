import { ArrowLeft, CalendarDays, Clock3, Headphones, Mic2, Newspaper, Radio, Sparkles, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '../app/AppContext'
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
  const streamStatusLabel = data.settings.streamStatus === 'live' ? 'مباشر حسب حالة المحطة' : 'البث متوقف حسب حالة المحطة'

  const openOfficialPlayer = () => {
    const player = document.getElementById('radio-player')
    player?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    player?.classList.add('caster-player-shell--highlight')
    window.setTimeout(() => player?.classList.remove('caster-player-shell--highlight'), 1400)
  }

  return <div className="app-page app-home">
    <section className="app-home__welcome">
      <div>
        <span className="eyebrow"><Sparkles size={13} /> إذاعة وتلفزيون كسلا</span>
        <h1>صوت كسلا، أينما كنت</h1>
        <p>{data.settings.tagline}</p>
      </div>
      <span className="app-home__welcome-mark" aria-hidden="true"><Radio size={20} /><b>KS</b></span>
    </section>

    <section className="app-live-card" aria-label="البث الإذاعي">
      <div className="app-live-card__art" aria-hidden="true">
        <span className="app-live-orbit app-live-orbit--one" />
        <span className="app-live-orbit app-live-orbit--two" />
        <div className="app-live-mark"><Radio size={27} /><div className="app-live-wave">{[17, 28, 21, 36, 24, 31, 15].map((height, index) => <i key={index} style={{ height }} />)}</div></div>
      </div>
      <div className="app-live-card__content">
        <span className={`app-live-label ${data.settings.streamStatus === 'live' ? 'app-live-label--live' : 'app-live-label--offline'}`}><i /> {streamStatusLabel}</span>
        <h2>{featuredProgram?.title ?? data.settings.stationName}</h2>
        <p>{schedule.conflict ? 'يوجد تداخل بين مواعيد منشورة الآن؛ راجع جدول البرامج أو تواصل مع الإدارة.' : featuredProgram ? `${featuredProgram.presenter ? `مع ${featuredProgram.presenter} · ` : ''}${schedule.current ? 'على جدول اليوم' : `موعد قادم ${formatScheduleDate(featuredProgram.date)}`}` : 'استمع من المشغل الرسمي المدمج في الموقع.'}</p>
        <div className="app-live-card__meta"><span><Headphones size={15} /> Caster.fm</span><span>LIVE RADIO</span></div>
      </div>
      <button className="app-live-play" type="button" onClick={openOfficialPlayer} aria-label="الوصول إلى مشغل Caster.fm الرسمي">
        <Headphones size={20} />
        <span>افتح المشغل الرسمي</span>
      </button>
    </section>

    <p className="app-player-hint">يبدأ الصوت فقط من داخل مشغل Caster.fm عند ضغطك على زر التشغيل. حالة البث الفعلية تظهر في المشغل الرسمي.</p>

    <section className="app-section app-section--programs">
      <div className="app-section__heading"><div><span className="eyebrow">على جدول الإذاعة</span><h2>البرامج</h2></div><Link to="/programs" className="app-section__link">كل البرامج <ArrowLeft size={15} /></Link></div>
      {publishedPrograms.length ? <div className="app-program-grid">
        {publishedPrograms.slice(0, 2).map((program) => {
          const isCurrent = schedule.current?.id === program.id
          return <article className={`app-program-card ${isCurrent ? 'app-program-card--featured' : ''}`} key={program.id}>
            <div className="app-program-card__icon">{isCurrent ? <Mic2 size={19} /> : <CalendarDays size={19} />}</div>
            <span className="eyebrow">{isCurrent ? 'على جدول البث الآن' : 'برنامج مجدول'}</span>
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
