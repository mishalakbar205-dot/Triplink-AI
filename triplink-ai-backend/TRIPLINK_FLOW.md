Complete TripLink AI — Full App Flow                                                                                                                                                                                  USER OPENS APP
      ↓
SPLASH SCREEN
(TripLink AI logo shows 2-3 seconds)
      ↓
Is user already logged in?
      ↓
   ┌──────────────────┐
   │                  │
  YES                 NO
   │                  │
   ▼                  ▼
HOME SCREEN      WELCOME SCREEN
(skip to home)   → [Get Started]
                 → [Login]
                      ↓
                 REGISTER SCREEN
                 → Full name
                 → Email
                 → Password
                 → [Register]
                      ↓
                 OTP VERIFICATION SCREEN
                 → "Enter 6 digit code
                    sent to your email"
                 → OTP input boxes
                 → [Verify]
                 → [Resend OTP]
                      ↓
                 OTP CORRECT?
                 ↓          ↓
                YES          NO
                 ↓          ↓
            ONBOARDING   "Invalid OTP
                          Try again"                                                                                                                                                                                                         2. Onboarding Flow                                                                                                                                                                                                              ONBOARDING SCREEN 1
"What are your interests?"
Select all that apply:

🌿 Nature      🍕 Food
🏔️ Adventure   🏛️ Culture
🛍️ Shopping    🌙 Nightlife
🕌 Religious   📸 Photography

[Next →]
      ↓
ONBOARDING SCREEN 2
"Your Travel Preferences"

Budget Type:
○ Normal (budget friendly)
○ Mid Range
○ Luxury

Travel Type:
○ Solo
○ Couple
○ Family
○ Group

Transport Preference:
○ Public Transport
○ Private Car
○ Any

[Finish Setup →]
      ↓
Preferences saved to MongoDB ✅
      ↓
HOME SCREEN                                                                                                                                      
3. Home Screen                                                                                                                                                                                                                            HOME SCREEN LOADS
      ↓
Location permission popup:
"Allow TripLink AI to access
 your location to show weather
 and trending places near you"
