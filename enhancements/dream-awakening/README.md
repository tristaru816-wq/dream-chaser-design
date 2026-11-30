# DREAM AWAKENING｜夢想甦醒

Dream Chaser Design **V56 原版 Hero 專用的可拆卸電影級動畫模組**。

## 安裝與路徑

只在原版 `index.html` 增加兩個入口；原有 HTML、CSS、JavaScript、圖片、文字與互動函式不需修改。

在 `</head>` 前：

```html
<link rel="stylesheet" href="./enhancements/dream-awakening/hero-motion.css">
```

在 `</body>` 前：

```html
<script type="module" src="./enhancements/dream-awakening/hero-motion.js"></script>
```

資料夾結構：

```text
index.html                    # V56 + 兩個載入入口
enhancements/dream-awakening/
  hero-motion.css
  hero-motion.js
  hero-motion.config.js
  assets/star-glow.svg
  README.md
```

V56 原始版本完整保留於 Git 歷史（`7921dd1`），不複製一份 13 MB HTML 進正式網站，以免增加公開下載負擔。

## 使用與設定

編輯 `hero-motion.config.js`，所有開關都由程式實際讀取。

- `enabled: false`：整個模組不初始化、無新增 DOM 或動畫；重新整理即可還原原版。
- `intro.enabled`、`intro.duration`、`intro.playOncePerSession`：控制約 3.2 秒進場與每次瀏覽僅播放一次。
- `titleReveal`、`titleShimmer`：標語、逐行標題、描述浮現與金色文字週期性柔光。
- `backgroundGlow`、`backgroundBreathing`：不更換原圖的金色透光與低頻呼吸。
- `buttonGlow`、`buttonRipple`：原有兩個連結上方的玻璃反射、滑鼠局部反光與點擊光波。
- `logoGlow`：原有 Logo 上方的透明光暈；不裁切、不旋轉或修改圖片。
- `particles.enabled`、`desktopCount`、`mobileCount`：Canvas 星點數量；桌面預設 35，手機 12。
- `parallax.desktop`、`parallax.mobile`、`desktopStrength`、`mobileStrength`：**只移動新增的光效層**；不改動原本背景定位與版面。桌面最大 8px、手機 4px。
- `lightIntensity`：0–1 亮度。
- `respectReducedMotion`、`pauseWhenHidden`、`pauseWhenOffscreen`：低動態偏好和暫停控制。

## 動畫階段

| 時間 | 效果 |
| --- | --- |
| 0.0–0.5s | 深黑遮罩、中央金色四芒星甦醒 |
| 0.5–1.2s | 遮罩淡出，原有背景自然展現 |
| 1.2–2.2s | 英文標語、中文三行標題、說明文字依序浮現 |
| 2.2–2.6s | 兩個原有玻璃按鈕錯開約 100ms 登場 |
| 2.6–3.2s | 原有 Logo 淡入，搭配獨立柔光 |

環境特效不播放音效、不自動跳頁、不蓋住任何點擊區域。所有新增裝飾設定 `aria-hidden="true"`、`pointer-events:none`。

## 暫停／恢復／移除

此 ES Module 另外匯出：

```js
import {initHeroMotion, pauseHeroMotion, resumeHeroMotion, destroyHeroMotion}
  from './enhancements/dream-awakening/hero-motion.js';
```

`destroyHeroMotion()` 會清除新增 DOM、Canvas、計時器、事件監聽器、Observer、CSS Class 與自訂變數，並恢復標題原本的 HTML。

永久移除：刪掉 `index.html` 中上述兩個載入入口即可；原始網站不依賴此目錄。若要移除原始檔請先保留備份。

## 原有內容保護

V56 與新 `index.html` 的差異只有兩個載入入口；原有 Hero/Logo/按鈕/背景/導覽以及作品集、聯絡表單程式逐字未動。此模組只查找 `.hero[aria-labelledby="hero-title"]`，只在 Hero 新增樣式/圖層，無全域 CSS reset、第三方套件、網路 API、`window.onload` 覆蓋或滾動鎖定。

在進場中，標題暫時由 inline wrapper 控制透明度，**原 `<br>` 保持原位**；3.2 秒後會回復完全相同的原始標題 HTML。

## 預覽

請透過 HTTP 靜態主機開啟 `index.html`。若直接用 iPhone「檔案」App 開啟 `file://` 的 HTML，Safari 可能阻擋 ES Module 的相對匯入；這時可使用一起交付的 `DCD_V57_Dream_Awakening_Preview.html` 單檔預覽。單檔是機械化打包的預覽產物，正式開發仍以獨立模組為準。

重新製作單檔預覽：`node build-single-file.cjs`。

## 測試狀態

- 已通過 JavaScript 語法、單檔腳本語法及原版逐字保留的靜態比對。
- 320 / 375 / 390 / 430 / 768 / 1024 / 1440 / 1920px 的測試腳本隨獨立預覽交付包提供（`tests/smoke.cjs`）；需要有可執行的 Chromium 與本地 HTTP 預覽環境。
- 本次執行環境的 Chromium 二進位缺失、雲端瀏覽器與本地預覽網路隔離；**上述瀏覽器尺寸測試沒有成功執行，不能宣稱通過**。
- 真機 iOS Safari、Android Chrome 尚未實測；上正式網站前須完成觸控、選單、卡牌、表單及前後截圖比對。

## 後續維護

先改 `hero-motion.config.js` 的參數，不需碰其他區塊。若換 Hero HTML，先確認 `.hero`、`#hero-title`、`.hero-actions .button`、`.hero-art .hero-mark` 的定位；不要把其他區塊的動畫加入本模組。

不附加任何遠端追蹤、API Key、部署設定、額外字體、GSAP 或粒子套件。新增素材只有一份小型 `star-glow.svg`。
