import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth'
import { AlertCircle, BarChart3, Check, Cloud, ExternalLink, ImagePlus, LogIn, LogOut, Pencil, Plus, Radio, Save, Settings2, Trash2, Upload, UserRound, X } from 'lucide-react'
import { useApp } from '../app/AppContext'
import type { NewsItem, Presenter, Program, SiteSettings } from '../data/models'
import { BRAND_DESCRIPTION, BRAND_NAME, BRAND_TAGLINE, publicBrandCopy, publicStationName } from '../data/brand'
import { isAuthorizedAdmin } from '../lib/adminAccess'
import { firebaseAuth, firebaseEnabled, firestore } from '../lib/firebase'
import { uploadAdminImage } from '../lib/imageUpload'
import { findScheduleConflict, stationToday, stationWeekdayForDate } from '../lib/schedule'

const blankProgram = (): Program => { const date = stationToday(); return { id: '', title: '', description: '', presenter: '', topic: '', startTime: '07:00', endTime: '08:00', day: stationWeekdayForDate(date), date, imageUrl: '', accent: '#c9273b', published: false } }
const blankNews = (): NewsItem => ({ id: '', title: '', excerpt: '', content: '', date: stationToday(), category: '', imageUrl: '', published: false })
const blankPresenter = (): Presenter => ({ id: '', name: '', role: '', bio: '', imageUrl: '', published: false })

type AdminTab = 'overview' | 'broadcast' | 'programs' | 'news' | 'presenters'
type AuthState = 'checking' | 'signed-out' | 'authorized'

