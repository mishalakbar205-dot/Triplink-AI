# TripLink AI: Master System Flow & Logic Documentation

This document contains the exact technical flow, feature set, and internal logic of the TripLink AI platform. Copy this text into Claude to generate your final project report.

---

## 🏢 1. Core Platform Architecture
**The "Voyager" Architecture**:
- **Frontend**: React.js with Tailwind CSS & Lucide icons.
- **Backend API**: Node.js & Express.
- **Primary Database**: MongoDB (Mongoose schemas).
- **AI Microservice**: Python-based scoring engine (Port 8000).
- **Communication Layer**: Socket.io for real-time chat events.

---

## 📍 2. Exact Page & Screen Inventory
1. **Public Landing**: Hero section, Features grid, and Call-to-Action.
2. **Auth Suite**:
   - Register (Step-by-step)
   - Login (Secure JWT)
   - OTP Verification (Session persistence)
   - Password Recovery (OTP-based)
3. **Onboarding Flow**:
   - **Interests Grid**: Users select 3+ categories (Nature, Food, etc.)
   - **Preferences**: Travel type (Family/Solo), Budget range, and Transportation choice.
4. **Home Dashboard**:
   - Live Weather (API integrated).
   - Dynamic Trending Slider: Auto-populates based on regional popularity.
5. **Discovery Hub**:
   - Predictive search bar (Photon API).
   - 4-Category Filtering (Historical, Food, Nature, Adventure).
   - "For You" Personalization view.
6. **AI Itinerary Planner**:
   - Setup: Dates, Travelers, and Budget.
   - **Emotion Reflection**: User selects current state (Happy, Sad, Tired).
   - Loading State: Animated AI "Thinking" screen.
7. **Itinerary Details**:
   - Day-by-Day scrollable list.
   - Interactive Map Tab (Leaflet).
   - Live Route Navigation (Step-by-step).
8. **Place Detail Hero**: Landmark images, full descriptions, and maps.
9. **Interactive Chat**: Real-time companion matching and direct messaging.
10. **Memory Diary**: Narrative editor with photo uploads and privacy locks.
11. **Comprehensive Profile**: User interest summary and trip history.

---

## 🛠️ 3. Step-by-Step Experience Flows

### **A. Onboarding Workflow**
1. User creates account -> Receives OTP via Email.
2. After verification, redirected to **Interests Page**.
3. User selects tags -> Data is saved to the `Preference` model.
4. User selects **Travel Style** (Solo/Family) and **Transport Preference** (Car, Bike, Public).
5. These weights are used as "Seeding" data for the AI recommendations.

### **B. Discovery Hub Logic**
- When a user searches for a city:
  1. The system checks the local `Place` collection.
  2. **Wait Logic**: If results < 15, the **Deep Discovery Service** triggers a real-time Google Places scrape.
  3. Results are then scored: **30% User Interest Match + 70% Global Popularity/Rating**.
  4. Final results are displayed with a "Match %" badge.

### **C. The AI Planner Logic (The Heart of the System)**
1. **Dynamic Generation**: Takes Budget + Emotion + Preferences.
2. **Geospatial Matching**: Specifically limits results to a **30km radius** to ensure travel is feasible within regional valleys.
3. **Anti-Fatigue Logic**: We use a **Category Decay penalty** (-15 pts per repeat). This ensures a balanced day (e.g., Morning: Nature, Afternoon: Food, Evening: Cultural).
4. **Emotion Mapping**:
   - **Sad/Anxious** -> Prioritizes peaceful Nature/Religious spots.
   - **Happy/Excited** -> Prioritizes Adventure/Entertainment.

---

## 💬 4. Engagement & Communication
- **Socket.io Chat**: Uses an Event-Driven architecture.
  - `joinChat`: Connects two users.
  - `sendMessage`: Broadcasts the message and saves to MongoDB.
  - **Live Notifications**: Users get alerts for new messages even in other parts of the app.
- **Multimedia Diary**: 
  - Allows linking memories to specific **Trip IDs**.
  - Photo Uploading: Handles raw image processing and storage.
  - Visibility: One-toggle switch between **Private** (Only me) and **Public** (Community feed).

---

## 🤖 [CLAUDE PROMPT]
**Copy and paste the entire content above this line into Claude, then add this final instruction:**

> "Using the detailed technical brief provided above, write a professional Academic/Technical Report for my final project, **TripLink AI**. 
> 
> **Instructions for the Report**:
> - Use a formal technical tone.
> - Include sections for **Proposed System**, **Technical Methodology**, **Detailed Feature Set**, and **Innovation** (highlight the Emotion-Aware Planning and Category Decay algorithm).
> - Make sure the 'Page-by-Page' breakdown is descriptive and highlights the Premium UI/UX.
> - Structure it so it is ready for a final project portfolio or university submission."
