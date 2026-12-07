# CLAUDE.md — ReportHub

本檔是專案唯一的規格與慣例來源（已取代 docs/REQUIREMENTS.md、docs/CONVENTIONS.md，兩者已移除）。
新增命名、結構、共用元件或規則時，直接更新本檔對應段落。

## 專案原則
- 企業銷售報表儀表板。純前端：Vue 3 + TypeScript + Vite（由 `npm create vue@latest` 建立，不要重建專案或搬動根目錄結構）。
- 免費、不接外部服務、不做後端、不做登入、不做 Excel 匯出。資料全部在瀏覽器端產生。
- 不建測試專案（不裝 Vitest、Cypress、Playwright）。
- 不建 CI yml，唯一例外：GitHub Pages 部署 workflow（`.github/workflows/deploy.yml`），只含 install、build、deploy。
- GitHub repo 名稱為 `ReportHub`（大小寫固定），Vite `base` 必須是 `/ReportHub/`。
- Vue Router 使用 hash 模式（`createWebHashHistory`）。
- 開發者需自行安裝 Node.js LTS；README 要寫明。

## 前端規則
- 只用 Composition API 與 `<script setup lang="ts">`；TypeScript 不使用 `any`。
- 不引入 Pinia 或其他全域狀態庫；共用狀態用 composables（`src/composables/`）。
- UI 用 Element Plus（`unplugin-vue-components` 按需引入，`src/components.d.ts` 自動產生；語系於 `App.vue` 以 `el-config-provider` 設 zh-TW，不使用 `app.use(ElementPlus)`）；介面繁體中文。服務式 API（如 `ElMessageBox`）需手動匯入並引入其 css。
- 圖表用 ECharts + vue-echarts，按需註冊，集中在 `src/charts/echarts-setup.ts`。
- 圖表 option 由 `src/charts/` 內純函式 `buildXxxOption` 產生，元件（`components/charts/`，各自 `import '../../charts/echarts-setup'`）只負責呈現。
- `src/data/` 內的檔案不得依賴 Vue，且只用相對路徑匯入（以便用 Node 臨時執行驗證）。
- 套件版本與 Vue 版本不相容時，停下來回報並提出替代方案，不要硬裝或降版。
- 命名：元件與頁面 PascalCase；composable `useXxx`；不得自行改名既有檔案／函式。
- 顯示格式：金額 NT$ 千分位無小數；日期 yyyy-MM-dd；時間 HH:mm。
- 日期一律用本地時間字串（`orderedAt` "yyyy-MM-ddTHH:mm:ss"、`orderDate` "yyyy-MM-dd"）。比較與區間計算用字串或 `utils/date.ts`（以 `Date.UTC` 換算天序號），不要 `new Date("yyyy-MM-dd")` 直接解析。`today` 一律以 "yyyy-MM-dd" 字串注入。

## 資料模型（src/data/）
- `Order`：id（"ORD-000123"）、orderedAt、orderDate、region（北部/中部/南部/東部）、category（3C 電子/居家生活/服飾配件/美妝保養/食品飲料，每類 3 產品）、product、salesRep（8 位虛構業務員）、quantity、unitPrice、amount（= quantity × unitPrice）、status（Cancelled 已取消 / Paid 已付款 / Shipped 已出貨 / Completed 已完成 / Returned 已退貨）。
- `OrderCost`：orderId（與 Order 一對一）、productCost、shippingCost、paymentFee。
- `Expense`：id、month（"yyyy-MM"）、region、type（行銷廣告/人事薪資/場地租金/倉儲物流/其他營運）、amount、coveredFrom、coveredTo（該月落在資料涵蓋期間內的首末日，金額只代表這段期間）；與訂單以「月份＋區域」串接。
- 檔案：`types.ts`、`constants.ts`（區域、類別、產品與單價範圍、業務員、狀態中文名、`MONTHLY_TARGET`=3,000,000、成本比例 `PRODUCT_COST_RATIO`、運費、手續費率、費用類型與月固定費用）、`generator.ts`（`generateOrders(seed, today)`，mulberry32）、`financeGenerator.ts`（`generateOrderCosts`、`generateExpenses`，使用與訂單不同的亂數流）、`validate.ts`（`validateOrders`、`validateFinance`，顯示於開發限定頁 `/dev/check`）。
- 資料涵蓋「今天往前共 365 天（含今天）」。種子存 localStorage（key `reporthub:seed`），重新整理不變；「重新產生資料」換新種子；日期全部相對執行當天，不可寫死。

