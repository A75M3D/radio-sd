import type { AppData, NewsItem, Presenter, Program, SiteSettings } from '../data/models'
import { DEFAULT_DATA } from '../data/defaultData'
import { firebaseEnabled as firebaseConfigured } from './firebaseConfig'

const STORAGE_KEY = 'kassala-radio-data-v2'
const LEGACY_STORAGE_KEY = 'kassala-radio-data-v1'
const LEGACY_PROGRAMS = new Map([
  ['program-morning', 'صباح كسلا'],
  ['program-people', 'من الناس وإلى الناس'],
  ['program-culture', 'أوتار الشرق'],
  ['program-weekend', 'مساء الخير يا كسلا'],
])
const LEGACY_NEWS = new Map([
  ['news-1', 'إذاعة كسلا تطلق منصتها الرقمية الجديدة للجمهور'],
  ['news-2', 'حلقة خاصة عن أصوات الشرق في برنامج أوتار الشرق'],
  ['news-3', 'شاركنا صوتك: رسائل المستمعين مفتوحة طوال اليوم'],
])

const cleanLegacyItems = <T extends { id: string; title: string }>(items: T[] | undefined, samples: Map<string, string>) =>
  (Array.isArray(items) ? items : []).filter((item) => samples.get(item.id) !== item.title)

const normalizeSettings = (value: Partial<SiteSettings> | undefined): SiteSettings => ({
  stationName: typeof value?.stationName === 'string' ? value.stationName : DEFAULT_DATA.settings.stationName,
  tagline: typeof value?.tagline === 'string' ? value.tagline : DEFAULT_DATA.settings.tagline,
  description: typeof value?.description === 'string' ? value.description : DEFAULT_DATA.settings.description,
  logoUrl: typeof value?.logoUrl === 'string' ? value.logoUrl : DEFAULT_DATA.settings.logoUrl,
  streamStatus: value?.streamStatus === 'live' ? 'live' : 'offline',
})

const readLocal = (): AppData => {
  try {
    let raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      raw = localStorage.getItem(LEGACY_STORAGE_KEY)
      if (!raw) return structuredClone(DEFAULT_DATA)
    }
    const parsed = JSON.parse(raw) as Partial<AppData>
    const result: AppData = {
      settings: normalizeSettings(parsed.settings),
      programs: cleanLegacyItems(parsed.programs, LEGACY_PROGRAMS),
      news: cleanLegacyItems(parsed.news, LEGACY_NEWS),
      presenters: Array.isArray(parsed.presenters) ? parsed.presenters : [],
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(result))
    return result
  } catch {
    return structuredClone(DEFAULT_DATA)
  }
}

const writeLocal = (data: AppData) => localStorage.setItem(STORAGE_KEY, JSON.stringify(data))

const readFirebase = async (): Promise<AppData> => {
  const [{ collection, doc, getDocs, getDoc, query, where }, { firestore, firebaseAuth }] = await Promise.all([
    import('firebase/firestore'),
    import('./firebase'),
  ])
  if (!firestore) return structuredClone(DEFAULT_DATA)

  const readContent = async (collectionName: 'programs' | 'news' | 'presenters') => {
    const contentRef = collection(firestore, collectionName)
    if (firebaseAuth?.currentUser) {
      try {
        return await getDocs(contentRef)
      } catch {
        // Non-admin authenticated users still receive public, published records.
      }
    }
    return getDocs(query(contentRef, where('published', '==', true)))
  }

  const [settingsSnapshot, programsSnapshot, newsSnapshot, presentersSnapshot] = await Promise.all([
    getDoc(doc(firestore, 'settings', 'site')),
    readContent('programs'),
    readContent('news'),
    readContent('presenters'),
  ])

  const programs = cleanLegacyItems(programsSnapshot.docs.map((item) => item.data() as Program), LEGACY_PROGRAMS)
  const news = cleanLegacyItems(newsSnapshot.docs.map((item) => item.data() as NewsItem), LEGACY_NEWS)
  const presenters = presentersSnapshot.docs.map((item) => item.data() as Presenter)
  return {
    settings: normalizeSettings(settingsSnapshot.data() as Partial<SiteSettings> | undefined),
    programs,
    news,
    presenters,
  }
}

export const subscribeToSiteSettings = (onSettings: (settings: SiteSettings) => void): (() => void) => {
  if (!firebaseConfigured) return () => undefined
  let cancelled = false
  let unsubscribe: (() => void) | undefined
  void Promise.all([import('firebase/firestore'), import('./firebase')]).then(([{ doc, onSnapshot }, { firestore }]) => {
    if (cancelled || !firestore) return
    unsubscribe = onSnapshot(doc(firestore, 'settings', 'site'), (snapshot) => {
      if (snapshot.exists()) onSettings(normalizeSettings(snapshot.data() as Partial<SiteSettings>))
    }, (error) => console.warn('Live site settings sync failed.', error))
  }).catch((error) => console.warn('Could not start live site settings sync.', error))
  return () => {
    cancelled = true
    unsubscribe?.()
  }
}

export const dataMode = (): 'demo' | 'firebase' => firebaseConfigured ? 'firebase' : 'demo'

export const loadData = async (): Promise<AppData> => {
  if (!firebaseConfigured) return readLocal()
  try { return await readFirebase() } catch (error) {
    console.warn('Firebase unavailable; showing empty station data.', error)
    return structuredClone(DEFAULT_DATA)
  }
}

export const persistData = async (data: AppData): Promise<void> => {
  const normalized: AppData = {
    ...data,
    settings: normalizeSettings(data.settings),
    programs: data.programs,
    news: data.news,
    presenters: data.presenters,
  }
  if (!firebaseConfigured) {
    writeLocal(normalized)
    return
  }
  const [{ doc, setDoc }, { firestore }] = await Promise.all([
    import('firebase/firestore'),
    import('./firebase'),
  ])
  if (!firestore) throw new Error('Firebase غير متاح. لم يتم حفظ البيانات.')
  await Promise.all([
    setDoc(doc(firestore, 'settings', 'site'), normalized.settings),
    ...normalized.programs.map((item) => setDoc(doc(firestore, 'programs', item.id), item)),
    ...normalized.news.map((item) => setDoc(doc(firestore, 'news', item.id), item)),
    ...normalized.presenters.map((item) => setDoc(doc(firestore, 'presenters', item.id), item)),
  ])
}

export const removeFirestoreDocument = async (collectionName: 'programs' | 'news' | 'presenters', id: string) => {
  if (!firebaseConfigured) return
  const [{ doc, deleteDoc }, { firestore }] = await Promise.all([
    import('firebase/firestore'),
    import('./firebase'),
  ])
  if (firestore) await deleteDoc(doc(firestore, collectionName, id))
}
