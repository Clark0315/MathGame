# 🚀 部署 Firebase Security Rules 指南

## 📋 目錄
1. [準備工作](#準備工作)
2. [部署步驟](#部署步驟)
3. [驗證規則](#驗證規則)
4. [常見問題](#常見問題)
5. [回滾方案](#回滾方案)

---

## 準備工作

### ✅ 確認清單

在部署新的 Security Rules 之前，請確認：

- [ ] 已啟用 Firebase Authentication 匿名登入
- [ ] 網頁已實作自動匿名登入功能
- [ ] 已備份當前的 Security Rules
- [ ] 理解新規則的驗證邏輯

### 📦 檔案位置

本專案的 Security Rules 定義在：
```
D:\VibeCoding\MathGame\firebase-rules.json
```

---

## 部署步驟

### 方法 1：Firebase Console（推薦初學者）

#### Step 1: 登入 Firebase Console
1. 前往 [Firebase Console](https://console.firebase.google.com/)
2. 選擇您的專案：`mathgame-d7146`

#### Step 2: 備份當前規則
1. 點擊左側選單 **Realtime Database**
2. 切換到 **Rules** 標籤
3. 複製當前規則並儲存到文字檔（例如：`backup-rules-2025-10-09.json`）

**當前規則（備份）：**
```json
{
  "rules": {
    ".read": "now < 1762444800000 && auth != null",
    ".write": "now < 1762444800000 && auth != null"
  }
}
```

#### Step 3: 複製新規則
1. 打開 `firebase-rules.json` 檔案
2. 複製完整內容

#### Step 4: 貼上並發布
1. 在 Firebase Console 的 Rules 標籤中
2. 刪除所有現有規則
3. 貼上新規則
4. 點擊 **Publish（發布）**

#### Step 5: 驗證部署
部署後會看到類似訊息：
```
✅ Rules published successfully
Last published: 2025-10-09 at 14:30
```

---

### 方法 2：Firebase CLI（推薦進階使用者）

#### Step 1: 安裝 Firebase CLI
```bash
npm install -g firebase-tools
```

#### Step 2: 登入 Firebase
```bash
firebase login
```

#### Step 3: 初始化專案
```bash
cd D:\VibeCoding\MathGame
firebase init database
```

選擇：
- 使用現有專案：`mathgame-d7146`
- Rules 檔案：使用預設 `database.rules.json`

#### Step 4: 複製規則
將 `firebase-rules.json` 的內容複製到 `database.rules.json`

#### Step 5: 部署規則
```bash
firebase deploy --only database
```

輸出範例：
```
✔  Deploy complete!

Project Console: https://console.firebase.google.com/project/mathgame-d7146/overview
```

---

## 驗證規則

### 🧪 測試案例

部署後，請執行以下測試：

#### 測試 1: 未認證使用者
1. 開啟瀏覽器無痕模式
2. 清除所有 Cookie
3. 訪問網頁
4. 應該自動匿名登入（檢查 Console）

**預期結果：**
```
✅ 已自動匿名登入
Firebase 初始化成功
```

#### 測試 2: 資料寫入驗證
1. 輸入使用者名稱並開始遊戲
2. 答題後檢查 Firebase Console
3. 前往 Realtime Database → Data

**預期資料結構：**
```json
{
  "users": {
    "TestUser": {
      "authUid": "abc123...",
      "username": "TestUser",
      "stats": {
        "totalCorrect": 5,
        "totalWrong": 2,
        "totalQuestions": 7,
        "accuracy": 71,
        "lastUpdated": 1696857600000
      },
      "answers": { ... }
    }
  },
  "gameRecords": {
    "record123": {
      "username": "TestUser",
      "authUid": "abc123...",
      "score": 50,
      "timestamp": 1696857600000,
      ...
    }
  }
}
```

#### 測試 3: 安全性驗證

**測試防護機制：**

1. **測試未認證寫入**（應該失敗）
   ```javascript
   // 在 Console 執行（登出狀態）
   firebase.database().ref('users/Hacker').set({ test: 'data' })
   // 預期：Permission denied
   ```

2. **測試竄改他人資料**（應該失敗）
   ```javascript
   // 使用者 A 嘗試修改使用者 B 的資料
   // 預期：Permission denied
   ```

3. **測試資料格式驗證**（應該失敗）
   ```javascript
   // 嘗試寫入不符合規則的資料
   firebase.database().ref('gameRecords/test').set({
     score: -100  // 負分不允許
   })
   // 預期：Validation failed
   ```

---

## 常見問題

### ❓ Q1: 部署後無法讀寫資料？

**A:** 檢查以下項目：

1. **確認匿名登入已啟用**
   - Firebase Console → Authentication → Sign-in method
   - 確認「Anonymous」已啟用

2. **檢查瀏覽器 Console**
   ```javascript
   // 應該看到
   ✅ 已自動匿名登入
   ```

3. **驗證認證狀態**
   ```javascript
   // 在 Console 執行
   firebase.auth().currentUser
   // 應該返回使用者物件
   ```

### ❓ Q2: 舊資料無 authUid 怎麼辦？

**A:** 有兩個選項：

**選項 1：清理舊資料**
- 刪除沒有 authUid 的舊記錄
- 適合測試環境

**選項 2：遷移腳本**
```javascript
// 為舊資料補充 authUid
const db = firebase.database();

async function migrateOldData() {
  const snapshot = await db.ref('users').once('value');
  const users = snapshot.val();

  for (const username in users) {
    if (!users[username].authUid) {
      // 為舊資料設定特殊 authUid
      await db.ref(`users/${username}/authUid`).set('legacy-user');
    }
  }
}
```

### ❓ Q3: 規則太嚴格無法寫入？

**A:** 暫時放寬規則進行測試：

**臨時規則（僅測試用）：**
```json
{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null"  // 移除詳細驗證
  }
}
```

測試通過後，再逐步加入驗證規則。

### ❓ Q4: 多人模式房間無法創建？

**A:** 檢查 `host` 欄位：

```javascript
// 確認使用 authUid 而非 username
roomData.host = this.getCurrentUserUid(); // ✅ 正確
roomData.host = username;                  // ❌ 錯誤
```

---

## 回滾方案

### 🔙 緊急回滾步驟

如果部署後出現嚴重問題：

#### 方法 1: Firebase Console 快速回滾

1. Firebase Console → Realtime Database → Rules
2. 點擊 **History（歷史記錄）**
3. 選擇上一個版本
4. 點擊 **Restore（還原）**

#### 方法 2: 使用備份規則

1. 打開備份檔案（`backup-rules-2025-10-09.json`）
2. 複製內容
3. Firebase Console → Rules → 貼上
4. 發布

**基本回滾規則：**
```json
{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null"
  }
}
```

#### 方法 3: Firebase CLI 回滾

```bash
# 編輯 database.rules.json，恢復舊規則
# 然後部署
firebase deploy --only database
```

---

## 📊 監控和維護

### 持續監控

1. **使用量監控**
   - Firebase Console → Realtime Database → Usage
   - 檢查讀/寫次數是否異常

2. **錯誤日誌**
   - 瀏覽器 Console
   - 尋找 "Permission denied" 錯誤

3. **Security Rules 模擬器**
   - Firebase Console → Rules → Simulator
   - 測試各種情境

### 定期檢查

- [ ] 每週檢查使用量
- [ ] 每月審查 Security Rules
- [ ] 季度性安全審計
- [ ] 年度更新過期時間戳

---

## 🎯 檢查清單

部署完成後，請確認：

- [ ] 規則已成功發布
- [ ] 匿名登入正常運作
- [ ] 單人模式可正常遊玩
- [ ] 多人模式可創建房間
- [ ] 資料包含正確的 authUid
- [ ] 無法竄改他人資料
- [ ] 資料格式驗證有效
- [ ] 已備份舊規則

---

## 📚 相關資源

- [Firebase Security Rules 文檔](https://firebase.google.com/docs/database/security)
- [SECURITY.md](./SECURITY.md) - 完整安全性指南
- [firebase-rules.json](./firebase-rules.json) - 規則定義檔案

---

**最後更新：** 2025-10-09
**規則版本：** 2.0 (進階保護)
