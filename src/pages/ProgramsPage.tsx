import { CalendarDays, Clock3, Mic2, Play, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '../app/AppContext'
import { getProgramSchedule, STATION_TIME_ZONE } from '../lib/schedule'

export function ProgramsPage() {
  const { data } = useApp()
  const schedule = getProgramSchedule(data.programs)
  const programs = data.programs
    .filter((program) => program.published)
    .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
  const todayLabel = new Intl.DateTimeFormat('ar-SD', { timeZone: STATION_TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())

  return <div className="container page-container">
    <section className="page-intro"><div><span className="eyebrow">الجدول الإذاعي</span><h1>برامجنا، <em>موعدك اليومي</em></h1><p>تعرض هذه الصفحة مواعيد البرامج المنشورة من إدارة الإذاعة.</p></div><span className="schedule-timezone">توقيت السودان · {todayLabel}</span></section>
    <div className="programs-layout">
      <aside className="programs-aside">
        <div className="aside-card"><CalendarDays size={22} /><strong>اليوم في السودان</strong><span>{todayLabel}</span><small>المواعيد معروضة بتوقيت السودان.</small></div>
        <div className="aside-card aside-card--dark"><Mic2 size={21} /><strong>هل لديك اقتراح؟</strong><span>تواصل مع الإذاعة</span><Link to="/contact">تواصل معنا ←</Link></div>
      </aside>
      <div className="program-list">
        {schedule.conflict && <div className="empty-state" role="alert"><CalendarDays size={22} /><p>توجد مواعيد منشورة متداخلة حالياً؛ لم يُميّز الموقع برنامجاً واحداً على أنه الجاري. يرجى مراجعة إدارة المحطة.</p></div>}
        {programs.map((program) => {
          const isCurrent = schedule.current?.id === program.id
          return <article className={`program-card ${isCurrent ? 'program-card--now' : ''}`} key={program.id}>
            <div className="program-card__image" style={{ backgroundImage: `${program.imageUrl ? `linear-gradient(180deg, transparent 35%, rgba(17,28,45,.78)), url("${program.imageUrl}")` : 'linear-gradient(145deg,#273b55,#a12639)'}` }}>
              <span>{isCurrent ? 'على جدول البث الآن' : 'مجدول'}</span>
              {isCurrent && <button className="program-card__play" onClick={() => document.getElementById('radio-player')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })} aria-label="انتقل إلى مشغل البث الرسمي"><Play size={17} fill="currentColor" /></button>}
            </div>
            <div className="program-card__body"><div className="program-card__meta"><span><Clock3 size={14} /> {program.startTime} — {program.endTime}</span><span>{program.day}</span></div><h2>{program.title}</h2><p>{program.description}</p><div className="program-card__footer"><span><UserRound size={15} /> {program.presenter}</span><span className="topic-tag">{program.topic}</span></div></div>
          </article>
        })}
        {!programs.length && <div className="empty-state"><CalendarDays size={22} /><p>لا توجد برامج منشورة حالياً. ستظهر مواعيد المحطة هنا عند اعتمادها.</p></div>}
      </div>
    </div>
  </div>
}
