---
name: versioning-rules
description: DualPass 版號與 Changelog 更新規範
paths: src/version.ts, CHANGELOG.md, package.json
---

## Versioning Rules（版號迭代規則）

採用 Semantic Versioning（X.Y.Z）：

- **X（Major）**：核心邏輯或架構大變更（例：從本機轉 Firebase 雲端、UI 框架翻新、資料模型不相容變動）
- **Y（Minor）**：新增模組或大批內容（例：新增 AI 刷題、番茄鐘、週報雷達圖；大量新增教材）
- **Z（Patch）**：細微調整（例：修 bug、優化現有行為、文字修正、小批內容補充）

## 何時發 1.0.0

上面的 Major 定義（架構大變更）管的是 1.0 之後的事。DualPass 的架構已經定案，照那條規則永遠升不上 1.0，所以 **0.x → 1.0 這一步另有標準：綁「考完」，不綁功能數量**。

0.x 的慣例含意是「還在成形、隨時可能變」，1.0 則是「這東西穩定了」。這個 app 的驗收標準不是功能清單有多長，而是它有沒有真的陪跑完 2026 備考季。

| 版本 | 時機 | 內容 |
| --- | --- | --- |
| 0.9.x | → 10 月底 | 凍結前最後一批功能 |
| 0.9.x | 11 月 → 12/06 | 功能凍結，只修 bug。實戰期 |
| **1.0.0** | 12/06 考完 N4 之後 | 定版：被 11/15 多益與 12/06 N4 兩場實戰驗證過的版本 |

發 1.0.0 前必須成立：

1. 兩場考試都真的用它準備完（不是「功能做完了」，是「用過了」）
2. 11 月凍結後跑滿實戰期，沒有未修的已知 bug
3. **沒有文件承諾但實際不存在的功能**——README／`.env.example` 講的每一項都要真的在 repo 裡

## Changelog 同步規則（強制）

**每次修改 `APP_VERSION` 時，必須同步四個地方，缺一不可：**

1. **`src/version.ts`**：更新 `APP_VERSION` 常數，並在 `CHANGELOG` 陣列**最頂端**新增一筆（version / date / changes[]）。這是版本資訊的單一事實來源，App 內的更新紀錄 modal 直接讀它。
2. **`CHANGELOG.md`**：在最頂端新增對應區塊，內容與 `src/version.ts` 一致。
3. **`package.json`**：`version` 欄位改為新版號。
4. **`README.md`**：更新「版本」章節（與上面一致即可，可只保留近幾版）。

## 附註

- 日期用 `yyyy-MM-dd`，以當日實際日期為準（見 currentDate）。
- App 內 modal 的「最新」badge 永遠掛在 `CHANGELOG[0]`（陣列第一筆），不需手動移除舊 badge——渲染時由 index 決定。
- 部署後版號會隨 bundle 出貨，使用者在「設定 → 版本」即可看到更新紀錄。
