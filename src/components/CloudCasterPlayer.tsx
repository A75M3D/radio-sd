import { useEffect, useRef, useState } from 'react'
import { AlertCircle, ChevronDown, Headphones, Play, Radio, RefreshCw, ShieldCheck } from 'lucide-react'
import { BRAND_NAME, BRAND_TAGLINE } from '../data/brand'

const EMBED_SCRIPT = 'https://cdn.cloud.caster.fm/widgets/embed.js'
const FALLBACK_PUBLIC_TOKEN = '287cd409-f3d5-421f-80b6-d8a415ea6390'
const FALLBACK_CHANNEL_ID = 'a3591256-e078-4bd3-beb7-db3b74f924a3'

declare global {
  interface Window {
    casterfmWidgetsRescan?: () => void
  }
}

type PlayerLoadState = 'loading' | 'ready' | 'error'

export function CloudCasterPlayer() {
  const [loadState, setLoadState] = useState<PlayerLoadState>('loading')
  const [expanded, setExpanded] = useState(false)
  const widgetRef = useRef<HTMLDivElement>(null)
  const retryRef = useRef<() => void>(() => undefined)
  const publicToken = String(import.meta.env.VITE_CASTER_PUBLIC_TOKEN || FALLBACK_PUBLIC_TOKEN)
  const channelId = String(import.meta.env.VITE_CASTER_CHANNEL_ID || FALLBACK_CHANNEL_ID)

  useEffect(() => {
    let observer: MutationObserver | undefined
    let timer: number | undefined
    let active = true

    const revealReadyWidget = () => {
      if (widgetRef.current?.querySelector('iframe')) {
        if (active) setLoadState('ready')
        return true
      }
      return false
    }

    const beginWatch = () => {
      if (!widgetRef.current) return
      observer = new MutationObserver(revealReadyWidget)
      observer.observe(widgetRef.current, { childList: true, subtree: true })
      if (revealReadyWidget()) return
      timer = window.setTimeout(() => {
        if (active && !revealReadyWidget()) setLoadState('error')
      }, 18000)
    }

    const loadWidget = (forceReload = false) => {
      setLoadState('loading')
      if (timer) window.clearTimeout(timer)
      observer?.disconnect()

      let script = document.querySelector<HTMLScriptElement>(`script[src="${EMBED_SCRIPT}"]`)
      if (forceReload && script) {
        script.remove()
        script = null
      }
      if (script) {
        beginWatch()
        window.casterfmWidgetsRescan?.()
        return
      }

      script = document.createElement('script')
      script.src = EMBED_SCRIPT
      script.async = true
      script.onload = () => {
        window.casterfmWidgetsRescan?.()
        beginWatch()
      }
      script.onerror = () => { if (active) setLoadState('error') }
      document.body.appendChild(script)
    }

    retryRef.current = () => loadWidget(true)
    loadWidget()

    return () => {
      active = false
      observer?.disconnect()
      if (timer) window.clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    const openPlayer = () => setExpanded(true)
    window.addEventListener('radio:open-player', openPlayer)
    return () => window.removeEventListener('radio:open-player', openPlayer)
  }, [])

  return <section className={`caster-player-shell ${expanded ? 'caster-player-shell--expanded' : 'caster-player-shell--collapsed'}`} id="radio-player" aria-label="مشغل radio.sd الرسمي من Caster.fm" tabIndex={-1}>
    <div className="caster-player-shell__heading">
      <div className="caster-player-shell__title"><span className="caster-player-shell__icon"><Radio size={17} /></span><span><strong>البث الإذاعي</strong><small>{BRAND_NAME} · {BRAND_TAGLINE} · Caster.fm</small></span></div>
      <span className="caster-player-shell__secure"><ShieldCheck size={13} /> مشغل رسمي</span>
      <button className="caster-player-shell__toggle" type="button" aria-expanded={expanded} aria-controls="caster-player-widget" onClick={() => setExpanded((current) => !current)}>
        {expanded ? <><ChevronDown size={14} /> إخفاء المشغل</> : <><Play size={13} fill="currentColor" /> استمع الآن</>}
      </button>
    </div>
    <div className="caster-player-widget" id="caster-player-widget">
      <div
        ref={widgetRef}
        className="cstrEmbed"
        data-type="newStreamPlayer"
        data-publictoken={publicToken}
        data-theme="light"
        data-color="e81e4d"
        data-channelid={channelId}
        data-rendered="false"
      >
        <a href="https://www.caster.fm">Shoutcast Hosting</a>
        <a href="https://www.caster.fm">Stream Hosting</a>
        <a href="https://www.caster.fm">Radio Server Hosting</a>
      </div>
      {loadState === 'loading' && <p className="caster-player-widget__message" role="status"><Headphones size={14} /> جارٍ تحميل مشغل البث الرسمي…</p>}
      {loadState === 'ready' && <p className="caster-player-widget__message" role="status">حالة البث والصوت يعرضهما المشغل الرسمي. اضغط تشغيل لبدء الاستماع.</p>}
      {loadState === 'error' && <div className="caster-player-widget__error" role="alert"><AlertCircle size={14} /><span>تعذر تحميل مشغل البث الرسمي. تحقق من اتصال الإنترنت وحاول مجدداً.</span><button type="button" onClick={() => retryRef.current()} aria-label="إعادة تحميل مشغل البث"><RefreshCw size={15} /></button></div>}
    </div>
  </section>
}
