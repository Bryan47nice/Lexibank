/**
 * 詞彙詳解補充庫
 * 為高頻詞彙添加深入學習內容（詳解、相似詞對比）
 */

export interface Explanation {
  explanation?: string
  similar?: Array<{ word: string; meaning: string; difference: string }>
}

/** TOEIC 常見詞彙的詳解補充 */
export const TOEIC_EXPLANATIONS: Record<string, Explanation> = {
  'toeic:convene': {
    explanation:
      'convene 強調「召集人開會」，比 gather 更正式。通常用於會議、論壇、委員會等正式場合。',
    similar: [
      {
        word: 'assemble',
        meaning: '聚集',
        difference: 'assemble 泛指「聚在一起」，無特定目的；convene 特指「為某目的召開會議」',
      },
      {
        word: 'gather',
        meaning: '聚集',
        difference: 'gather 最日常用法，gather 可用於日常聚集；convene 較正式，多用於會議',
      },
    ],
  },
  'toeic:adjourn': {
    explanation: 'adjourn 多用於「會議休會、延期」。常見搭配：adjourn the meeting → 宣布休會',
    similar: [
      {
        word: 'postpone',
        meaning: '延期',
        difference:
          'postpone 延期到未來某個確定時間；adjourn 會議休會後可以隨時續開，不必定在某時間',
      },
      {
        word: 'suspend',
        meaning: '暫停',
        difference: 'suspend 暫停某活動但不確定何時恢復；adjourn 會議休會通常有預定恢復時間',
      },
    ],
  },
  'toeic:postpone': {
    explanation: '延期至某個未來日期。常見於商務文件。搭配：postpone the meeting/event/deadline',
  },
  'toeic:preside': {
    explanation:
      'preside over = 主持會議。會議類詞。搭配常見：preside over the meeting/conference/board',
  },
  'toeic:unanimous': {
    explanation:
      '全體一致的、無異議的。unanimous decision = 一致決議。常見搭配：reach a unanimous agreement',
  },
  'toeic:consensus': {
    explanation: '共識、共同意見。強調「經過討論達成的共同看法」。reach a consensus = 達成共識',
    similar: [
      {
        word: 'agreement',
        meaning: '同意',
        difference: 'agreement 可指兩方互相同意的事；consensus 特指「多方都同意的事」',
      },
    ],
  },
  'toeic:deliberate': {
    explanation: '仔細考慮、認真商議。常用於董事會、重大決策。deliberate on/about sth = 商議某事',
  },
  'toeic:facilitate': {
    explanation:
      '促進、使…便利、引導（討論）。facilitate meeting = 主持會議使其順利進行。相比 preside，facilitate 強調「幫助過程進行」',
  },
  'toeic:moderator': {
    explanation: '（座談、論壇的）主持人。不只是 facilitator，更強調中立地掌控進度',
  },
  'toeic:panelist': {
    explanation: '座談小組成員、與談人。panel = 專家小組，panelist = 小組中的一員',
  },
}

/** N4 文法常見混淆點的詳解補充 */
export const N4_GRAMMAR_EXPLANATIONS: Record<string, Explanation> = {
  'n4-grammar:te-iru': {
    explanation:
      '〜ている：表達「進行中的狀態」或「完成後的狀態」。1) 進行狀態：「彼は本を読んでいます」（他正在讀書）；2) 結果狀態：「窓が開いています」（窗戶開著）',
    similar: [
      {
        word: '〜ている中',
        meaning: '進行過程中',
        difference:
          '〜ている：單純表達進行或結果；〜ている中：強調「正在進行的過程中」，暗示還未完成。「会議をしている」vs「会議をしている中に割り込まれた」（在會議進行中被打斷）',
      },
    ],
  },
  'n4-grammar:bakari': {
    explanation:
      '〜ばかりだ：表達「剛剛」或「只有」。1) 時間用法：「来たばかりです」（剛來）；2) 數量用法：「こればかりです」（只有這些）',
    similar: [
      {
        word: '〜たばかり',
        meaning: '剛剛...過',
        difference:
          '〜ばかり（時間）：過去某時間點到現在的最近；〜たばかり：剛完成某動作。「彼は来たばかりです」（他剛剛到） vs「昨日来たばかりです」（他昨天才到）',
      },
    ],
  },
}
