# 開發文件

## 專案架構

```
MathGame/
├── .github/
│   └── workflows/
│       └── ci.yml              # GitHub Actions CI/CD 配置
├── src/
│   ├── gameLogic.js            # 遊戲核心邏輯
│   └── gameLogic.test.js       # 單元測試
├── index.html                  # 主要 HTML 檔案
├── config.json                 # 遊戲設定檔
├── package.json                # NPM 專案配置
├── jest.config.js              # Jest 測試配置
├── .babelrc                    # Babel 轉譯配置
├── .eslintrc.json              # ESLint 程式碼檢查配置
├── .gitignore                  # Git 忽略檔案
├── README.md                   # 專案說明
├── CONFIG_GUIDE.md             # 設定檔說明
└── DEVELOPMENT.md              # 開發文件（本檔案）
```

## 技術棧

- **前端框架**: 原生 HTML/CSS/JavaScript
- **手勢辨識**: Google MediaPipe Hands
- **測試框架**: Jest
- **程式碼檢查**: ESLint
- **CI/CD**: GitHub Actions
- **部署**: GitHub Pages

## 開始開發

### 1. 環境需求

- Node.js 18.x 或 20.x
- npm 或 yarn
- Git

### 2. 安裝依賴

```bash
# 安裝所有依賴套件
npm install
```

### 3. 開發指令

```bash
# 啟動本地開發伺服器
npm run serve
# 訪問 http://localhost:8000

# 執行測試
npm test

# 執行測試並監聽變更
npm run test:watch

# 生成測試覆蓋率報告
npm run test:coverage

# 執行程式碼檢查
npm run lint

# 建置專案（測試 + 檢查）
npm run build

# 部署到 GitHub Pages
npm run deploy
```

## 核心模組說明

### GameState（遊戲狀態管理）

管理遊戲的所有狀態資訊。

**主要功能：**
- 分數追蹤
- 答題統計（答對/答錯/總題數）
- 難度設定
- 答題歷史記錄

**API：**
```javascript
const gameState = new GameState();

// 設定難度
gameState.setDifficulty('easy'); // 'easy' | 'normal' | 'hard'

// 記錄答題結果
gameState.recordAnswer(isCorrect, questionData);

// 重置遊戲
gameState.reset();
```

### QuestionGenerator（題目生成器）

負責生成數學題目和答案選項。

**主要功能：**
- 根據難度生成題目
- 生成湊十題目（容易難度）
- 生成答案選項
- 驗證答案正確性

**API：**
```javascript
// 生成題目（包含選項）
const question = QuestionGenerator.generateQuestion('easy');
// 返回：{ num1, num2, operator, answer, question, options }

// 檢查答案
const isCorrect = QuestionGenerator.checkAnswer(userAnswer, correctAnswer);
```

### GestureDetector（手勢偵測工具）

處理手部追蹤相關的座標計算和判斷。

**主要功能：**
- 判斷手指是否在按鈕上
- 判斷手指是否靠近邊界

**API：**
```javascript
// 檢查手指是否在按鈕上
const isOnButton = GestureDetector.isFingerOnButton(
  fingerPos,      // MediaPipe 座標 {x, y}
  buttonRect,     // DOM 矩形
  margin          // 容錯範圍（預設 20px）
);

// 檢查是否靠近邊界
const isNearEdge = GestureDetector.isNearBoundary(
  fingerPos,      // MediaPipe 座標 {x, y}
  threshold       // 邊界閾值（預設 0.15）
);
```

### AudioController（音效控制器）

管理遊戲音效播放。

**主要功能：**
- 播放答對音效
- 播放答錯音效
- 自訂音效配置

**API：**
```javascript
const audioController = new AudioController();

// 播放答對音效
audioController.playCorrectSound();

// 播放答錯音效
audioController.playWrongSound();

// 自訂音效
audioController.playSound({
  volume: 2.0,
  duration: 0.5,
  frequencies: [440, 550, 660],
  type: 'sine'
});
```

## 測試

### 執行測試

```bash
# 執行所有測試
npm test

# 執行測試並生成覆蓋率報告
npm run test:coverage

# 監聽模式（開發時使用）
npm run test:watch
```

### 測試覆蓋率要求

專案設定了最低測試覆蓋率門檻：
- 分支覆蓋率：70%
- 函數覆蓋率：70%
- 行覆蓋率：70%
- 語句覆蓋率：70%

### 撰寫測試

測試檔案命名規則：`*.test.js` 或 `*.spec.js`

```javascript
import { QuestionGenerator } from './gameLogic.js';

describe('QuestionGenerator', () => {
  test('應該生成正確的題目', () => {
    const question = QuestionGenerator.generateQuestion('easy');
    expect(question).toHaveProperty('answer');
    expect(question.options.length).toBe(4);
  });
});
```

## CI/CD 流程

### GitHub Actions 工作流程

專案使用 GitHub Actions 進行自動化測試和部署：

