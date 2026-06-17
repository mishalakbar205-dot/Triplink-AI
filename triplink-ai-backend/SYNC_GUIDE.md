# TripLink AI Backend - Synchronization Guide

I have updated the backend to use the **Unsplash API** for high-quality place images, replacing the unreliable Wikimedia API. Follow these steps to sync your local environment.

## 1. Environment Variables (.env)
You must updated your `.env` file with the following keys. Without these, the recommendation engine will fail to fetch images.

```env
# Unsplash API (for high-quality place images)
UNSPLASH_ACCESS_KEY=yvDeMRrGaZKBvHWHhenHfY3Hn0XyTJ5gohJO0JTkw04
UNSPLASH_SECRET_KEY=9xknWQeDkL0HpdQAHcmQLNrnRJ_0Gf4ue8kB2iSOH_o
```

## 2. Dependency Check
I used the `axios` library which is already in our project. You do NOT need to install new npm packages.

## 3. Major Changes
- **New Service:** `src/services/unsplash.service.js` handles all image logic.
- **Obsolete Service:** `src/services/wiki.service.js` has been removed.
- **Controller Update:** `src/controllers/recommendation.controller.js` now calls Unsplash for every new place discovery via Overpass.

## 4. How to Verify
1. Start the server: `npm run dev`
2. Search for a new city in the Discover page (e.g., "Swat" or "Skardu").
3. Check the backend console. You should see `🔎 Not enough places for Swat... Smart Search started`.
4. Verify the frontend results show professional photography instead of broken icons.

---
*Note: If you have already fetched a city before, the old images might still be in your MongoDB. To see Unsplash in action, try searching for a city you haven't planned a trip for yet!*
