# CLAUDE.md — ReportHub

## 開工前
- 先讀 `docs/REQUIREMENTS.md` 與 `docs/CONVENTIONS.md`（若尚未建立，依該階段 prompt 指示建立）。
- 命名與結構一律遵守 CONVENTIONS.md，不得自行改名；要改規則先更新 CONVENTIONS.md 並在摘要中說明。

## 專案原則
- 純前端：Vue 3 + TypeScript + Vite（由 `npm create vue@latest` 建立，不要重建專案或搬動根目錄結構）。
- 免費、不接外部服務、不做後端、不做登入。資料全部在瀏覽器端產生（見 REQUIREMENTS）。
- 不建測試專案（不裝 Vitest、Cypress、Playwright）。
- 不建 CI yml，唯一例外：階段 6 的 GitHub Pages 部署 workflow，只含 install、build、deploy，不含任何測試或 lint 流程。
- GitHub repo 名稱為 `ReportHub`（大小寫固定），Vite `base` 必須是 `/ReportHub/`。
- Vue Router 使用 hash 模式（`createWebHashHistory`），因為 GitHub Pages 沒有伺服器端轉址。
- 開發者需自行安裝 Node.js LTS；README 要寫明。

## 前端規則
- 只用 Composition API 與 `<script setup lang="ts">`；TypeScript 不使用 `any`。
- 不引入 Pinia 或其他全域狀態庫；共用狀態用 composables（`src/composables/`）。
- UI 用 Element Plus（採按需引入，若設定過於複雜改完整引入並在摘要說明原因）；介面語系繁體中文。
- 圖表用 ECharts + vue-echarts，採按需註冊，集中在 `src/charts/echarts-setup.ts`。
- 圖表的 option 由 `src/charts/` 內的純函式產生（`buildXxxOption`），元件只負責呈現。
- `src/data/` 內的檔案不得依賴 Vue，且只用相對路徑匯入（以便用 Node 臨時執行驗證）。
- 日期一律用「本地時間字串」處理，不使用會造成時區位移的寫法（見 CONVENTIONS）。
- 套件版本與 Vue 版本不相容時，停下來回報並提出替代方案，不要硬裝或降版。

## 工作方式
- 小修改用局部編輯，不整檔重寫。
- 對話只回報摘要（做了什麼、改了哪些檔、有何疑問），不貼完整程式碼。
- 一個階段只做該階段 prompt 指定的範圍，不提前做後面階段的功能。
- 不確定時停下來問，不要自行假設。
- 需要啟動開發伺服器驗證時，驗證完要關閉。

## 階段結尾固定動作
1. `npm run lint` 與 `npm run build` 皆通過（若 package.json 有 `type-check` 一併執行）。
2. 依該階段 prompt 的檢查項目實際執行驗證，回報通過/未通過。
3. 更新 `docs/CONVENTIONS.md`（新增的命名、結構、共用元件）。
4. commit → push → 開 PR。

## Git 規則
- 每個功能或階段開一個分支，分支名稱依 prompt 指定。
- 完成後由你自己 push 並開 PR。
- 若環境沒有 `gh` CLI：停下來問我，並附上「PR 標題」與「PR 內文」，讓我貼到 GitHub 網頁。
- merge 與刪除分支一律由我處理，你不要做。
- commit 訊息簡短明確，一個 commit 只做一件事。
