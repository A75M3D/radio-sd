import { useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { CalendarDays, Home, Mic2, MoreHorizontal, Newspaper } from 'lucide-react'
import { useApp } from '../app/AppContext'
import { BRAND_NAME, BRAND_DESCRIPTION } from '../data/brand'
import { Brand } from './Brand'
import { CloudCasterPlayer } from './CloudCasterPlayer'
import { PwaInstallButton } from './PwaInstallButton'

const navItems = [
  { to: '/', label: 'الرئيسية', shortLabel: 'الرئيسية', icon: Home },
  { to: '/programs', label: 'البرامج', shortLabel: 'البرامج', icon: CalendarDays },
  { to: '/presenters', label: 'المذيعون', shortLabel: 'المذيعون', icon: Mic2 },
  { to: '/news', label: 'الأخبار', shortLabel: 'الأخبار', icon: Newspaper },
  { to: '/more', label: 'المزيد', shortLabel: 'المزيد', icon: MoreHorizontal },
]

function AppNavigation({ mobile = false }: { mobile?: boolean }) {
  return <nav className={mobile ? 'app-bottom-nav' : 'app-sidebar-nav'} aria-label="التنقل الرئيسي">
    {navItems.map(({ to, label, shortLabel, icon: Icon }) => <NavLink
      key={to}
      to={to}
      end={to === '/'}
      aria-label={label}
      className={({ isActive }) => `${mobile ? 'app-tab' : 'app-sidebar-link'} ${isActive ? 'is-active' : ''}`}
    >
      <Icon size={mobile ? 20 : 19} strokeWidth={2} aria-hidden="true" />
      <span>{mobile ? shortLabel : label}</span>
    </NavLink>)}
  </nav>
}

const routeMetadata: Record<string, { title: string; description: string }> = {
  '/': { title: 'الرئيسية', description: BRAND_DESCRIPTION },
  '/programs': { title: 'البرامج', description: 'جدول البرامج المنشورة على radio.sd.' },
  '/presenters': { title: 'المذيعون', description: 'ملفات التعريف المنشورة لفريق التقديم على radio.sd.' },
  '/news': { title: 'الأخبار', description: 'الأخبار والمواد الإعلامية المنشورة على radio.sd.' },
  '/about': { title: 'عن الإذاعة', description: BRAND_DESCRIPTION },
  '/contact': { title: 'تواصل معنا', description: 'قنوات التواصل المنشورة لمنصة radio.sd.' },
  '/more': { title: 'المزيد', description: 'معلومات وخدمات radio.sd.' },
  '/admin': { title: 'استوديو الإدارة', description: 'إدارة محتوى وبث radio.sd.' },
}

export function Layout() {
  const { data } = useApp()
  const location = useLocation()
  const metadata = routeMetadata[location.pathname] ?? routeMetadata['/']

  useEffect(() => {
    document.title = `${metadata.title} | ${BRAND_NAME}`
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    description?.setAttribute('content', metadata.description)
    document.querySelector<HTMLMetaElement>('meta[property="og:title"]')?.setAttribute('content', document.title)
    document.querySelector<HTMLMetaElement>('meta[property="og:description"]')?.setAttribute('content', metadata.description)
    const canonicalPath = location.pathname === '/' ? '/' : `${location.pathname.replace(/\/$/, '')}/`
    const pageUrl = `https://a75m3d.github.io/radio-sd${canonicalPath}`
    document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.setAttribute('href', pageUrl)
    document.querySelector<HTMLMetaElement>('meta[property="og:url"]')?.setAttribute('content', pageUrl)
  }, [metadata, location.pathname])

  return <div className="app-shell app-shell--product">
    <a className="skip-link" href="#main-content">تخطَّ إلى المحتوى</a>
    <header className="app-header">
      <div className="app-header__inner">
        <Brand logoUrl={data.settings.logoUrl} />
        <div className="app-header__status"><i /><span>مشغل البث الرسمي من Caster.fm</span></div>
        <PwaInstallButton compact />
      </div>
    </header>

    <div className="app-workspace">
      <aside className="app-sidebar" aria-label="قائمة التطبيق">
        <div className="app-sidebar__label">استكشف radio.sd</div>
        <AppNavigation />
        <div className="app-sidebar__note"><span className="app-sidebar__note-dot" /><span>البث والبرامج<br /><b>من المصدر الرسمي</b></span></div>
      </aside>

      <main id="main-content" tabIndex={-1} className={`app-main ${location.pathname === '/' ? 'app-main--home' : ''}`} key={location.pathname}>
        <Outlet />
      </main>
    </div>

    <CloudCasterPlayer />
    <AppNavigation mobile />
  </div>
}
