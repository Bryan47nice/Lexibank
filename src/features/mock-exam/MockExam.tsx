import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { t } from '@/i18n/zh-TW'
import { buildQuiz, type QuizQuestion } from '@/lib/quiz'
import { speak, ttsSupported } from '@/lib/tts'
import { playCorrect, playWrong } from '@/lib/sfx'
import { IconSpeaker } from '@/components/icons'
import ExplanationPanel from '@/components/ExplanationPanel'
import { useUiStore } from '@/stores/uiStore'

const MOCK_EXAM_SIZE = 50 // 50 題模擬考

type Phase = 'start' | 'playing' | 'done'

export default function MockExam() {
  const navigate = useNavigate()
  const lang = useUiStore((s) => s.lang)
  const jaFilter = useUiStore((s) => s.jaFilter)
  const soundEnabled = useUiStore((s) => s.settings.soundEnabled !== false)

  const [phase, setPhase] = useState<Phase>('start')
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [index, setIndex] = useState(0)
  const [chosen, setChosen] = useState<number | null>(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [elapsedTime, setElapsedTime] = useState(0)

  const accentBg = lang === 'en' ? 'bg-sky-500 active:bg-sky-600' : 'bg-rose-500 active:bg-rose-600'
  const ttsLang: 'ja-JP' | 'en-US' = lang === 'en' ? 'en-US' : 'ja-JP'
  const allowTts = soundEnabled && ttsSupported()

  const current = questions[index]
  const answered = chosen !== null

  // 計時器
  useEffect(() => {
    if (phase !== 'playing') return
    const timer = setInterval(() => {
      setElapsedTime((t) => t + 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [phase])

  // 聽力題自動播放
  useEffect(() => {
    if (phase === 'playing' && current?.promptIsAudio && allowTts) {
      speak(current.audioText ?? current.prompt, ttsLang)
    }
  }, [index, phase, current, allowTts, ttsLang])

  function begin() {
    const qs = buildQuiz(lang, jaFilter, MOCK_EXAM_SIZE, { tts: allowTts })
    if (qs.length === 0) {
      setPhase('start')
      return
    }
    setQuestions(qs)
    setIndex(0)
    setChosen(null)
    setCorrectCount(0)
    setElapsedTime(0)
    setPhase('playing')
  }

  function choose(i: number) {
    if (chosen !== null || !current) return
    setChosen(i)
    if (i === current.answerIndex) {
      setCorrectCount((c) => c + 1)
      if (soundEnabled) playCorrect()
    } else {
      if (soundEnabled) playWrong()
    }
    if (soundEnabled && ttsSupported()) {
      const word =
        current.audioText ??
        (current.mode === 'toMeaning' ? current.prompt : current.choices[current.answerIndex])
      window.setTimeout(() => speak(word, ttsLang), 380)
    }
  }

  function next() {
    if (index + 1 >= questions.length) {
      setPhase('done')
    } else {
      setIndex((n) => n + 1)
      setChosen(null)
    }
  }

  const score = Math.round((correctCount / questions.length) * 100)
  const minutes = Math.floor(elapsedTime / 60)
  const seconds = elapsedTime % 60

  if (phase === 'start') {
    return (
      <div className="flex min-h-[70dvh] flex-col items-center justify-center text-center">
        <h1 className="mb-2 text-xl font-bold">📋 模擬考試</h1>
        <p className="mb-1 text-sm text-slate-400">{MOCK_EXAM_SIZE} 題完整測驗</p>
        <p className="mb-6 max-w-xs text-sm text-slate-400">
          模擬真實考試體驗，一次性完成 {MOCK_EXAM_SIZE} 題考題。
        </p>
        <button
          onClick={begin}
          className={`rounded-xl px-8 py-4 font-semibold text-white ${accentBg}`}
        >
          開始考試
        </button>
        <button
          onClick={() => navigate('/quiz')}
          className="mt-3 rounded-xl bg-slate-800 px-6 py-3 text-sm font-semibold text-slate-300 active:bg-slate-700"
        >
          返回刷題
        </button>
      </div>
    )
  }

  if (phase === 'done') {
    return (
      <div className="flex min-h-[70dvh] flex-col items-center justify-center text-center">
        <div className="mb-4 text-5xl font-bold">
          {score}
          <span className="text-2xl text-slate-500">%</span>
        </div>
        <p className="mb-1 text-lg font-semibold">
          答對 {correctCount} / {questions.length} 題
        </p>
        <p className="mb-2 text-sm text-slate-400">
          耗時 {minutes}:{seconds.toString().padStart(2, '0')}
        </p>
        <p className="mb-6 text-sm text-slate-400">
          {score >= 80 ? '🎉 優秀！' : score >= 60 ? '👍 良好' : '💪 繼續加油！'}
        </p>
        <div className="flex gap-3">
          <button
            onClick={begin}
            className={`rounded-xl px-6 py-3 font-semibold text-white ${accentBg}`}
          >
            重新考試
          </button>
          <button
            onClick={() => navigate('/quiz')}
            className="rounded-xl bg-slate-800 px-6 py-3 font-semibold text-slate-300 active:bg-slate-700"
          >
            返回刷題
          </button>
        </div>
      </div>
    )
  }

  if (!current) return null

  return (
    <div className="flex min-h-[calc(100dvh-8rem)] flex-col">
      <header className="mb-4 flex items-center justify-between text-sm">
        <span className="text-slate-400">
          第 {index + 1} / {questions.length}
        </span>
        <div className="flex gap-4">
          <span className="tabular-nums text-emerald-400">✓ {correctCount}</span>
          <span className="tabular-nums text-slate-400">
            {minutes}:{seconds.toString().padStart(2, '0')}
          </span>
          <span className="tabular-nums font-semibold text-slate-300">
            {score}%
          </span>
        </div>
      </header>

      {/* 進度條 */}
      <div className="mb-4 h-1 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full transition-all ${lang === 'en' ? 'bg-sky-500' : 'bg-rose-500'}`}
          style={{ width: `${((index + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* 題幹 */}
      <div className="rounded-2xl bg-slate-800 p-6 text-center">
        <p className="mb-2 text-xs text-slate-500">
          {current.mode === 'toMeaning'
            ? '選出正確的意思'
            : current.mode === 'toWord'
              ? '選出對應的詞'
              : current.mode === 'cloze'
                ? '選出填入空格的字'
                : current.mode === 'listenMeaning'
                  ? '聽發音，選出意思'
                  : '聽發音，選出對應的字'}
        </p>

        {current.promptIsAudio ? (
          <div className="flex flex-col items-center gap-2">
            <button
              onClick={() => speak(current.audioText ?? current.prompt, ttsLang)}
              className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-slate-900 text-slate-200 active:bg-slate-700"
            >
              <IconSpeaker className="h-9 w-9" />
            </button>
            <span className="text-xs text-slate-500">再聽一次</span>
            {answered && (
              <div className="mt-1">
                <span lang={current.promptIsJa ? 'ja' : 'en'} className="text-2xl font-bold">
                  {current.prompt}
                </span>
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-center gap-2">
              <span
                lang={current.promptIsJa ? 'ja' : 'en'}
                className={`font-bold ${
                  current.mode === 'cloze'
                    ? 'text-xl leading-relaxed'
                    : current.prompt.length > 10
                      ? 'text-xl'
                      : 'text-3xl'
                }`}
              >
                {current.prompt}
              </span>
              {current.mode === 'toMeaning' && ttsSupported() && (
                <button
                  onClick={() => speak(current.prompt, ttsLang)}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-400 active:bg-slate-700"
                >
                  <IconSpeaker className="h-5 w-5" />
                </button>
              )}
            </div>
            {answered && current.clozeTrans && (
              <div className="mt-3 text-sm text-slate-400">{current.clozeTrans}</div>
            )}
          </>
        )}
      </div>

      {/* 選項 */}
      <div className="mt-4 flex-1 space-y-3">
        {current.choices.map((c, i) => {
          const isAnswer = i === current.answerIndex
          const isChosen = i === chosen
          let cls = 'bg-slate-800 active:bg-slate-700'
          if (answered) {
            if (isAnswer) cls = 'bg-emerald-600/90 text-white'
            else if (isChosen) cls = 'bg-red-600/90 text-white'
            else cls = 'bg-slate-800 opacity-50'
          }
          return (
            <button
              key={i}
              onClick={() => choose(i)}
              disabled={answered}
              lang={current.choicesAreJa ? 'ja' : 'en'}
              className={`w-full rounded-xl px-4 py-4 text-left text-base font-medium transition-colors ${cls}`}
            >
              {c}
            </button>
          )
        })}
      </div>

      {/* 回饋 + 詳解 + 下一題 */}
      {answered && (
        <div className="mt-4 space-y-3">
          <p
            className={`text-center text-sm font-semibold ${
              chosen === current.answerIndex ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {chosen === current.answerIndex
              ? '✓ 答對了！'
              : `✗ 答錯了　正解：${current.choices[current.answerIndex]}`}
          </p>
          <ExplanationPanel
            explanation={current.explanation}
            similar={current.similar}
            isCorrect={chosen === current.answerIndex}
          />
          <button
            onClick={next}
            className={`w-full rounded-xl py-4 font-semibold text-white ${accentBg}`}
          >
            {index + 1 >= questions.length ? '看結果' : '下一題'}
          </button>
        </div>
      )}
    </div>
  )
}
