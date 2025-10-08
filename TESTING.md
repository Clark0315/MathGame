# 測試文件

## 測試策略

本專案採用多層次的測試策略：

1. **單元測試** - 測試個別函數和類別
2. **整合測試** - 測試多個模組的互動
3. **自動化 CI/CD** - 每次提交自動執行測試

## 測試框架

- **Jest** - JavaScript 測試框架
- **jsdom** - 模擬瀏覽器環境
- **Babel** - 支援 ES6+ 語法

## 執行測試

### 基本指令

```bash
# 執行所有測試
npm test

# 監聽模式（開發時使用）
npm run test:watch

# 生成覆蓋率報告
npm run test:coverage
```

### 執行特定測試

```bash
# 執行特定檔案
npm test -- gameLogic.test.js

# 執行符合名稱的測試
npm test -- --testNamePattern="QuestionGenerator"

# 執行單一測試
npm test -- -t "應該生成正確的題目"
```

## 測試覆蓋率

### 查看覆蓋率報告

```bash
npm run test:coverage
```

報告會生成在 `coverage/` 目錄：
- `coverage/lcov-report/index.html` - HTML 格式報告（可在瀏覽器開啟）
- `coverage/lcov.info` - LCOV 格式（用於 CI）

### 覆蓋率門檻

專案設定了最低覆蓋率要求（在 `jest.config.js`）：

```javascript
coverageThreshold: {
  global: {
    branches: 70,    // 分支覆蓋率 70%
    functions: 70,   // 函數覆蓋率 70%
    lines: 70,       // 行覆蓋率 70%
    statements: 70   // 語句覆蓋率 70%
  }
}
```

未達標準時測試會失敗。

## 測試案例說明

### GameState 測試

測試遊戲狀態管理功能。

**測試案例：**

1. ✅ 初始化狀態
2. ✅ 設定難度
3. ✅ 記錄答對
4. ✅ 記錄答錯
5. ✅ 重置狀態

**範例：**

```javascript
test('答對應該增加分數和答對次數', () => {
  const gameState = new GameState();
  gameState.recordAnswer(true, { question: 'test' });

  expect(gameState.score).toBe(10);
  expect(gameState.correctCount).toBe(1);
});
```

### QuestionGenerator 測試

測試題目生成邏輯。

**測試案例：**

1. ✅ 數字範圍正確
2. ✅ 湊十題目答案為 10
3. ✅ 減法答案為正數
4. ✅ 加法計算正確
5. ✅ 生成 4 個選項
6. ✅ 選項不重複
7. ✅ 選項皆為正數
8. ✅ 答案驗證正確

**範例：**

```javascript
test('湊十題目應該答案為 10', () => {
  const question = QuestionGenerator.generateMake10Question();

  expect(question.answer).toBe(10);
  expect(question.num1 + question.num2).toBe(10);
});
```

### GestureDetector 測試

測試手勢偵測功能。

**測試案例：**

1. ✅ 手指在按鈕上
2. ✅ 手指在按鈕外
3. ✅ 靠近各邊界偵測
4. ✅ 中間區域偵測

**範例：**

```javascript
test('手指靠近左邊界應該返回 true', () => {
  const fingerPos = { x: 0.05, y: 0.5 };
  expect(GestureDetector.isNearBoundary(fingerPos, 0.15)).toBe(true);
});
```

### AudioController 測試

測試音效控制功能。

**測試案例：**

1. ✅ 初始化成功
2. ✅ 播放音效不拋錯
3. ✅ 無 AudioContext 時安靜失敗

**範例：**

```javascript
test('播放音效不應該拋出錯誤', () => {
  const audioController = new AudioController();
  expect(() => {
    audioController.playCorrectSound();
  }).not.toThrow();
});
```

### 整合測試

測試完整的遊戲流程。

**測試案例：**

1. ✅ 完整答題流程
2. ✅ 多次答題統計

**範例：**

```javascript
test('完整遊戲流程', () => {
  const gameState = new GameState();
  gameState.setDifficulty('easy');

  const question = QuestionGenerator.generateQuestion('easy');
  const isCorrect = QuestionGenerator.checkAnswer(
    question.answer,
    question.answer
  );

  gameState.recordAnswer(isCorrect, question);

  expect(gameState.score).toBe(10);
  expect(gameState.correctCount).toBe(1);
});
```

## 撰寫測試

### 測試結構

```javascript
import { ClassName } from './module.js';

describe('ClassName', () => {
  // 每個測試前執行
  beforeEach(() => {
    // 初始化
  });

  // 每個測試後執行
  afterEach(() => {
    // 清理
  });

  test('描述測試案例', () => {
    // Arrange - 準備測試資料
    const input = 'test';

    // Act - 執行測試
    const result = someFunction(input);

    // Assert - 驗證結果
    expect(result).toBe('expected');
  });
});
```

### 常用斷言

```javascript
// 相等性
expect(value).toBe(expected);          // 嚴格相等 (===)
expect(value).toEqual(expected);       // 深度相等（物件）
expect(value).not.toBe(unexpected);    // 不相等

// 真假值
expect(value).toBeTruthy();            // 為真
expect(value).toBeFalsy();             // 為假
expect(value).toBeNull();              // 為 null
expect(value).toBeUndefined();         // 為 undefined
expect(value).toBeDefined();           // 已定義

// 數字
expect(value).toBeGreaterThan(3);      // 大於
expect(value).toBeGreaterThanOrEqual(3); // 大於等於
expect(value).toBeLessThan(5);         // 小於
expect(value).toBeLessThanOrEqual(5);  // 小於等於
expect(value).toBeCloseTo(0.3);        // 接近（浮點數）

// 字串
expect(string).toMatch(/pattern/);     // 符合正則表達式
expect(string).toContain('substring'); // 包含子字串

// 陣列
expect(array).toContain(item);         // 包含元素
expect(array).toHaveLength(3);         // 長度為 3

// 物件
expect(object).toHaveProperty('key'); // 有屬性
expect(object).toMatchObject({ key: 'value' }); // 部分匹配

// 函數
expect(fn).toThrow();                  // 會拋出錯誤
expect(fn).toThrow(Error);             // 拋出特定錯誤
expect(fn).toHaveBeenCalled();         // 被呼叫過
expect(fn).toHaveBeenCalledWith(arg);  // 被特定參數呼叫
```

