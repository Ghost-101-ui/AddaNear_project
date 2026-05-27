# AddaNear 📍

AddaNear is a premium, community-driven discovery web application for nearby food joints, cafes, street food gems, and lifestyle hangouts. Designed around a sleek, high-end dark glassmorphism layout, AddaNear offers location-aware discovery, gamified local "Taste Hunts" with badging, and user reviews. It runs on a monorepo workspace structure integrating a Next.js 14 frontend and an Express/Mongoose backend API.

---

## 🛠️ Technology Stack

AddaNear is built with a modern full-stack JavaScript architecture using npm workspaces.

### Frontend
* **Framework**: [Next.js 14](https://nextjs.org/) (App Router structure with dynamic layouts and React 18 under the hood).
* **Styling**: [Tailwind CSS v3](https://tailwindcss.com/) with vanilla CSS custom design tokens (dark-theme palette: `charcoal`, `cream`, `ember`, `honey`).
* **Animations**: [Framer Motion](https://www.framer.com/motion/) for smooth visual entrance transitions and interactions.
* **Icons & Toast**: [React Icons](https://react-icons.github.io/react-icons/) (Feather Icons pack) and [React Hot Toast](https://react-hot-toast.com/) for interactive notification triggers.
* **HTTP Client**: [Axios](https://axios-http.com/) for API requests with clean configurations and automatic fallback resolution.
* **Authentication**: [Supabase Auth](https://supabase.com/docs/guides/auth) (`@supabase/supabase-js`) for secure login, signup, and profile synchronization.

### Backend & Database
* **Runtime & Framework**: [Node.js](https://nodejs.org/) using modern **ES Modules** (`"type": "module"`) with [Express.js](https://expressjs.com/) for routing.
* **Database**: [MongoDB Atlas](https://www.mongodb.com/atlas/database) managed via [Mongoose ODM](https://mongoosejs.com/) for places, reviews, users, and progress tracking.
* **File Uploads**: [Multer](https://github.com/expressjs/multer) middleware for handling multipart/form-data.
* **Image Hosting**: [Cloudinary](https://cloudinary.com/) SDK to store high-resolution place images.
* **Utilities**: [Dotenv](https://github.com/motdotla/dotenv) for environment variables and [CORS](https://github.com/expressjs/cors) configuration.

### Services & APIs
* **Maps**: [MapmyIndia (Mappls) Web SDK v3.0 & Plugins](https://mappls.com/) for interactive maps, location search, and pin layer visualizations.
* **Directions**: Deep links redirecting users to live routes on Mappls.

---

## 📂 Project Architecture

The codebase leverages `npm workspaces` to combine the client and server within a single repository:

```text
AddaNear/
├── package.json               # Root monorepo config & workspace scripts
├── backend/                   # Node.js/Express Server
│   ├── src/
│   │   ├── config/            # DB connection details
│   │   ├── data/              # Mock & seed files
│   │   ├── middleware/        # Upload & request parsing
│   │   ├── models/            # Mongoose Schema definitions
│   │   ├── routes/            # Express endpoint groups
│   │   └── server.js          # API starting point
│   ├── .env.example
│   └── package.json
└── frontend/                  # Next.js Client
    ├── app/                   # App Router pages (Explore, Add Place, Profiles)
    ├── components/            # Shared UI elements (Navbar, Cards, Map, Skeletons)
    ├── lib/                   # API clients, demo datasets, & Supabase hooks
    ├── public/                # Static assets
    ├── .env.example
    ├── next.config.mjs
    ├── tailwind.config.js
    └── package.json
```

---

## ✨ Key Features

1. **Location-Aware Discovery & Sorting**:
   Uses the Web Geolocation API to find user coordinates. It automatically sorts places by physical distance (calculated using the Haversine formula on both client and server) and filters them dynamically.
2. **MapmyIndia (Mappls) Maps integration**:
   Integrates dynamic web map script loading. Places are plotted using MapmyIndia `eLoc` or standard latitude/longitude pins.
3. **Mappls API Proxy Search**:
   Proxies search requests through the Node.js backend directly to MapmyIndia API endpoints using food/beverage search terms, caching and normalising responses for maximum performance.
4. **Community Submissions**:
   Allows members to submit hidden spots. Newly added places enter the queue with a status of `Pending` (`verified: false`) until approved by administrators.
5. **Gamified Taste Hunts**:
   Tracks specific culinary challenge checkpoints for a city (e.g., Vadodara). Visiting check-in spots updates user progress logs. Upon reaching 100%, a custom badge (`TasteHunter - [City]`) is unlocked and pinned to the user's public profile.
6. **Robust Fallback Engine (Zero-Config Development)**:
   If MongoDB, Supabase, or external API keys are missing or offline, the app automatically switches to built-in local fallback data. This ensures developers can run, test, and preview the full UX immediately without configuration headaches.

---

## ⚙️ Getting Started

### 1. Installation
Install dependencies across all workspaces simultaneously from the root directory:
```bash
npm run install:all
```

### 2. Configure Environment Files
Copy the template configuration files in each workspace:

**For the Backend:**
```bash
copy backend\.env.example backend\.env
```
Fill in the following variables:
* `PORT`: Server port (defaults to `5000`)
* `MONGODB_URI`: Connection string to MongoDB Atlas
* `CLIENT_URL`: URL of the Next.js client (defaults to `http://localhost:3000`)
* `MAPPLS_API_KEY`: MapmyIndia developer access token
* `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Credentials for image upload storage

**For the Frontend:**
```bash
copy frontend\.env.example frontend\.env.local
```
Fill in the following variables:
* `NEXT_PUBLIC_API_URL`: Backend endpoint (defaults to `http://localhost:5000/api`)
* `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase project credentials for authentication
* `NEXT_PUBLIC_MAPPLS_API_KEY`: Client-facing MapmyIndia SDK key

### 3. Run Development Servers
Launch both the Next.js frontend and Express backend concurrently with one command from the root:
```bash
npm run dev
```
* **Frontend**: `http://localhost:3000`
* **Backend**: `http://localhost:5000`

---

## 🔌 API Endpoints Reference

### Places
* `GET /api/places` - Retrieves food places. Supports filtering by `city`, `category`, `tags`, `trending`, and text-based searches.
* `GET /api/places/nearby` - Fetches places matching coordinates within a specified radius.
* `GET /api/places/mappls-nearby` - Proxies MapmyIndia search API, querying food/cafe keywords near coordinates.
* `GET /api/places/:id` - Fetches single place details.
* `POST /api/places` - Submits a new place (default is unverified).
* `GET /api/places/:id/reviews` - Returns community reviews.
* `POST /api/places/:id/reviews` - Adds a new rating/review, recalculating and updating the place's average rating.

### Users & Authentication
* `POST /api/users/sync` - Synces Supabase authenticated profiles with MongoDB records.
* `PATCH /api/users/:id` - Updates specific user info.
* `PATCH /api/users/supabase/:supabaseId` - Updates user profile matching Supabase user identifiers.

### Taste Hunt & Progress
* `GET /api/taste-hunt/:userId/:city` - Retrieves user challenge check-ins, percentage progress, and badge lock status.
* `POST /api/taste-hunt/:userId/:city/visit` - Registers a visit to a food checkpoint. Unlocks a profile badge if completion reaches 100%.

### Uploads
* `POST /api/uploads` - Submits media files to Cloudinary.

---

## 📄 License
This project is open-source and available under the MIT License.
