import { useState, useEffect } from 'react';
import { Search, MapPin, Star, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { getPlaceImage } from '../utils/image.util';

const DiscoverPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [cityResults, setCityResults] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loadingCity, setLoadingCity] = useState(false);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [selectedCity, setSelectedCity] = useState('');
  const [activeCategory, setActiveCategory] = useState(null);

  // Default to Lahore initially just to populate screen if desired, 
  // but let's wait for user input per actual product flow.
  useEffect(() => {
    // Initial fetch to make the design pop
    selectCity('Lahore');
  }, []);

  // Debounced Search logic hitting the API
  useEffect(() => {
    if (searchQuery.length < 3) {
      setCityResults([]);
      return;
    }
    const fetchCities = async () => {
      setLoadingCity(true);
      try {
        const res = await api.get(`/recommendations/search?q=${searchQuery}`);
        setCityResults(res.data.data.cities || []);
      } catch (err) {
        // silently fail autocomplete
        setCityResults([]);
      } finally {
        setLoadingCity(false);
      }
    };
    const timeoutId = setTimeout(fetchCities, 500);
    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  const selectCity = async (cityName) => {
    setSearchQuery(cityName);
    setSelectedCity(cityName);
    setCityResults([]);
    // Reset category when picking a new city
    setActiveCategory(null);
    fetchRecommendations(cityName, null);
  };

  const fetchRecommendations = async (cityName, category = null) => {
    setLoadingRecs(true);
    try {
      const url = category 
        ? `/recommendations?city=${cityName}&category=${category}`
        : `/recommendations?city=${cityName}`;
      const res = await api.get(url);
      setRecommendations(res.data.data.recommendations || []);
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to fetch places for ${cityName}`);
      setRecommendations([]);
    } finally {
      setLoadingRecs(false);
    }
  };

  return (
    <div className="flex flex-col gap-10">
      {/* Hero Search Section */}
      <div className="relative bg-primary rounded-3xl overflow-hidden p-12 text-center shadow-lg">
         {/* Subtle background pattern overlay */}
         <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1549488344-c7fe0238e8ec?q=80&w=1000&auto=format&fit=crop')] opacity-10 bg-cover bg-center"></div>
         
         <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center">
            <h1 className="text-4xl md:text-[44px] font-bold text-white mb-4 leading-tight">Where to next?</h1>
            <p className="text-blue-100 text-lg mb-8">Discover top-rated destinations personalized to your unique taste.</p>
            
            <div className="w-full relative">
               <div className="bg-white rounded-2xl flex items-center p-2 pl-4 shadow-xl">
                 <Search className="w-6 h-6 text-gray-400 flex-shrink-0" />
                 <input 
                   type="text" 
                   className="flex-1 bg-transparent border-none focus:ring-0 text-text-dark font-medium text-lg px-4 py-3 placeholder-gray-400 outline-none" 
                   placeholder="Search cities (e.g. Islamabad)..."
                   value={searchQuery}
                   onChange={(e) => setSearchQuery(e.target.value)}
                 />
                 <button className="bg-primary text-white font-bold py-3 px-8 rounded-xl shadow-sm hover:bg-blue-700 transition-colors">
                   {loadingCity ? '...' : 'Search'}
                 </button>
               </div>

               {/* Autocomplete Dropdown */}
               {cityResults.length > 0 && (
                 <div className="absolute top-full left-0 w-full mt-2 bg-white rounded-xl shadow-xl overflow-hidden z-30 text-left border border-gray-100">
                    {cityResults.map((city, i) => (
                       <button 
                         key={i}
                         onClick={() => selectCity(city.name)}
                         className="w-full text-left px-6 py-4 border-b border-gray-50 flex items-center gap-4 hover:bg-blue-50 transition-colors"
                       >
                         <div className="bg-gray-100 p-2 rounded-full"><MapPin className="w-4 h-4 text-primary" /></div>
                         <div>
                            <span className="block font-bold text-text-dark">{city.name}</span>
                            <span className="block text-xs text-text-medium">{city.lat?.toFixed(2)}, {city.lon?.toFixed(2)}</span>
                         </div>
                       </button>
                    ))}
                 </div>
               )}
            </div>
         </div>
      </div>

      {/* Recommended Places Section */}
      <div className="flex flex-col gap-6">
         <div className="flex justify-between items-end">
            <div>
               <h2 className="text-[28px] font-bold text-text-dark leading-tight flex items-center gap-2">
                 Top Picks in {selectedCity || 'Your Location'}
                 <Sparkles className="w-6 h-6 text-yellow-400" />
               </h2>
               <p className="text-text-medium mt-1">Curated specially for your travel persona.</p>
            </div>
            <div className="hidden md:flex flex-wrap gap-2">
               {[
                 { id: null, label: 'For You' },
                 { id: 'food', label: 'Restaurants' },
                 { id: 'historical', label: 'Historical' },
                 { id: 'nature', label: 'Nature' },
                 { id: 'adventure', label: 'Adventure' }
               ].map((cat) => (
                 <button 
                   key={cat.label}
                   onClick={() => {
                     setActiveCategory(cat.id);
                     if (selectedCity) fetchRecommendations(selectedCity, cat.id);
                   }}
                   className={`px-4 py-2 rounded-full border text-sm font-semibold transition-all ${activeCategory === cat.id ? 'bg-primary border-primary text-white shadow-md' : 'border-gray-200 text-text-dark hover:border-primary'}`}
                 >
                   {cat.label}
                 </button>
               ))}
            </div>
         </div>

         {loadingRecs ? (
           <div className="py-20 flex flex-col items-center justify-center">
             <div className="animate-spin w-12 h-12 border-4 border-gray-200 border-t-primary rounded-full mb-4"></div>
             <p className="font-medium text-text-medium animate-pulse">Running AI scoring models...</p>
           </div>
         ) : recommendations.length === 0 ? (
           <div className="py-20 bg-card-white border border-gray-100 rounded-3xl text-center shadow-sm">
             <p className="text-text-medium font-medium">No top places found here yet. Try searching another city.</p>
           </div>
         ) : (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations.map((place) => (
                 <div key={place.id} className="bg-card-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden group hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all flex flex-col">
                    <div className="h-56 w-full relative bg-gray-100 overflow-hidden">
                       <img 
                         src={(() => { const img = place.images?.[0]; if (!img) return 'https://placehold.co/600x400/1A56DB/white?text=TripLink+AI'; return img.startsWith('/api/') ? `http://localhost:5000${img}` : img; })()} 
                         className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                         alt={place.name} 
                       />
                       <div className="absolute bottom-4 left-4 flex gap-2">
                          <span className="bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-text-dark shadow-sm capitalize">
                            {place.category.replace('_', ' ')}
                          </span>
                          <span className="bg-primary px-3 py-1 rounded-full text-xs font-bold text-white shadow-sm flex items-center gap-1">
                            <Sparkles className="w-3 h-3" /> {(place.score * 100).toFixed(0)}% Match
                          </span>
                       </div>
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                       <div className="flex justify-between items-start mb-2">
                          <h3 className="font-bold text-xl text-text-dark line-clamp-1 flex-1 pr-4">{place.name}</h3>
                          <div className="flex items-center gap-1 font-bold text-sm text-text-dark mt-1 border border-gray-100 px-2 py-0.5 rounded-lg bg-gray-50">
                             <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" /> {place.rating?.toFixed(1) || '4.0'}
                          </div>
                       </div>
                       <p className="text-text-medium text-sm line-clamp-2 mb-4 leading-relaxed flex-1">
                          {place.description || `A fantastic ${place.category.replace('_', ' ')} located in the heart of ${place.city}.`}
                       </p>
                       <p className="text-[11px] text-gray-400 italic">💡 {place.matchReason}</p>
                    </div>
                 </div>
              ))}
           </div>
         )}
      </div>
    </div>
  );
};

export default DiscoverPage;
