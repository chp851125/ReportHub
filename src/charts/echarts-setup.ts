import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'

// 圖表與元件於各階段新增時，集中在此按需註冊。
use([CanvasRenderer])
