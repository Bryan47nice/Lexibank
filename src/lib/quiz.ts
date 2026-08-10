/**
 * 從種子資料自動生成選擇題（零 AI、離線可用、答案永遠正確）。
 * 每題 = 一個目標項目 + 同牌組隨機 3 個誘答。
 * 題型：看字選義 / 看義選字 / 例句填空(克漏字) / 聽力選義 / 聽力選字。
 */
import type { DeckId, Lang, SeedItem } from '@/types'
import { itemsForLang, matchesJaFilter, SEED_BY_ID, type JaFilterLike } from '@/data'
import { BLANK, findWordSpan, makeCloze } from '@/lib/cloze'

export type QuizMode =
  | 'toMeaning'
  | 'toWord'
  | 'cloze'
  | 'grammarCloze'
  | 'listenMeaning'
  | 'listenWord'

export interface QuizQuestion {
  itemId: string
  deck: DeckId
  mode: QuizMode
  /** 題幹（要顯示的內容） */
  prompt: string
  promptReading?: string
  promptIsJa: boolean
  /** 題幹下方的補充，作答前就顯示（文法克漏字用中文翻譯把答案鎖成唯一） */
  promptSub?: string
  /** 題幹為音檔：渲染播放鈕、作答前隱藏文字 */
  promptIsAudio?: boolean
  /** 要朗讀的文字（預設為目標字） */
  audioText?: string
  /** 作答後揭示（英文克漏字＝例句翻譯；文法克漏字＝填好空格的完整句） */
  clozeTrans?: string
  /** 四個選項 */
  choices: string[]
  /** 各選項的假名讀音；讀音與字面相同（純假名詞）或非日文選項時為 undefined */
  choiceReadings?: (string | undefined)[]
  choicesAreJa: boolean
  answerIndex: number
  /** 詳解（答題後顯示） */
  explanation?: string
  /** 同義詞對比 */
  similar?: Array<{ word: string; meaning: string; difference: string }>
}

