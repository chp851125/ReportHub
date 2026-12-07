# ReportHub CONVENTIONS

## 資料夾（src/）
- `data/`：types.ts、constants.ts、generator.ts、validate.ts。只用相對路徑匯入、不依賴 Vue。
- `composables/`、`charts/`、`components/`、`views/`、`utils/`、`router/`。

## 命名
- 元件與頁面：PascalCase。
- composable：`useXxx`。
- 圖表 option 函式：`buildXxxOption`；圖表元件放 `components/charts/`。

## 日期
- `orderedAt` 與 `orderDate` 皆為本地時間字串。
- 比較與區間計算一律用 `orderDate` 字串或自訂工具（`utils/date.ts`），
  不要用 `new Date("yyyy-MM-dd")` 直接解析（會被當成 UTC 造成位移）。

## 顯示格式
- 金額：NT$ 千分位，無小數。
- 日期：yyyy-MM-dd；時間：HH:mm。

## 階段 0 新增
- `src/charts/echarts-setup.ts`：ECharts 按需註冊的唯一入口（目前只註冊 CanvasRenderer）。
- `src/views/OverviewView.vue`（路由 `/`）、`src/views/OrdersView.vue`（路由 `/orders`）。
- Element Plus 以 `unplugin-vue-components` 按需引入（`src/components.d.ts` 自動產生）；語系於 `App.vue` 以 `el-config-provider` 設為 zh-TW（不使用 `app.use(ElementPlus)`，以免變成完整引入）。
- Router 使用 hash 模式；Vite `base` 為 `/ReportHub/`。

## 階段 1 新增
- `src/utils/date.ts`：日期工具（`todayString`、`addDays`、`diffDays`、`dayOfWeek`、`toDayNumber` 等），以 `Date.UTC` 換算天序號，不受時區影響；純函式，`data/` 可用相對路徑匯入。
- `src/data/`：`types.ts`（Order、Region、Category、OrderStatus、ProductDef、ValidationResult）、`constants.ts`（區域、類別、產品與單價範圍、業務員、狀態中文名、`MONTHLY_TARGET`、狀態目標占比）、`generator.ts`（`generateOrders(seed, today)`，mulberry32 可播種）、`validate.ts`（`validateOrders(orders, today, seed?)`）。
- `today` 一律以 "yyyy-MM-dd" 字串注入；資料涵蓋「今天往前共 365 天（含今天）」。
- `src/composables/useOrders.ts`：模組層級共用狀態；提供 `orders`（唯讀）、`seed`、`today`、`regenerate()`；種子存 localStorage，key 為 `reporthub:seed`。
- `src/views/DevCheckView.vue`：路由 `/dev/check`，僅 `import.meta.env.DEV` 時註冊，列出資料驗證結果。

## 階段 2 新增
- `src/utils/date.ts` 新增：`parseLocalDate`、`startOfMonth`、`endOfPrevMonth`、`quickRange(key, today)`、`QUICK_RANGE_LABELS`、型別 `DateRange`／`QuickRangeKey`。快捷區間皆含頭含尾：「近 N 天」＝今天往前共 N 天；「本月」＝月初～今天；「上月」＝上月整月。
- `src/composables/useFilters.ts`：篩選狀態以**網址 query 為唯一來源**（`from`、`to`、`regions`、`categories`；多選以逗號分隔，空 = 全部）。提供 `filters`、`dateRange`／`regions`／`categories`（可寫入）、`clearFilters`、`isDefault`、`filteredOrders`、`matchedCount`、`filterQuery`。修改時用 `router.replace` 寫回網址。
  - 不合法處理：日期需成對、合法且 from ≤ to，否則兩者退回預設（近 90 天）；區域／類別有任何不合法或重複項則該參數退回「全部」。
  - `useFilterQuerySync()` 只在 `App.vue` 呼叫一次，把缺漏／不合法的網址正規化（寫回預設日期）。
  - 篩選以 `orderDate` 字串比較，不使用 `Date` 解析。
- 切換頁面：導覽的 `RouterLink` 帶 `filterQuery`，篩選條件隨網址保留。
- `src/components/FilterBar.vue`：總覽／明細共用篩選列（日期區間＋快捷、區域、類別、清除篩選）。`src/components/OrderCountSummary.vue`：「符合 N 筆訂單」與空狀態。
- `App.vue`：標題、導覽、「重新產生資料」（`ElMessageBox.confirm` 確認後呼叫 `regenerate()`）。ElMessageBox 為服務式 API，不會被元件自動引入，故於 `App.vue` 手動匯入並引入其 css 樣式。