## 核心規則
- R1 有效訂單：狀態不是 Cancelled 且不是 Returned。
- R2 總營收 = 有效訂單 amount 加總；訂單數 = 有效訂單筆數；客單價 = 總營收 ÷ 訂單數（0 顯示「-」）。
- R3 退貨率 = Returned ÷（Shipped + Completed + Returned）；分母 0 顯示「-」。
- R4 KPI 比較：與「緊接在前、長度相同的區間」比較，▲▼ 與百分比；前期為 0 顯示「無前期資料」。好＝綠、壞＝紅、無意義＝灰；退貨率、總成本下降為好（`lowerIsBetter`）。
- R5 達成率 Gauge：全公司「當前日曆月」累計營收 ÷ 月目標，不受任何篩選影響，圖上標示「不受篩選影響」（`MonthGaugeChart` 直接用 `useOrders`）。
- R6 全域篩選：日期區間（預設近 90 天，含頭含尾，以 orderDate 判斷）、區域多選、類別多選（空 = 全部）。**網址 query 為唯一來源**（`from`、`to`、`regions`、`categories`，多選逗號分隔）；不合法退回預設（日期需成對、合法、from ≤ to；區域／類別有不合法或重複項則該參數退回全部）。
- R7 趨勢粒度：區間 ≤ 31 天按日；≤ 180 天按週（週一起算）；否則按月。無資料分組補 0。
- R8 漏斗：下單 = 全部；付款 = 非 Cancelled；出貨 = Shipped + Completed + Returned；完成 = Completed。
- R9 雷達：各區域 4 指標（營收、訂單數、客單價、完成率），以各區最大值為 100 標準化；最大值 0 時全 0。完成率 = Completed ÷ 非 Cancelled。tooltip 顯示原始值。
- R10 明細表格：預設依訂單時間新到舊；每頁 20 筆，可選 20/50/100；排序作用於全部篩選後資料（`sortable="custom"`，同值以訂單編號次要排序）；篩選或每頁變動回第 1 頁。
- R11 CSV 匯出：匯出目前篩選後的全部資料（順序同目前排序）；UTF-8 含 BOM、CRLF；中文標頭；檔名 `reporthub-orders-YYYYMMDD.csv`（日期取 `useOrders().today`）；無資料時按鈕停用。
- R12 Mock 資料：固定亂數種子（見上）。
- R13 毛利 = 有效訂單營收 − 商品成本 − 運費 − 金流手續費；毛利率 = 毛利 ÷ 營收（營收 0 顯示「-」）。成本只串有效訂單（R1）。
- R14 淨利 = 毛利 − 營運費用；淨利率 = 淨利 ÷ 營收；行銷 ROAS = 營收 ÷ 行銷廣告費。損益頁不套用類別篩選；費用依「篩選區間與費用涵蓋期間重疊天數 ÷ 涵蓋天數」按比例計入。
- R15 共用明細表（`DataTable`）：所有明細表沿用 R10／R11 的行為（預設排序由頁面指定；每頁 20/50/100；排序、搜尋作用於全部資料，同值以 `rowId` 次要排序；篩選、搜尋或每頁變動回第 1 頁；CSV 順序同目前排序、含 BOM、CRLF、標頭＝欄位名稱）。CSV 檔名 `reporthub-<name>-YYYYMMDD.csv`（`buildCsvFilename(name, today)`；`name`：orders、order-costs、expenses）。
- R16 訂單成本明細：資料＝成本頁篩選後的有效訂單（`useProfit().rows`，與 KPI 同口徑）；毛利率 ＝ 毛利 ÷ 營收。預設依日期新到舊。
- R17 費用明細：資料＝`usePnl().details`，只列區域符合且與篩選區間有重疊的費用；「依篩選計入金額」＝ 金額 × 重疊天數 ÷ 涵蓋天數（同 R14，加總等於營運費用 KPI）；CSV 計入金額四捨五入為整數。預設依月份新到舊。
- R18 匯總表：成本頁（依產品／類別／區域，`profitSummary`）與費用頁（月份×費用類型，`expenseMatrix`，金額為依篩選計入金額、總和＝營運費用 KPI）。匯總表用 `DataTable`（`paged=false`、`totals` 合計列、`clickable`）。下鑽：區域／類別列 → `useFilters().update` 套為全域篩選；產品／月份列 → 以 `v-model:keyword` 帶入下方明細的搜尋框；之後捲動到明細。CSV 檔名 name：`cost-summary-product|category|region`、`expense-summary`。
- R19 損益表（`/pnl`，`PnlView`）：`buildPnlStatement` 產生每月一欄＋合計欄；列為營收、商品成本、運費、金流手續費、總成本、毛利、毛利率、5 項費用、營運費用、淨利、淨利率。營收與成本依 orderDate 歸月、費用依 `month`；資料口徑同 `usePnl`（日期＋區域，不套用類別）；比率合計以合計值重算；月份標題連到 `/costs` 並帶入該月（與篩選區間相交）。CSV：`pnl`。
- R20 業務績效（`/sales-reps`，`SalesRepsView`）：套用全域篩選（日期、區域、類別）；`salesRepSummary`（`utils/salesRep.ts`）依業務員彙總有效訂單數、營收、客單價、退貨率（R3）、毛利（R13）、毛利率，只列有訂單者，預設依營收由高到低；KPI＝總營收、毛利、客單價、退貨率（`useSalesReps`），合計列與 KPI 同口徑。下鑽：點列 → 帶目前篩選跳到 `/orders?keyword=<業務員>`；`OrdersView` 進入時讀取一次 `keyword` 填入搜尋框並從網址移除（搜尋不寫網址，訂單含所有狀態）。CSV 名稱：`sales-reps`。
- 口徑：營收、訂單數類圖表只計有效訂單；漏斗與雷達完成率用全部訂單依 R8／R9。顯示「-」一律以 `null` 表示，由元件決定呈現。

