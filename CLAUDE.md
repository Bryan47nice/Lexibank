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
- 任何 `git push`——push 永遠要另外詢問，不可視為這套流程的一部分
- 版號要跨 Minor/Major（新模組、破壞性變更）時，先跟使用者確認要不要現在做，不要自己升級

## 其他規範

- 版號與 Changelog 規則：[.claude/rules/versioning.md](.claude/rules/versioning.md)
- 每週建置時數、時程紀律、雙人帳號白名單等專案脈絡在使用者的個人備忘錄中，非本檔案範圍
