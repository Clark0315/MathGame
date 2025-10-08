# 部署指南

本文件說明如何部署 AR 數學動作遊戲到各種平台。

## 目錄

- [GitHub Pages（推薦）](#github-pages)
- [Netlify](#netlify)
- [Vercel](#vercel)
- [自架伺服器](#自架伺服器)

---

## GitHub Pages

### 自動部署（推薦）

專案已設定 GitHub Actions 自動部署，當您推送到 `main` 分支時會自動部署。

#### 設定步驟

1. **確認 GitHub 倉庫設定**

   前往倉庫的 Settings → Pages：
   - Source: Deploy from a branch
   - Branch: `gh-pages` / `root`

2. **推送程式碼到 main 分支**

   ```bash
   git add .
   git commit -m "feat: 初始部署"
   git push origin main
   ```

3. **等待部署完成**

   - 前往 Actions 標籤查看部署進度
   - 部署完成後，網站將可在以下網址訪問：
     ```
     https://<你的GitHub用戶名>.github.io/<倉庫名稱>
     ```

### 手動部署

如果需要手動部署：

```bash
# 1. 安裝依賴
npm install

# 2. 執行測試
npm test

# 3. 部署
npm run deploy
```

---

## Netlify

Netlify 提供免費的靜態網站託管，並支援 HTTPS 和自訂網域。

### 方法 1：拖放部署（最簡單）

1. 前往 [Netlify](https://www.netlify.com/)
2. 註冊/登入帳號
3. 將整個 `MathGame` 資料夾拖放到 Netlify
4. 等待部署完成
5. 取得網址（格式：`https://random-name.netlify.app`）

### 方法 2：Git 整合（推薦）

1. **連接 GitHub 倉庫**

   - 前往 Netlify Dashboard
   - 點擊 "New site from Git"
   - 選擇 GitHub 並授權
   - 選擇您的倉庫

2. **設定建置參數**

   - Build command: `npm run build`
   - Publish directory: `.`（專案根目錄）

3. **環境變數**（如需要）

   在 Site settings → Environment variables 新增：
   ```
   NODE_VERSION=20
   ```

4. **部署**

   - 點擊 "Deploy site"
   - 每次推送到 GitHub 都會自動重新部署

### 自訂網域

1. 前往 Site settings → Domain management
2. 點擊 "Add custom domain"
3. 輸入您的網域名稱
4. 按照指示設定 DNS 記錄

---

## Vercel

Vercel 是另一個優秀的靜態網站託管平台。

### 部署步驟

1. **安裝 Vercel CLI**

   ```bash
   npm install -g vercel
   ```

2. **登入**

   ```bash
   vercel login
   ```

3. **部署**

   ```bash
   # 在專案根目錄執行
   vercel

   # 生產環境部署
   vercel --prod
   ```

### 設定檔

建立 `vercel.json`：

```json
{
  "version": 2,
  "builds": [
    {
      "src": "index.html",
      "use": "@vercel/static"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/$1"
    }
  ]
}
```

### Git 整合

1. 前往 [Vercel Dashboard](https://vercel.com/dashboard)
2. 點擊 "New Project"
3. 導入 GitHub 倉庫
4. 設定完成後，每次推送都會自動部署

---

## 自架伺服器

### 使用 Nginx

1. **安裝 Nginx**

   ```bash
   # Ubuntu/Debian
   sudo apt update
   sudo apt install nginx

   # CentOS/RHEL
   sudo yum install nginx
   ```

2. **複製檔案到伺服器**

   ```bash
   scp -r MathGame/ user@your-server:/var/www/html/
   ```

3. **設定 Nginx**

   建立 `/etc/nginx/sites-available/mathgame`：

   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       root /var/www/html/MathGame;
       index index.html;

       location / {
           try_files $uri $uri/ /index.html;
       }

       # 快取靜態資源
       location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
           expires 1y;
           add_header Cache-Control "public, immutable";
       }
   }
   ```

4. **啟用網站**

   ```bash
   sudo ln -s /etc/nginx/sites-available/mathgame /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```

5. **設定 HTTPS（使用 Let's Encrypt）**

   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

### 使用 Apache

1. **安裝 Apache**

   ```bash
   sudo apt update
   sudo apt install apache2
   ```

2. **複製檔案**

   ```bash
   sudo cp -r MathGame/ /var/www/html/
   ```

3. **設定虛擬主機**

   建立 `/etc/apache2/sites-available/mathgame.conf`：

   ```apache
   <VirtualHost *:80>
       ServerName your-domain.com
       DocumentRoot /var/www/html/MathGame

       <Directory /var/www/html/MathGame>
           Options Indexes FollowSymLinks
           AllowOverride All
           Require all granted
       </Directory>

       ErrorLog ${APACHE_LOG_DIR}/mathgame-error.log
       CustomLog ${APACHE_LOG_DIR}/mathgame-access.log combined
   </VirtualHost>
   ```

4. **啟用網站**

   ```bash
   sudo a2ensite mathgame
   sudo systemctl reload apache2
   ```

### 使用 Docker

1. **建立 Dockerfile**

   ```dockerfile
   FROM nginx:alpine
   COPY . /usr/share/nginx/html
   EXPOSE 80
   CMD ["nginx", "-g", "daemon off;"]
   ```

2. **建置映像**

   ```bash
   docker build -t mathgame .
   ```

3. **執行容器**

   ```bash
   docker run -d -p 80:80 mathgame
   ```

---

## 部署前檢查清單

- [ ] 所有測試通過：`npm test`
- [ ] 程式碼檢查通過：`npm run lint`
- [ ] 測試覆蓋率達標（≥70%）
- [ ] 移除所有 console.log（除了錯誤處理）
- [ ] 確認 config.json 設定正確
- [ ] 更新 README.md 中的網址
- [ ] 測試攝影機權限在 HTTPS 下正常運作
- [ ] 在不同裝置上測試（手機、平板、電腦）
- [ ] 檢查不同瀏覽器相容性

---

## 環境變數設定

如果需要使用環境變數（例如 API 金鑰），可以使用以下方式：

### GitHub Actions

在倉庫的 Settings → Secrets and variables → Actions 新增：

```yaml
# .github/workflows/ci.yml
env:
  API_KEY: ${{ secrets.API_KEY }}
```

### Netlify

在 Site settings → Environment variables 新增。

### Vercel

```bash
vercel env add API_KEY
```

---

## 監控和分析

### Google Analytics

在 `index.html` 的 `<head>` 中加入：

```html
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

### Sentry 錯誤追蹤

```bash
npm install @sentry/browser
```

```javascript
import * as Sentry from "@sentry/browser";

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  integrations: [new Sentry.BrowserTracing()],
  tracesSampleRate: 1.0,
});
```

---

## 效能優化

### 1. 啟用 Gzip 壓縮

**Nginx:**
```nginx
gzip on;
gzip_types text/plain text/css application/json application/javascript;
```

**Apache:**
```apache
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/plain text/css application/javascript
</IfModule>
```

### 2. 設定快取標頭

```nginx
location ~* \.(js|css)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### 3. 使用 CDN

將 MediaPipe 等外部資源改用 CDN：
- jsDelivr
- unpkg
- cdnjs

---

## 故障排除

### 攝影機無法使用

**問題**：部署後攝影機權限被拒絕

**解決方案**：
- 確保網站使用 HTTPS
- 檢查瀏覽器安全設定
- 在 localhost 測試是否正常

### GitHub Pages 404 錯誤

**問題**：部署後出現 404

**解決方案**：
- 檢查 `gh-pages` 分支是否正確
- 確認 Settings → Pages 的設定
- 等待幾分鐘讓 DNS 生效

### 測試在 CI 中失敗

**問題**：本地測試通過，CI 失敗

**解決方案**：
- 檢查 Node.js 版本是否一致
- 確認所有依賴都在 package.json
- 查看 CI 日誌找出錯誤原因

---

## 回滾部署

### GitHub Pages

```bash
# 回到上一個版本
git revert HEAD
git push origin main
```

### Netlify/Vercel

在 Dashboard 中選擇舊版本，點擊 "Publish deploy"。

---

## 安全性建議

1. **定期更新依賴**
   ```bash
   npm audit
   npm audit fix
   ```

2. **設定 CSP（Content Security Policy）**
   ```html
   <meta http-equiv="Content-Security-Policy"
         content="default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net;">
   ```

3. **HTTPS 強制重導向**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       return 301 https://$server_name$request_uri;
   }
   ```

---

## 相關資源

- [GitHub Pages 文件](https://docs.github.com/en/pages)
- [Netlify 文件](https://docs.netlify.com/)
- [Vercel 文件](https://vercel.com/docs)
- [Nginx 設定指南](https://nginx.org/en/docs/)
- [Let's Encrypt](https://letsencrypt.org/)