export interface BuildQuizOptions {
  /** 只從這些 itemId 出題（錯題重測用） */
  onlyItemIds?: string[]
  /** 是否允許聽力題（傳入 ttsSupported()） */
  tts?: boolean
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function pick<T>(arr: T[], n: number): T[] {
  return shuffle(arr).slice(0, n)
}

function weightedPick<T>(items: { value: T; weight: number }[]): T {
  const total = items.reduce((s, i) => s + i.weight, 0)
  let r = Math.random() * total
  for (const it of items) {
    r -= it.weight
    if (r < 0) return it.value
  }
  return items[items.length - 1].value
}

/** 純假名詞（テニス、すっと）的讀音等同字面，不必重複顯示 */
function readingOf(item: SeedItem): string | undefined {
  return item.reading && item.reading !== item.front ? item.reading : undefined
}

/**
 * 組出「選字」型題目的四個選項：正解 + 同牌組 3 個誘答，洗牌後保留各自的讀音。
 * withReadings 為 true 時一併帶出假名，讓日文選項標得出讀音。
 */
function buildWordChoices(
  target: SeedItem,
  deckArr: SeedItem[],
  withReadings: boolean,
): { choices: string[]; choiceReadings?: (string | undefined)[]; answerIndex: number } | null {
  const distractors = pick(
    deckArr.filter((i) => i.id !== target.id && i.front !== target.front),
    3,
  )
  if (distractors.length < 3) return null
  const picked = shuffle([target, ...distractors])
  return {
    choices: picked.map((i) => i.front),
    choiceReadings: withReadings ? picked.map(readingOf) : undefined,
    answerIndex: picked.indexOf(target),
  }
}

/** 該項目是否適合出克漏字（限英文、有例句、且例句裡找得到目標字） */
function canCloze(item: SeedItem): boolean {
  return (
    item.deck === 'toeic-vocab' &&
    !!item.example &&
    findWordSpan(item.example, item.front) !== null
  )
}

/** 文法能否出克漏字：要有例句，且資料裡標了要挖哪一段 */
function canGrammarCloze(item: SeedItem): boolean {
  return (
    item.deck === 'n4-grammar' &&
    !!item.example &&
    !!item.clozeTarget &&
    item.example.includes(item.clozeTarget)
  )
}

/** 依牌組與資料可用性列出候選題型與權重 */
function candidateModes(item: SeedItem, tts: boolean): { mode: QuizMode; weight: number }[] {
  if (item.deck === 'n4-grammar') {
    // 只考「這個句型是什麼意思」太單一，補上「看意思選句型」與「句子挖空選句型」
    const out: { mode: QuizMode; weight: number }[] = [
      { mode: 'toMeaning', weight: 30 },
      { mode: 'toWord', weight: 25 },
    ]
    if (canGrammarCloze(item)) out.push({ mode: 'grammarCloze', weight: 45 })
    return out
  }
  const out: { mode: QuizMode; weight: number }[] = [
    { mode: 'toMeaning', weight: 40 },
    { mode: 'toWord', weight: 20 },
  ]
  if (canCloze(item)) out.push({ mode: 'cloze', weight: 20 })
  if (tts) {
    out.push({ mode: 'listenMeaning', weight: 10 })
    out.push({ mode: 'listenWord', weight: 10 })
  }
  return out
}

/**
 * 產生一份測驗。
 * @param lang 目前語系（en→多益；ja→N4/N5）
 * @param filter JA 篩選（單字/文法 × 等級），非 JA 忽略
 * @param count 題數
 * @param opts 進階選項（重測、聽力開關）
 */
export function buildQuiz(
  lang: Lang,
  filter: JaFilterLike | undefined,
  count: number,
  opts: BuildQuizOptions = {},
): QuizQuestion[] {
  // 對比卡（「A vs B」）排除在出題之外：當題目不成立，當誘答又因格式不同等於送分。
  // 正解與誘答都從這個池子抽，所以在這裡濾掉一次就夠。
  const langItems = itemsForLang(lang).filter((i) => !i.compareOnly)

  // 誘答一律從整個牌組抽（不受篩選/重測範圍影響，也修掉小 pool 出不了題的問題）
  const deckItems = new Map<DeckId, SeedItem[]>()
  for (const item of langItems) {
    const list = deckItems.get(item.deck) ?? []
    list.push(item)
    deckItems.set(item.deck, list)
  }

  // 出題目標池
  let targetPool: SeedItem[]
  if (opts.onlyItemIds) {
    const langIds = new Set(langItems.map((i) => i.id))
    targetPool = opts.onlyItemIds
      .map((id) => SEED_BY_ID.get(id))
      .filter((i): i is SeedItem => !!i && langIds.has(i.id))
  } else {
    targetPool = langItems.filter((i) => matchesJaFilter(i.deck, i.id, filter))
  }
  if (targetPool.length === 0) return []

  const targets = pick(targetPool, Math.min(count, targetPool.length))
  const questions: QuizQuestion[] = []

  for (const target of targets) {
    const deckArr = deckItems.get(target.deck) ?? langItems
    const mode = weightedPick(
      candidateModes(target, !!opts.tts).map((m) => ({ value: m.mode, weight: m.weight })),
    )

    let q: QuizQuestion | null
    switch (mode) {
      case 'cloze':
        q = makeClozeQ(target, deckArr) ?? makeToMeaning(target, deckArr, lang)
        break
      case 'grammarCloze':
        q = makeGrammarClozeQ(target, deckArr) ?? makeToMeaning(target, deckArr, lang)
        break
      case 'listenMeaning':
        q = makeListenQ(target, deckArr, lang, 'listenMeaning')
        break
      case 'listenWord':
        q = makeListenQ(target, deckArr, lang, 'listenWord')
        break
      case 'toWord':
        q = makeToWord(target, deckArr, lang)
        break
      default:
        q = makeToMeaning(target, deckArr, lang)
    }
    if (q) questions.push(q)
  }
  return questions
}

/** 題幹是單字/文法，選正確的中文意思 */
function makeToMeaning(target: SeedItem, deckArr: SeedItem[], lang: Lang): QuizQuestion | null {
  const distractors = pick(
    deckArr.filter((i) => i.id !== target.id && i.meaning !== target.meaning),
    3,
  ).map((i) => i.meaning)
  if (distractors.length < 3) return null
  const choices = shuffle([target.meaning, ...distractors])
  return {
    itemId: target.id,
    deck: target.deck,
    mode: 'toMeaning',
    prompt: target.front,
    promptReading: readingOf(target),
    promptIsJa: lang === 'ja',
    choices,
    choicesAreJa: false,
    answerIndex: choices.indexOf(target.meaning),
    explanation: (target as any).explanation,
    similar: (target as any).similar,
  }
}

/** 題幹是中文意思，選正確的單字/文法 */
function makeToWord(target: SeedItem, deckArr: SeedItem[], lang: Lang): QuizQuestion | null {
  const built = buildWordChoices(target, deckArr, lang === 'ja')
  if (!built) return null
  return {
    itemId: target.id,
    deck: target.deck,
    mode: 'toWord',
    prompt: target.meaning,
    promptIsJa: false,
    ...built,
    choicesAreJa: lang === 'ja',
    explanation: (target as any).explanation,
    similar: (target as any).similar,
  }
}

/** 例句填空：把例句裡的目標字挖空，選正確的字 */
function makeClozeQ(target: SeedItem, deckArr: SeedItem[]): QuizQuestion | null {
  if (!target.example) return null
  const { text, found } = makeCloze(target.example, target.front)
  if (!found) return null
  const built = buildWordChoices(target, deckArr, false) // 克漏字僅限英文
  if (!built) return null
  return {
    itemId: target.id,
    deck: target.deck,
    mode: 'cloze',
    prompt: text,
    promptIsJa: false,
    audioText: target.front,
    clozeTrans: target.exampleTrans,
    ...built,
    choicesAreJa: false,
    explanation: (target as any).explanation,
    similar: (target as any).similar,
  }
}

/**
 * 文法克漏字：把例句裡的句型挖掉，選出該用哪個文法補上。
 * 中文翻譯在作答前就給——否則隨機抽到的誘答也可能文法上接得通，答案會不唯一。
 */
function makeGrammarClozeQ(target: SeedItem, deckArr: SeedItem[]): QuizQuestion | null {
  if (!target.example || !target.clozeTarget) return null
  const built = buildWordChoices(target, deckArr, false) // 文法沒有假名讀音
  if (!built) return null
  return {
    itemId: target.id,
    deck: target.deck,
    mode: 'grammarCloze',
    prompt: target.example.replace(target.clozeTarget, BLANK),
    promptIsJa: true,
    promptSub: target.exampleTrans,
    audioText: target.example, // 作答後唸的是填好的完整句
    clozeTrans: target.example,
    ...built,
    choicesAreJa: true,
    explanation: (target as any).explanation,
    similar: (target as any).similar,
  }
}

/** 聽力題：唸出目標字，選意思（listenMeaning）或選字（listenWord） */
function makeListenQ(
  target: SeedItem,
  deckArr: SeedItem[],
  lang: Lang,
  variant: 'listenMeaning' | 'listenWord',
): QuizQuestion | null {
  const base = {
    itemId: target.id,
    deck: target.deck,
    mode: variant,
    prompt: target.front, // 作答後才顯示，作為提示
    promptReading: readingOf(target),
    promptIsJa: lang === 'ja',
    promptIsAudio: true,
    audioText: lang === 'ja' ? target.reading ?? target.front : target.front,
  }

  if (variant === 'listenMeaning') {
    const distractors = pick(
      deckArr.filter((i) => i.id !== target.id && i.meaning !== target.meaning),
      3,
    ).map((i) => i.meaning)
    if (distractors.length < 3) return null
    const choices = shuffle([target.meaning, ...distractors])
    return {
      ...base,
      choices,
      choicesAreJa: false,
      answerIndex: choices.indexOf(target.meaning),
      explanation: (target as any).explanation,
      similar: (target as any).similar,
    }
  }

  const built = buildWordChoices(target, deckArr, lang === 'ja')
  if (!built) return null
  return {
    ...base,
    ...built,
    choicesAreJa: lang === 'ja',
    explanation: (target as any).explanation,
    similar: (target as any).similar,
  }
}
