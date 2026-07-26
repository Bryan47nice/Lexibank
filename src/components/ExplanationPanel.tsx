import { useState } from 'react'
import { t } from '@/i18n/zh-TW'
import { IconChevronDown } from './icons'

interface ExplanationPanelProps {
  explanation?: string
  similar?: Array<{ word: string; meaning: string; difference: string }>
  isCorrect: boolean
}

export default function ExplanationPanel({
  explanation,
  similar,
  isCorrect,
}: ExplanationPanelProps) {
  const [open, setOpen] = useState(!isCorrect) // 答錯時預設展開詳解

  if (!explanation && !similar) return null

  return (
    <div className="mt-4 rounded-xl border border-slate-700 bg-slate-800/50 overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-700/50 transition-colors"
      >
        <span className="font-semibold text-sm flex items-center gap-2">
          <span className={isCorrect ? '✓ 💡' : '✗ 詳解'}>
            {isCorrect ? t.quiz.hint : t.quiz.explanation || '詳解'}
          </span>
        </span>
        <IconChevronDown
          className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-3 border-t border-slate-700 pt-3">
          {explanation && (
            <div>
              <p className="text-xs text-slate-400 mb-1">📖 {t.quiz.meaning || '釋義'}</p>
              <p className="text-sm text-slate-100">{explanation}</p>
            </div>
          )}

          {similar && similar.length > 0 && (
            <div>
              <p className="text-xs text-slate-400 mb-2">🔤 {t.quiz.similar || '相似詞對比'}</p>
              <div className="space-y-2">
                {similar.map((s, i) => (
                  <div key={i} className="bg-slate-900/50 rounded-lg p-3 text-sm">
                    <div className="font-semibold text-slate-100 mb-1">{s.word}</div>
                    <div className="text-xs text-slate-400 mb-2">{s.meaning}</div>
                    <div className="text-slate-300 italic">{s.difference}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
