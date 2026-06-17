// route.controller.js
// Handles GET /api/v1/routes
// Migrated from ORS (OpenRouteService) → Google Maps (May 2025)

const { getMultimodalRoutes } = require('../services/googleMaps.service');
const { sendSuccess, sendError } = require('../utils/response.util');

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/v1/routes?originLat=X&originLon=Y&destLat=A&destLon=B&mood=excited
// Returns Car, Walk, Transit, and Ride-Share options ranked by mood.
// ─────────────────────────────────────────────────────────────────────────────
const getRoutes = async (req, res) => {
    try {
        const { originLat, originLon, destLat, destLon, mood } = req.query;

        if (!originLat || !originLon || !destLat || !destLon) {
            return sendError(res, 400, 'All four coordinates (originLat, originLon, destLat, destLon) are required.');
        }

        const oLat = parseFloat(originLat);
        const oLon = parseFloat(originLon);
        const dLat = parseFloat(destLat);
        const dLon = parseFloat(destLon);
        const emotion = mood || 'neutral';

        // Fetch all four transport modes from Google Maps (+ algorithmic ride-share)
        const rankedRoutes = await getMultimodalRoutes(oLat, oLon, dLat, dLon, emotion);

        return sendSuccess(res, 200, 'Routes fetched successfully.', {
            originCoords: { lat: oLat, lon: oLon },
            destCoords:   { lat: dLat, lon: dLon },
            emotion,
            totalRoutes:  rankedRoutes.length,
            routes:       rankedRoutes
        });

    } catch (error) {
        console.error('❌ Get routes error:', error.message);
        return sendError(res, 500, 'Server error while fetching routes.');
    }
};

const redirectInDrive = async (req, res) => {
    try {
        const { lat, lon, dlat, dlon } = req.query;
        const deepLink = `indrive://?action=request&pickup_lat=${lat}&pickup_lon=${lon}&dropoff_lat=${dlat}&dropoff_lon=${dlon}`;

        // Return a professional auto-redirecting page
        res.send(`
            <!DOCTYPE html>
            <html>
                <head>
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>TripLink - Opening InDrive</title>
                    <style>
                        body { 
                            display:flex; flex-direction:column; align-items:center; justify-content:center; 
                            height:100vh; margin: 0;
                            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; 
                            background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%);
                            color: white; overflow: hidden;
                        }
                        .card {
                            background: rgba(255, 255, 255, 0.1);
                            backdrop-filter: blur(12px);
                            border: 1px solid rgba(255, 255, 255, 0.2);
                            padding: 40px 30px;
                            border-radius: 32px;
                            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
                            width: 85%; max-width: 340px;
                            display: flex; flex-direction: column; align-items: center;
                            animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1);
                        }
                        @keyframes slideUp { from { transform: translateY(30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
                        .icon-box {
                            width: 72px; height: 72px; background: white; border-radius: 20px;
                            display: flex; align-items: center; justify-content: center;
                            margin-bottom: 24px; box-shadow: 0 10px 20px rgba(0,0,0,0.2);
                        }
                        .icon-box svg { width: 40px; height: 40px; color: #1e3a8a; }
                        h2 { margin: 0 0 12px 0; font-size: 24px; font-weight: 800; }
                        p { margin: 0 0 32px 0; font-size: 14px; opacity: 0.8; line-height: 1.5; }
                        .btn { 
                            background: white; color: #1e3a8a; 
                            padding: 16px 40px; border-radius: 16px; 
                            text-decoration: none; font-weight: 700; font-size: 16px; 
                            transition: all 0.2s ease; width: 100%; box-sizing: border-box;
                            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                        }
                        .btn:active { transform: scale(0.96); opacity: 0.9; }
                        .loader {
                            margin-top: 40px; width: 100%; height: 4px; 
                            background: rgba(255,255,255,0.1); border-radius: 2px; overflow: hidden;
                        }
                        .progress {
                            height: 100%; background: white; width: 0%;
                            animation: progress 3s linear forwards;
                        }
                        @keyframes progress { from { width: 0%; } to { width: 100%; } }
                    </style>
                </head>
                <body>
                    <div class="card">
                        <div class="icon-box">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5"></path><path d="M13 19h8"></path><path d="M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5Z"></path><circle cx="7" cy="10" r="1"></circle><circle cx="16" cy="18" r="2"></circle><circle cx="21" cy="18" r="2"></circle></svg>
                        </div>
                        <h2>TripLink AI</h2>
                        <p>Connecting to InDrive...<br>Confirm your ride in the app</p>
                        
                        <a href="${deepLink}" class="btn">Open InDrive Now</a>
                        
                        <div class="loader">
                            <div class="progress"></div>
                        </div>
                    </div>

                    <script>
                        const deepLink = "${deepLink}";
                        const playStoreUrl = "https://play.google.com/store/apps/details?id=com.allset.indriver";
                        const appStoreUrl = "https://apps.apple.com/app/indrive-better-than-a-taxi/id1605374431";

                        window.location.href = deepLink;

                        const start = Date.now();
                        setTimeout(() => {
                            if (Date.now() - start < 3500) {
                                const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
                                window.location.href = isIOS ? appStoreUrl : playStoreUrl;
                            }
                        }, 3000);
                    </script>
                </body>
            </html>
        `);
    } catch (error) {
        res.status(500).send('Redirection failed');
    }
};

module.exports = { getRoutes, redirectInDrive };