## 現有結構（src/）
- 路由（`router/index.ts`）：`/` overview、`/orders`、`/sales-reps`、`/costs`、`/expenses`、`/pnl`、最後 `/:pathMatch(.*)*` 404（`NotFoundView`）、DEV 限定 `/dev/check`。`useFilterQuerySync()` 只在 `App.vue` 呼叫一次；篩選頁清單為 `FILTER_ROUTES`（overview、orders、sales-reps、costs、expenses、pnl）；導覽分組（總覽｜銷售：訂單明細、業務績效｜財務：成本與毛利、營運費用與淨利、損益表），`RouterLink` 帶 `filterQuery` 保留篩選。
- composables：`useOrders`（模組層級共用 `orders`、`seed`、`today`、`regenerate()`）、`useFilters`（`filters`、`dateRange`／`regions`／`categories`、`clearFilters`、`isDefault`、`filteredOrders`、`previousOrders`、`regionOrders`／`previousRegionOrders`〔只套日期＋區域〕、`matchedCount`、`filterQuery`）、`useKpi`、`useFinanceData`（`orderCosts`、`costMap`、`expenses`）、`useProfit`（另提供 `byProduct`／`byCategory`／`byRegion`）、`usePnl`（另提供 `matrix`、`statement`）。`KpiItem.key` 為 string；format 有 currency／percent／ratio（「x.x 倍」）等。
- utils：`date.ts`（`todayString`、`addDays`、`diffDays`、`parseLocalDate`、`startOfMonth`、`quickRange`、`previousRange`、`trendGranularity`、`startOfWeek`、`bucketKeys`、`WEEKDAY_LABELS`…）、`kpi.ts`、`aggregate.ts`、`format.ts`、`csv.ts`（`escapeCsvCell`、`toCsv`、`downloadCsv`、`buildCsvFilename`）、`table.ts`（`TableColumn<T>`、`sortRows`、`searchRows`、`SortOrder`）、`orderTable.ts`（`filterOrdersByStatus`、`orderSearchText`、`csvFilename`）、`finance.ts`（`joinCosts`、`expenseDetails`〔`ExpenseDetail`〕、`computeProfit`、`computePnl`、`prorateExpenses`、`profitTrend`、`monthlyPnl`、`profitSummary`、`expenseMatrix`、`buildPnlStatement`…）。
- components：`FilterBar`（`hideCategory` prop；手機預設收合）、`DataTable`（泛型共用明細表：`rows`、`columns: TableColumn<T>[]`、`rowId`、`defaultSort`、`csvName`、`unit`、選填 `searchText`／`searchPlaceholder`／`clickable`／`paged`／`totals`／`v-model:keyword`；插槽 `toolbar`、`cell-<prop>`；事件 `row-click`）、`OrderCountSummary`、`KpiCard`、`ChartCard`（`title`、`loading`、`empty`、`height` 預設 320）、`components/charts/*`（共 23 張圖表元件，皆有 `loading` prop）；圖表配色 `charts/palette.ts`（`CATEGORY_COLORS`）。
- views：`SalesRepsView`（KPI＋2 圖＋業務員績效匯總表）、`OverviewView`（KPI＋10 圖）、`OrdersView`（`DataTable`＋狀態篩選〔只存頁內 ref，不寫網址〕＋點列開 `el-drawer`）、`CostsView`（KPI＋6 圖＋毛利匯總＋訂單成本明細）、`ExpensesView`（KPI＋5 圖＋費用匯總＋費用明細）、`PnlView`（KPI＋月度損益報表）、共用樣式 `views/dashboard.css`。狀態標籤色：已取消 info、已付款 warning、已出貨 primary、已完成 success、已退貨 danger。
- RWD：斷點 < 768px；KPI、圖表單欄；表格橫向捲動；導覽換到標題下方。空狀態文字：「沒有符合條件的訂單，請調整篩選條件」／「沒有符合條件的資料」。
- `public/favicon.svg`；README 不放截圖。

