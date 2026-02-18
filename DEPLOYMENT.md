# 🌐 Deployment Guide

Deploy your AI Travel Planner to production in 3 platforms.

## 🎯 Recommended Stack

- **Frontend + Backend**: Vercel
- **Database**: Railway or Supabase (PostgreSQL)
- **Domain**: Namecheap, GoDaddy (optional)

---

## Option 1: Vercel + Railway (Recommended)

### Step 1: Deploy Database on Railway

1. Go to [railway.app](https://railway.app)
2. Sign up with GitHub
3. Click "New Project"
4. Select "Provision PostgreSQL"
5. Click on the PostgreSQL service
6. Go to "Connect" tab
7. Copy "Postgres Connection URL"

**Example URL:**
```
postgresql://postgres:password@containers.railway.app:7432/railway
```

### Step 2: Deploy to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "Import Project"
4. Select your GitHub repository
5. Click "Import"

### Step 3: Add Environment Variables in Vercel

Go to Project Settings → Environment Variables and add:

```env
DATABASE_URL=postgresql://postgres:password@containers.railway.app:7432/railway
NEXTAUTH_URL=https://your-app.vercel.app
NEXTAUTH_SECRET=your-32-char-secret
ANTHROPIC_API_KEY=sk-ant-xxxxx
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyxxxxx
```

### Step 4: Run Database Migrations

After deployment, you need to initialize the database:

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Link project
vercel link

# Run migrations
npx prisma migrate deploy
```

### Step 5: Redeploy

```bash
vercel --prod
```

Your app is now live! 🎉

---

## Option 2: Vercel + Supabase

### Step 1: Create Supabase Database

1. Go to [supabase.com](https://supabase.com)
2. Sign up and create new project
3. Wait for database to initialize (2-3 minutes)
4. Go to Project Settings → Database
5. Copy "Connection String" (URI format)

**Example:**
```
postgresql://postgres:password@db.xxxx.supabase.co:5432/postgres
```

### Step 2: Deploy to Vercel

Same as Option 1, Step 2-5

---

## Option 3: Full Custom VPS

### Requirements
- Ubuntu 22.04 server
- Node.js 18+
- PostgreSQL
- Nginx
- PM2

### Setup Commands

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib

# Install Nginx
sudo apt install nginx

# Install PM2
sudo npm install -g pm2

# Clone your repo
git clone <your-repo>
cd travel-planner

# Install dependencies
npm install

# Build
npm run build

# Start with PM2
pm2 start npm --name "travel-planner" -- start
pm2 save
pm2 startup
```

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## 🔒 Security Checklist

Before going live:

- [ ] Change all default passwords
- [ ] Use strong NEXTAUTH_SECRET (32+ characters)
- [ ] Restrict Google Maps API key to your domain
- [ ] Enable HTTPS (Vercel does this automatically)
- [ ] Set up environment variables correctly
- [ ] Don't commit `.env` files to Git
- [ ] Enable rate limiting on API routes
- [ ] Set up database backups
- [ ] Monitor API usage (Claude & Google Maps)
- [ ] Add error tracking (Sentry recommended)

---

## 🌍 Custom Domain Setup

### On Vercel

1. Go to Project Settings → Domains
2. Add your domain (e.g., `wanderlust-ai.com`)
3. Follow DNS configuration instructions
4. Wait for DNS propagation (5-60 minutes)
5. Vercel automatically provisions SSL certificate

### Update Environment Variables

```env
NEXTAUTH_URL=https://yourdomain.com
```

Redeploy after changing.

---

## 📊 Monitoring & Analytics

### Error Tracking (Sentry)

1. Sign up at [sentry.io](https://sentry.io)
2. Create new Next.js project
3. Install Sentry:

```bash
npm install @sentry/nextjs
```

4. Follow Sentry setup wizard

### Analytics (Vercel Analytics)

1. Enable in Vercel dashboard
2. Or use Google Analytics, Plausible, etc.

---

## 💰 Cost Estimate (Monthly)

### Free Tier
- **Vercel**: Free (Hobby plan)
- **Railway**: $5 free credit
- **Supabase**: Free (500MB database)
- **Anthropic Claude**: $5 free credit
- **Google Maps**: $200 free credit

**Total**: $0-10/month for low traffic

### Production (1000 users/month)
- **Vercel**: $20 (Pro plan)
- **Railway/Supabase**: $15-25
- **Claude API**: $50-100 (depends on usage)
- **Google Maps**: $20-50

**Total**: $105-195/month

---

## 🚀 Performance Optimization

### 1. Enable Caching

Add to `next.config.js`:

```js
module.exports = {
  images: {
    domains: ['images.unsplash.com', 'maps.googleapis.com'],
  },
  compress: true,
  poweredByHeader: false,
}
```

### 2. Optimize Images

```bash
npm install sharp
```

### 3. Add Loading States

Already implemented in the project!

### 4. Database Optimization

```prisma
// Add indexes in schema.prisma
@@index([userId])
@@index([createdAt])
```

---

## 🔄 CI/CD Pipeline

### GitHub Actions (Optional)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: vercel/action@v2
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

---

## 📈 Scaling Strategy

### When you hit 10,000+ users:

1. **Upgrade Database**
   - Railway Pro: $20/month
   - Or migrate to AWS RDS

2. **Implement Caching**
   - Redis for session storage
   - Cache AI responses for popular destinations

3. **Add CDN**
   - Cloudflare (free)
   - Or Vercel Edge Network (included)

4. **Optimize AI Calls**
   - Cache itineraries for common queries
   - Batch similar requests

5. **Load Balancing**
   - Vercel handles this automatically
   - Or use AWS ELB for VPS

---

## 🐛 Production Troubleshooting

### "Database connection failed"

**Check:**
- Connection string is correct
- Database is running
- IP whitelisting (if using cloud DB)
- Connection pooling limits

### "API rate limit exceeded"

**Solutions:**
- Implement request caching
- Add rate limiting middleware
- Upgrade API plan

### "Out of memory errors"

**Fix:**
- Increase Vercel function memory limit
- Optimize database queries
- Add pagination

---

## 📚 Useful Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Railway Docs](https://docs.railway.app)
- [Supabase Guides](https://supabase.com/docs)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [Prisma Production Best Practices](https://www.prisma.io/docs/guides/performance-and-optimization)

---

## ✅ Pre-Launch Checklist

- [ ] All environment variables set correctly
- [ ] Database migrations completed
- [ ] HTTPS enabled
- [ ] Custom domain configured (optional)
- [ ] Google Maps API restricted to domain
- [ ] Error tracking enabled
- [ ] Analytics set up
- [ ] Backup strategy in place
- [ ] Test all features in production
- [ ] Monitor API usage limits
- [ ] Set up uptime monitoring

---

**🎉 Ready to Launch!**

Your AI Travel Planner is production-ready. Good luck with your launch!

For ongoing support:
- Monitor [status.vercel.com](https://status.vercel.com)
- Check [Railway status](https://railway.app/status)
- Review API usage in provider dashboards
