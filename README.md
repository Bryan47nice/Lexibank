# DualPass 雙語備考

> **⚠️ 11 月起凍結新功能，只修 bug，全力備考。**（JLPT N4：2026-12-06）

DualPass 是一個雙語備考 PWA：同時衝刺 **多益金色證書（860+）** 與 **日檢 N4**。核心是「每天打開就知道要做什麼」——雙語儀表板、考試倒數、每日任務打卡、FSRS 間隔重複單字卡，以及從語料自動出題的刷題與模擬考。

## 系統架構

* **前端**：React + TypeScript + Vite + Tailwind CSS v4，PWA（vite-plugin-pwa，可安裝、離線可用）
* **狀態**：zustand（localStorage 持久化）；SRS 演算法用 [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs)
* **雲端**：Firebase Auth（Google 登入）+ Firestore（離線持久化 + 跨裝置同步）；未設定時自動降級為純本機模式
* **出題**：從種子語料自動生成選擇題（`src/lib/quiz.ts`），零 API key、零費用、離線可用、答案永遠正確
* **部署**：Vercel（Hobby 免費層，已接 GitHub 整合，push 到 `main` 自動部署 production）

## 開發

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # 型別檢查 + 產出 dist/
```

## 前置設定（雲端功能）

沒有以下設定 app 也能跑（本機模式），設定後才有雲端同步；刷題與模擬考不需要任何設定：

1. **Firebase**（Spark 免費層）：建立專案 → 開啟 Google 登入與 Firestore → 把 Web App config 填入 `.env`（參考 `.env.example` 的 `VITE_FIREBASE_*`）
2. **Vercel**：已接 GitHub 整合，push 到 `main` 即自動部署 production（約 1 分鐘）；不需要也不建議再跑 `vercel --prod`
3. **Firestore Security Rules**：鎖定單一使用者 email（見開發計畫）

## 內容授權

* N4/N5 詞表參考 Jonathan Waller JLPT Resources（tanos.co.uk，CC-BY）
* 日文釋義參考 JMdict（EDRDG，CC-BY-SA 4.0）
* 種子語料由 AI 原創生成，題目再由 app 從語料自動組出，**不使用任何 ETS / JLPT 官方真題**

## 版本

版號遵循 [Semantic Versioning](https://semver.org/lang/zh-TW/)，規範見 [.claude/rules/versioning.md](.claude/rules/versioning.md)，完整紀錄見 [CHANGELOG.md](CHANGELOG.md)。App 內「設定 → 版本」也可查看更新紀錄。

- **v0.9.0**（2026-08-10）— 文法新題型：句子挖空選句型（85 條，附中文翻譯）；文法加出「看意思選句型」
- **v0.8.4**（2026-08-10）— 修正模擬考只出 8 題；刷題顯示目前範圍的項目數
- **v0.8.3**（2026-08-10）— 日文刷題選項標假名；刷題可獨立選範圍（綜合／單字／文法 × N5／N4），與單字卡互不影響
- **v0.8.2**（2026-08-09）— 錯題本日英分開：分頁篩選、分語言重測與清除
- **v0.8.1**（2026-07-26）— 修正模擬考試／學習統計沒有入口的問題；設定音效開關滑塊定位修正
- **v0.8.0**（2026-07-26）— 題目詳解、模擬考試、相似詞卡、學習統計面板
- **v0.7.0**（2026-07-15）— 刷題加例句填空＋聽力題；錯題本精熟判定＋重測錯題
- **v0.6.1**（2026-07-14）— 刷題加發音 + 答對/答錯音效
- **v0.6.0**（2026-07-13）— 刷題上線（種子資料自動出題，免 AI）+ 錯題本
- **v0.5.0**（2026-07-12）— UI 翻新：SVG 圖示、日文字形修正、點卡翻面、動效與觸控優化
- **v0.4.0**（2026-07-12）— 日文單字／文法分開複習 + N5／N4 等級篩選與徽章
- **v0.3.3**（2026-07-12）— 日文卡顯示假名讀音 + 🔊 發音按鈕
- **v0.3.2**（2026-07-12）— 修正手機／PWA Google 登入（改 redirect）＋錯誤提示
- **v0.3.1**（2026-07-12）— N4 詞彙 +169，教材總計 2,198 筆
- **v0.3.0**（2026-07-12）— 雙人模式（各自進度、共用題庫）
- **v0.2.0**（2026-07-12）— 種子教材庫（N4/N5 詞彙、文法、TOEIC 單字）
- **v0.1.0**（2026-07-12）— 首版：雙語儀表板 + FSRS 閃卡 + PWA

---

## 前身：Lexibank（歷史紀錄）

Lexibank 是本 repo 的前身專案：以「私人銀行」為概念的英文短句學習資產管理工具（React + Gemini + Firebase，開發於 Google AI Studio，程式碼未同步至本 repo）。其片語筆記功能未來可能整合進 DualPass 的英文模組。

<details>
<summary>Lexibank 版本歷史</summary>

### v1.2.1
* **Patch**: 修復「New Entry」按鈕無法重置輸入狀態的問題。
* **Patch**: 為所有已儲存詞彙新增刪除按鈕，並加入防呆確認機制。
* **UI/UX**: 優化詞彙卡片詳細視圖，修正 Contextual Examples 突兀的白色懸停背景，並加入專屬的銀行紋理背景動畫。

### v1.2.0
* **Major**: 全新品牌識別 "Lexibank" 上線，導入私人銀行 (Private Banking) 設計語言。
* **Feature**: 新增首頁 (The Lobby) 與訪客模式，支援返回大廳。
* **Feature**: 實作擬真「存款單 (Deposit Slip)」與三階段「鑄造資產 (Minting)」動畫。
* **UI/UX**: 採用金融級視覺設計風格 (Slate & Amber)，並加入磨砂玻璃與金邊設計的專屬登入視窗。

### v1.1.0
* **Major**: 引入 Firebase 雲端同步功能 (Authentication & Firestore)。
* **Minor**: 支援 Google 帳號登入，實現跨裝置資料同步與用戶資料隔離。
* **Patch**: 將介面與 AI 生成提示詞全面繁體中文 (台灣) 化。
* **Patch**: 修復 Firebase API Key 讀取問題，加入環境變數防呆機制。

### v1.0.0
* **Major**: 核心邏輯建立 (React SPA + Gemini API)。
* **Minor**: 實作 AI 自動生成結構化筆記、預覽/編輯/確認流程。
* **Minor**: 實作列表瀏覽、即時搜尋、Markdown 匯出功能。
* **Minor**: 實作 Token 用量與預估費用追蹤。
* **Patch**: 使用 LocalStorage 進行本地端資料持久化。

</details>
