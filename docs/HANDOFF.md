# tw-red-envelope 接手紀錄

## 發布排程狀態（重要）

- **目前狀態：待 GH 發布員統一建倉發布**
- 本機已完成 `v001 · Beta` 開發、自動化驗收、`catalog.mjs --add` 登記與本機 `git commit`；**尚未**建立 GitHub 遠端儲存庫、**尚未**推送亦**尚未**啟用 GitHub Pages。
- 目標遠端：`peterkuo/tw-red-envelope`（公開 Repo、`main` 分支根目錄啟用 Pages、正式網址預計 `https://peterkuo.github.io/tw-red-envelope/`）。
- 公開清單標記：**(A) 類硬地區限定 App**，請於 `webApps` 該列標記 **`data-region="TW"`** 及低調 **`Beta`** 標籤。

## 施工前查核與適用條件

- 2026-12-26 開工讀畢 `webapp-kit/AGENTS.md`、`languages.md`、`publishing.md`、`design.md` 與 `docs/TASTE.md`。
- **地區限定分類**：依 `languages.md`，屬 **(A) 類硬地區限定 App**（`data-region="TW"`），專供台灣婚喪禮金行情與直式禮袋書寫參考。
- **Beta 期語系與轉正門檻**：依 `languages.md` 豁免條款，Beta 期產品內文 UI 僅提供 `zh-TW` 與 `en`（其餘 16 語系保留範本說明／安裝／更新字詞，產品內文安全回退至 `en`）；`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並附註 `(TW)`。
- **分享歸類（R053 / R102）**：屬「生成器／帶參數計算工具」，主頁右側範本區置有單一主強調按鈕「分享／複製建議」，分享內容含金額摘要、關係／場地、賀輓詞與可還原狀態的 `#mode=...&rel=...&venue=...&guests=...&phrase=...` 連結，**嚴格排除個人填寫之收禮人／送禮人姓名**。

## 預覽編號與 Beta 標記

- `version.js` 維持 `const RELEASE = 'v001';`，頁首以純文字顯示 `v001 · Beta by TaiOne`。
- 已於本機執行 `node tools/prepare-preview.mjs` 建置 `offline.html`。

## 檔案分工與資料保存

- `index.html` / `style.css` / `app.js`：無印良品式和紙底色搭配朱砂紅（婚禮）／墨青灰（喪禮）雙模式版面，支援直式書寫 `writing-mode: vertical-rl` 禮袋即時預覽與 Top Layer `#toast`（含重設 4 秒 Undo）。
- `locales.js`：保留全 18 語系系統鍵，產品內文提供 `zh-TW` 與 `en`，其餘語系回退 `en`。
- `localStorage` 僅保存 `tw-red-envelope.language` 與 `tw-red-envelope.state.v1`（含 `schemaVersion: 1`，全程包於 `try/catch`），並相容 `tools/history.mjs` 單檔隔離規則。
- `tools/icons.mjs`：已生成專屬紅包袋造型 `icons/app-180.png`、`192.png`、`512.png`，後續切勿覆蓋。

## 正式站瀏覽統計

- 使用 `taione.goatcounter.com/count`，限定 `https://peterkuo.github.io/tw-red-envelope/`（含 `index.html`），排除本機預覽、離線單檔與網址參數／片段。

## 本機預覽、測試與驗證結果

- 已於 `webapp-kit` 登記 `node tools/catalog.mjs --add tw-red-envelope`。
- 執行 `node tools/prepare-preview.mjs`、`node --test tools/verify.mjs`、`node ../webapp-kit/tools/stability-lint.mjs tw-red-envelope`、`node ../webapp-kit/tools/stability-smoke.mjs tw-red-envelope` 全數 PASS（實測摘要見對話回報，含無頭 Edge 桌面 1280×800、手機 390×844 與橫向 844×390、損毀儲存容錯、斷網互動、狂點防呆及 `file://` 開啟 `offline.html`）。
- 實機 iPhone Safari / Android Chrome 主畫面安裝與實機捲動為待測項目（待 GH 發布員上線後實測）。

## 下一步

1. 由 **GH 發布員**依序執行建倉（`peterkuo/tw-red-envelope`）、`git push`、啟用 Pages、線上驗收與投遞 `directory-queue`（帶 `data-region="TW"` 與 `Beta` 標籤）。
2. 日後欲移除 `Beta` 標記轉正前，依 `webapp-kit/docs/PERSONA-QA.md` 通過 5 角色黑盒假人驗貨。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T10:15:06.164Z
- **GitHub 儲存庫**：https://github.com/peterkuo/tw-red-envelope（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/tw-red-envelope/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs tw-red-envelope --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