## 階段規劃（企業化補強）
現況缺口：只有訂單明細有表格，成本與毛利、營運費用與淨利只有 KPI＋圖表，無明細、無匯出。
目標結構：每個報表頁依序為「篩選列 → KPI → 圖表 → 匯總表 → 明細表」；表格皆可排序、分頁、搜尋、匯出 CSV；點列開詳細抽屜；匯總列可下鑽（帶篩選跳到對應明細）。導覽分三組：總覽、銷售（訂單、業務績效）、財務（成本與毛利、營運費用與淨利、損益表）。優先用現有資料，不新增資料來源。

- **階段 8（已完成）**：共用 `DataTable`、通用化 CSV，成本與費用頁新增明細表（R15–R17）。
- **階段 9（已完成）**：分支 `feature/stage-9-summary`。匯總表（成本頁：產品／類別／區域毛利；費用頁：月份×費用類型）、列點擊下鑽、新增「損益表」頁（月度損益報表，每月一欄：營收、成本、毛利、各項費用、淨利）。
- **階段 10（已完成）**：分支 `feature/stage-10-sales-rep`。「業務績效」頁（R20）、導覽分組、訂單頁接受 `keyword` 下鑽。
- **階段 11（下一步，尚未規劃）**：是否新增「客戶」維度、「預算 vs 實際」（需擴充資料模型）待使用者決定，不得自行加入。
- 一個階段只做該階段範圍，不提前做後面階段。

## 工作方式
- 每次新對話先讀本檔；上方「階段規劃」標示下一步。
- 小修改用局部編輯，不整檔重寫。
- 對話只回報摘要（做了什麼、改了哪些檔、有何疑問），不貼完整程式碼。
- 不確定時停下來問，不要自行假設。
- 需要啟動開發伺服器驗證時，驗證完要關閉。

## 階段結尾固定動作
1. `npm run lint` 與 `npm run build` 皆通過（若 package.json 有 `type-check` 一併執行）。
2. 依該階段檢查項目實際執行驗證，回報通過/未通過。
3. 更新本檔（新增的命名、結構、共用元件、規則；把已完成階段標為完成並移動到「現有結構」）與 README。
4. commit → push → 開 PR。

## Git 規則
- 每個功能或階段開一個分支，分支名稱依階段規劃。
- 完成後由你自己 push 並開 PR。
- 若環境沒有 `gh` CLI：停下來問我，並附上「PR 標題」與「PR 內文」，讓我貼到 GitHub 網頁。
- merge 與刪除分支一律由我處理，你不要做。
- commit 訊息簡短明確，一個 commit 只做一件事。
