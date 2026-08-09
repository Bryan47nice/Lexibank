import { useState } from 'react'
import { Link } from 'react-router-dom'
import { t } from '@/i18n/zh-TW'
import { IconBook } from '@/components/icons'
import { SEED_BY_ID } from '@/data'
import { MASTERY_THRESHOLD, useMistakesStore } from '@/stores/mistakesStore'
import { useUiStore } from '@/stores/uiStore'
import type { Lang } from '@/types'

type Tab = 'all' | Lang

function tpl(s: string, vars: Record<string, string | number>): string {
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''))
}

export default function Mistakes() {
  const entries = useMistakesStore((s) => Object.values(s.entries))
  const clearResolved = useMistakesStore((s) => s.clearResolved)
  const setLang = useUiStore((s) => s.setLang)
  const [tab, setTab] = useState<Tab>('all')

  const all = [...entries].sort((a, b) => b.at - a.at)
  const list = tab === 'all' ? all : all.filter((e) => e.lang === tab)
  const hasResolved = list.some((e) => e.resolved)

  // 依語言各自的未訂正錯題，決定要顯示哪些重測按鈕
  const retestLangs = (tab === 'all' ? (['en', 'ja'] as Lang[]) : [tab]).filter((l) =>
    all.some((e) => !e.resolved && e.lang === l),
  )

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'all', label: t.mistakes.tabAll, count: all.length },
    { key: 'en', label: t.mode.en, count: all.filter((e) => e.lang === 'en').length },
    { key: 'ja', label: t.mode.ja, count: all.filter((e) => e.lang === 'ja').length },
  ]

  if (all.length === 0) {
    return (
      <div className="space-y-5">
        <h1 className="font-semibold">{t.mistakes.title}</h1>
        <div className="flex min-h-[40dvh] flex-col items-center justify-center rounded-2xl bg-slate-800 p-6 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-900/60 text-slate-500">
            <IconBook className="h-8 w-8" />
          </div>
          <p className="text-lg font-semibold">{t.mistakes.empty}</p>
          <p className="mt-2 text-sm text-slate-400">{t.mistakes.emptyHint}</p>
          <Link
            to="/quiz"
            className="mt-6 rounded-xl bg-slate-900/60 px-5 py-3 text-sm font-medium text-slate-300 active:bg-slate-700"
          >
            {t.mistakes.goQuiz}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-semibold">{t.mistakes.title}</h1>
        <span className="text-sm text-slate-400">{tpl(t.mistakes.count, { n: list.length })}</span>
      </div>

      <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-800 p-1">
        {tabs.map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`rounded-lg py-2 text-sm font-medium transition-colors ${
              tab === key ? 'bg-slate-900/80 text-white' : 'text-slate-400 active:bg-slate-700'
            }`}
          >
            {label}
            <span className="ml-1 text-xs text-slate-500 tabular-nums">{count}</span>
          </button>
        ))}
      </div>

      {retestLangs.length > 0 && (
        <div className={`grid gap-2 ${retestLangs.length > 1 ? 'grid-cols-2' : ''}`}>
          {retestLangs.map((l) => (
            <Link
              key={l}
              to="/quiz?mode=retest"
              onClick={() => setLang(l)}
              className={`block rounded-xl py-3 text-center text-sm font-semibold text-white ${
                l === 'en' ? 'bg-sky-500 active:bg-sky-600' : 'bg-rose-500 active:bg-rose-600'
              }`}
            >
              {l === 'en' ? t.mistakes.retestEn : t.mistakes.retestJa}
            </Link>
          ))}
        </div>
      )}

      {list.length === 0 ? (
        <div className="rounded-2xl bg-slate-800 p-6 text-center text-sm text-slate-400">
          {t.mistakes.emptyFiltered}
        </div>
      ) : (
        <ul className="space-y-3">
          {list.map((e) => {
            const item = SEED_BY_ID.get(e.itemId)
            const isJa = e.lang === 'ja'
            return (
              <li
                key={e.itemId}
                className={`rounded-2xl bg-slate-800 p-4 ${e.resolved ? 'opacity-60' : ''}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div lang={isJa ? 'ja' : 'en'} className="text-lg font-bold">
                      {item?.front ?? e.prompt}
                    </div>
                    {item?.reading && item.reading !== item.front && (
                      <div lang="ja" className="text-sm text-slate-400">
                        {item.reading}
                      </div>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {tab === 'all' && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          isJa ? 'bg-rose-600/30 text-rose-300' : 'bg-sky-600/30 text-sky-300'
                        }`}
                      >
                        {isJa ? 'JA' : 'EN'}
                      </span>
                    )}
                    {e.resolved ? (
                      <span className="rounded-full bg-emerald-600/30 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                        {t.mistakes.resolved}
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-900/60 px-2 py-0.5 text-[11px] font-semibold text-slate-400 tabular-nums">
                        {tpl(t.mistakes.masteryProgress, { c: e.correctStreak, n: MASTERY_THRESHOLD })}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-2 space-y-1 text-sm">
                  <div className="text-emerald-400">
                    {t.mistakes.correctAnswer}：{item?.meaning ?? e.correctAnswer}
                  </div>
                  {!e.resolved && (
                    <div className="text-red-400">
                      {t.mistakes.yourAnswer}：{e.chosenAnswer}
                    </div>
                  )}
                  {item?.example && (
                    <div lang={isJa ? 'ja' : 'en'} className="mt-1 text-slate-400">
                      {item.example}
                    </div>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <p className="text-center text-xs text-slate-500">
        {tpl(t.mistakes.resolvedHint, { n: MASTERY_THRESHOLD })}
      </p>
      {hasResolved && (
        <button
          onClick={() => clearResolved(tab === 'all' ? undefined : tab)}
          className="w-full rounded-xl bg-slate-800 py-3 text-sm font-medium text-slate-400 active:bg-slate-700"
        >
          {t.mistakes.clearResolved}
        </button>
      )}
    </div>
  )
}
