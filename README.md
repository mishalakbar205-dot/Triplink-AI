# Triplink AI 🌍✈️

Triplink AI is a comprehensive, AI-powered travel planning and companion platform. It simplifies the travel experience by providing hyper-personalized recommendations, dynamic route planning, emotion-aware itineraries, and real-time social features. 

Whether you're looking for hidden gems in a new city or coordinating a group trip with verified travel companions, Triplink AI brings all your travel needs into one seamless, intuitive interface.

## 🌟 Comprehensive Feature Set

### 1. Intelligent Onboarding & Profiling
- **Secure Authentication:** JWT-based login with Email OTP verification.
- **Preference Engine:** Users select specific interests (Nature, Food, History), Travel Style (Solo, Family, Group), and Budget, which act as "seeding" weights for AI algorithms.

### 2. Dynamic Home Dashboard
- **Live Environment Data:** Auto-detects location and integrates live weather.
- **Trending Hub:** Dynamic slider auto-populates with trending, highly-rated places in the user's current region.

### 3. Emotion-Aware AI Itinerary Planner (Core Innovation)
- **Deep Discovery Service:** Real-time predictive search (Photon API) and place scraping.
- **Emotion Mapping:** Users input their current mood (Happy, Sad, Tired, Anxious), and the AI adjusts the itinerary (e.g., Sad -> prioritizes peaceful Nature; Excited -> prioritizes Adventure).
- **Anti-Fatigue Algorithm (Category Decay):** Ensures a balanced day by applying a penalty score to repetitive activities, creating diverse schedules (Morning: Nature, Afternoon: Food, Evening: Cultural).
- **Geospatial Matching:** Limits recommendations to a 30km radius to ensure travel feasibility within a single day.

### 4. Interactive Routing & Navigation
- **Live Maps:** Full interactive map views using React-Leaflet.
- **Multi-Modal Routing:** Generates step-by-step navigation routes (Car, Bus, Walking) and ranks them based on the user's mood and comfort level.
- **Place Detail Cards:** Includes image carousels, open hours, optimal visiting times, and rich descriptions.

### 5. Social & Travel Companions
- **AI Matchmaking:** Suggests potential travel companions visiting the same city on overlapping dates, matched by shared interests.
- **Real-Time Chat:** Event-driven architecture using Socket.io for instant messaging, companion requests, and live notifications.
- **Trust & Safety:** Verified email badges, user reporting/blocking, and a 5-star peer rating system.

### 6. Multimedia Memory Diary
- **Trip Journals:** Users can create post-trip narratives linked to specific Trip IDs.
- **Photo Uploads:** Seamless image processing and cloud storage via Cloudinary.
- **Privacy Controls:** One-toggle switch to keep diaries Private or share them to the Public Community Feed.
- **Companion Tagging:** Tag the friends you traveled with in your memory entries.

## 💻 Tech Stack

### Frontend Architecture ("Voyager")
- **Framework:** React.js (Vite)
- **Styling:** Tailwind CSS & Lucide Icons
- **Maps:** React-Leaflet
- **Real-Time:** Socket.io-client
- **Additional Tools:** React Router, Recharts, React Speech Recognition

### Backend API
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB (Mongoose Schemas)
- **Authentication:** JSON Web Tokens (JWT) & bcryptjs
- **Real-Time:** Socket.io
- **Media Storage:** Cloudinary & Multer
- **Emails:** Nodemailer

## 🚀 Getting Started

### Prerequisites
- Node.js installed on your machine
- MongoDB instance running

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/mishalakbar205-dot/Triplink-AI.git
   cd Triplink-AI
   ```

2. **Setup the Backend**
   ```bash
   cd triplink-ai-backend
   npm install
   # Create a .env file with your Mongo URI, JWT secret, Cloudinary keys, etc.
   npm run dev
   ```

3. **Setup the Frontend**
   ```bash
   cd ../triplink-ai-frontend
   npm install
   npm run dev
   ```

## 📂 Project Structure

This is a monorepo containing both the client and server codebases:
- `/triplink-ai-frontend` - The React Vite frontend application.
- `/triplink-ai-backend` - The Node/Express backend application.

## 🤝 Contributing
Contributions, issues, and feature requests are welcome!

---
*Developed by Mishal Akbar*
