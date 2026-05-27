# AddaNear — Project Presentation & Explainer Script

This script is structured for a live project demonstration, video presentation, or technical review. It explains **what** the project does, **which** technologies are used, and **how** the components interact under the hood.

---

## 🎬 Part 1: The Hook & Core Concept
**[Visual Cue: Show the homepage with the dark glassmorphism layout and the "Explore nearby vibes" header.]**

* **Narrator (Spoken):**  
  > "Hello everyone. Today, I'm presenting **AddaNear**, a premium, community-driven discovery platform designed to connect people with local food hubs, hidden cafes, street legends, and lifestyle spots.
  > 
  > Finding a good local hangout shouldn't require digging through generic search results. AddaNear resolves this by focusing on local vibe discovery, utilizing real-time geolocation, interactive maps, and gamified food challenges."

---

## 📱 Part 2: Key Features (What It Does)
**[Visual Cue: Scroll through the list of places, toggle filters like "Nearby" and "Top rated".]**

* **Narrator (Spoken):**  
  > "Let's walk through what the application actually does:
  > 
  > 1. **Smart Discovery**: Users can search for cafes, food stalls, and dhabas. They can filter spots by ratings, budget friendliness, or categories.
  > 2. **Real-time Geolocation**: With a single click, the app requests the browser's coordinates and immediately calculates physical distances to each location.
  > 3. **Community Contributions**: Anyone can submit a hidden local spot. Submissions enter a pending validation queue until verified.
  > 4. **Social Reviews**: Users can rate and review spots, which dynamically updates their global rating.
  > 5. **Gamified Taste Hunts**: To drive local engagement, we created Taste Hunts. Users get a checklist of classic food checkpoints in their city. Once they visit them all, they unlock a digital badge on their profile."

---

## 💻 Part 3: The Architecture & Component Mappings
**[Visual Cue: Show a breakdown diagram of the tech stack or the code workspace structure.]**

* **Narrator (Spoken):**  
  > "Let's talk about the technical stack and which component is responsible for what:
  > 
  > * **The Frontend (Next.js 14 & Tailwind CSS)**: Next.js manages our user interfaces and handles dynamic page routing. Tailwind CSS provides the dark glassmorphism layout, and Framer Motion handles interactive animations.
  > * **Client-Side Auth (Supabase Auth)**: We use Supabase to register users, secure logins, and track session states.
  > * **The Backend (Node.js & Express)**: Express serves as our central API router. It handles places query filters, registers new spots, writes reviews, and manages taste hunt check-ins.
  > * **The Database (MongoDB & Mongoose)**: All profiles, reviews, check-ins, and places are stored in MongoDB. We use Mongoose schemas to structure the collections and perform calculations.
  > * **Maps & Geolocation Proxy (MapmyIndia / Mappls Web SDK)**: We integrate Mappls to render interactive map frames. On the backend, we proxy search queries directly to MapmyIndia API endpoints, filter for relevant categories, and normalize the data so it matches our local database schema."

---

## ⚙️ Part 4: Dynamic API Integrations & Fallbacks
**[Visual Cue: Click on a spot, open a review form, then show the profile with badges.]**

* **Narrator (Spoken):**  
  > "To understand how data flows:
  > 
  > * **Images** are handled by **Multer** on the server, which passes them directly to **Cloudinary** for scalable cloud storage.
  > * **Distances** are computed using the Haversine formula on both client and server to keep coordinate offsets accurate.
  > * **Robust Fallback Engine**: One of the architectural highlights is the built-in fallback system. If MongoDB, Supabase, or external API keys are offline or unconfigured, the app detects this instantly. It falls back to pre-seeded static data so that the frontend remains fully functional and testable at all times.
  > 
  > This is a complete, scalable, and responsive MVP designed for modern food discovery. Thank you."
