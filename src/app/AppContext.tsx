import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AppData, NewsItem, Presenter, Program } from '../data/models'
import { DEFAULT_DATA } from '../data/defaultData'
import { dataMode, loadData, persistData, removeFirestoreDocument, subscribeToSiteSettings } from '../lib/dataService'

const AppContext = createContext<{
  data: AppData
  loading: boolean
  dataMode: 'demo' | 'firebase'
  refreshData: () => Promise<void>
  updateData: (next: AppData) => Promise<void>
  saveProgram: (program: Program) => Promise<void>
  deleteProgram: (id: string) => Promise<void>
  saveNews: (news: NewsItem) => Promise<void>
  deleteNews: (id: string) => Promise<void>
  savePresenter: (presenter: Presenter) => Promise<void>
  deletePresenter: (id: string) => Promise<void>
} | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => structuredClone(DEFAULT_DATA))
  const [loading, setLoading] = useState(true)

  const refreshData = useCallback(async () => {
    setLoading(true)
    try {
      setData(await loadData())
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void refreshData() }, [refreshData])
  useEffect(() => subscribeToSiteSettings((settings) => setData((current) => ({ ...current, settings }))), [])

  const updateData = useCallback(async (next: AppData) => {
    await persistData(next)
    setData(next)
  }, [])

  const saveProgram = useCallback(async (program: Program) => {
    const next = { ...data, programs: data.programs.some((item) => item.id === program.id) ? data.programs.map((item) => item.id === program.id ? program : item) : [program, ...data.programs] }
    await updateData(next)
  }, [data, updateData])

  const deleteProgram = useCallback(async (id: string) => {
    const next = { ...data, programs: data.programs.filter((item) => item.id !== id) }
    await updateData(next)
    await removeFirestoreDocument('programs', id)
  }, [data, updateData])

  const saveNews = useCallback(async (news: NewsItem) => {
    const next = { ...data, news: data.news.some((item) => item.id === news.id) ? data.news.map((item) => item.id === news.id ? news : item) : [news, ...data.news] }
    await updateData(next)
  }, [data, updateData])

  const deleteNews = useCallback(async (id: string) => {
    const next = { ...data, news: data.news.filter((item) => item.id !== id) }
    await updateData(next)
    await removeFirestoreDocument('news', id)
  }, [data, updateData])

  const savePresenter = useCallback(async (presenter: Presenter) => {
    const next = { ...data, presenters: data.presenters.some((item) => item.id === presenter.id) ? data.presenters.map((item) => item.id === presenter.id ? presenter : item) : [presenter, ...data.presenters] }
    await updateData(next)
  }, [data, updateData])

  const deletePresenter = useCallback(async (id: string) => {
    const next = { ...data, presenters: data.presenters.filter((item) => item.id !== id) }
    await updateData(next)
    await removeFirestoreDocument('presenters', id)
  }, [data, updateData])

  const value = useMemo(() => ({ data, loading, dataMode: dataMode(), refreshData, updateData, saveProgram, deleteProgram, saveNews, deleteNews, savePresenter, deletePresenter }), [data, loading, refreshData, updateData, saveProgram, deleteProgram, saveNews, deleteNews, savePresenter, deletePresenter])
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = () => {
  const value = useContext(AppContext)
  if (!value) throw new Error('useApp must be used inside AppProvider')
  return value
}