## 階段 3 新增
- `src/utils/date.ts` 新增：`rangeLength`、`previousRange(range)`（R4：緊接在前、長度相同）、`trendGranularity(range)`（R7：≤31 天日、≤180 天週、其餘月）、`startOfWeek`（週一起算）、`bucketKey`、`bucketKeys`（區間內連續分組鍵，無資料分組補 0）、`GRANULARITY_LABELS`。
- `src/utils/kpi.ts`：`isValidOrder`（R1）、`computeKpi`（R2、R3；傳入空陣列則全為 `null`）、`compareWithPrevious`（R4，回傳 `KpiDelta`：`none`／`noPrevious`／`flat`／`change`）。顯示「-」一律以 `null` 表示，由元件決定呈現。
- `src/utils/aggregate.ts`：`revenueByRegion`、`revenueByCategory`、`revenueTrend`（只計有效訂單營收）。`src/utils/format.ts`：`formatCurrency`、`formatCompactCurrency`、`formatPercent`。
- `useFilters` 新增 `previousOrders`（前期區間套用相同區域／類別篩選）。`src/composables/useKpi.ts`：提供 4 張 KPI 卡的 `items`。
- 圖表 option：`src/charts/buildRevenueTrendOption.ts`、`buildRegionRevenueOption.ts`、`buildCategoryShareOption.ts`；`echarts-setup.ts` 已註冊 Line／Bar／Pie 與 Grid／Tooltip／Legend。
- 元件：`KpiCard.vue`、`ChartCard.vue`（`title`、`loading`、`empty`、`height` 固定高度，預設 320）；圖表元件放 `components/charts/`（`RevenueTrendChart`、`RegionRevenueChart`、`CategoryShareChart`），各自 `import '../../charts/echarts-setup'`。
- KPI 比較顏色：好＝綠、壞＝紅、無意義＝灰；退貨率下降為好（`lowerIsBetter`）。
- 空狀態：篩選結果為空時 KPI 全顯示「-」；圖表在「沒有任何有效營收」時顯示空狀態。

## 階段 4 新增
- `src/charts/echarts-setup.ts` 新增註冊：Scatter／Heatmap／Funnel／Gauge／Treemap／Radar 圖表，以及 Title／VisualMap／Radar 元件。
- `src/charts/palette.ts`：`CATEGORY_COLORS`（類別固定配色；堆疊長條、散佈圖、Treemap 共用）。
- 圖表 option：`buildRegionCategoryOption`（堆疊長條）、`buildWeekdayHourOption`（熱力圖＋visualMap）、`buildAmountQuantityOption`（散佈圖，依類別分 series）、`buildStatusFunnelOption`（R8）、`buildMonthGaugeOption`（R5）、`buildCategoryProductOption`（Treemap）、`buildRegionRadarOption`（R9）。
- `src/utils/aggregate.ts` 新增：`revenueByRegionCategory`、`orderCountByWeekdayHour`、`scatterByCategory`、`statusFunnel`（R8）、`monthProgress`（R5）、`revenueByCategoryProduct`、`regionMetrics`（R9）、`RADAR_INDICATORS`。`utils/date.ts` 新增 `WEEKDAY_LABELS`、`mondayIndex`（週一 = 0）。
- 口徑：營收、訂單數類圖表（堆疊、熱力圖、散佈圖、Treemap、雷達的營收／訂單數／客單價）只計有效訂單（R1）；漏斗與雷達完成率用全部訂單依 R8／R9 定義。熱力圖小時取自 `orderedAt` 的 HH。
- 雷達圖 tooltip 顯示原始值，圖形為標準化值（0–100）。散佈圖 tooltip 以 `seriesIndex`／`dataIndex` 對照訂單編號；點數超過 2000 自動啟用 large 模式並關閉動畫。
- Gauge 元件 `MonthGaugeChart` 直接使用 `useOrders`（不經 `useFilters`），標題與圖上皆標示「不受篩選影響」。
- 圖表元件新增於 `components/charts/`：`RegionCategoryChart`、`WeekdayHourChart`、`AmountQuantityChart`、`StatusFunnelChart`、`MonthGaugeChart`、`CategoryProductChart`、`RegionRadarChart`。所有圖表元件皆有 `loading` prop（傳給 `ChartCard`）；總覽頁首次掛載時短暫顯示 loading。
- 總覽排版（由上而下）：KPI → 趨勢（跨 2 欄）→ 區域營收／區域×類別（長條類）→ 類別占比／類別→產品（類別類）→ 熱力圖／散佈圖 → 漏斗／Gauge → 雷達（跨 2 欄）。

