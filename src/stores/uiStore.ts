import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Lang, UserSettings, JlptLevel } from '@/types'
import { DEFAULT_SETTINGS } from '@/types'

/** 日文複習範圍篩選 */
export type JaType = 'all' | 'vocab' | 'grammar'
export interface JaFilter {
  type: JaType
  level: 'all' | JlptLevel
}

interface UiState {
  lang: Lang
  settings: UserSettings
  /** 單字卡／學習統計的範圍 */
  jaFilter: JaFilter
  /** 刷題／模擬考的範圍（與單字卡各自獨立，互不影響） */
  jaQuizFilter: JaFilter
  setLang: (lang: Lang) => void
  toggleLang: () => void
  updateSettings: (patch: Partial<UserSettings>) => void
  setJaFilter: (patch: Partial<JaFilter>) => void
  setJaQuizFilter: (patch: Partial<JaFilter>) => void
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      lang: 'en',
      settings: DEFAULT_SETTINGS,
      jaFilter: { type: 'all', level: 'all' },
      jaQuizFilter: { type: 'all', level: 'all' },
      setLang: (lang) => set({ lang }),
      toggleLang: () => set((s) => ({ lang: s.lang === 'en' ? 'ja' : 'en' })),
      updateSettings: (patch) =>
        set((s) => ({ settings: { ...s.settings, ...patch } })),
      setJaFilter: (patch) => set((s) => ({ jaFilter: { ...s.jaFilter, ...patch } })),
      setJaQuizFilter: (patch) =>
        set((s) => ({ jaQuizFilter: { ...s.jaQuizFilter, ...patch } })),
    }),
    { name: 'dualpass-ui' },
  ),
)
