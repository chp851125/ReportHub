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
