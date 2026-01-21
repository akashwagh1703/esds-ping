# Deployment Guide

## Prerequisites

- Node.js 16+ and npm
- Git
- A hosting platform account (Vercel, Netlify, or custom server)

## Local Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Create a `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

Edit `.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=WhatsApp Communication Platform
VITE_APP_VERSION=1.0.0
```

### 3. Start Development Server
```bash
npm run dev
```

Access at: `http://localhost:3000`

## Production Build

### 1. Build the Project
```bash
npm run build
```

This creates an optimized production build in the `dist` folder.

### 2. Preview Production Build Locally
```bash
npm run preview
```

## Deployment Options

### Option 1: Vercel (Recommended)

#### Via Vercel CLI
```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel

# Deploy to production
vercel --prod
```

#### Via Vercel Dashboard
1. Push code to GitHub
2. Go to https://vercel.com
3. Click "Import Project"
4. Select your GitHub repository
5. Configure build settings:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
6. Add environment variables
7. Click "Deploy"

### Option 2: Netlify

#### Via Netlify CLI
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy

# Deploy to production
netlify deploy --prod
```

#### Via Netlify Dashboard
1. Push code to GitHub
2. Go to https://app.netlify.com
3. Click "Add new site" → "Import an existing project"
4. Connect to GitHub and select repository
5. Configure build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
6. Add environment variables
7. Click "Deploy site"

### Option 3: Traditional Server (Apache/Nginx)

#### Build the Application
```bash
npm run build
```

#### Apache Configuration
Create `.htaccess` in `dist` folder:
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

Upload `dist` folder contents to server.

#### Nginx Configuration
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/your-app/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

Restart Nginx:
```bash
sudo systemctl restart nginx
```

### Option 4: Docker

#### Create Dockerfile
```dockerfile
# Build stage
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### Create nginx.conf
```nginx
server {
    listen 80;
    location / {
        root /usr/share/nginx/html;
        index index.html index.htm;
        try_files $uri $uri/ /index.html;
    }
}
```

#### Build and Run
```bash
# Build image
docker build -t wati-frontend .

# Run container
docker run -p 80:80 wati-frontend
```

## Environment Variables for Production

Set these on your hosting platform:

```env
VITE_API_URL=https://api.yourcompany.com/api
VITE_APP_NAME=WhatsApp Communication Platform
VITE_APP_VERSION=1.0.0
```

## Post-Deployment Checklist

### 1. Verify Build
- [ ] No build errors
- [ ] All assets loaded correctly
- [ ] No console errors in browser
- [ ] All routes accessible
- [ ] Images and icons displayed

### 2. Test Authentication
- [ ] Login page accessible
- [ ] Login works
- [ ] Logout works
- [ ] Protected routes redirect to login

### 3. Test Features
- [ ] Dashboard displays correctly
- [ ] All navigation links work
- [ ] Forms submit correctly
- [ ] Modals open and close
- [ ] Tables display data
- [ ] Charts render properly

### 4. Test Permissions
- [ ] Different roles see different menus
- [ ] Unauthorized actions are hidden
- [ ] Permission checks work correctly

### 5. Performance Check
- [ ] Page load time < 3s
- [ ] No layout shift
- [ ] Smooth transitions
- [ ] Responsive on mobile

### 6. Browser Testing
- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge

### 7. Security
- [ ] HTTPS enabled
- [ ] Environment variables secured
- [ ] No sensitive data in frontend
- [ ] CORS configured properly

## Troubleshooting

### Build Fails
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Blank Page After Deployment
- Check browser console for errors
- Verify base path in vite.config.js
- Check .htaccess or nginx configuration
- Ensure all assets are deployed

### Routes Not Working (404)
- Configure server for SPA routing
- Add `.htaccess` for Apache
- Update nginx config for try_files
- Check Vercel/Netlify redirects

### Environment Variables Not Working
- Ensure variables start with `VITE_`
- Rebuild after changing variables
- Check hosting platform env settings
- Use `import.meta.env.VITE_*` in code

### API Connection Issues
- Verify VITE_API_URL is correct
- Check CORS configuration on backend
- Test API endpoint directly
- Check network tab in browser

## Backend Integration

### 1. Update API Service
Edit `src/services/api.js`:
```javascript
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  // ... rest of config
})
```

### 2. Replace Mock Data
- Remove imports from `mockData.js`
- Add API calls in services
- Update components to use API

### 3. Add Authentication
- Store JWT token in localStorage
- Add token to axios interceptor
- Handle token refresh
- Implement logout on 401

## Monitoring & Analytics

### Add Error Tracking (Sentry)
```bash
npm install @sentry/react
```

```javascript
// src/main.jsx
import * as Sentry from "@sentry/react"

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  environment: import.meta.env.MODE,
})
```

### Add Analytics (Google Analytics)
```bash
npm install react-ga4
```

```javascript
// src/main.jsx
import ReactGA from "react-ga4"

ReactGA.initialize("YOUR_GA_ID")
```

## Continuous Deployment

### GitHub Actions Example
Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
    - uses: actions/checkout@v2

    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'

    - name: Install dependencies
      run: npm ci

    - name: Build
      run: npm run build
      env:
        VITE_API_URL: ${{ secrets.API_URL }}

    - name: Deploy to Vercel
      uses: amondnet/vercel-action@v20
      with:
        vercel-token: ${{ secrets.VERCEL_TOKEN }}
        vercel-org-id: ${{ secrets.ORG_ID }}
        vercel-project-id: ${{ secrets.PROJECT_ID }}
        vercel-args: '--prod'
```

## Performance Optimization

### 1. Enable Compression
Most hosting platforms do this automatically, but for custom servers:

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

### 2. Cache Control
Already configured in Vite for static assets.

### 3. CDN
- Use Vercel Edge Network (automatic)
- Or configure Cloudflare CDN

## Rollback Strategy

### Vercel
```bash
# List deployments
vercel ls

# Rollback to specific deployment
vercel rollback [deployment-url]
```

### Manual Backup
Before each deployment:
```bash
# Tag current version
git tag v1.0.0
git push --tags

# Create backup of dist
tar -czf dist-backup-$(date +%Y%m%d).tar.gz dist/
```

## Support & Maintenance

### Regular Tasks
- Monitor error logs
- Check performance metrics
- Update dependencies monthly
- Review security advisories
- Backup deployment artifacts

### Emergency Contacts
- DevOps Team: [contact]
- Backend Team: [contact]
- Project Manager: [contact]

---

**Deployment Status**: Ready for Production ✅