**觸發條件：**
- Push 到 `main` 或 `develop` 分支
- 對 `main` 或 `develop` 分支的 Pull Request

**工作流程：**

1. **Test Job（測試）**
   - 在 Node.js 18.x 和 20.x 上執行
   - 安裝依賴
   - 執行 ESLint 檢查
   - 執行單元測試
   - 上傳覆蓋率報告到 Codecov

2. **Build Job（建置）**
   - 需要測試通過
   - 執行建置流程
   - 上傳建置檔案

3. **Deploy Job（部署）**
   - 僅在 `main` 分支的 push 時執行
   - 需要建置完成
   - 自動部署到 GitHub Pages

### 部署到 GitHub Pages

#### 自動部署（推薦）

1. 將程式碼推送到 `main` 分支
2. GitHub Actions 自動執行測試和部署
3. 網站自動更新到 `https://<username>.github.io/<repository>`

#### 手動部署

```bash
npm run deploy
```

## 程式碼規範

### ESLint 規則

- 縮排：2 空格
- 字串：單引號
- 分號：必須
- 未使用變數：警告
- Console.log：警告（允許 warn 和 error）

### 命名規範

- **類別名稱**：PascalCase（例如：`GameState`）
- **函數名稱**：camelCase（例如：`generateQuestion`）
- **常數**：UPPER_SNAKE_CASE（例如：`MAX_ATTEMPTS`）
- **私有方法**：以 `_` 開頭（例如：`_privateMethod`）

## 除錯技巧

### 本地測試手勢辨識

手勢辨識需要 HTTPS 或 localhost 才能使用攝影機。

**方法 1：使用內建開發伺服器**
```bash
npm run serve
```

**方法 2：使用 Python**
```bash
python -m http.server 8000
```

**方法 3：使用 VS Code Live Server**
安裝 Live Server 擴充功能後，右鍵點擊 index.html → "Open with Live Server"

### 測試特定功能

```bash
# 執行特定測試檔案
npm test -- gameLogic.test.js

# 執行符合特定模式的測試
npm test -- --testNamePattern="QuestionGenerator"

# 執行單一測試
npm test -- -t "應該生成正確的題目"
```

### 查看測試覆蓋率

```bash
npm run test:coverage

# 覆蓋率報告會生成在 coverage/ 目錄
# 開啟 coverage/lcov-report/index.html 查看詳細報告
```

## 常見問題

### Q: 測試失敗怎麼辦？

1. 檢查是否安裝了所有依賴：`npm install`
2. 確認 Node.js 版本：`node --version`（需要 18.x 或 20.x）
3. 清除快取：`npm run test -- --clearCache`
4. 查看詳細錯誤訊息

### Q: ESLint 報錯怎麼修復？

```bash
# 自動修復可修復的問題
npx eslint src/**/*.js --fix
```

### Q: 如何新增新的難度等級？

1. 修改 `config.json`，新增難度設定
2. 更新 `QuestionGenerator.getNumberRange()` 方法
3. 在 `index.html` 中新增難度按鈕
4. 撰寫對應的單元測試

### Q: 部署失敗怎麼辦？

1. 確認 GitHub Pages 已啟用
2. 檢查 GitHub Actions 執行日誌
3. 確認 `GITHUB_TOKEN` 權限設定正確
4. 檢查 `package.json` 中的 `deploy` 腳本

## 貢獻指南

### 提交流程

1. Fork 專案
2. 建立功能分支：`git checkout -b feature/amazing-feature`
3. 撰寫程式碼和測試
4. 確保測試通過：`npm test`
5. 確保程式碼符合規範：`npm run lint`
6. 提交變更：`git commit -m 'Add amazing feature'`
7. 推送到分支：`git push origin feature/amazing-feature`
8. 建立 Pull Request

### Commit 訊息規範

使用語意化的 commit 訊息：

- `feat:` 新功能
- `fix:` 錯誤修復
- `docs:` 文件更新
- `style:` 程式碼格式調整
- `refactor:` 重構
- `test:` 測試相關
- `chore:` 建置或工具相關

範例：
```
feat: 新增困難模式乘法題目
fix: 修正邊界偵測錯誤
docs: 更新部署指南
test: 增加題目生成測試案例
```

## 效能優化

### 建議實踐

1. **減少重繪**：避免頻繁修改 DOM
2. **使用 requestAnimationFrame**：確保動畫流暢
3. **快取 DOM 查詢**：避免重複查詢相同元素
4. **延遲載入**：MediaPipe 模型使用 lazy loading

### 監控效能

使用瀏覽器開發者工具：
- Performance 標籤：分析執行效能
- Memory 標籤：檢查記憶體洩漏
- Network 標籤：優化資源載入

## 參考資源

- [Jest 文件](https://jestjs.io/docs/getting-started)
- [MediaPipe Hands](https://google.github.io/mediapipe/solutions/hands)
- [GitHub Actions 文件](https://docs.github.com/en/actions)
- [ESLint 規則](https://eslint.org/docs/rules/)
- [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
