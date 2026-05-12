# SuperTaka API

Kenya's AI-powered waste marketplace backend — built with Node.js, Express, MongoDB, and Claude AI.

---

## Stack

| Layer | Tech |
|-------|------|
| Runtime | Node.js 18+ |
| Framework | Express.js |
| Database | MongoDB Atlas + Mongoose |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| File uploads | Multer + Cloudinary |
| AI classification | Anthropic Claude API |
| Geocoding | OpenCage (free 2,500 req/day) |
| Testing | Postman |
| Deployment | Railway |

---

## Setup — step by step

### 1. Install dependencies
```bash
cd supertaka-api
npm install
```

### 2. Create your .env file
```bash
cp .env.example .env
```
Then fill in:

**MongoDB Atlas:**
- Go to https://cloud.mongodb.com
- Create a free cluster (M0)
- Click Connect → Drivers → copy the URI
- Replace `<username>` and `<password>` in MONGODB_URI

**Cloudinary:**
- Go to https://cloudinary.com → Dashboard
- Copy Cloud name, API Key, API Secret

**Anthropic:**
- Go to https://console.anthropic.com
- Create an API key

**OpenCage (FREE geocoding):**
- Go to https://opencagedata.com/api
- Sign up → copy your API key
- Free tier: 2,500 requests/day — plenty for MVP
- This enables location-aware listings without limiting users to a dropdown list

**JWT Secret:**
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 3. Seed the database (optional but useful for testing)
```bash
npm run seed
```
This creates 3 test users and 4 sample listings.

### 4. Start the dev server
```bash
npm run dev
```
Server runs at: http://localhost:5000

### 5. Health check
```
GET http://localhost:5000/api/health
```

---

## Postman setup

1. Open Postman
2. Click Import → select `SuperTaka.postman_collection.json`
3. In the collection, set the `base_url` variable to `http://localhost:5000`
4. Run **Register** first — the token auto-saves to `auth_token`
5. All other protected routes use the saved token automatically

---

## API Reference

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | - | Register with GPS location |
| POST | /api/auth/login | - | Login |
| GET | /api/auth/me | ✅ | Get my profile |
| PATCH | /api/auth/update-location | ✅ | Push new GPS coordinates |
| PATCH | /api/auth/update-profile | ✅ | Update profile info |

### Listings
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/listings | - | Browse (filter, search, geo) |
| GET | /api/listings/:id | - | Single listing |
| GET | /api/listings/my | ✅ | My listings |
| POST | /api/listings | ✅ | Create listing |
| PATCH | /api/listings/:id | ✅ | Update (owner only) |
| DELETE | /api/listings/:id | ✅ | Delete (owner only) |
| POST | /api/listings/classify-text | ✅ | AI classify from description |
| POST | /api/listings/classify-photo | ✅ | AI classify from photo |
| POST | /api/listings/:id/interest | ✅ | Express interest as buyer |

---

## Location strategy

The frontend should call `navigator.geolocation.getCurrentPosition()` when:
1. A user **registers** → send lat/lng in the register body
2. A user **posts a listing** → send lat/lng in the listing body
3. Optionally after login → PATCH /api/auth/update-location

The backend reverse-geocodes coordinates to county/town automatically using OpenCage.
This means users are visible in their real county with no dropdown needed.

**Why OpenCage instead of Google Maps?**
- Free tier (no credit card)
- Returns Kenyan county data cleanly
- 2,500 requests/day is enough for MVP
- Can upgrade to Google Maps/Mapbox later without changing the API surface

---

## Deploy to Railway

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Create project
railway init

# Deploy
railway up

# Set environment variables
railway variables set MONGODB_URI=... JWT_SECRET=... CLOUDINARY_CLOUD_NAME=...
```

Railway will detect it's a Node.js app and set the PORT automatically.

---

## Test credentials (after seeding)

| Email | Password | Role |
|-------|----------|------|
| joan@supertaka.co.ke | password123 | generator |
| kamau@recycle.co.ke | password123 | buyer |
| atieno@farm.co.ke | password123 | generator |

---

## File structure

```
supertaka-api/
├── src/
│   ├── config/
│   │   ├── db.js              # MongoDB connection
│   │   └── cloudinary.js      # Cloudinary + multer setup
│   ├── controllers/
│   │   ├── authController.js  # register, login, getMe, updateLocation
│   │   └── listingsController.js # CRUD + AI classify + interest
│   ├── middleware/
│   │   ├── auth.js            # JWT protect + role guard
│   │   └── errorHandler.js    # Global error + 404 handler
│   ├── models/
│   │   ├── User.js            # User schema with geo index
│   │   └── Listing.js         # Listing schema with 2dsphere index
│   ├── routes/
│   │   ├── auth.js
│   │   └── listings.js
│   ├── utils/
│   │   ├── jwt.js             # Token generate/verify
│   │   ├── geocoding.js       # OpenCage reverse/forward geocode
│   │   ├── aiClassifier.js    # Claude API waste classification
│   │   └── seed.js            # Test data seeder
│   └── server.js              # Entry point
├── SuperTaka.postman_collection.json
├── .env.example
└── package.json
```
