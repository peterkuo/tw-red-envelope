# tw-red-envelope 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes tw-red-envelope`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。討論定案、出現隱性技術取捨、解坑或換題時依共用庫 `docs/KNOWLEDGE.md` 自動記錄重點並定期壓縮；使用者說「`收尾`」時依共用庫標準收尾 SOP 一次完成交接、知識更新、未提交盤點、釋鎖與共通規範建議。新偏好依共用流程維護，不在多個專案重複改寫。
- App 交付內容修改後先核對 origin/main，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs` 及共用庫穩定性檢查，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。

## 本專案特有需求與地區限定分類

- **地區分類**：依 `../webapp-kit/languages.md`，本專案屬於 **(A) 類硬地區限定 App**，地區代碼為 **`TW`**（`data-region="TW"`），專為台灣婚禮紅包與喪禮白包習俗及新台幣（TWD）面額設計。
- **Beta 階段語系範圍**：依 `languages.md`「(A) 類硬地區限定 App 免硬翻 18 語系 UI 豁免條款」，Beta 期產品內文 UI **僅提供繁體中文（`zh-TW`）與英文（`en`）**；其餘 16 語系保留完整範本說明／安裝／更新字詞，產品內文安全回退至英文（`en`）。`tools/directory-names.json` 仍完整填齊 18 語系公開簡短名稱並附註 `(TW)`。
- **版本標記**：目前為 `v001 · Beta`（`version.js` 維持 `const RELEASE = 'v001';`，頁首顯示 `v001 · Beta by TaiOne`）。由 Beta 轉正式版前須補齊通過 5 角色黑盒假人驗貨（Persona QA）。
- **免責與隱私底線**：僅供本機試算與台灣常見禮俗參考（2026 行情基準）；自訂受禮人／送禮人姓名僅保存於本機 `localStorage`（含 `schemaVersion: 1`），絕不上傳亦不寫入分享網址或統計參數。
