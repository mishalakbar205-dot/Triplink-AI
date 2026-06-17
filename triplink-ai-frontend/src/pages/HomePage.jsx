import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sun, Cloud, CloudRain, Snowflake, MapPin, Star, ArrowRight, Sparkles, Plus, Compass } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import api from '../services/api';
import LocationModal from '../components/home/LocationModal';
import VibeStorybookModal from '../components/home/VibeStorybookModal';

const HomePage = () => {
  const [weather, setWeather] = useState(null);
  const [trendingPlaces, setTrendingPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentCity, setCurrentCity] = useState(localStorage.getItem('triplink_city') || 'Lahore');
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [startIndex, setStartIndex] = useState(0);
  const [selectedVibe, setSelectedVibe] = useState(null);
  const [isVibeModalOpen, setIsVibeModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if we already asked for location
    const locationPref = localStorage.getItem('triplink_location_pref');
    if (!locationPref) {
      setShowLocationModal(true);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData(currentCity);
  }, [currentCity]);

  const fetchDashboardData = async (city) => {
    // Don't call APIs if not authenticated
    const token = localStorage.getItem('triplink_token');
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      // Fetch weather
      const weatherRes = await api.get(`/weather?city=${city}`);
      if (weatherRes.data.success) {
        setWeather(weatherRes.data.data.weather);
      }

      // Fetch trending places
      const trendingRes = await api.get(`/weather/trending?city=${city}`);
      if (trendingRes.data.success) {
        setTrendingPlaces(trendingRes.data.data.places);
      }
    } catch (err) {
      console.error('Error fetching dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAllowLocation = () => {
    if (!navigator.geolocation) {
       toast.error("Geolocation is not supported by your browser");
       setShowLocationModal(false);
       localStorage.setItem('triplink_location_pref', 'denied');
       return;
    }

    navigator.geolocation.getCurrentPosition(async (position) => {
       const { latitude, longitude } = position.coords;
       try {
          // Reverse geocode using Photon (Komoot)
          const res = await axios.get(`https://photon.komoot.io/reverse?lon=${longitude}&lat=${latitude}`);
          const city = res.data.features?.[0]?.properties?.city || 
                       res.data.features?.[0]?.properties?.state || 
                       'Lahore';
          
          setCurrentCity(city);
          localStorage.setItem('triplink_city', city);
          localStorage.setItem('triplink_location_pref', 'granted');
          setShowLocationModal(false);
          toast.success(`Location detected: ${city}`);
       } catch (err) {
          console.error("Reverse geocoding failed", err);
          setShowLocationModal(false);
       }
    }, (err) => {
       console.error("Geolocation denied by user", err);
       setShowLocationModal(false);
       localStorage.setItem('triplink_location_pref', 'denied');
    });
  };

  const handleDenyLocation = () => {
     setShowLocationModal(false);
     localStorage.setItem('triplink_location_pref', 'denied');
  };

  const getWeatherIcon = (condition) => {
    const c = condition?.toLowerCase();
    if (c?.includes('sun') || c?.includes('clear')) return <Sun className="w-16 h-16 text-yellow-300" />;
    if (c?.includes('cloud')) return <Cloud className="w-16 h-16 text-white" />;
    if (c?.includes('rain')) return <CloudRain className="w-16 h-16 text-white" />;
    if (c?.includes('snow')) return <Snowflake className="w-16 h-16 text-white" />;
    return <Sun className="w-16 h-16 text-white" />;
  };

  const getImageUrl = (images) => {
    const img = images?.[0];
    if (!img) return 'https://placehold.co/600x400/1A56DB/white?text=TripLink+AI';
    // If relative proxy path, prepend backend URL
    if (img.startsWith('/api/')) return `http://localhost:5000${img}`;
    return img;
  };

  return (
    <div className="flex flex-col gap-10">
      
      {showLocationModal && (
        <LocationModal 
          onAllow={handleAllowLocation} 
          onDeny={handleDenyLocation} 
        />
      )}

      {/* 1. WEATHER CARD */}
      <div className="bg-gradient-to-br from-[#1A56DB] to-[#3B82F6] rounded-[32px] p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-center relative overflow-hidden">
         {/* Decorative Blur */}
         <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
         
         <div className="flex flex-col gap-3 relative z-10">
            <div className="flex items-center gap-2">
               <MapPin className="w-5 h-5 opacity-80" />
               <span className="text-lg font-medium opacity-90">{weather?.city || currentCity}, Pakistan</span>
            </div>
            <h1 className="text-[44px] font-bold leading-tight">
               {weather ? `${weather.condition} Today` : 'Loading Weather...'}
            </h1>
            <p className="max-w-md text-blue-100 text-lg">
               Explore the city with precision. Plan your upcoming adventure guided by real-time climate insights.
            </p>
         </div>

         <div className="flex items-center gap-10 mt-8 md:mt-0 relative z-10 bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20 shadow-inner">
            <div className="flex flex-col items-center">
               {getWeatherIcon(weather?.condition)}
               <span className="font-bold mt-2 uppercase tracking-widest text-sm opacity-90">{weather?.condition || 'Clear'}</span>
            </div>
            <div className="flex flex-col">
               <span className="text-6xl font-bold leading-none">{weather?.temperature || '--'}°C</span>
               <span className="text-sm font-semibold opacity-70 mt-1 uppercase tracking-wider">Humidity {weather?.humidity || '0'}%</span>
            </div>
         </div>
      </div>

      {/* 2. TRENDING SECTION */}
      <div className="flex flex-col gap-6">
         <div className="flex justify-between items-end">
            <div>
               <h2 className="text-[28px] font-bold text-text-dark leading-tight flex items-center gap-3">
                 Trending Places Near You
                 <div className="bg-red-50 p-1.5 rounded-lg"><Sparkles className="w-5 h-5 text-red-500" /></div>
               </h2>
               <p className="text-text-medium mt-1">Discover what's hot and currently high-rated by the community.</p>
            </div>
            <div className="flex gap-2">
               <button 
                 onClick={() => setStartIndex(Math.max(0, startIndex - 1))}
                 disabled={startIndex === 0}
                 className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:border-primary transition-all shadow-sm disabled:opacity-50 disabled:hover:border-gray-200"
               >
                 <ArrowRight className="w-5 h-5 rotate-180" />
               </button>
               <button 
                 onClick={() => setStartIndex(Math.min(trendingPlaces.length - 3, startIndex + 1))}
                 disabled={startIndex + 3 >= trendingPlaces.length}
                 className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:border-primary transition-all shadow-sm disabled:opacity-50 disabled:hover:border-gray-200"
               >
                 <ArrowRight className="w-5 h-5" />
               </button>
            </div>
         </div>

         {loading ? (
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             {[1,2,3].map(i => (
               <div key={i} className="bg-white rounded-3xl h-80 animate-pulse border border-gray-100"></div>
             ))}
           </div>
         ) : (
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {trendingPlaces.slice(startIndex, startIndex + 3).map((place) => (
                 <div key={place._id} className="bg-card-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden group hover:shadow-lg transition-all flex flex-col">
                    <div className="h-48 w-full relative">
                       <img 
                         src={getImageUrl(place.images)} 
                         className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                         alt={place.name} 
                       />
                       <span className="absolute top-4 left-4 bg-primary text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-lg">
                          {place.category}
                       </span>
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                       <div className="flex justify-between items-start mb-2">
                          <h3 className="font-bold text-lg text-text-dark line-clamp-1">{place.name}</h3>
                          <div className="flex items-center gap-1 font-bold text-sm text-text-dark">
                             <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" /> {place.rating?.toFixed(1) || '4.0'}
                          </div>
                       </div>
                       <div className="flex items-center gap-1.5 text-text-light text-sm mb-4">
                          <MapPin className="w-3.5 h-3.5" />
                          <span>{place.city}, Pakistan</span>
                       </div>
                       <button onClick={() => navigate(`/place/${place._id}`)} className="mt-auto w-full py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold text-text-dark hover:bg-gray-100 transition-colors">
                          View Details
                       </button>
                    </div>
                 </div>
              ))}
           </div>
         )}
      </div>

      {/* 3. DISCOVER YOUR VIBE (OPTION 1) */}
      <div className="flex flex-col gap-8">
          <div>
              <h2 className="text-[28px] font-bold text-text-dark leading-tight flex items-center gap-3">
                Discover Your Next Vibe
                <div className="bg-primary/10 p-1.5 rounded-lg"><Compass className="w-5 h-5 text-primary" /></div>
              </h2>
              <p className="text-text-medium mt-1">Immersive experiences tailored to your emotional state.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[400px]">
              {/* VIBE 1: NATURE */}
              <button 
                onClick={() => { setSelectedVibe('nature'); setIsVibeModalOpen(true); }}
                className="group relative rounded-[40px] overflow-hidden flex flex-col justify-end p-8 transition-all duration-700 hover:shadow-2xl hover:shadow-primary/20 bg-gray-100"
              >
                  <img 
                    src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80" 
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" 
                    alt="" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                  
                  <div className="relative z-10 flex flex-col gap-2 transform transition-transform duration-500 group-hover:-translate-y-2 text-left">
                      <span className="bg-white/20 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full w-fit border border-white/20">Quiet Escape</span>
                      <h3 className="text-2xl font-bold text-white tracking-tight text-left">Mountain Serenity</h3>
                      <p className="text-white/70 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-500 h-0 group-hover:h-auto overflow-hidden text-left">Find peace in the crystal lakes and snow peaks of Skardu.</p>
                  </div>
                  
                  <div className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all duration-500 transform group-hover:rotate-45">
                      <ArrowRight className="w-5 h-5" />
                  </div>
              </button>

              {/* VIBE 2: HERITAGE */}
              <button 
                onClick={() => { setSelectedVibe('heritage'); setIsVibeModalOpen(true); }}
                className="group relative rounded-[40px] overflow-hidden flex flex-col justify-end p-8 transition-all duration-700 hover:shadow-2xl hover:shadow-primary/20 bg-gray-100"
              >
                  <img 
                    src="https://images.pexels.com/photos/2087391/pexels-photo-2087391.jpeg?auto=compress&cs=tinysrgb&w=800" 
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" 
                    alt="Heritage" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                  
                  <div className="relative z-10 flex flex-col gap-2 transform transition-transform duration-500 group-hover:-translate-y-2 text-left">
                      <span className="bg-white/20 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full w-fit border border-white/20">Heritage Trail</span>
                      <h3 className="text-2xl font-bold text-white tracking-tight text-left">Chronicles of Soul</h3>
                      <p className="text-white/70 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-500 h-0 group-hover:h-auto overflow-hidden text-left">Walk through the majestic Mughal history in the heart of Lahore.</p>
                  </div>

                  <div className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all duration-500 transform group-hover:rotate-45">
                      <ArrowRight className="w-5 h-5" />
                  </div>
              </button>

              {/* VIBE 3: ADVENTURE */}
              <button 
                onClick={() => { setSelectedVibe('adventure'); setIsVibeModalOpen(true); }}
                className="group relative rounded-[40px] overflow-hidden flex flex-col justify-end p-8 transition-all duration-700 hover:shadow-2xl hover:shadow-primary/20 bg-gray-100"
              >
                  <img 
                    src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80" 
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" 
                    alt="" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                  
                  <div className="relative z-10 flex flex-col gap-2 transform transition-transform duration-500 group-hover:-translate-y-2 text-left">
                      <span className="bg-white/20 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full w-fit border border-white/20">Adventure Peak</span>
                      <h3 className="text-2xl font-bold text-white tracking-tight text-left">Epic Exploration</h3>
                      <p className="text-white/70 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-500 h-0 group-hover:h-auto overflow-hidden text-left">Scale the jagged peaks and cross the suspension bridges of Hunza.</p>
                  </div>

                  <div className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all duration-500 transform group-hover:rotate-45">
                      <ArrowRight className="w-5 h-5" />
                  </div>
              </button>
          </div>
      </div>

      <div className="h-10"></div> {/* Spacer for better scroll experience */}

      {/* Floating Action Button */}
      <button 
        onClick={() => navigate('/planner')}
        className="fixed bottom-10 right-10 w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-2xl hover:bg-blue-700 transition-all transform hover:-translate-y-1 z-40"
      >
        <Plus className="w-8 h-8" />
      </button>

      {/* Vibe Storybook Modal */}
      {isVibeModalOpen && (
        <VibeStorybookModal 
          vibeType={selectedVibe} 
          onClose={() => setIsVibeModalOpen(false)} 
        />
      )}

    </div>
  );
};

export default HomePage;