export function AdminPage() {
  const { data, dataMode, refreshData, updateData, saveProgram, deleteProgram, saveNews, deleteNews, savePresenter, deletePresenter } = useApp()
  const [authState, setAuthState] = useState<AuthState>('checking')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loginBusy, setLoginBusy] = useState(false)
  const [activeTab, setActiveTab] = useState<AdminTab>('overview')
  const [programDraft, setProgramDraft] = useState<Program | null>(null)
  const [newsDraft, setNewsDraft] = useState<NewsItem | null>(null)
  const [presenterDraft, setPresenterDraft] = useState<Presenter | null>(null)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    const auth = firebaseAuth
    if (!firebaseEnabled || !auth) {
      setAuthState('signed-out')
      setLoginError('تسجيل دخول الإدارة غير متاح قبل تهيئة Firebase Authentication.')
      return
    }
    let active = true
    let sequence = 0
    const unsubscribe = onAuthStateChanged(auth, async (user: User | null) => {
      const current = ++sequence
      setAuthState('checking')
      if (!user) {
        if (active && current === sequence) setAuthState('signed-out')
        return
      }
      try {
        const authorized = await isAuthorizedAdmin(user, firestore)
        if (!active || current !== sequence) return
        if (authorized) {
          setAuthState('authorized')
          setLoginError('')
          await refreshData()
        } else {
          setLoginError('هذا الحساب غير مخوّل للوصول إلى لوحة الإدارة.')
          await signOut(auth)
          if (active && current === sequence) setAuthState('signed-out')
        }
      } catch {
        if (active && current === sequence) {
          setLoginError('تعذر التحقق من صلاحيات الحساب. تحقق من إعدادات Firebase ثم أعد المحاولة.')
          setAuthState('signed-out')
        }
      }
    })
    return () => { active = false; unsubscribe() }
  }, [refreshData])

  const login = async (event: React.FormEvent) => {
    event.preventDefault()
    setLoginError('')
    if (!firebaseAuth) {
      setLoginError('لم يتم إعداد Firebase Authentication. لا يوجد تسجيل دخول تجريبي.')
      return
    }
    setLoginBusy(true)
    try {
      await signInWithEmailAndPassword(firebaseAuth, email.trim(), password)
      setPassword('')
    } catch {
      setLoginError('تعذر تسجيل الدخول. تحقق من بيانات Firebase Authentication وصلاحية الحساب الإداري.')
    } finally {
      setLoginBusy(false)
    }
  }

  const logout = async () => {
    if (firebaseAuth) await signOut(firebaseAuth).catch(() => undefined)
    setAuthState('signed-out')
  }

  const saveSettings = async (settings: SiteSettings) => {
    setSaveError('')
    try {
      await updateData({ ...data, settings })
      setSaved(true)
      window.setTimeout(() => setSaved(false), 2200)
    } catch {
      setSaveError('تعذر حفظ الإعدادات إلى Firebase. لم يتم تأكيد الحفظ.')
    }
  }

  if (authState === 'checking') return <div className="app-loading" role="status"><span /><b>جارٍ التحقق من صلاحيات الإدارة…</b></div>

  if (authState !== 'authorized') return <div className="admin-login-page"><div className="admin-login-card">
    <div className="admin-login-brand"><span><Radio size={22} /></span><div><strong>استوديو الإدارة</strong><small>radio.sd · {BRAND_TAGLINE}</small></div></div>
    <span className="eyebrow">دخول المسؤولين المصرح لهم</span><h1>تسجيل الدخول</h1><p>استخدم حساب Firebase Authentication المخوّل من إدارة المحطة.</p>
    {firebaseEnabled && firebaseAuth ? <form onSubmit={login}>
      <label>البريد الإلكتروني<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required /></label>
      <label>كلمة المرور<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></label>
      {loginError && <div className="form-error" role="alert"><AlertCircle size={16} /> {loginError}</div>}
      <button className="button button--primary button--full" type="submit" disabled={loginBusy}><LogIn size={17} /> {loginBusy ? 'جارٍ التحقق…' : 'دخول إلى لوحة الإدارة'}</button>
    </form> : <div className="form-error" role="alert"><AlertCircle size={16} /> Firebase Authentication غير مهيأ. لا يمكن فتح الإدارة دون المصادقة.</div>}
    {!loginError && <p className="admin-login-hint">لا توجد بيانات دخول افتراضية أو إمكانية دخول تجريبي.</p>}
    <a className="back-to-site" href={import.meta.env.BASE_URL}>العودة إلى الموقع</a>
  </div></div>

  return <div className="admin-page"><div className="container admin-container">
    <header className="admin-topbar"><div><span className="eyebrow" dir="ltr">RADIO.SD / ADMIN</span><h1>استوديو الإدارة</h1></div><div className="admin-topbar__actions"><span className={`mode-label mode-label--${dataMode}`}><span />{dataMode === 'firebase' ? 'Firebase متصل' : 'تخزين محلي'}</span><button className="button button--soft" onClick={logout}><LogOut size={16} /> خروج</button></div></header>
    <div className="admin-layout">
      <aside className="admin-sidebar" aria-label="أقسام الإدارة">
        <AdminNavButton active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon={<BarChart3 size={17} />}>نظرة عامة</AdminNavButton>
        <AdminNavButton active={activeTab === 'broadcast'} onClick={() => setActiveTab('broadcast')} icon={<Radio size={17} />}>إعدادات المحطة</AdminNavButton>
        <AdminNavButton active={activeTab === 'programs'} onClick={() => setActiveTab('programs')} icon={<Settings2 size={17} />}>البرامج والجدول</AdminNavButton>
        <AdminNavButton active={activeTab === 'news'} onClick={() => setActiveTab('news')} icon={<Cloud size={17} />}>الأخبار</AdminNavButton>
        <AdminNavButton active={activeTab === 'presenters'} onClick={() => setActiveTab('presenters')} icon={<UserRound size={17} />}>المذيعون</AdminNavButton>
        <a className="admin-nav admin-nav--back" href={import.meta.env.BASE_URL}><ExternalLink size={17} /> فتح الموقع</a>
      </aside>
      <main className="admin-main">
        {activeTab === 'overview' && <Overview onNavigate={setActiveTab} />}
        {activeTab === 'broadcast' && <BroadcastSettings data={data.settings} onSaved={saveSettings} saved={saved} error={saveError} />}
        {activeTab === 'programs' && <ContentManager title="البرامج والجدول" count={data.programs.length} type="program" items={data.programs} onAdd={() => setProgramDraft({ ...blankProgram(), id: `program-${Date.now()}` })} onEdit={(item) => setProgramDraft(item as Program)} onDelete={deleteProgram} />}
        {activeTab === 'news' && <ContentManager title="الأخبار" count={data.news.length} type="news" items={data.news} onAdd={() => setNewsDraft({ ...blankNews(), id: `news-${Date.now()}` })} onEdit={(item) => setNewsDraft(item as NewsItem)} onDelete={deleteNews} />}
        {activeTab === 'presenters' && <PresenterManager items={data.presenters} onAdd={() => setPresenterDraft({ ...blankPresenter(), id: `presenter-${Date.now()}` })} onEdit={setPresenterDraft} onDelete={deletePresenter} />}
      </main>
    </div>
  </div>
    {programDraft && <ProgramEditor value={programDraft} onClose={() => setProgramDraft(null)} onSave={async (item) => {
      const program = { ...item, title: item.title.trim(), day: stationWeekdayForDate(item.date) }
      if (!program.title) throw new Error('أدخل اسم البرنامج أولاً.')
      if (!program.day || !/^([01]\d|2[0-3]):[0-5]\d$/.test(program.startTime) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(program.endTime) || program.startTime === program.endTime) throw new Error('تحقق من التاريخ ووقت البداية والنهاية.')
      const conflict = findScheduleConflict(program, data.programs)
      if (conflict) throw new Error(`يتعارض الموعد مع «${conflict.title}» المنشور.`)
      await saveProgram(program)
      setProgramDraft(null)
    }} />}
    {newsDraft && <NewsEditor value={newsDraft} onClose={() => setNewsDraft(null)} onSave={async (item) => { await saveNews(item); setNewsDraft(null) }} />}
    {presenterDraft && <PresenterEditor value={presenterDraft} onClose={() => setPresenterDraft(null)} onSave={async (item) => { await savePresenter(item); setPresenterDraft(null) }} />}
  </div>
}

