import { Link } from 'react-router-dom'
import { useState } from 'react'
import { Radio, Waves } from 'lucide-react'
import { BRAND_NAME, BRAND_TAGLINE } from '../data/brand'

function resolveLogoUrl(path?: string) {
  const configuredPath = !path || /(?:^|\/)radio-mark\.svg$/i.test(path)
    ? '/images/radio-sd-official-logo.webp'
    : path
  if (/^https:\/\//i.test(configuredPath)) return configuredPath
  if (!configuredPath.startsWith('/')) return ''
  const base = import.meta.env.BASE_URL
  if (configuredPath.startsWith(base)) return configuredPath
  return `${base}${configuredPath.replace(/^\/+/, '')}`
}

export function Brand({ compact = false, logoUrl }: { compact?: boolean; logoUrl?: string }) {
  const resolvedLogoUrl = resolveLogoUrl(logoUrl)
  const [failedLogoUrl, setFailedLogoUrl] = useState('')
  return (
    <Link className={`brand ${compact ? 'brand--compact' : ''}`} to="/" aria-label={`${BRAND_NAME} — ${BRAND_TAGLINE}`}>
      <span className="brand__mark">{resolvedLogoUrl && resolvedLogoUrl !== failedLogoUrl ? <img src={resolvedLogoUrl} alt="" onError={() => setFailedLogoUrl(resolvedLogoUrl)} /> : <Waves size={compact ? 20 : 25} strokeWidth={2.5} />}</span>
      <span className="brand__copy"><strong dir="ltr">{BRAND_NAME}</strong><small dir="ltr">{BRAND_TAGLINE}</small></span>
    </Link>
  )
}

export function StatusPill({ status }: { status: 'live' | 'offline' }) {
  return <span className={`status-pill status-pill--${status}`}><i />{status === 'live' ? 'على الهواء الآن' : 'البث متوقف'}</span>
}

export function StationStamp() {
  return <div className="station-stamp"><Radio size={14} /> <bdi dir="ltr">RADIO.SD / SUDAN</bdi></div>
}