[Allow]        [Don't Allow]
      ↓
   ┌──────────────────┐
   │                  │
ALLOWED          DENIED
   │                  │
   ▼                  ▼
Auto detect      Show manual
city             city search
   │                  │
   └────────┬─────────┘
            ↓
HOME SCREEN DISPLAYS:

📍 Lahore, Pakistan
🌤️ 22°C | Sunny

🔥 Trending Places Near You:
├── Lahore Fort ⭐4.8
├── Badshahi Mosque ⭐4.9
└── Food Street ⭐4.6

🔍 [Search a city to plan your trip...]

BOTTOM NAVIGATION:
🏠 Home | 🗺️ Trips | 👥 Companions | 📔 Diary | 👤 Profile                                                                                                                                    

4. Trip Planning Flow
USER TAPS SEARCH BAR
      ↓
SEARCH SCREEN
→ User types city name
→ Autocomplete shows matching cities:

🔍 "Lah"
─────────────────
📍 Lahore, Punjab
─────────────────

User taps "Lahore"
      ↓
TRIP SETUP SCREEN
"Plan your Lahore trip"

Travel Dates:
From: [Select Date]
To:   [Select Date]

Number of People: [1-10]

Budget: [Enter amount in PKR]
        (optional)

[Next →]
      ↓
EMOTION INPUT SCREEN
"How are you feeling about
 this trip?"

Type anything:
[I am so excited to explore!]

OR select mood:
😊 Happy    😴 Tired
😎 Excited  😔 Sad
😰 Anxious  😐 Neutral

[Generate My Trip Plan →]
      ↓
LOADING SCREEN
✈️ "Generating your personalized
    trip plan for Lahore..."
(2-3 seconds)
      ↓
ITINERARY SCREEN


5. Itinerary Screen
ITINERARY SCREEN

MY LAHORE TRIP 🗺️
March 10-12 | 2 People | PKR 15,000
Mood: Excited 😎 | Sunny 🌤️
─────────────────────────────────

DAY 1 — March 10
─────────────────────────────────
🌅 Morning (9:00 AM)
   Lahore Fort
   ⭐4.8 | 🎟️ PKR 500 | ⏱️ 2 hrs
   "Matches your interest in history"
   [View Details]

🌞 Afternoon (1:00 PM)
   Food Street
   ⭐4.6 | 🎟️ Free | ⏱️ 1.5 hrs
   "Perfect for food lovers"
   [View Details]

🌆 Evening (5:00 PM)
   Badshahi Mosque
   ⭐4.9 | 🎟️ Free | ⏱️ 1 hr
   "Beautiful at sunset"
   [View Details]

─────────────────────────────────
DAY 2 — March 11
─────────────────────────────────
🌅 Morning (9:00 AM)
   Shalimar Gardens
   ...

─────────────────────────────────
DAY 3 — March 12
─────────────────────────────────
   ...

─────────────────────────────────
─────────────────────────────────
👥 TRAVEL COMPANIONS
People also visiting Lahore
around your dates:

[Sara Ahmed]      [Usman Ali]
food, culture     history, nature
⭐4.8 verified    ⭐4.5 verified
[Connect]         [Connect]

[See All Matches →]
─────────────────────────────────

6. Place Detail Flow
USER TAPS [View Details] on any place
      ↓
PLACE DETAIL SCREEN

📸 [Place Photos Carousel]

Lahore Fort
📍 Walled City, Lahore
⭐ 4.8 (2,450 reviews)


⏰ Open: 8AM - 6PM
🌤️ Best Time: Morning
⏱️ Suggested Stay: 2 hours

📝 Description:
"UNESCO World Heritage Site.
 Magnificent Mughal era fort..."

📍 [View on Map]

[🗺️ Get Route]     [💾 Save to Diary]
      ↓
USER TAPS [Get Route]
      ↓
ROUTE SCREEN

7. Route Screen
ROUTE SCREEN

📍 From: Your Current Location
📍 To: Lahore Fort

Mood: Excited 😎
Weather: Sunny 🌤️

RECOMMENDED ROUTES:
(ranked by your mood)

1. 🚗 Car
   ⏱️ 15 min
   Comfort: ⭐⭐⭐⭐⭐

2. 🚌 Bus
   ⏱️ 30 min
   Comfort: ⭐⭐⭐⭐

3. 🚶 Walking
   ⏱️ 45 min
   Comfort: ⭐⭐⭐

[📍 View on Google Maps]

8. Companion Flow
USER TAPS [Connect] on companion card
      ↓
COMPANION PROFILE SCREEN

[Profile Photo]
Sara Ahmed, 23
📍 Lahore (local)
✅ Email Verified

Interests:
🍕 Food  🏛️ Culture  🌿 Nature

Travel Style: Mid Range
Transport: Any

⭐ 4.8 rating
"Great travel companion,
 very punctual!" — Ahmed K.

[Send Request]    [Back]
      ↓
USER TAPS [Send Request]
      ↓
"Request sent to Sara Ahmed ✅"
      ↓
Sara gets notification:
"Ali wants to be your
 travel companion in Lahore
 March 10-12"
      ↓
Sara opens notification
      ↓
Sara sees Ali's profile
[Accept]        [Reject]
      ↓
   ┌────────────────┐
   │                │
ACCEPTED ✅    REJECTED ❌
   │                │
   ▼                ▼
CHAT SCREEN     "Request
opens           declined"
   │
   ▼
CHAT SCREEN

Ali ←→ Sara
─────────────────────
"Hey! Excited about
 the Lahore trip 😊"

"Me too! Want to visit
 Lahore Fort together?"

"Sure! Let's meet at
 9AM at the entrance"
─────────────────────
[Type message...]  [Send]

⋮ (three dots menu)
→ Block User
→ Report User

10. Diary Flow

DIARY SCREEN
(also accessible from bottom nav)

[+ New Diary Entry]
      ↓
CREATE DIARY ENTRY

Trip: Lahore | March 10-12

📸 [Add Photos]

Title: "Amazing Lahore Trip!"

Places Visited:
✅ Lahore Fort
✅ Food Street
✅ Badshahi Mosque

Notes:
"Best trip ever! The food
 at Food Street was incredible..."

Tag Companion:
👤 Sara Ahmed

Mood: 😎 Excited

Visibility:
○ Private (only me)
○ Public (everyone)

[Save Diary Entry ✅]
      ↓
DIARY ENTRY SAVED
Appears in Diary tab

11. Profile Tab
PROFILE SCREEN

[Profile Photo]
Ali Ahmed
ali@gmail.com
📍 Lahore

STATS:
🗺️ 3 Trips    👥 2 Companions
📔 5 Diaries  ⭐ 4.8 Rating

MY INTERESTS:
🍕 Food  🏛️ History  🌿 Nature

TRAVEL PREFERENCES:
Budget: Mid Range
Style: Solo / Group
Transport: Any

[Edit Profile]
[Edit Preferences]
[Change Password]
[Logout]

Complete Flow Summary
SPLASH SCREEN
      ↓
WELCOME SCREEN
      ↓
REGISTER → OTP → LOGIN
      ↓
ONBOARDING (interests + preferences)
      ↓
HOME (weather + trending + search)
      ↓
SEARCH CITY
      ↓
TRIP SETUP (dates + people + budget)
      ↓
EMOTION INPUT
      ↓
LOADING
      ↓
ITINERARY (day by day plan)
      ↓
   ┌──────────────────────┐
   │                      │
PLACE DETAIL         COMPANION
   │                 PROFILE
   │                      │
ROUTE SCREEN         SEND REQUEST
   │                      │
   │                 ACCEPTED
   │                      │
   │                 CHAT SCREEN
   └──────────┬───────────┘
              ↓
           DIARY
              ↓
         RATE COMPANION