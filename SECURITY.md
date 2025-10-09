# 🔒 Firebase 安全性指南

## 📋 目錄
1. [當前安全措施](#當前安全措施)
2. [安全性最佳實踐](#安全性最佳實踐)
3. [進階安全建議](#進階安全建議)
4. [常見問題](#常見問題)

---

## 當前安全措施

### ✅ 已實作的安全功能

#### 1. **Firebase Authentication（匿名登入）**
```javascript
// 網頁載入時自動匿名登入
await firebaseManager.signInAnonymously();
```

**優點：**
- 每個使用者都有唯一的 `auth.uid`
- Firebase Security Rules 可以驗證 `auth != null`
- 防止未經認證的存取

**限制：**
- 匿名使用者重新開啟網頁會獲得新 UID
- 無法追蹤特定使用者的長期行為

#### 2. **Firebase Security Rules**
```json
{
  "rules": {
    ".read": "now < 1762444800000 && auth != null",
    ".write": "now < 1762444800000 && auth != null"
  }
}
```

**保護措施：**
- ✅ 要求認證才能讀寫
- ✅ 設定過期時間（2025-11-7）
- ❌ 目前所有認證用戶可以讀寫所有資料

---

## 安全性最佳實踐

### 🔐 建議的 Security Rules 改進

#### **方案 1：基本保護（推薦立即實施）**
```json
{
  "rules": {
    // 使用者只能寫入自己的資料
    "users": {
      "$username": {
        ".read": "auth != null",
        ".write": "auth != null && (!data.exists() || data.child('authUid').val() === auth.uid)",
        ".validate": "newData.hasChildren(['authUid', 'username'])",
        "authUid": {
          ".validate": "newData.val() === auth.uid"
        }
      }
    },

    // 遊戲記錄：所有人可讀，但只能寫入自己的記錄
    "gameRecords": {
      "$recordId": {
        ".read": "auth != null",
        ".write": "auth != null && (!data.exists() || data.child('authUid').val() === auth.uid)",
        ".validate": "newData.hasChildren(['username', 'authUid', 'timestamp'])"
      }
    },

    // 房間系統：參與者才能讀寫
    "rooms": {
      "$roomId": {
        ".read": "auth != null && (data.child('players').child(auth.uid).exists() || !data.exists())",
        ".write": "auth != null && (
          !data.exists() ||
          data.child('host').val() === auth.uid ||
          data.child('players').child(auth.uid).exists()
        )"
      }
    }
  }
}
```

#### **方案 2：進階保護（含資料驗證）**
```json
{
  "rules": {
    "users": {
      "$username": {
        ".read": "auth != null",
        ".write": "auth != null && (!data.exists() || data.child('authUid').val() === auth.uid)",

        "stats": {
          ".validate": "newData.hasChildren(['totalCorrect', 'totalWrong', 'totalQuestions'])",
          "totalCorrect": { ".validate": "newData.isNumber() && newData.val() >= 0" },
          "totalWrong": { ".validate": "newData.isNumber() && newData.val() >= 0" },
          "totalQuestions": { ".validate": "newData.isNumber() && newData.val() >= 0" }
        },

        "answers": {
          "$answerId": {
            ".validate": "newData.hasChildren(['question', 'userAnswer', 'isCorrect', 'timestamp'])"
          }
        }
      }
    },

    "gameRecords": {
      ".indexOn": ["timestamp", "username"],
      "$recordId": {
        ".read": "auth != null",
        ".write": "auth != null && !data.exists()",
        ".validate": "newData.hasChildren(['username', 'authUid', 'score', 'timestamp']) &&
                      newData.child('authUid').val() === auth.uid &&
                      newData.child('score').isNumber() &&
                      newData.child('timestamp').isNumber()"
      }
    },

    "rooms": {
      "$roomId": {
        ".read": "auth != null",
        ".write": "auth != null",

        "players": {
          "$uid": {
            ".write": "auth.uid === $uid",
            ".validate": "newData.hasChildren(['username', 'score', 'connected'])"
          }
        },

        "currentQuestion": {
          ".write": "data.parent().child('host').val() === auth.uid"
        },

        "status": {
          ".write": "data.parent().child('host').val() === auth.uid"
        }
      }
    }
  }
}
```

---

## 進階安全建議

### 🚀 方案 A：環境變數（適合有後端的專案）

如果您有 Node.js 後端或使用 Vercel/Netlify 等平台：

#### 1. 創建 `.env` 檔案
```bash
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=mathgame-d7146.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://mathgame-d7146-default-rtdb...
VITE_FIREBASE_PROJECT_ID=mathgame-d7146
VITE_FIREBASE_STORAGE_BUCKET=mathgame-d7146.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=912297793175
VITE_FIREBASE_APP_ID=1:912297793175:web:...
VITE_FIREBASE_MEASUREMENT_ID=G-K5TCRN931B
```

#### 2. 修改 `firebase.js`
```javascript
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};
```

#### 3. 更新 `.gitignore`
```
.env
.env.local
.env.*.local
```

**⚠️ 重要：** 環境變數在前端仍會被打包進 JavaScript，只是不會出現在 Git 中。

---

### 🛡️ 方案 B：Firebase App Check（強烈推薦）

Firebase App Check 可以防止 API 被非授權網站使用。

#### 1. 在 Firebase Console 啟用 App Check
- 前往 Firebase Console → App Check
- 選擇 reCAPTCHA v3 或 reCAPTCHA Enterprise
- 註冊您的網站域名

#### 2. 更新 `firebase.js`
```javascript
import { initializeAppCheck, ReCaptchaV3Provider } from 'https://www.gstatic.com/firebasejs/12.3.0/firebase-app-check.js';

// 初始化 App Check
const appCheck = initializeAppCheck(this.app, {
  provider: new ReCaptchaV3Provider('YOUR_RECAPTCHA_SITE_KEY'),
  isTokenAutoRefreshEnabled: true
});
```

#### 3. 更新 Security Rules
```json
{
  "rules": {
    ".read": "request.auth != null && request.app != null",
    ".write": "request.auth != null && request.app != null"
  }
}
```

**優點：**
- 防止爬蟲和機器人
- 限制只有您的網站可以呼叫 API
- 即使 API Key 洩露也無法被濫用

---

### 🔧 方案 C：API Key 限制（Firebase Console 設定）

#### 1. 限制 API Key 使用範圍
- 前往 [Google Cloud Console](https://console.cloud.google.com/)
- 選擇您的專案
- API 和服務 → 憑證
- 找到 Browser key (auto created by Firebase)
- 設定「應用程式限制」：
  - ✅ HTTP 參照網址
  - 新增您的網域：`https://yourdomain.com/*`
  - 新增 localhost：`http://localhost:*`（開發用）

#### 2. 限制 API 使用範圍
只勾選需要的 API：
- ✅ Firebase Realtime Database API
- ✅ Identity Toolkit API
- ✅ Cloud Firestore API（如果使用）

---

## 常見問題

### ❓ Q1: API Key 暴露在前端是否安全？

**A:** 這是 Firebase 的正常設計。API Key 的作用是「識別專案」，不是「認證權限」。真正的安全保護來自：
1. **Firebase Security Rules** ✅
2. **Firebase Authentication** ✅
3. **Firebase App Check** （建議）
4. **API Key 網域限制** （建議）

### ❓ Q2: 如何防止有人竄改遊戲分數？

**A:** 透過 Security Rules 驗證：
```json
{
  "gameRecords": {
    "$recordId": {
      ".write": "!data.exists() && newData.child('authUid').val() === auth.uid",
      ".validate": "newData.child('score').val() <= 100"  // 限制最高分
    }
  }
}
```

### ❓ Q3: 匿名登入會消耗配額嗎？

**A:** 會，但 Firebase 免費方案提供：
- 每日 50,000 次讀取
- 每日 20,000 次寫入
- 10 GB/月 網路傳輸

對於中小型專案足夠使用。

### ❓ Q4: 是否應該隱藏 Firebase 配置？

**A:** **不需要**，原因如下：
1. Firebase 配置不是「密碼」，是「專案識別資訊」
2. 任何前端專案都可以在 DevTools 看到配置
3. Firebase 官方文檔明確說明可以公開
4. 安全性由 Security Rules 保證

### ❓ Q5: 如何監控異常使用？

**A:** Firebase Console 提供：
- Usage（使用量監控）
- Authentication（登入記錄）
- Realtime Database → Usage
- 設定使用量警報

---

## 🎯 優先建議順序

### 立即實施（高優先級）
1. ✅ **匿名登入**（已完成）
2. ✅ **基礎 Security Rules**（已完成）
3. 🔄 **改進 Security Rules**（使用方案 1）
4. 🔄 **API Key 網域限制**（Google Cloud Console）

### 進階強化（中優先級）
5. 🚀 **Firebase App Check**（防爬蟲）
6. 📊 **使用量監控和警報**
7. 🔍 **審計日誌檢查**

### 長期優化（低優先級）
8. 考慮加入 email/Google 登入（取代匿名）
9. 實作使用者權限分級
10. 加入資料備份機制

---

## 📚 參考資源

- [Firebase Security Rules 官方文檔](https://firebase.google.com/docs/database/security)
- [Firebase App Check](https://firebase.google.com/docs/app-check)
- [Firebase 最佳實踐](https://firebase.google.com/docs/rules/rules-and-auth)
- [Google Cloud API Key 最佳實踐](https://cloud.google.com/docs/authentication/api-keys)

---

## 🛠️ 更新日誌

- **2025-10-09**: 新增匿名登入功能
- **2025-10-09**: 更新 Security Rules 要求認證
- **2025-10-09**: 創建安全性指南文件
