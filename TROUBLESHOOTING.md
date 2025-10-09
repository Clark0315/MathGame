# 🔧 問題排查指南

## 常見錯誤及解決方法

### ❌ 錯誤：「儲存記錄時發生錯誤，但您的成績已記錄在本地」

#### 🔍 診斷步驟

**1. 檢查瀏覽器 Console（F12）**

打開開發者工具，查看錯誤訊息：

```javascript
// 應該看到以下之一：
✅ 已自動匿名登入  // 正常
❌ 匿名登入失敗    // 問題 1
PERMISSION_DENIED  // 問題 2
使用者未認證       // 問題 3
```

---

#### 問題 1: 匿名登入失敗

**症狀：**
```
❌ 匿名登入失敗: FirebaseError: ...
```

**原因：**
Firebase Authentication 的匿名登入未啟用

**解決方法：**

1. 前往 [Firebase Console](https://console.firebase.google.com/)
2. 選擇專案：`mathgame-d7146`
3. 點擊左側選單 **Authentication**
4. 切換到 **Sign-in method** 標籤
5. 找到 **Anonymous（匿名）**
6. 點擊啟用開關
7. 點擊 **儲存**

![啟用匿名登入](https://firebase.google.com/docs/auth/web/anonymous-auth)

**驗證修復：**
```javascript
// 重新整理頁面，應該看到
✅ 已自動匿名登入
Firebase 初始化成功
```

---

#### 問題 2: Firebase 權限不足（PERMISSION_DENIED）

**症狀：**
```
PERMISSION_DENIED: Permission denied
原因：Firebase 權限不足
```

**原因：**
新的 Security Rules 尚未部署到 Firebase

**解決方法：**

**選項 A：部署新的 Security Rules（推薦）**

1. 前往 [Firebase Console](https://console.firebase.google.com/)
2. 選擇專案 → **Realtime Database** → **Rules**
3. 複製 `firebase-rules.json` 的完整內容
4. 貼到編輯器中
5. 點擊 **Publish（發布）**

詳細步驟參考：[DEPLOY_SECURITY_RULES.md](./DEPLOY_SECURITY_RULES.md)

**選項 B：暫時使用簡化規則（測試用）**

如果需要快速測試，可以暫時使用：

```json
{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null"
  }
}
```

⚠️ **注意**：這個規則缺少資料驗證，僅供測試使用！

**驗證修復：**
```javascript
// 遊戲結束後儲存，應該看到
✅ 遊戲記錄已儲存！感謝您的遊玩！
```

---

#### 問題 3: 使用者未認證

**症狀：**
```
錯誤詳情: 使用者未認證
```

**原因：**
匿名登入尚未完成就嘗試儲存資料

**解決方法：**

這個問題已在最新版本自動修復。如果仍然遇到：

1. **清除瀏覽器快取**
   - Chrome: Ctrl+Shift+Delete → 清除快取和 Cookie
   - Firefox: Ctrl+Shift+Delete → Cookie 和網站資料

2. **重新整理頁面**
   - 按 Ctrl+F5 強制重新載入

3. **檢查網路連線**
   - 確保可以連接到 Firebase

**驗證修復：**
```javascript
// Console 應該顯示
✅ 已自動匿名登入
認證狀態: true
使用者 UID: abc123...
```

---

### ❌ 其他常見錯誤

#### 錯誤：無法連接到伺服器

**症狀：**
```
無法連接到伺服器，部分功能可能無法使用。
```

**可能原因：**
1. 網路連線問題
2. Firebase 服務暫時中斷
3. 防火牆/代理伺服器阻擋

**解決方法：**
1. 檢查網路連線
2. 嘗試訪問 https://firebase.google.com/ 確認服務狀態
3. 檢查防火牆設定

---

#### 錯誤：房間創建失敗

**症狀：**
多人模式無法創建房間

**可能原因：**
1. 未認證
2. Security Rules 未部署
3. 資料格式錯誤

**解決方法：**
參考上述「問題 1」和「問題 2」的解決方法

---

## 🧪 測試檢查清單

部署後請依序測試：

- [ ] **測試 1：匿名登入**
  - 開啟網頁
  - F12 開啟 Console
  - 應看到「✅ 已自動匿名登入」

- [ ] **測試 2：單人遊戲**
  - 輸入使用者名稱
  - 開始遊戲
  - 答題後結束遊戲
  - 應顯示「遊戲記錄已儲存」

- [ ] **測試 3：Firebase 資料**
  - Firebase Console → Realtime Database → Data
  - 檢查 `users/{username}` 是否有 `authUid`
  - 檢查 `gameRecords` 是否有新記錄

- [ ] **測試 4：多人模式**
  - 創建房間（應顯示房間代碼）
  - 另一個瀏覽器加入房間
  - 開始遊戲並答題

---

## 📞 取得更多幫助

如果問題仍未解決：

### 1. 收集診斷資訊

打開瀏覽器 Console（F12），執行：

```javascript
// 檢查認證狀態
console.log('認證狀態:', firebaseManager.isAuthenticated());
console.log('使用者 UID:', firebaseManager.getCurrentUserUid());
console.log('Firebase 初始化:', firebaseManager.initialized);

// 嘗試手動登入
await firebaseManager.signInAnonymously();
```

### 2. 檢查 Firebase Console

- **Authentication** → 確認 Anonymous 已啟用
- **Realtime Database** → **Rules** → 確認規則已發布
- **Realtime Database** → **Usage** → 檢查是否超過配額

### 3. 查看完整錯誤

```javascript
// 在 catch block 中
console.error('完整錯誤:', error);
console.error('錯誤堆疊:', error.stack);
```

---

## 🚀 快速修復方案

### 最常見情況：Security Rules 未部署

**5 分鐘快速修復：**

1. **Firebase Console** → **Realtime Database** → **Rules**

2. **複製貼上**以下規則（臨時測試用）：
```json
{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null"
  }
}
```

3. **點擊 Publish**

4. **重新整理網頁**測試

5. **成功後**，再部署完整的 `firebase-rules.json`

---

## 📚 相關文件

- [DEPLOY_SECURITY_RULES.md](./DEPLOY_SECURITY_RULES.md) - 完整部署指南
- [SECURITY.md](./SECURITY.md) - 安全性說明
- [firebase-rules.json](./firebase-rules.json) - 完整規則定義

---

**最後更新：** 2025-10-09
