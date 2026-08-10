import { t } from '@/i18n/zh-TW'
import { useUiStore } from '@/stores/uiStore'

/**
 * 日文範圍篩選列：類型（綜合/單字/文法）× 等級（全部/N5/N4）。
 * scope 決定改的是哪一組範圍——單字卡／統計用 'cards'，刷題／模擬考用 'quiz'，兩組互不影響。
 */
export default function JaFilterBar({
  scope,
  className = 'mb-3',
}: {
  scope: 'cards' | 'quiz'
  className?: string
}) {
  const jaFilter = useUiStore((s) => (scope === 'quiz' ? s.jaQuizFilter : s.jaFilter))
  const setJaFilter = useUiStore((s) => (scope === 'quiz' ? s.setJaQuizFilter : s.setJaFilter))

  return (
    <div className={`space-y-2 ${className}`}>
      <SegGroup
        value={jaFilter.type}
        onChange={(v) => setJaFilter({ type: v as typeof jaFilter.type })}
        options={[
          { value: 'all', label: t.flashcards.filterMixed },
          { value: 'vocab', label: t.flashcards.vocab },
          { value: 'grammar', label: t.flashcards.grammar },
        ]}
      />
      <SegGroup
        value={jaFilter.level}
        onChange={(v) => setJaFilter({ level: v as typeof jaFilter.level })}
        options={[
          { value: 'all', label: t.flashcards.filterAll },
          { value: 'N5', label: 'N5' },
          { value: 'N4', label: 'N4' },
        ]}
      />
    </div>
  )
}

function SegGroup({
  value,
  onChange,
  options,
}: {
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
}) {
  return (
    <div className="flex gap-1 rounded-xl bg-slate-800 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`min-h-[44px] flex-1 rounded-lg text-sm font-medium transition-colors ${
            value === o.value ? 'bg-rose-500 text-white' : 'text-slate-400 active:text-slate-200'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
