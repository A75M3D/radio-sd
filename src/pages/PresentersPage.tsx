import { Mic2, UserRound } from 'lucide-react'
import { useApp } from '../app/AppContext'

export function PresentersPage() {
  const { data } = useApp()
  const presenters = data.presenters.filter((presenter) => presenter.published)

  return <div className="container page-container">
    <section className="page-intro"><div><span className="eyebrow">أصوات الإذاعة</span><h1>المذيعون <em>وفريق التقديم</em></h1><p>تعريفات فريق التقديم المنشورة من إدارة إذاعة وتلفزيون كسلا.</p></div><Mic2 size={38} className="page-intro__icon" /></section>
    {presenters.length ? <div className="presenter-grid">{presenters.map((presenter) => <article className="presenter-card" key={presenter.id}>
      {presenter.imageUrl ? <img src={presenter.imageUrl} alt={`صورة ${presenter.name}`} loading="lazy" decoding="async" /> : <div className="presenter-card__placeholder" aria-hidden="true"><UserRound size={34} /></div>}
      <div className="presenter-card__body"><span className="eyebrow">{presenter.role || 'فريق التقديم'}</span><h2>{presenter.name}</h2>{presenter.bio && <p>{presenter.bio}</p>}</div>
    </article>)}</div> : <div className="empty-state"><UserRound size={22} /><p>لا توجد ملفات تعريفية منشورة حالياً. ستظهر المعلومات هنا بعد إضافتها واعتمادها من الإدارة.</p></div>}
  </div>
}
