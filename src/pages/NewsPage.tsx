import { ArrowLeft, CalendarDays, X } from 'lucide-react'
import { useState } from 'react'
import { useApp } from '../app/AppContext'
import type { NewsItem } from '../data/models'

function formatNewsDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const [year, month, day] = value.split('-').map(Number)
  return new Intl.DateTimeFormat('ar-SD', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(Date.UTC(year, month - 1, day, 12)))
}

export function NewsPage() {
  const { data } = useApp()
  const [selected, setSelected] = useState<NewsItem | null>(null)
  const news = [...data.news].filter((item) => item.published).sort((a, b) => b.date.localeCompare(a.date))

  return <div className="container page-container">
    <section className="page-intro"><div><span className="eyebrow">من غرفة الأخبار</span><h1>الأخبار <em>المنشورة</em></h1><p>المواد الإخبارية المنشورة من إدارة الإذاعة.</p></div><span className="heading-mark" dir="ltr">RADIO.SD / NEWS</span></section>
    {news.length ? <div className="news-grid">{news.map((item, index) => <article className={`news-card ${index === 0 ? 'news-card--featured' : ''}`} key={item.id}>
      <div className="news-card__image" style={{ backgroundImage: `${item.imageUrl ? `linear-gradient(180deg, transparent 35%, rgba(15,26,41,.88)), url("${item.imageUrl}")` : 'linear-gradient(145deg,#273b55,#a12639)'}` }}><span>{item.category}</span><time>{formatNewsDate(item.date)}</time></div>
      <div className="news-card__body"><h2>{item.title}</h2><p>{item.excerpt}</p><button className="text-link" type="button" onClick={() => setSelected(item)}>اقرأ التفاصيل <ArrowLeft size={15} /></button></div>
    </article>)}</div> : <div className="empty-state"><CalendarDays size={22} /><p>لا توجد أخبار منشورة حالياً.</p></div>}
    {selected && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}>
      <article className="news-modal" role="dialog" aria-modal="true" aria-labelledby="news-modal-title">
        <button className="icon-button modal-close" type="button" onClick={() => setSelected(null)} aria-label="إغلاق"><X size={18} /></button>
        <div className="news-modal__image" style={{ backgroundImage: selected.imageUrl ? `url("${selected.imageUrl}")` : 'linear-gradient(145deg,#273b55,#a12639)' }} />
        <div className="news-modal__body"><span className="eyebrow">{selected.category} · {formatNewsDate(selected.date)}</span><h2 id="news-modal-title">{selected.title}</h2><p>{selected.content}</p><button className="button button--ghost" type="button" onClick={() => setSelected(null)}>إغلاق</button></div>
      </article>
    </div>}
  </div>
}
