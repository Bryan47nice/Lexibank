import { useUiStore } from '@/stores/uiStore'
import { useSrsStore } from '@/stores/srsStore'
import { useQuestStore } from '@/stores/questStore'

export default function Stats() {
  const lang = useUiStore((s) => s.lang)
  const allCards = useSrsStore((s) => s.cards)
  const dueCount = useSrsStore((s) => s.dueCount)
  const newAvailableCount = useSrsStore((s) => s.newAvailableCount)
  const settings = useUiStore((s) => s.settings)
  const jaFilter = useUiStore((s) => s.jaFilter)
  const days = useQuestStore((s) => s.days)
  const streak = useQuestStore((s) => s.streak)

  // 計算統計數據
  const langCards = Object.values(allCards).filter((c) => {
    const deckType = c.deck
    return lang === 'en' ? deckType === 'toeic-vocab' : deckType.startsWith('n4-')
  })

  const filter = lang === 'ja' ? jaFilter : undefined
  const dueNow = dueCount(lang, filter)
  const availableNew = newAvailableCount(lang, settings.newCardsPerDay, filter)
  const masteredCards = Math.max(0, langCards.length - dueNow - availableNew)

  const completedDays = Object.values(days).filter((d) => d.completedAt !== undefined).length

  return (
    <div className="space-y-4">
      {/* 標題 */}
      <div>
        <h1 className="text-xl font-bold">📊 學習統計</h1>
        <p className="text-xs text-slate-400">{lang === 'en' ? 'TOEIC 備考' : 'JLPT N4 備考'}</p>
      </div>

      {/* 關鍵指標卡片 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-slate-800 p-4">
          <div className="text-2xl font-bold text-sky-400">{langCards.length}</div>
          <div className="text-xs text-slate-400">已引入項目</div>
        </div>
        <div className="rounded-2xl bg-slate-800 p-4">
          <div className="text-2xl font-bold text-rose-400">{availableNew}</div>
          <div className="text-xs text-slate-400">可學新卡</div>
        </div>
        <div className="rounded-2xl bg-slate-800 p-4">
          <div className="text-2xl font-bold text-emerald-400">{dueNow}</div>
          <div className="text-xs text-slate-400">待複習卡片</div>
        </div>
        <div className="rounded-2xl bg-slate-800 p-4">
          <div className="text-2xl font-bold text-amber-400">🔥 {streak}</div>
          <div className="text-xs text-slate-400">連續天數</div>
        </div>
      </div>

      {/* 打卡進度 */}
      <div className="rounded-2xl bg-slate-800 p-4">
        <h2 className="mb-3 font-semibold">打卡進度</h2>
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-slate-400">已完成天數</span>
          <span className="font-bold text-slate-100">{completedDays}</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900">
          <div
            className="h-full bg-gradient-to-r from-sky-500 to-rose-500 transition-all"
            style={{ width: `${Math.min((completedDays / 30) * 100, 100)}%` }}
          />
        </div>
        <div className="mt-2 text-xs text-slate-400">目標 30 天習慣養成</div>
      </div>

      {/* 卡片分布 */}
      <div className="rounded-2xl bg-slate-800 p-4">
        <h2 className="mb-3 font-semibold">卡片分布</h2>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">可學新卡</span>
            <div className="flex items-center gap-2">
              <div className="h-2 w-32 rounded-full bg-slate-700">
                <div
                  className="h-full rounded-full bg-slate-400"
                  style={{
                    width: `${langCards.length > 0 ? (availableNew / langCards.length) * 100 : 0}%`,
                  }}
                />
              </div>
              <span className="w-8 text-right text-xs font-semibold">{availableNew}</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">待複習卡</span>
            <div className="flex items-center gap-2">
              <div className="h-2 w-32 rounded-full bg-slate-700">
                <div
                  className="h-full rounded-full bg-sky-500"
                  style={{
                    width: `${langCards.length > 0 ? (dueNow / langCards.length) * 100 : 0}%`,
                  }}
                />
              </div>
              <span className="w-8 text-right text-xs font-semibold">{dueNow}</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">已掌握</span>
            <div className="flex items-center gap-2">
              <div className="h-2 w-32 rounded-full bg-slate-700">
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{
                    width: `${langCards.length > 0 ? (masteredCards / langCards.length) * 100 : 0}%`,
                  }}
                />
              </div>
              <span className="w-8 text-right text-xs font-semibold">{masteredCards}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 提示 */}
      <div className="rounded-2xl bg-slate-800/50 p-4 text-center text-xs text-slate-400">
        💡 按時複習，保持連勝！每日完成任務可獲得進度獎勵。
      </div>
    </div>
  )
}
