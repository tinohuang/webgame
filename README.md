# WebGame 小遊戲合集

免安裝、手機與桌面瀏覽器打開即玩的靜態網頁小遊戲合集入口。

## 目錄結構

```text
webgame/
├── index.html                  # 根目錄入口首頁（手機優先卡片式遊戲選單）
├── assets/
│   ├── portal.css              # 首頁樣式表
│   └── portal.js               # 動態讀取遊戲清單並渲染卡片
├── games/
│   ├── games.json              # 自動產生的遊戲清單（JSON）
│   ├── games.js                # 自動產生的遊戲清單（支援 file:// 與 HTTP 直接載入）
│   └── machi-koro/             # 範例／現有遊戲：骰子街 MACHI KORO
│       ├── index.html          # 遊戲主頁面（含返回大廳按鈕）
│       ├── game.json           # 遊戲卡片中繼資料
│       └── cover.svg           # 卡片封面插畫（選填）
├── scripts/
│   └── sync-games.mjs          # 掃描 ./games/*/game.json 自動更新首頁清單
└── AGENTS.md                   # AI 助手自動新增遊戲並更新首頁的專案規範
```

## 收錄遊戲

| 遊戲名稱 | 路徑 | 版本 | 簡介 |
| --- | --- | --- | --- |
| 骰子街 MACHI KORO | `./games/machi-koro/index.html` | `v1.0.0` | 擲出好運、建設產業，搶先完成 4 座地標的多人輪流桌遊。 |

## 如何新增一款遊戲

只要將新遊戲放到 `./games/<遊戲資料夾名>/`（或直接告訴 AI「新增一款遊戲到 `./games/xxx/`」）：

1. 建立 `./games/<遊戲資料夾名>/index.html`（所有內部資源皆使用相對路徑，返回首頁連結為 `../../index.html`）。
2. 建立 `./games/<遊戲資料夾名>/game.json`：

```json
{
  "id": "my-game",
  "name": "我的小遊戲",
  "subtitle": "MY GAME",
  "description": "一句話介紹這款遊戲的玩法。",
  "version": "1.0.0",
  "players": "1 人遊玩",
  "tags": ["益智", "單人"],
  "accent": "#2F8F5B",
  "icon": "🧩",
  "order": 2
}
```

3. 執行同步腳本，自動重建 `games/games.json` 與 `games/games.js`：

```bash
node scripts/sync-games.mjs
```

首頁 `index.html` 會自動顯示新遊戲卡片（含遊戲名稱、一句話介紹、版本號與「開始遊玩」按鈕），不需手動修改首頁 HTML。

## 本地預覽

直接用瀏覽器開啟根目錄 `index.html`，或啟動任意靜態伺服器（例如 `python3 -m http.server 8080`）即可預覽與遊玩。