function AdminNavButton({ active, onClick, icon, children }: { active: boolean; onClick: () => void; icon: React.ReactNode; children: React.ReactNode }) {
  return <button className={active ? 'admin-nav admin-nav--active' : 'admin-nav'} type="button" onClick={onClick}>{icon}{children}</button>
}

function Overview({ onNavigate }: { onNavigate: (tab: AdminTab) => void }) {
  const { data, dataMode } = useApp()
  const count = { programs: data.programs.length, news: data.news.length, presenters: data.presenters.length }
  return <>
    <div className="admin-welcome"><div><span className="eyebrow">radio.sd · {BRAND_TAGLINE}</span><h2>إدارة المحتوى والبث.</h2><p>تُعرض البيانات المنشورة بعد إضافتها واعتمادها.</p></div><div className="admin-welcome__signal"><span className="signal-dot" /><strong>{data.settings.streamStatus === 'live' ? 'الحالة المعلنة: مباشر' : 'الحالة المعلنة: متوقف'}</strong><small>حالة الاتصال الفعلية تظهر في مشغل Caster.fm.</small></div></div>
    <div className="stats-grid"><div className="stat-card"><span>حالة المحطة المعلنة</span><strong>{data.settings.streamStatus === 'live' ? 'LIVE' : 'OFF'}</strong><small>ليست فحصاً آلياً للخادم</small></div><div className="stat-card"><span>البرامج</span><strong>{count.programs}</strong><small>برامج محفوظة</small></div><div className="stat-card"><span>الأخبار</span><strong>{count.news}</strong><small>مواد محفوظة</small></div><div className="stat-card"><span>المذيعون</span><strong>{count.presenters}</strong><small>ملفات تعريفية</small></div></div>
    <div className="admin-shortcuts"><button onClick={() => onNavigate('broadcast')}><Radio size={19} /><span><strong>تحديث معلومات المحطة</strong><small>الاسم والعبارة والحالة المعلنة</small></span><span>←</span></button><button onClick={() => onNavigate('programs')}><Settings2 size={19} /><span><strong>إدارة البرامج والجدول</strong><small>إضافة برنامج أو تحديث موعده</small></span><span>←</span></button><button onClick={() => onNavigate('presenters')}><UserRound size={19} /><span><strong>إدارة المذيعين</strong><small>تحديث ملفات التعريف والصور</small></span><span>←</span></button><button onClick={() => onNavigate('news')}><Cloud size={19} /><span><strong>إدارة الأخبار</strong><small>إضافة مادة أو تعديلها</small></span><span>←</span></button></div>
    <p className="admin-overview-source">مصدر البيانات الحالي: {dataMode === 'firebase' ? 'Firebase / Firestore' : 'التخزين المحلي لهذا المتصفح'}.</p>
  </>
}

