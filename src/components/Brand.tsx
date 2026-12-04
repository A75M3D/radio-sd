import { Link } from 'react-router-dom'
import { Radio, Waves } from 'lucide-react'

function resolveLogoUrl(path?: string) {
  if (!path) return ''
  if (/^https:\/\//i.test(path)) return path
  if (!path.startsWith('/')) return ''
  const base = import.meta.env.BASE_URL
  if (path.startsWith(base)) return path
  return `${base}${path.replace(/^\/+/, '')}`
}

export function Brand({ compact = false, logoUrl }: { compact?: boolean; logoUrl?: string }) {
  const resolvedLogoUrl = resolveLogoUrl(logoUrl)
  return (
    <Link className={`brand ${compact ? 'brand--compact' : ''}`} to="/" aria-label="العودة إلى الصفحة الرئيسية">
      <span className="brand__mark">{resolvedLogoUrl ? <img src={resolvedLogoUrl} alt="" /> : <Waves size={compact ? 20 : 25} strokeWidth={2.5} />}</span>
      <span className="brand__copy"><strong>إذاعة وتلفزيون</strong><b>كسلا</b></span>
    </Link>
  )
}

export function StatusPill({ status }: { status: 'live' | 'offline' }) {
  return <span className={`status-pill status-pill--${status}`}><i />{status === 'live' ? 'على الهواء الآن' : 'البث متوقف'}</span>
}

export function StationStamp() {
  return <div className="station-stamp"><Radio size={14} /> KASSALA / LIVE</div>
}
