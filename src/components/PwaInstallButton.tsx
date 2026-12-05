import { useEffect, useRef, useState } from 'react'
import { Download, ExternalLink, X } from 'lucide-react'
import { BRAND_NAME, BRAND_TAGLINE } from '../data/brand'

type InstallChoice = { outcome: 'accepted' | 'dismissed'; platform?: string }
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<InstallChoice>
}
const INSTALL_PROMPT_READY_EVENT = 'radio:installpromptready'

declare global {
  interface Window {
    __radioSdInstallPrompt?: BeforeInstallPromptEvent
    __radioSdInstallListener?: boolean
  }
}

if (typeof window !== 'undefined' && !window.__radioSdInstallListener) {
  window.__radioSdInstallListener = true
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    window.__radioSdInstallPrompt = event as BeforeInstallPromptEvent
    window.dispatchEvent(new Event(INSTALL_PROMPT_READY_EVENT))
  })
}

function isStandalone() {
  return window.matchMedia?.('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
}

export function PwaInstallButton({ compact = false }: { compact?: boolean }) {
  const promptRef = useRef<BeforeInstallPromptEvent | null>(null)
  const [available, setAvailable] = useState(false)
  const [installed, setInstalled] = useState(false)
  const [showHelp, setShowHelp] = useState(false)

  useEffect(() => {
    setInstalled(isStandalone())
    promptRef.current = window.__radioSdInstallPrompt ?? null
    setAvailable(Boolean(promptRef.current))
    const onPrompt = () => {
      promptRef.current = window.__radioSdInstallPrompt ?? null
      setAvailable(Boolean(promptRef.current))
    }
    const onInstalled = () => {
      promptRef.current = null
      window.__radioSdInstallPrompt = undefined
      setAvailable(false)
      setInstalled(true)
    }
    const onDisplayModeChange = () => setInstalled(isStandalone())
    const media = window.matchMedia?.('(display-mode: standalone)')

    window.addEventListener(INSTALL_PROMPT_READY_EVENT, onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    media?.addEventListener?.('change', onDisplayModeChange)
    return () => {
      window.removeEventListener(INSTALL_PROMPT_READY_EVENT, onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
      media?.removeEventListener?.('change', onDisplayModeChange)
    }
  }, [])

  const install = async () => {
    if (installed) return
    const prompt = promptRef.current ?? window.__radioSdInstallPrompt ?? null
    if (!prompt) {
      setShowHelp(true)
      return
    }
    try {
      await prompt.prompt()
      const choice = await prompt.userChoice
      promptRef.current = null
      window.__radioSdInstallPrompt = undefined
      setAvailable(false)
      if (choice.outcome === 'accepted') setInstalled(true)
      else setShowHelp(true)
    } catch {
      setShowHelp(true)
    }
  }

  const isAppleMobile = (/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) && !('MSStream' in window)
  const label = installed ? 'مثبّت على جهازك' : 'ثبّت التطبيق'

  return <>
    <button
      className={`pwa-install-button ${compact ? 'pwa-install-button--compact' : ''} ${installed ? 'pwa-install-button--installed' : ''}`}
      type="button"
      onClick={() => void install()}
      aria-label={label}
      title={available ? `إضافة ${BRAND_NAME} إلى الشاشة الرئيسية` : label}
    >
      {installed ? <ExternalLink size={17} aria-hidden="true" /> : <Download size={17} aria-hidden="true" />}
      <span>{label}</span>
    </button>

    {showHelp && !installed && <div className="pwa-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowHelp(false) }}>
      <section className="pwa-install-modal" role="dialog" aria-modal="true" aria-labelledby="pwa-install-title">
        <button className="pwa-modal-close" type="button" onClick={() => setShowHelp(false)} aria-label="إغلاق"><X size={19} /></button>
        <span className="pwa-modal-icon"><Download size={23} /></span>
        <span className="eyebrow" dir="ltr">{BRAND_TAGLINE}</span>
        <h2 id="pwa-install-title">ثبّت <bdi dir="ltr">{BRAND_NAME}</bdi> كتطبيق ويب</h2>
        <p>استمع بسرعة من الشاشة الرئيسية، مع واجهة مستقلة وسهلة الوصول. التثبيت لا يحتاج إلى متجر تطبيقات.</p>
        <div className="pwa-install-steps">
          {isAppleMobile ? <>
            <div><b>١</b><span>افتح الرابط في Safari، ثم اضغط زر المشاركة.</span></div>
            <div><b>٢</b><span>اختر «إضافة إلى الشاشة الرئيسية» ثم اضغط «إضافة».</span></div>
          </> : /android/i.test(navigator.userAgent) ? <>
            <div><b>١</b><span>افتح الرابط في Chrome أو متصفح يدعم التثبيت، وليس داخل متصفح تطبيق آخر.</span></div>
            <div><b>٢</b><span>اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</span></div>
          </> : <>
            <div><b>١</b><span>افتح قائمة التثبيت في شريط عنوان المتصفح، إن ظهرت.</span></div>
            <div><b>٢</b><span>أو افتح قائمة المتصفح واختر «تثبيت {BRAND_NAME}».</span></div>
          </>}
        </div>
        <button className="button button--primary button--full" type="button" onClick={() => setShowHelp(false)}>حسنًا، فهمت</button>
      </section>
    </div>}
  </>
}