function BroadcastSettings({ data, onSaved, saved, error }: { data: SiteSettings; onSaved: (settings: SiteSettings) => Promise<void>; saved: boolean; error: string }) {
  const [draft, setDraft] = useState(() => ({
    ...data,
    stationName: publicStationName(data.stationName),
    tagline: publicBrandCopy(data.tagline, BRAND_TAGLINE),
    description: publicBrandCopy(data.description, BRAND_DESCRIPTION),
  }))
  useEffect(() => setDraft({
    ...data,
    stationName: publicStationName(data.stationName),
    tagline: publicBrandCopy(data.tagline, BRAND_TAGLINE),
    description: publicBrandCopy(data.description, BRAND_DESCRIPTION),
  }), [data])
  const change = (key: keyof SiteSettings, value: string) => setDraft((current) => ({ ...current, [key]: value } as SiteSettings))

  return <section className="admin-section">
    <div className="admin-section__heading"><div><span className="eyebrow">معلومات المحطة</span><h2>إعدادات الموقع والبث</h2><p>يُستخدم مشغل Caster.fm الرسمي. لا يُدخل رابط بث صوتي منفصل هنا.</p></div>{saved && <span className="saved-toast" role="status"><Check size={16} /> تم الحفظ</span>}</div>
    <form className="settings-panel" onSubmit={(event) => { event.preventDefault(); void onSaved(draft) }}>
      <div className="form-section-title"><Radio size={18} /><span>حالة البث المعلنة</span></div>
      <div className="form-grid"><label>الحالة<select value={draft.streamStatus} onChange={(event) => change('streamStatus', event.target.value)}><option value="offline">متوقف</option><option value="live">مباشر</option></select><small>هذه الحالة يحددها المسؤول يدوياً؛ حالة الاتصال الفعلية تظهر داخل مشغل Caster.fm.</small></label></div>
      <div className="form-section-title"><Settings2 size={18} /><span>هوية المحطة</span></div>
      <div className="form-grid">
        <label>اسم الإذاعة<input value={draft.stationName || BRAND_NAME} onChange={(event) => change('stationName', event.target.value)} required /><small>العلامة الأساسية للموقع: radio.sd</small></label>
        <label>العبارة التعريفية<input value={draft.tagline} onChange={(event) => change('tagline', event.target.value)} /></label>
        <label className="form-span-2">النبذة التعريفية<textarea rows={3} value={draft.description} onChange={(event) => change('description', event.target.value)} /></label>
        <label className="form-span-2">رابط الشعار<input value={draft.logoUrl} onChange={(event) => change('logoUrl', event.target.value)} dir="ltr" placeholder="https://…" /></label>
      </div>
      <div className="admin-info-callout"><AlertCircle size={18} /><div><strong>تشغيل الصوت</strong><p>يعمل الاستماع حصراً من خلال المشغل الرسمي المضمّن. لا يضيف الموقع عنصر Audio مستقلاً، ولا يبدأ الصوت تلقائياً.</p></div></div>
      {error && <div className="form-error admin-save-error" role="alert"><AlertCircle size={16} /> {error}</div>}
      <div className="form-actions"><button className="button button--primary" type="submit"><Save size={16} /> حفظ الإعدادات</button></div>
    </form>
  </section>
}

