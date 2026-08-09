# DualPass — 工作流程規範

## 修正/小功能：一氣呵成

當某個修正或小功能的**方向已經在對話中確認**（使用者已同意做，不是還在討論要不要做／怎麼做），完成後直接接續做完整套流程，不用每一步都停下來問：

1. 改程式碼
2. 驗證：`npx tsc -b --noEmit`；若改動是使用者看得到的（UI／流程），用 Browser 工具實際跑一次確認
3. 判斷是否夠格 bump 版號（依 [.claude/rules/versioning.md](.claude/rules/versioning.md) 的 X.Y.Z 準則——多數使用者看得到的修正/小功能都算 Patch 或 Minor）。夠格的話四處同步：`src/version.ts` → `CHANGELOG.md` → `package.json` → `README.md`
4. `git commit`（訊息聚焦「為什麼」而非流水帳）

**例外**（仍要先問）：
- 方向本身還不確定，或有多種做法要選
- 改動有風險——動到資料結構、雲端資料（Firestore/Firebase）、認證流程
- 任何 `git push`——push 永遠要另外詢問，不可視為這套流程的一部分（原因見下方「部署」）
- 版號要跨 Minor/Major（新模組、破壞性變更）時，先跟使用者確認要不要現在做，不要自己升級

## 部署：push 到 main = 直接上線

Vercel 專案已接上 GitHub 整合（2026-08-09 設定），**push 到 `main` 會自動觸發 production 部署**，約 1 分鐘後使用者就會拿到新版。因此：

- push 前先跑 `npm run build`（`tsc -b` + vite build），確認 production build 過得了
- push 後如果是使用者看得到的改動，開 https://dualpass.vercel.app 確認新版真的上線（設定頁最下方會顯示版號）
- 驗證線上版本時注意 **PWA service worker 會快取舊 bundle**，可能看到舊版號；先清 SW 與 cache 再重新載入
- 不要再用 `vercel --prod` 手動部署——那會上傳本機工作目錄的內容，可能與 repo 不一致

正式站與相關網址：

| 網址 | 用途 |
| --- | --- |
| `dualpass.vercel.app` | 正式站，指向最新 production 部署 |
| `dualpass-git-main-bryan47nices-projects.vercel.app` | 固定追蹤 `main` 分支 |
| `dualpass-bryan.firebaseapp.com` | Firebase auth 網域，**不是**前端網址（見 `vercel.json` rewrite） |

開 PR 時 Vercel 會自動產生 preview 部署，適合在合併前用手機實機確認 UI。

## 其他規範

- 版號與 Changelog 規則：[.claude/rules/versioning.md](.claude/rules/versioning.md)
- 每週建置時數、時程紀律、雙人帳號白名單等專案脈絡在使用者的個人備忘錄中，非本檔案範圍
