# 快速開始指南

## 5 分鐘快速部署

### 選項 1：GitHub Pages（最簡單）

```bash
# 1. Clone 專案
git clone https://github.com/YOUR_USERNAME/MathGame.git
cd MathGame

# 2. 安裝依賴
npm install

# 3. 執行測試（確保一切正常）
npm test

# 4. 推送到 GitHub
git remote set-url origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main

# 5. 啟用 GitHub Pages
# 前往 GitHub → Settings → Pages
# Source: Deploy from a branch
# Branch: gh-pages
```

完成！網站將部署到 `https://YOUR_USERNAME.github.io/YOUR_REPO`

### 選項 2：本地測試

```bash
# 1. Clone 專案
git clone https://github.com/YOUR_USERNAME/MathGame.git
cd MathGame

# 2. 啟動本地伺服器
npm install
npm run serve

# 3. 開啟瀏覽器
# 訪問 http://localhost:8000
```

### 選項 3：Netlify 一鍵部署

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy)

點擊按鈕 → 連接 GitHub → 部署完成！

## 開發工作流程

```bash
# 1. 安裝依賴
npm install

# 2. 執行測試（開發時持續監聽）
npm run test:watch

# 3. 修改程式碼
# 編輯 src/gameLogic.js

# 4. 執行 Lint 檢查
npm run lint

# 5. 提交變更
git add .
git commit -m "feat: 新增功能"
git push

# 6. 自動部署（GitHub Actions）
# 推送後自動執行測試和部署
```

## 檔案結構快速參考

```
MathGame/
├── index.html              # 主頁面
├── src/
│   ├── gameLogic.js        # 核心邏輯（可測試）
│   └── gameLogic.test.js   # 單元測試
├── config.json             # 遊戲設定
├── package.json            # 專案配置
└── .github/workflows/      # CI/CD 設定
```

## 常用指令速查

```bash
npm test                    # 執行測試
npm run test:coverage       # 測試覆蓋率
npm run lint                # 程式碼檢查
npm run serve               # 本地開發伺服器
npm run build               # 建置專案
npm run deploy              # 部署到 GitHub Pages
```

## 修改遊戲設定

編輯 `config.json`：

```json
{
  "game": {
    "defaultDifficulty": "easy",    // 預設難度
    "maxAttempts": 3                // 最大答錯次數
  },
  "audio": {
    "correctSound": {
      "volume": 3.0                 // 答對音量
    }
  }
}
```

詳細設定請參考 [CONFIG_GUIDE.md](CONFIG_GUIDE.md)

## 疑難排解

### 測試失敗

```bash
# 清除快取
npm run test -- --clearCache

# 重新安裝依賴
rm -rf node_modules package-lock.json
npm install
```

### 攝影機無法使用

- 確保使用 HTTPS 或 localhost
- 檢查瀏覽器權限設定
- 使用 Chrome 或 Edge 瀏覽器

### 部署失敗

- 檢查 GitHub Actions 日誌
- 確認測試都通過
- 確認 GitHub Pages 已啟用

## 下一步

- 📖 閱讀 [開發指南](DEVELOPMENT.md) 了解詳細開發流程
- 🚀 參考 [部署指南](DEPLOYMENT.md) 部署到其他平台
- ⚙️ 查看 [設定檔說明](CONFIG_GUIDE.md) 自訂遊戲參數

## 需要協助？

- 🐛 [提交 Issue](https://github.com/YOUR_USERNAME/YOUR_REPO/issues)
- 📧 聯絡開發者
- 💬 查看現有 Issues 和討論