type ContentItem = Program | NewsItem
function ContentManager({ title, count, type, items, onAdd, onEdit, onDelete }: { title: string; count: number; type: 'program' | 'news'; items: ContentItem[]; onAdd: () => void; onEdit: (item: ContentItem) => void; onDelete: (id: string) => Promise<void> }) {
  return <section className="admin-section"><div className="admin-section__heading"><div><span className="eyebrow">إدارة المحتوى</span><h2>{title}</h2><p>{count} عناصر محفوظة. المحتوى غير المنشور لا يظهر للجمهور.</p></div><button className="button button--primary" onClick={onAdd}><Plus size={17} /> {type === 'program' ? 'إضافة برنامج' : 'إضافة خبر'}</button></div>
    <div className="admin-content-list">{items.map((item) => <div className="admin-content-row" key={item.id}><div className="admin-content-thumb" style={{ backgroundImage: item.imageUrl ? `url("${item.imageUrl}")` : undefined }} /> <div className="admin-content-info"><strong>{item.title || 'عنصر بلا عنوان'}</strong><span>{type === 'program' ? `${(item as Program).date} · ${(item as Program).startTime} · ${(item as Program).presenter}` : `${(item as NewsItem).category} · ${(item as NewsItem).date}`}</span></div><span className={`publish-state ${item.published ? 'publish-state--on' : ''}`}>{item.published ? 'منشور' : 'مسودة'}</span><button className="icon-button" onClick={() => onEdit(item)} aria-label={`تعديل ${item.title}`}><Pencil size={16} /></button><button className="icon-button icon-button--danger" onClick={() => { if (window.confirm(`حذف «${item.title}»؟`)) void onDelete(item.id) }} aria-label={`حذف ${item.title}`}><Trash2 size={16} /></button></div>)}
      {!items.length && <div className="empty-state"><Cloud size={22} /><p>لا توجد عناصر بعد. أضف المحتوى الرسمي عند توفره.</p></div>}
    </div>
  </section>
}

function PresenterManager({ items, onAdd, onEdit, onDelete }: { items: Presenter[]; onAdd: () => void; onEdit: (item: Presenter) => void; onDelete: (id: string) => Promise<void> }) {
  return <section className="admin-section"><div className="admin-section__heading"><div><span className="eyebrow">فريق التقديم</span><h2>إدارة المذيعين</h2><p>{items.length} ملفات تعريفية. لا تُعرض البيانات للجمهور إلا عند نشرها.</p></div><button className="button button--primary" onClick={onAdd}><Plus size={17} /> إضافة مذيع</button></div>
    <div className="admin-content-list">{items.map((item) => <div className="admin-content-row" key={item.id}><div className="admin-content-thumb" style={{ backgroundImage: item.imageUrl ? `url("${item.imageUrl}")` : undefined }} /> <div className="admin-content-info"><strong>{item.name || 'اسم غير محدد'}</strong><span>{item.role || 'دور غير محدد'}</span></div><span className={`publish-state ${item.published ? 'publish-state--on' : ''}`}>{item.published ? 'منشور' : 'مسودة'}</span><button className="icon-button" onClick={() => onEdit(item)} aria-label={`تعديل ${item.name}`}><Pencil size={16} /></button><button className="icon-button icon-button--danger" onClick={() => { if (window.confirm(`حذف ملف «${item.name}»؟`)) void onDelete(item.id) }} aria-label={`حذف ${item.name}`}><Trash2 size={16} /></button></div>)}
      {!items.length && <div className="empty-state"><UserRound size={22} /><p>لا توجد ملفات مذيعين بعد. أضف البيانات المعتمدة من المحطة.</p></div>}
    </div>
  </section>
}

