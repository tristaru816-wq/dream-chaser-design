# V56 → DREAM AWAKENING 預覽版差異

**原始 V56 完整保存**：`backup/DCD_V56_Footer_Logo_Only.html`（SHA-256 `b87a85aaaff0ac1f3ddaa20f8ab6f7beecedf1029e0a5eb6d6da8677fb01c387`）。

**原有檔案修改**：`index.html` 的 `</head>` 前新增 CSS 連結；`</body>` 前新增 ES Module 載入。除此以外逐字一致。

**新增獨立檔案**：

1. `enhancements/dream-awakening/hero-motion.css`：所有新樣式、Keyframes 及特效圖層以 `dcd-hero-fx-` 為前綴。
2. `hero-motion.js`：3.2 秒進場、Canvas 粒子、光效、按鈕局部互動、桌面/手機視差、暫停、銷毀。
3. `hero-motion.config.js`：可獨立開關、設定速度、粒子數量與幅度。
4. `assets/star-glow.svg`：唯一新增透明向量星芒。
5. `README.md`：安裝、停用、測試、維護說明。
6. `DCD_V57_Dream_Awakening_Preview.html`：供 iPhone 直接打開的便攜單檔預覽（衍生產物；非原始模組）。
7. `tests/static-check.cjs`、`tests/smoke.cjs`：結構檢查及瀏覽器驗收腳本。

**完全沒有修改**：原有背景圖、Logo、標語、文案、字體、排版、按鈕跳轉、手機選單、品牌理念、服務項目、作品集、案例展開、聯繫表單、Footer、Firebase/GitHub 部署設定。

**驗收邊界**：静態檢查成功；瀏覽器視覺與手機實機測試因環境未能完成，不能視為已驗收。正式站不更新，等待你的預覽確認。
