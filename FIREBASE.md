# Firebase 整合說明

本專案使用 Firebase Realtime Database 來儲存使用者答題記錄和統計資料。

## 📊 資料結構

### 1. 使用者答題記錄

路徑：`users/{username}/answers/{answerId}`

```json
{
  "question": "5 + 3 = ?",
  "userAnswer": 8,
  "correctAnswer": 8,
  "isCorrect": true,
  "attempts": 1,
  "difficulty": "easy",
  "timestamp": 1234567890,
  "dateString": "2024/01/01 12:00:00"
}
```

### 2. 使用者統計資料

路徑：`users/{username}/stats`

```json
{
  "totalGames": 10,
  "totalScore": 850,
  "totalCorrect": 85,
  "totalWrong": 15,
  "totalQuestions": 100,
  "lastPlayed": 1234567890,
  "lastPlayedString": "2024/01/01 12:00:00"
}
```

### 3. 遊戲記錄

路徑：`gameRecords/{recordId}`

```json
{
  "username": "小明",
  "difficulty": "normal",
  "score": 100,
  "correctCount": 10,
  "wrongCount": 2,
  "totalQuestions": 12,
  "accuracy": 83,
  "history": [...],
  "timestamp": 1234567890,
  "dateString": "2024/01/01 12:00:00"
}
```

## 🔧 Firebase 配置

### 當前配置

專案已配置連接到 `mathgame-d7146` Firebase 專案。

配置位於：`src/firebase.js`

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyDQEcynRd9t2E_1lvO54SEHXgmpjgfBZgU",
  authDomain: "mathgame-d7146.firebaseapp.com",
  databaseURL: "https://mathgame-d7146-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "mathgame-d7146",
  storageBucket: "mathgame-d7146.firebasestorage.app",
  messagingSenderId: "912297793175",
  appId: "1:912297793175:web:8b0ee8d7f217703828bbd2",
  measurementId: "G-K5TCRN931B"
};
```

### 更改為自己的 Firebase 專案

如果您想使用自己的 Firebase 專案：

1. **建立 Firebase 專案**
   - 前往 [Firebase Console](https://console.firebase.google.com/)
   - 點擊「新增專案」
   - 輸入專案名稱並完成設定

2. **啟用 Realtime Database**
   - 在左側選單選擇「Realtime Database」
   - 點擊「建立資料庫」
   - 選擇區域（建議：`asia-southeast1`）
   - 選擇測試模式或生產模式

3. **設定安全規則**

   測試模式（開發用）：
   ```json
   {
     "rules": {
       ".read": true,
       ".write": true
     }
   }
   ```

   生產模式（推薦）：
   ```json
   {
     "rules": {
       "users": {
         "$username": {
           ".read": true,
           ".write": true
         }
       },
       "gameRecords": {
         ".read": true,
         ".write": true
       }
     }
   }
   ```

4. **取得配置資訊**
   - 前往專案設定 → 一般
   - 向下捲動到「您的應用程式」
   - 選擇網頁應用程式 (</>) 或建立新應用程式
   - 複製 Firebase 配置物件

5. **更新專案配置**
   - 編輯 `src/firebase.js`
   - 替換 `firebaseConfig` 物件中的值
   - 儲存檔案

## 🎯 Firebase Manager API

### 初始化

```javascript
import { firebaseManager } from './src/firebase.js';

// 初始化 Firebase
firebaseManager.initialize();
```

### 儲存答題記錄

```javascript
await firebaseManager.saveAnswerRecord(username, {
  question: "5 + 3 = ?",
  userAnswer: 8,
  correctAnswer: 8,
  isCorrect: true,
  attempts: 1,
  difficulty: "easy"
});
```

### 儲存遊戲記錄

```javascript
await firebaseManager.saveGameRecord(username, {
  difficulty: "normal",
  score: 100,
  correctCount: 10,
  wrongCount: 2,
  totalQuestions: 12,
  history: [...]
});
```

### 更新使用者統計

```javascript
await firebaseManager.updateUserStats(username, {
  score: 100,
  correctCount: 10,
  wrongCount: 2,
  totalQuestions: 12
});
```

### 獲取使用者統計

```javascript
const stats = await firebaseManager.getUserStats(username);
console.log(stats);
// {
//   totalGames: 10,
//   totalScore: 850,
//   totalCorrect: 85,
//   ...
// }
```

### 獲取排行榜

```javascript
const leaderboard = await firebaseManager.getLeaderboard(10);
leaderboard.forEach(record => {
  console.log(`${record.username}: ${record.score} 分`);
});
```

### 獲取使用者歷史

```javascript
const history = await firebaseManager.getUserHistory(username, 20);
history.forEach(record => {
  console.log(`${record.question} - ${record.isCorrect ? '✓' : '✗'}`);
});
```

## 🔒 安全性建議

### 1. 使用環境變數

在生產環境中，建議將敏感資訊存儲為環境變數：

```javascript
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  // ...
};
```

### 2. 實作身份驗證

建議整合 Firebase Authentication：

```javascript
import { getAuth, signInAnonymously } from 'firebase/auth';