function ProgramEditor({ value, onClose, onSave }: { value: Program; onClose: () => void; onSave: (item: Program) => Promise<void> }) {
  const [draft, setDraft] = useState(value)
  const [uploading, setUploading] = useState(false)
  const change = (key: keyof Program, val: string | boolean) => setDraft((current) => ({ ...current, [key]: val, ...(key === 'date' ? { day: stationWeekdayForDate(String(val)) } : {}) }))
  const upload = async (file: File) => { setUploading(true); try { change('imageUrl', await uploadAdminImage(file, 'programs', value.id)) } catch (error) { window.alert(error instanceof Error ? error.message : 'تعذر رفع الصورة.') } finally { setUploading(false) } }
  return <EditorShell title={value.title ? 'تعديل برنامج' : 'برنامج جديد'} onClose={onClose} onSave={() => onSave(draft)} busy={uploading}>
    <div className="form-grid"><label>اسم البرنامج<input value={draft.title} onChange={(event) => change('title', event.target.value)} required /></label><label>المقدم<input value={draft.presenter} onChange={(event) => change('presenter', event.target.value)} /></label><label>الموضوع<input value={draft.topic} onChange={(event) => change('topic', event.target.value)} /></label><label>اليوم من التاريخ<input value={draft.day} readOnly /></label><label>تاريخ البث<input type="date" value={draft.date} onChange={(event) => change('date', event.target.value)} required /></label><label>من<input type="time" value={draft.startTime} onChange={(event) => change('startTime', event.target.value)} required /></label><label>إلى<input type="time" value={draft.endTime} onChange={(event) => change('endTime', event.target.value)} required /></label><label className="form-span-2">وصف البرنامج<textarea rows={3} value={draft.description} onChange={(event) => change('description', event.target.value)} /></label><label className="form-span-2">صورة البرنامج<div className="upload-field"><input type="url" value={draft.imageUrl} onChange={(event) => change('imageUrl', event.target.value)} placeholder="رابط صورة أو ارفع ملفاً" dir="ltr" /><label className="upload-button"><Upload size={15} /> {uploading ? 'جارٍ الرفع…' : 'رفع صورة'}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={uploading} onChange={(event) => event.target.files?.[0] && upload(event.target.files[0])} /></label></div></label><label className="toggle-field form-span-2"><input type="checkbox" checked={draft.published} onChange={(event) => change('published', event.target.checked)} /><span /> نشر البرنامج للجمهور</label></div>
  </EditorShell>
}

function NewsEditor({ value, onClose, onSave }: { value: NewsItem; onClose: () => void; onSave: (item: NewsItem) => Promise<void> }) {
  const [draft, setDraft] = useState(value)
  const [uploading, setUploading] = useState(false)
  const change = (key: keyof NewsItem, val: string | boolean) => setDraft((current) => ({ ...current, [key]: val }))
  const upload = async (file: File) => { setUploading(true); try { change('imageUrl', await uploadAdminImage(file, 'news', value.id)) } catch (error) { window.alert(error instanceof Error ? error.message : 'تعذر رفع الصورة.') } finally { setUploading(false) } }
  return <EditorShell title={value.title ? 'تعديل خبر' : 'خبر جديد'} onClose={onClose} onSave={() => onSave(draft)} busy={uploading}>
    <div className="form-grid"><label className="form-span-2">عنوان الخبر<input value={draft.title} onChange={(event) => change('title', event.target.value)} required /></label><label>التصنيف<input value={draft.category} onChange={(event) => change('category', event.target.value)} /></label><label>تاريخ النشر<input type="date" value={draft.date} onChange={(event) => change('date', event.target.value)} required /></label><label className="form-span-2">ملخص قصير<textarea rows={2} value={draft.excerpt} onChange={(event) => change('excerpt', event.target.value)} /></label><label className="form-span-2">تفاصيل الخبر<textarea rows={5} value={draft.content} onChange={(event) => change('content', event.target.value)} /></label><label className="form-span-2">صورة الخبر<div className="upload-field"><input type="url" value={draft.imageUrl} onChange={(event) => change('imageUrl', event.target.value)} placeholder="رابط صورة أو ارفع ملفاً" dir="ltr" /><label className="upload-button"><ImagePlus size={15} /> {uploading ? 'جارٍ الرفع…' : 'رفع صورة'}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={uploading} onChange={(event) => event.target.files?.[0] && upload(event.target.files[0])} /></label></div></label><label className="toggle-field form-span-2"><input type="checkbox" checked={draft.published} onChange={(event) => change('published', event.target.checked)} /><span /> نشر الخبر للجمهور</label></div>
  </EditorShell>
}