### Mock 和 Spy

```javascript
// Mock 函數
const mockFn = jest.fn();
mockFn.mockReturnValue(42);
expect(mockFn()).toBe(42);

// Spy 方法
const spy = jest.spyOn(object, 'method');
object.method();
expect(spy).toHaveBeenCalled();

// 還原
spy.mockRestore();
```

### 非同步測試

```javascript
// Promise
test('非同步測試', () => {
  return fetchData().then(data => {
    expect(data).toBe('value');
  });
});

// Async/Await
test('非同步測試', async () => {
  const data = await fetchData();
  expect(data).toBe('value');
});

// 錯誤處理
test('應該拋出錯誤', async () => {
  await expect(asyncFn()).rejects.toThrow('Error');
});
```

## 測試最佳實踐

### 1. 遵循 AAA 模式

```javascript
test('範例', () => {
  // Arrange - 準備
  const input = 'test';

  // Act - 執行
  const result = doSomething(input);

  // Assert - 驗證
  expect(result).toBe('expected');
});
```

### 2. 一個測試只驗證一件事

❌ **不好：**
```javascript
test('複雜測試', () => {
  expect(fn1()).toBe(1);
  expect(fn2()).toBe(2);
  expect(fn3()).toBe(3);
});
```

✅ **好：**
```javascript
test('fn1 應該返回 1', () => {
  expect(fn1()).toBe(1);
});

test('fn2 應該返回 2', () => {
  expect(fn2()).toBe(2);
});
```

### 3. 使用描述性的測試名稱

❌ **不好：**
```javascript
test('test1', () => { ... });
```

✅ **好：**
```javascript
test('答對應該增加 10 分', () => { ... });
```

### 4. 測試邊界條件

```javascript
test('應該處理空陣列', () => {
  expect(sum([])).toBe(0);
});

test('應該處理負數', () => {
  expect(sum([-1, -2])).toBe(-3);
});

test('應該處理大數', () => {
  expect(sum([999999, 1])).toBe(1000000);
});
```

### 5. 避免測試實作細節

測試「做什麼」而非「怎麼做」。

❌ **不好：**
```javascript
test('應該呼叫私有方法', () => {
  const spy = jest.spyOn(obj, '_privateMethod');
  obj.publicMethod();
  expect(spy).toHaveBeenCalled();
});
```

✅ **好：**
```javascript
test('應該返回正確結果', () => {
  const result = obj.publicMethod();
  expect(result).toBe(expectedValue);
});
```

## CI/CD 中的測試

### GitHub Actions

測試會在以下情況自動執行：
- Push 到 `main` 或 `develop` 分支
- 建立 Pull Request

查看測試結果：
1. 前往 GitHub → Actions 標籤
2. 選擇最新的 workflow run
3. 查看 "Test" job 的日誌

### 測試失敗處理

如果 CI 測試失敗：

1. **查看錯誤訊息**
   - 點擊失敗的 job
   - 展開測試步驟
   - 閱讀錯誤訊息

2. **本地重現**
   ```bash
   npm test -- --verbose
   ```

3. **修復並重新提交**
   ```bash
   git add .
   git commit -m "fix: 修復測試"
   git push
   ```

## 除錯技巧

### 1. 使用 console.log

```javascript
test('除錯', () => {
  const result = complexFunction();
  console.log('Result:', result); // 會顯示在測試輸出
  expect(result).toBe(expected);
});
```

### 2. 使用 debugger

```javascript
test('除錯', () => {
  debugger; // 在這裡中斷
  const result = complexFunction();
  expect(result).toBe(expected);
});
```

執行：
```bash
node --inspect-brk node_modules/.bin/jest --runInBand
```

### 3. 只執行特定測試

```javascript
test.only('只執行這個測試', () => {
  // ...
});

test.skip('跳過這個測試', () => {
  // ...
});
```

## 效能測試

### 測試執行時間

```javascript
test('應該在 100ms 內完成', () => {
  const start = Date.now();
  complexFunction();
  const duration = Date.now() - start;
  expect(duration).toBeLessThan(100);
});
```

### 平行執行

Jest 預設會平行執行測試以加快速度：

```bash
# 序列執行（除錯用）
npm test -- --runInBand

# 指定 workers 數量
npm test -- --maxWorkers=4
```

## 持續改進

### 定期檢查

- [ ] 所有測試都通過
- [ ] 覆蓋率達標（≥70%）
- [ ] 沒有跳過的測試（test.skip）
- [ ] 沒有待辦測試（test.todo）
- [ ] 測試執行時間合理（< 30秒）

### 增加測試

當發現 bug 時：
1. 先寫測試重現 bug
2. 修復 bug
3. 確認測試通過
4. 提交變更

## 參考資源

- [Jest 官方文件](https://jestjs.io/)
- [Testing JavaScript](https://testingjavascript.com/)
- [Jest Cheat Sheet](https://github.com/sapegin/jest-cheat-sheet)
