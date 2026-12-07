# ReportHub

企業營運報表儀表板（銷售、成本毛利、營運費用與淨利）。純前端（Vue 3 + TypeScript + Vite），無後端、無登入；所有資料（訂單、訂單成本、營運費用）皆在瀏覽器端以固定種子模擬產生，部署於 GitHub Pages。

**線上 Demo：** https://chp851125.github.io/ReportHub/

## 功能清單
- **總覽**：4 個 KPI（含與前期比較）＋ 10 張圖表（趨勢、區域營收、類別占比、堆疊長條、熱力圖、散佈圖、漏斗、本月達成率 Gauge、Treemap、雷達圖）。
- **成本與毛利**：訂單成本（以訂單編號串接）→ 4 個 KPI ＋ 6 張圖表（毛利趨勢、成本結構、類別毛利率、產品毛利排行、產品營收 vs 毛利率、區域×類別毛利率熱力圖）。
- **營運費用與淨利**：月度營運費用（以月份＋區域串接訂單）→ 4 個 KPI（營運費用、淨利、淨利率、行銷 ROAS）＋ 5 張圖表（月度損益、費用堆疊、費用占比、區域損益、各區 ROAS）。
- **訂單明細**：排序、分頁（20/50/100）、狀態與關鍵字篩選、詳細抽屜、CSV 匯出。
- **全域篩選**：日期區間（含快捷）、區域、類別，條件同步到網址，可直接分享連結。
- **模擬資料**：種子存於 localStorage，可按「重新產生資料」換新資料。
- **基本 RWD**：寬度 < 768px 時篩選列可折疊、KPI 與圖表單欄、表格可橫向捲動。

## 環境需求
需自行安裝 [Node.js LTS](https://nodejs.org/)（`package.json` 要求 `^22.18.0 || >=24.12.0`）。

## 啟動
```sh
npm install
npm run dev
```
開啟終端機顯示的網址（含 `/ReportHub/` 路徑）。其他指令：`npm run build`（型別檢查＋建置）、`npm run preview`（預覽建置結果）、`npm run lint`。

## 部署
推送到 `main` 會由 `.github/workflows/deploy.yml` 自動建置並部署到 GitHub Pages。首次使用請到 repo 的 **Settings → Pages → Build and deployment → Source**，選擇 **GitHub Actions**。路由使用 hash 模式，重新整理任何頁面都不會 404。

## 核心規則摘要（R1–R14）
| 編號 | 摘要 |
| --- | --- |
| R1 | 有效訂單：狀態不是 Cancelled 且不是 Returned |
| R2 | 總營收＝有效訂單金額加總；訂單數＝有效訂單筆數；客單價＝營收 ÷ 訂單數（0 筆顯示「-」） |
| R3 | 退貨率＝Returned ÷（Shipped + Completed + Returned）；分母為 0 顯示「-」 |
| R4 | KPI 與「緊接在前、長度相同的區間」比較，顯示 ▲▼ 與百分比；前期為 0 顯示「無前期資料」 |
| R5 | Gauge 永遠顯示全公司當月累計營收 ÷ 月目標 NT$ 3,000,000，不受篩選影響 |
| R6 | 全域篩選（預設近 90 天、區域、類別）同步網址 query；不合法值退回預設 |
| R7 | 趨勢粒度：≤ 31 天按日；≤ 180 天按週（週一起算）；否則按月 |
| R8 | 漏斗：下單＝全部；付款＝非 Cancelled；出貨＝Shipped + Completed + Returned；完成＝Completed |
| R9 | 雷達圖：各區域 4 指標以區域最大值為 100 標準化；最大值為 0 時全為 0 |
| R10 | 明細預設依時間新到舊；每頁 20 筆（可選 20/50/100）；排序作用於全部篩選後資料 |
| R11 | CSV 匯出全部篩選後資料；UTF-8 含 BOM；中文標頭；檔名 `reporthub-orders-YYYYMMDD.csv` |
| R12 | Mock 資料以固定種子產生並存 localStorage；日期相對執行當天 |
| R13 | 毛利 ＝ 有效訂單營收 − 商品成本 − 運費 − 金流手續費；毛利率 ＝ 毛利 ÷ 營收 |
| R14 | 淨利 ＝ 毛利 − 營運費用；營運費用不分類別（該頁不套用類別篩選），並依篩選區間天數按比例計算；ROAS ＝ 營收 ÷ 行銷廣告費 |

完整需求見 [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md)，命名與結構慣例見 [docs/CONVENTIONS.md](docs/CONVENTIONS.md)。
