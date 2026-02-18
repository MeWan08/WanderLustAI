# 🚀 Quick Setup Guide

Follow these steps to get your AI Travel Planner running in 15 minutes!

## Prerequisites Checklist

- [ ] Node.js 18+ installed ([Download](https://nodejs.org))
- [ ] PostgreSQL installed ([Download](https://www.postgresql.org/download/))
- [ ] Git installed
- [ ] Code editor (VS Code recommended)

## Step-by-Step Setup

### 1️⃣ Database Setup

#### Option A: Local PostgreSQL

1. Install PostgreSQL
2. Create a new database:

```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE travel_planner;

# Exit
\q
```

3. Your connection string will be:
```
postgresql://postgres:your_password@localhost:5432/travel_planner
```

#### Option B: Free Cloud Database (Railway)

1. Go to [Railway.app](https://railway.app)
2. Sign up with GitHub
3. Click "New Project" → "Provision PostgreSQL"
4. Copy the "Postgres Connection URL"

### 2️⃣ Get API Keys

#### Anthropic Claude API (REQUIRED)

1. Visit [console.anthropic.com](https://console.anthropic.com)
2. Sign up for an account
3. Go to "API Keys" section
4. Click "Create Key"
5. Copy the key (starts with `sk-ant-...`)
6. **Note:** You get $5 free credit on signup!

#### Google Maps API (REQUIRED)

1. Visit [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project or select existing
3. Click "Enable APIs and Services"
4. Enable these 3 APIs:
   - Maps JavaScript API
   - Places API
   - Geocoding API
5. Go to "Credentials" → "Create Credentials" → "API Key"
6. Copy your API key
7. **Important:** Restrict the key to your domain in production!

### 3️⃣ Install the Project

```bash
# Navigate to the project folder
cd travel-planner

# Install all dependencies
npm install

# This will take 2-3 minutes
```

### 4️⃣ Configure Environment Variables

Create a `.env` file in the root folder:

```env
# Database (replace with your connection string)
DATABASE_URL="postgresql://postgres:password@localhost:5432/travel_planner"

# NextAuth (for the app URL)
NEXTAUTH_URL="http://localhost:3000"

# Generate a random secret
NEXTAUTH_SECRET="your-super-secret-key-minimum-32-characters-long"

# Your Claude API key
ANTHROPIC_API_KEY="sk-ant-api03-xxxxx"

# Your Google Maps API key
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="AIzaSyxxxxx"
```

**Generate NEXTAUTH_SECRET:**
```bash
# On Mac/Linux
openssl rand -base64 32

# On Windows (PowerShell)
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

### 5️⃣ Initialize the Database

```bash
# Generate Prisma Client
npx prisma generate

# Create database tables
npx prisma migrate dev --name init

# You should see: "Your database is now in sync with your schema"
```

### 6️⃣ Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser!

## ✅ Verification Checklist

Test these features to ensure everything works:

- [ ] Homepage loads with destination carousel
- [ ] You can click through destinations
- [ ] Sign up creates a new account
- [ ] Login works with your credentials
- [ ] Itinerary form accepts input
- [ ] AI generates an itinerary (uses Claude API)
- [ ] Map shows location markers
- [ ] PDF download works
- [ ] Save itinerary saves to database
- [ ] Dashboard shows saved itineraries

## 🐛 Common Issues & Fixes

### Issue: "Database connection failed"

**Fix:**
- Verify PostgreSQL is running: `pg_isready`
- Check DATABASE_URL in `.env` is correct
- Ensure database exists

### Issue: "Claude API error"

**Fix:**
- Verify ANTHROPIC_API_KEY is correct
- Check you have API credits: [console.anthropic.com](https://console.anthropic.com)
- Ensure no extra spaces in the `.env` file

### Issue: "Google Maps not loading"

**Fix:**
- Verify NEXT_PUBLIC_GOOGLE_MAPS_API_KEY (note the NEXT_PUBLIC prefix!)
- Ensure all 3 APIs are enabled in Google Cloud Console
- Check browser console for specific error messages

### Issue: "Login doesn't work"

**Fix:**
- Verify NEXTAUTH_SECRET is set
- Clear browser cookies for localhost:3000
- Check database has users table: `npx prisma studio`

### Issue: Module not found errors

**Fix:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 🎯 Quick Test Flow

1. **Sign Up**: Create account with test@example.com
2. **Generate**: Select "Bali", 5 days, ₹50,000, Relaxation, Solo
3. **Wait**: Takes 10-20 seconds for AI generation
4. **View**: Should see complete day-by-day itinerary
5. **Save**: Click "Save Itinerary"
6. **Dashboard**: Go to "My Itineraries" to see it saved
7. **Download**: Click "Download PDF"

## 📊 Database Management

### View Database in Browser

```bash
npx prisma studio
```

Opens GUI at [http://localhost:5555](http://localhost:5555)

### Reset Database

```bash
npx prisma migrate reset
```

### See Database Schema

```bash
npx prisma db pull
```

## 🚀 Next Steps

Once everything works locally:

1. **Add More Destinations** - Edit `DestinationCarousel.tsx`
2. **Customize Colors** - Modify `tailwind.config.js`
3. **Deploy to Vercel** - See README.md for deployment guide
4. **Add Features** - Flight search, hotel booking, etc.

## 💡 Pro Tips

1. **Use Prisma Studio** for easy database viewing
2. **Check Next.js terminal** for error messages
3. **Use browser DevTools** to debug frontend issues
4. **Monitor API usage** in Anthropic console
5. **Test mobile responsive** with browser DevTools

## 🆘 Still Stuck?

1. Check all environment variables are set correctly
2. Ensure all API keys are valid
3. Verify PostgreSQL is running
4. Check browser console for errors
5. Review Next.js terminal output

## 📚 Useful Commands

```bash
# Development
npm run dev           # Start dev server
npm run build         # Build for production
npm run start         # Start production server

# Database
npx prisma studio     # Visual database editor
npx prisma generate   # Regenerate Prisma Client
npx prisma migrate dev # Create new migration
npx prisma db push    # Push schema changes

# Debugging
npm run lint          # Check for code issues
```

---

**🎉 Congratulations!** If you've made it here, your AI Travel Planner should be fully functional!

Need help? Open an issue on GitHub or check the troubleshooting section in README.md.
