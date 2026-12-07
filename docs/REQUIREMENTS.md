# ReportHub 需求

專案：ReportHub，企業銷售報表儀表板。純前端（Vue 3 + TypeScript），無後端、無登入，部署到 GitHub Pages。
頁面：總覽（KPI + 10 張圖表）、訂單明細（表格 + CSV 匯出）、成本與毛利、營運費用與淨利。手機：基本 RWD（卡片換行、表格橫向捲動）。
不做：登入、後端、測試、Excel 匯出。

資料模型 Order：id（如 "ORD-000123"）、orderedAt（本地時間字串 "yyyy-MM-ddTHH:mm:ss"，不帶時區）、
orderDate（"yyyy-MM-dd"）、region（北部/中部/南部/東部）、category（3C 電子/居家生活/服飾配件/美妝保養/食品飲料，
每類 3 個產品）、product、salesRep（8 位虛構業務員）、quantity、unitPrice、amount（= quantity × unitPrice）、
status（Cancelled 已取消 / Paid 已付款 / Shipped 已出貨 / Completed 已完成 / Returned 已退貨）。

核心規則（明確條件）：
R1 有效訂單：狀態不是 Cancelled 且不是 Returned。
R2 總營收 = 有效訂單 amount 加總；訂單數 = 有效訂單筆數；客單價 = 總營收 ÷ 訂單數（訂單數為 0 顯示「-」）。
R3 退貨率 = Returned 筆數 ÷（Shipped + Completed + Returned 筆數）；分母為 0 顯示「-」。
R4 KPI 比較：與「緊接在前、長度相同的區間」比較，顯示 ▲▼ 與百分比；前期為 0 顯示「無前期資料」。
R5 達成率圖（Gauge）：永遠顯示全公司「當前日曆月」累計營收 ÷ 月目標（固定常數 NT$ 3,000,000），
   不受任何篩選影響，圖上要標示「不受篩選影響」。
R6 全域篩選：日期區間（預設最近 90 天，含頭含尾，以 orderDate 判斷）、區域（多選，空 = 全部）、
   類別（多選，空 = 全部）。條件同步到網址 query（from、to、regions、categories），
   網址值不合法時退回預設值。
R7 趨勢圖粒度：區間 ≤ 31 天按日；≤ 180 天按週（週一起算）；否則按月。
R8 漏斗圖（訂單狀態流程）：下單 = 所有訂單；付款 = 非 Cancelled；出貨 = Shipped + Completed + Returned；
   完成 = Completed。
R9 雷達圖：各區域 4 項指標（營收、訂單數、客單價、完成率）；每項以「各區域中的最大值」為 100 標準化；
   最大值為 0 時全為 0。完成率 = Completed ÷ 非 Cancelled 訂單。
R10 明細表格：預設依訂單時間新到舊；每頁 20 筆，可選 20/50/100；排序作用於「全部篩選後資料」，不只當頁。
R11 CSV 匯出：匯出「目前篩選後的全部資料」（不只當頁）；UTF-8 含 BOM；欄位標頭為中文；
   檔名 reporthub-orders-YYYYMMDD.csv（當天日期）。
R12 Mock 資料：固定亂數種子產生；種子存 localStorage，重新整理資料不變；
   「重新產生資料」按鈕換新種子。日期全部相對「執行當天」，不可寫死。

圖表清單（共 10 張）：月營收趨勢（折線＋面積）、區域營收（長條）、類別占比（環形）、
區域×類別營收（堆疊長條）、星期×小時訂單數（熱力圖）、訂單金額 vs 數量（散佈圖，依類別著色）、
訂單狀態流程（漏斗）、本月達成率（Gauge）、類別→產品營收（Treemap）、區域指標對比（雷達圖）。

擴充（階段 7）：新增兩份可與訂單串接的資料。
- OrderCost（訂單成本）：orderId（與 Order 一對一）、productCost、shippingCost、paymentFee。
- Expense（營運費用）：month、region、type（行銷廣告/人事薪資/場地租金/倉儲物流/其他營運）、amount、coveredFrom、coveredTo；與訂單以「月份＋區域」串接。
R13 毛利 = 有效訂單營收 − 商品成本 − 運費 − 金流手續費；毛利率 = 毛利 ÷ 營收（營收為 0 顯示「-」）。
R14 淨利 = 毛利 − 營運費用；淨利率 = 淨利 ÷ 營收；行銷 ROAS = 營收 ÷ 行銷廣告費。營運費用不分類別，
    損益頁不套用類別篩選；費用金額依「篩選區間與費用涵蓋期間重疊天數 ÷ 涵蓋天數」按比例計入。
成本與毛利頁圖表（6 張）：毛利趨勢（長條＋毛利率折線）、成本結構（環形）、類別毛利率（長條）、產品毛利排行（橫向長條）、
產品營收 vs 毛利率（散佈圖）、區域×類別毛利率（熱力圖）。
營運費用與淨利頁圖表（5 張）：月度損益、月度費用堆疊、費用類型占比、區域損益、各區 ROAS。