const auth = getAuth();
signInAnonymously(auth)
  .then(() => {
    console.log('已匿名登入');
  });
```

### 3. 強化資料庫規則

根據實際需求設定更嚴格的規則：

```json
{
  "rules": {
    "users": {
      "$username": {
        ".validate": "$username.length >= 2 && $username.length <= 20",
        "answers": {
          ".indexOn": ["timestamp"],
          "$answerId": {
            ".write": "auth != null",
            ".validate": "newData.hasChildren(['question', 'isCorrect', 'timestamp'])"
          }
        },
        "stats": {
          ".write": "auth != null",
          ".validate": "newData.hasChildren(['totalGames', 'totalScore'])"
        }
      }
    },
    "gameRecords": {
      ".indexOn": ["score", "timestamp"],
      "$recordId": {
        ".write": "auth != null",
        ".validate": "newData.hasChildren(['username', 'score', 'timestamp'])"
      }
    }
  }
}
```

## 📈 監控和分析

### Firebase Analytics

專案已整合 Firebase Analytics，可在 Firebase Console 查看：

- 活躍使用者數
- 遊戲完成率
- 平均遊戲時間
- 熱門難度選擇

### 自訂事件

可以添加自訂事件追蹤：

```javascript
import { logEvent } from 'firebase/analytics';

// 記錄答題事件
logEvent(analytics, 'answer_question', {
  difficulty: 'easy',
  is_correct: true
});

// 記錄完成遊戲事件
logEvent(analytics, 'complete_game', {
  score: 100,
  questions: 10
});
```

## 🐛 除錯

### 檢查連線狀態

```javascript
import { ref, onValue } from 'firebase/database';

const connectedRef = ref(database, '.info/connected');
onValue(connectedRef, (snapshot) => {
  if (snapshot.val() === true) {
    console.log('已連接到 Firebase');
  } else {
    console.log('未連接到 Firebase');
  }
});
```

### 常見問題

**Q: 資料無法寫入**
- 檢查資料庫規則
- 確認網路連線
- 查看瀏覽器 Console 錯誤訊息

**Q: 讀取資料緩慢**
- 使用索引優化查詢
- 限制查詢結果數量
- 考慮使用快取

**Q: CORS 錯誤**
- 確保使用 HTTPS 或 localhost
- 檢查 Firebase 專案網域設定

## 📚 相關資源

- [Firebase 文件](https://firebase.google.com/docs)
- [Realtime Database 指南](https://firebase.google.com/docs/database)
- [安全規則參考](https://firebase.google.com/docs/database/security)
- [Firebase Console](https://console.firebase.google.com/)

## 🔄 資料遷移

如需將資料從舊專案遷移到新專案：

1. 在舊專案匯出資料（JSON 格式）
2. 在新專案的 Realtime Database 中匯入
3. 更新應用程式的 Firebase 配置
4. 測試資料完整性

## 💰 費用考量

Firebase Realtime Database 免費方案限制：

- **同時連線數**：100
- **儲存空間**：1 GB
- **下載量**：10 GB/月

建議：
- 定期清理舊資料
- 實作資料分頁
- 監控使用量避免超額

## ⚡ 效能優化

1. **使用索引**
   ```json
   {
     "rules": {
       "gameRecords": {
         ".indexOn": ["score", "timestamp"]
       }
     }
   }
   ```

2. **限制查詢結果**
   ```javascript
   const topPlayers = query(
     ref(database, 'gameRecords'),
     orderByChild('score'),
     limitToLast(10)
   );
   ```

3. **離線持久化**
   ```javascript
   import { enableNetwork, disableNetwork } from 'firebase/database';

   // 啟用離線支援
   enableNetwork(database);
   ```