function PresenterEditor({ value, onClose, onSave }: { value: Presenter; onClose: () => void; onSave: (item: Presenter) => Promise<void> }) {
  const [draft, setDraft] = useState(value)
  const [uploading, setUploading] = useState(false)
  const change = (key: keyof Presenter, val: string | boolean) => setDraft((current) => ({ ...current, [key]: val }))
  const upload = async (file: File) => { setUploading(true); try { change('imageUrl', await uploadAdminImage(file, 'presenters', value.id)) } catch (error) { window.alert(error instanceof Error ? error.message : 'تعذر رفع الصورة.') } finally { setUploading(false) } }
  return <EditorShell title={value.name ? 'تعديل ملف مذيع' : 'ملف مذيع جديد'} onClose={onClose} onSave={() => onSave(draft)} busy={uploading}>
    <div className="form-grid"><label>الاسم<input value={draft.name} onChange={(event) => change('name', event.target.value)} required /></label><label>الدور أو التخصص<input value={draft.role} onChange={(event) => change('role', event.target.value)} /></label><label className="form-span-2">نبذة تعريفية<textarea rows={5} value={draft.bio} onChange={(event) => change('bio', event.target.value)} /></label><label className="form-span-2">الصورة<div className="upload-field"><input type="url" value={draft.imageUrl} onChange={(event) => change('imageUrl', event.target.value)} placeholder="رابط صورة أو ارفع ملفاً" dir="ltr" /><label className="upload-button"><Upload size={15} /> {uploading ? 'جارٍ الرفع…' : 'رفع صورة'}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={uploading} onChange={(event) => event.target.files?.[0] && upload(event.target.files[0])} /></label></div></label><label className="toggle-field form-span-2"><input type="checkbox" checked={draft.published} onChange={(event) => change('published', event.target.checked)} /><span /> نشر الملف للجمهور</label></div>
  </EditorShell>
}

function EditorShell({ title, onClose, onSave, children, busy = false }: { title: string; onClose: () => void; onSave: () => Promise<void>; children: React.ReactNode; busy?: boolean }) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving && !busy) onClose() }}><form className="editor-modal" role="dialog" aria-modal="true" aria-labelledby="editor-title" onSubmit={async (event) => { event.preventDefault(); if (saving || busy) return; setSaving(true); setError(''); try { await onSave() } catch (reason) { setError(reason instanceof Error ? reason.message : 'حدث خطأ غير متوقع.') } finally { setSaving(false) } }}>
    <header><div><span className="eyebrow">استوديو الإدارة</span><h2 id="editor-title">{title}</h2></div><button className="icon-button" type="button" onClick={onClose} aria-label="إغلاق" disabled={saving || busy}><X size={18} /></button></header>
    <div className="editor-modal__body">{children}{busy && <p role="status">جارٍ رفع الصورة؛ انتظر اكتمال الرفع قبل الحفظ.</p>}{error && <div className="form-error editor-error" role="alert"><AlertCircle size={16} /> تعذر تأكيد الحفظ: {error}</div>}</div>
    <footer className="form-actions"><button className="button button--soft" type="button" onClick={onClose} disabled={saving || busy}>إلغاء</button><button className="button button--primary" type="submit" disabled={saving || busy}><Save size={16} /> {busy ? 'جارٍ رفع الصورة…' : saving ? 'جارٍ الحفظ…' : 'حفظ'}</button></footer>
  </form></div>
}