## 階段 5 新增
- `src/utils/csv.ts`：`escapeCsvCell`（含逗號、雙引號、換行時以雙引號包覆，內部引號重複）、`toCsv`（UTF-8 BOM、CRLF 換行）、`downloadCsv`。
- `src/utils/orderTable.ts`：`filterOrdersExtra`（狀態多選＋關鍵字比對訂單編號／產品／業務員）、`sortOrders`（排序全部資料，同值以訂單編號作次要排序）、`CSV_HEADERS`、`orderToCsvRow`、`csvFilename`（`reporthub-orders-YYYYMMDD.csv`，日期取 `useOrders().today`）。
- `OrdersView.vue`：本頁額外篩選（狀態、關鍵字）只存在頁面內的 ref，不寫入網址、不影響總覽頁。表格使用 `sortable="custom"` 由程式排序全部資料後再分頁；預設時間新到舊；每頁 20/50/100；篩選或每頁筆數變動回到第 1 頁。
- 匯出內容＝全域篩選＋本頁額外篩選後的全部資料，順序同目前排序；無資料時匯出按鈕停用並顯示空狀態。
- 狀態標籤顏色：已取消＝info、已付款＝warning、已出貨＝primary、已完成＝success、已退貨＝danger。點選資料列開啟 `el-drawer` 顯示訂單詳細。

## 階段 6 新增
- RWD 斷點：寬度 < 768px（CSS `max-width: 767px`）。`FilterBar.vue` 在手機預設收合，以「展開／收合篩選條件」按鈕切換（桌面以 CSS 隱藏按鈕）；KPI、圖表改單欄；訂單表格由 `el-table` 的最小欄寬自然橫向捲動；導覽在手機換到標題下方獨立一列。
- `src/views/NotFoundView.vue`：404 頁，由 router 最後一條 `/:pathMatch(.*)*`（name `not-found`）攔截；`useFilterQuerySync` 只處理 `overview`／`orders`，不會對 404 改寫網址。
- 空狀態文字統一：篩選無結果「沒有符合條件的訂單，請調整篩選條件」；圖表無資料「沒有符合條件的資料」。
- `.github/workflows/deploy.yml`：推送到 `main` 時 `npm ci` → `npm run build` → 部署到 GitHub Pages（內容依 Vite 官方範例，action 以 commit SHA 固定）。專案唯一允許的 workflow，不含測試或 lint。
- `README.md`：簡介、功能、啟動、部署、R1–R12 摘要；截圖放 `docs/screenshots/`。

## 階段 7 新增（成本、營運費用、favicon）
- 資料：`types.ts` 新增 `OrderCost`、`Expense`、`ExpenseType`；`constants.ts` 新增成本比例（`PRODUCT_COST_RATIO`）、運費、手續費率、費用類型與月固定費用；`src/data/financeGenerator.ts`：`generateOrderCosts(seed, orders)`、`generateExpenses(seed, today, orders)`（使用與訂單不同的亂數流，不影響既有訂單）。`validate.ts` 新增 `validateFinance`，併入 `/dev/check`。
- `src/composables/useFinanceData.ts`：`orderCosts`、`costMap`（orderId → 成本）、`expenses`，跟著 `useOrders` 的種子與今天重新產生。
- `src/utils/finance.ts`：`joinCosts`（只串有效訂單，R1）、`computeProfit`、`profitTrend`、`costStructure`、`marginByCategory`、`marginByRegionCategory`、`productProfit`、`prorateExpenses`／`overlapDays`（R14 按比例）、`computePnl`、`monthlyPnl`、`expensesByMonthType`、`expenseShare`、`pnlByRegion`。
- `useFilters` 新增 `regionOrders`／`previousRegionOrders`（只套日期＋區域，不分類別）。`useFilterQuerySync` 的篩選頁清單為 `FILTER_ROUTES`（overview、orders、costs、expenses）。
- `useProfit`（成本與毛利頁 KPI＋rows）、`usePnl`（損益頁 KPI＋rows＋prorated slices）；`KpiItem.key` 改為 `string`，`format` 新增 `ratio`（顯示「x.x 倍」）。
- 頁面：`CostsView`（`/costs`）、`ExpensesView`（`/expenses`），共用樣式 `views/dashboard.css`。`FilterBar` 新增 `hideCategory` prop（損益頁隱藏類別）。
- 圖表 option（`src/charts/`）：`buildProfitTrendOption`、`buildCostStructureOption`、`buildCategoryMarginOption`、`buildProductProfitOption`、`buildProductMarginScatterOption`、`buildMarginHeatmapOption`、`buildMonthlyPnlOption`、`buildExpenseStackOption`、`buildExpenseShareOption`、`buildRegionPnlOption`、`buildRoasOption`；對應元件在 `components/charts/`。
- favicon：`public/favicon.svg`，於 `index.html` 以 `<link rel="icon">` 引用（Vite 會自動加上 base）。
- README 不再放截圖；`docs/screenshots/` 已移除。
