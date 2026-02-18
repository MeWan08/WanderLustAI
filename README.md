# 🌍 Wanderlust AI - AI-Powered Travel Itinerary Planner

A full-stack Next.js application that generates personalized travel itineraries using Claude AI, featuring a cinematic UI, Google Maps integration, and PDF export capabilities.

![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-cyan)
![Prisma](https://img.shields.io/badge/Prisma-5-purple)

## ✨ Features

- 🤖 **AI-Powered Itineraries** - Generate detailed day-by-day travel plans using Claude AI
- 🎨 **Cinematic UI** - Beautiful 3D carousel with smooth animations
- 🗺️ **Google Maps Integration** - Interactive maps with location markers
- 📄 **PDF Export** - Download professional itinerary PDFs
- 🔐 **User Authentication** - Secure login/signup with NextAuth
- 💾 **Persistent Storage** - Save and manage multiple itineraries
- 📱 **Responsive Design** - Works perfectly on all devices

## 🚀 Tech Stack

### Frontend
- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Framer Motion** (animations)
- **Google Maps JavaScript API**

### Backend
- **Next.js API Routes**
- **Prisma ORM**
- **PostgreSQL**
- **NextAuth.js** (authentication)

### AI & APIs
- **Anthropic Claude API** (itinerary generation)
- **Google Places API** (location search)
- **@react-pdf/renderer** (PDF generation)

## 📋 Prerequisites

- Node.js 18+ installed
- PostgreSQL database
- API Keys:
  - Anthropic Claude API key
  - Google Maps API key

## 🛠️ Installation

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd travel-planner
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/travel_planner?schema=public"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with: openssl rand -base64 32"

# Anthropic Claude API
ANTHROPIC_API_KEY="your-claude-api-key-here"

# Google Maps API
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="your-google-maps-api-key-here"
```

### 4. Set up the database

```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# (Optional) Open Prisma Studio to view database
npx prisma studio
```

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔑 Getting API Keys

### Anthropic Claude API

1. Go to [https://console.anthropic.com](https://console.anthropic.com)
2. Create an account or sign in
3. Navigate to API Keys
4. Create a new API key
5. Copy and paste into `.env`

### Google Maps API

1. Go to [https://console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable these APIs:
   - Maps JavaScript API
   - Places API
   - Geocoding API
4. Create credentials (API key)
5. Copy and paste into `.env`

## 📁 Project Structure

```
travel-planner/
├── src/
│   ├── app/
│   │   ├── api/              # API routes
│   │   │   ├── auth/         # NextAuth
│   │   │   ├── generate-itinerary/
│   │   │   ├── itineraries/  # CRUD operations
│   │   │   ├── pdf/          # PDF generation
│   │   │   └── register/     # User registration
│   │   ├── dashboard/        # User dashboard
│   │   ├── login/            # Auth page
│   │   ├── layout.tsx        # Root layout
│   │   ├── page.tsx          # Home page
│   │   └── globals.css       # Global styles
│   ├── components/
│   │   ├── DestinationCarousel.tsx
│   │   ├── ItineraryForm.tsx
│   │   ├── ItineraryDisplay.tsx
│   │   ├── MapView.tsx
│   │   └── Navbar.tsx
│   ├── lib/
│   │   ├── auth.ts           # NextAuth config
│   │   ├── claude.ts         # AI integration
│   │   └── prisma.ts         # Database client
│   └── types/
│       └── index.ts          # TypeScript types
├── prisma/
│   └── schema.prisma         # Database schema
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── next.config.js
```

## 🎯 Usage

### 1. Create an Account
- Click "Sign In" in the navbar
- Register with your email and password

### 2. Generate an Itinerary
- Browse the destination carousel or select a location
- Fill in your travel preferences:
  - Duration (days)
  - Budget (INR)
  - Trip purpose
  - Travel companions
- Click "Generate Itinerary"

### 3. View & Customize
- Review the AI-generated day-by-day plan
- See locations on Google Maps
- Download as PDF
- Save to your dashboard

### 4. Manage Itineraries
- Access saved itineraries in "My Itineraries"
- Download PDFs anytime
- Delete old plans

## 🔧 Database Schema

```prisma
model User {
  id            String       @id @default(cuid())
  name          String?
  email         String?      @unique
  password      String?
  itineraries   Itinerary[]
  createdAt     DateTime     @default(now())
}

model Itinerary {
  id            String   @id @default(cuid())
  userId        String
  user          User     @relation(fields: [userId], references: [id])
  location      String
  duration      Int
  budget        Float
  purpose       String
  companions    String
  itineraryData Json
  createdAt     DateTime @default(now())
}
```

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy!

### Database Hosting

- **Railway** - Free PostgreSQL
- **Supabase** - Free tier available
- **PlanetScale** - MySQL alternative

## 🎨 Customization

### Change Color Scheme

Edit `tailwind.config.js`:

```js
colors: {
  primary: {
    500: '#your-color-here',
    // ... other shades
  }
}
```

### Add More Destinations

Edit `src/components/DestinationCarousel.tsx`:

```typescript
const DEFAULT_DESTINATIONS = [
  {
    id: '6',
    name: 'New York',
    country: 'USA',
    image: 'https://...',
    description: '...'
  },
  // Add more...
]
```

## 📝 Academic Context

This project was designed as a final-year academic project demonstrating:

- Full-stack development with modern technologies
- AI integration for practical applications
- Database design and management
- Authentication and security
- API development
- Responsive UI/UX design

**Suggested Title:**
> AI-Driven Personalized Travel Itinerary Planner with Real-Time Geospatial Integration and Budget Optimization

## 🐛 Troubleshooting

### Database Connection Issues
```bash
# Reset database
npx prisma migrate reset

# Regenerate client
npx prisma generate
```

### API Key Errors
- Verify all API keys are correctly set in `.env`
- Ensure Google Maps APIs are enabled
- Check Claude API usage limits

### Build Errors
```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules
npm install
```

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.

## 🤝 Contributing

Contributions welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📧 Support

For questions or issues, please open a GitHub issue or contact the maintainer.

---

**Built with ❤️ using Next.js, Claude AI, and modern web technologies**
