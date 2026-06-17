import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, Users, MapPin, Edit3, MessageSquare, ExternalLink, ChevronRight, Plane, Clock, Star, ArrowRight, Trash2, Bookmark, Check } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import api from '../services/api';
import ConfirmationModal from '../components/ConfirmationModal';
import { getPlaceImage } from '../utils/image.util';

// Fix for Leaflet default icon issue in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const MapUpdater = ({ positions }) => {
  const map = useMap();
  useEffect(() => {
    if (positions.length > 0) {
      const bounds = L.latLngBounds(positions);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [positions, map]);
  return null;
};

const TripDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeDay, setActiveDay] = useState(1);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [companionSuggestions, setCompanionSuggestions] = useState([]);
  const [routeData, setRouteData] = useState(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [visitedPlaces, setVisitedPlaces] = useState([]);
  const [isTogglingVisited, setIsTogglingVisited] = useState(null); // stores placeId being toggled

  const handleToggleVisited = async (placeId) => {
    if (!placeId) return;
    setIsTogglingVisited(placeId);
    try {
      const res = await api.patch(`/user/visited/${placeId}`);
      if (res.data.data.isVisited) {
        setVisitedPlaces(prev => [...prev, placeId]);
      } else {
        setVisitedPlaces(prev => prev.filter(id => id !== placeId));
      }
      toast.success(res.data.message);
    } catch (err) {
      toast.error('Failed to update visited status');
    } finally {
      setIsTogglingVisited(null);
    }
  };

  const handleToggleSave = async () => {
    setIsSaving(true);
    try {
      const res = await api.patch(`/trips/${id}/toggle-save`);
      setTrip(prev => ({ ...prev, isSaved: res.data.data.isSaved }));
      toast.success(res.data.message);
    } catch (err) {
      toast.error('Failed to update collection.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteTrip = async () => {
    setIsDeleting(true);
    try {
      await api.delete(`/trips/${id}`);
      toast.success('Trip deleted successfully');
      navigate('/trips');
    } catch (err) {
      toast.error('Failed to delete trip');
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    const fetchTrip = async () => {
      try {
        const res = await api.get(`/trips/${id}`);
        setTrip(res.data.data.trip);

        try {
          const compRes = await api.get(`/companions/suggestions?city=${res.data.data.trip.city}&dateFrom=${res.data.data.trip.dateFrom}&dateTo=${res.data.data.trip.dateTo}`);
          if (compRes.data?.data?.suggestions) {
            setCompanionSuggestions(compRes.data.data.suggestions);
          }
        } catch (err) {
          console.error("Failed to load companions", err);
        }
      } catch (err) {
        toast.error('Failed to load trip details');
        navigate('/home');
      } finally {
        setLoading(false);
      }
    };
    const fetchProfileData = async () => {
      try {
        const res = await api.get('/user/profile');
        // Assuming backend returns user.visitedPlaces as array of IDs
        setVisitedPlaces(res.data.data.user.visitedPlaces || []);
      } catch (err) {
        console.error("Failed to load user visited places", err);
      }
    };
    
    fetchTrip();
    fetchProfileData();
  }, [id, navigate]);

  useEffect(() => {
    const fetchRoute = async () => {
      if (!trip) return;
      setRouteLoading(true);
      try {
        const res = await api.get(`/trips/${id}/route/${activeDay}`);
        setRouteData(res.data.data);
      } catch (err) {
        console.error("Failed to fetch route", err);
        setRouteData(null);
      } finally {
        setRouteLoading(false);
      }
    };
    fetchRoute();
  }, [id, activeDay, trip]);

  if (loading) {
    return (
      <div className="h-[calc(100vh-120px)] flex flex-col items-center justify-center gap-6 animate-pulse">
        <div className="relative">
           <Plane className="w-16 h-16 text-primary" />
           <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
        </div>
        <p className="font-bold text-text-medium uppercase tracking-[0.3em] text-xs">Curating Itinerary...</p>
      </div>
    );
  }

  if (!trip) return null;

  const startDate = new Date(trip.dateFrom);
  const endDate = new Date(trip.dateTo);
  const totalDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
  const daysArray = Array.from({ length: totalDays }, (_, i) => i + 1);

  const dailyItinerary = trip.itinerary.filter(item => item.day === activeDay);

  const slots = [
    { label: 'MORNING', time: '09:00 AM', data: dailyItinerary.find(item => item.timeSlot === 'morning'), badge: 'Cultural Start', badgeColor: 'bg-blue-50 text-blue-600' },
    { label: 'AFTERNOON', time: '02:00 PM', data: dailyItinerary.find(item => item.timeSlot === 'afternoon'), badge: 'Lunch & Relax', badgeColor: 'bg-orange-50 text-orange-600' },
    { label: 'EVENING', time: '07:30 PM', data: dailyItinerary.find(item => item.timeSlot === 'evening'), badge: 'Dusk Views', badgeColor: 'bg-purple-50 text-purple-600' },
  ].filter(s => s.data && s.data.placeId);

  const markerPositions = dailyItinerary
    .filter(item => item.placeId && item.placeId.location && item.placeId.location.coordinates)
    .map(item => [
      item.placeId.location.coordinates[1], 
      item.placeId.location.coordinates[0]
    ]);

  return (
    <div className="flex flex-col gap-10 pb-20 max-w-[1400px] mx-auto">
      
      {/* 🏙️ Trip Header Section */}
      <div className="bg-white rounded-[40px] p-10 shadow-sm border border-border-light relative overflow-hidden group">
         {/* Decorative Gradient Background */}
         <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-primary/5 to-transparent pointer-events-none"></div>
         
         <div className="flex flex-col md:flex-row justify-between items-start gap-8 relative z-10">
            <div className="flex flex-col gap-4">
               <div className="flex items-center gap-3">
                  <span className="bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full shadow-sm">{trip.emotion} Itinerary</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-border-light"></div>
                  <span className="text-sm text-text-light font-bold uppercase tracking-widest leading-none">AI CURATED</span>
               </div>
               <h1 className="text-[52px] font-bold text-text-dark tracking-tight leading-none capitalize">Trip to {trip.city}</h1>
               <div className="flex flex-wrap items-center gap-6 mt-2">
                  <div className="flex items-center gap-2 bg-brand-bg px-4 py-2 rounded-2xl border border-border-light/50">
                     <Calendar className="w-4 h-4 text-primary" />
                     <span className="font-bold text-text-dark text-sm">{format(new Date(trip.dateFrom), 'MMM dd')} - {format(new Date(trip.dateTo), 'MMM dd')}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-brand-bg px-4 py-2 rounded-2xl border border-border-light/50">
                     <Users className="w-4 h-4 text-primary" />
                     <span className="font-bold text-text-dark text-sm">{trip.numberOfPeople} Travelers</span>
                  </div>
               </div>
            </div>
            <div className="flex gap-4">
               <button 
                 onClick={() => setOpenDeleteModal(true)}
                 className="bg-red-50 text-red-500 border-2 border-red-100 rounded-2xl p-4 hover:bg-red-500 hover:text-white transition-all shadow-sm"
                 title="Delete Trip"
               >
                 <Trash2 className="w-5 h-5" />
               </button>

               <button 
                 onClick={handleToggleSave}
                 disabled={isSaving}
                 className={`border-2 rounded-2xl p-4 transition-all shadow-sm flex items-center gap-2 font-bold ${trip.isSaved ? 'bg-primary text-white border-primary' : 'bg-brand-bg text-text-dark border-border-light hover:bg-white hover:border-primary/40'}`}
                 title={trip.isSaved ? "Unsave Trip" : "Save Trip"}
               >
                 <Bookmark className={`w-5 h-5 ${trip.isSaved ? 'fill-white' : ''}`} />
                 <span className="text-sm hidden md:inline">{trip.isSaved ? 'Saved' : 'Save Trip'}</span>
               </button>
            </div>
         </div>

         {/* Day Tabs */}
         <div className="mt-12 flex gap-3 overflow-x-auto pb-4 pt-2 scrollbar-hide no-scrollbar">
            {daysArray.map(day => (
               <button 
                 key={day}
                 onClick={() => setActiveDay(day)}
                 className={`px-10 py-4 rounded-[20px] font-bold text-base whitespace-nowrap transition-all border-2 ${activeDay === day ? 'bg-primary border-primary text-white shadow-xl shadow-primary/20 scale-105' : 'bg-white border-border-light text-text-light hover:border-primary/40 hover:text-text-dark'}`}
               >
                 Day {day}
               </button>
            ))}
         </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
         
         {/* 📅 LEFT COLUMN: ITINERARY TIMELINE */}
         <div className="flex-1 flex flex-col gap-8">
            <div className="bg-white rounded-[40px] p-10 shadow-sm border border-border-light">
                <h3 className="text-2xl font-bold text-text-dark mb-12 flex items-center gap-3">
                   <Clock className="w-7 h-7 text-primary" /> Daily Schedule
                </h3>
                
                <div className="relative pl-12 border-l-2 border-dashed border-border-light ml-4 flex flex-col gap-16">
                  {slots.length > 0 ? slots.map((slot, index) => (
                      <div key={index} className="relative animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* Timeline Pointer */}
                        <div className="absolute -left-[64px] top-6 w-[28px] h-[28px] bg-white border-[6px] border-primary rounded-full shadow-lg z-10"></div>
                        
                        <div className="flex flex-col gap-5">
                            <div className="flex items-center gap-4">
                              <span className="font-bold text-primary text-sm uppercase tracking-[0.2em]">{slot.label} • {slot.time}</span>
                              <span className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm ${slot.badgeColor}`}>{slot.badge}</span>
                            </div>
                                                <div className={`relative bg-brand-bg rounded-[40px] overflow-hidden border transition-all duration-700 flex flex-col md:flex-row group ${visitedPlaces.includes(slot.data.placeId._id) ? 'border-green-500/30 ring-4 ring-green-500/5 shadow-xl shadow-green-500/10' : 'border-border-light/60 hover:border-primary/30'} hover:bg-white hover:shadow-[0_32px_64px_-16px_rgba(0,0,0,0.12)] hover:-translate-y-1`}>
                                {/* Visited Checkbox (Absolute Top Right of Card) */}
                                    <button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleToggleVisited(slot.data.placeId._id);
                                        }}
                                        disabled={isTogglingVisited === slot.data.placeId._id}
                                        className={`absolute top-5 right-6 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-500 shadow-lg z-30 border backdrop-blur-md ${visitedPlaces.includes(slot.data.placeId._id) ? 'bg-green-500 border-green-400 text-white scale-110' : 'bg-white/80 border-white text-gray-400 hover:text-primary hover:scale-110 hover:bg-white'}`}
                                        title={visitedPlaces.includes(slot.data.placeId._id) ? "Visited" : "Mark Visited"}
                                    >
                                        {visitedPlaces.includes(slot.data.placeId._id) ? <Check className="w-4 h-4 stroke-[4px] animate-in zoom-in-50 duration-300" /> : <Check className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />}
                                    </button>
                                <div className="w-full md:w-72 h-60 relative overflow-hidden flex-shrink-0">
                                  <img 
                                    src={getPlaceImage(slot.data.placeId)} 
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                                    alt={slot.data.placeId?.name || 'Place'} 
                                  />
                              </div>
                              <div className="p-8 pr-16 flex-1 flex flex-col">
                                  <div className="flex items-start gap-3 mb-3">
                                      <div className={`w-1 h-6 mt-1 rounded-full transition-all duration-500 ${visitedPlaces.includes(slot.data.placeId._id) ? 'bg-green-500' : 'bg-primary scale-y-75 group-hover:scale-y-100'}`}></div>
                                      <h3 className="text-xl font-bold text-text-dark group-hover:text-primary transition-colors leading-tight">
                                          {slot.data.placeId?.name}
                                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-white rounded-lg border border-border-light shadow-sm text-[10px] font-extrabold text-text-dark h-6 ml-3 select-none align-middle -translate-y-[2px]">
                                             <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                                             {slot.data.placeId?.rating?.toFixed(1) || '4.0'}
                                          </span>
                                      </h3>
                                  </div>
                                  <p className="text-text-medium leading-relaxed mb-6 line-clamp-3 text-lg">
                                    {slot.data.placeId?.description || "Tailored destination based on your emotional profile and budget requirements."}
                                  </p>
                                  <div className="mt-auto flex justify-between items-center">
                                      <button 
                                        onClick={() => navigate(`/place/${slot.data.placeId._id}`)}
                                        className="font-bold text-primary flex items-center gap-2 group/btn transition-all py-1"
                                      >
                                        <span className="text-sm">Explore Place</span>
                                        <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-2 transition-transform duration-300" />
                                      </button>
                                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-text-light uppercase tracking-widest opacity-60">
                                          <MapPin className="w-3 h-3" />
                                          <span>{slot.data.placeId?.city || 'N/A'}</span>
                                      </div>
                                  </div>
                              </div>
                            </div>
                        </div>
                      </div>
                  )) : (
                    <div className="text-center py-20 bg-brand-bg rounded-[32px] border-2 border-dashed border-border-light">
                        <p className="text-text-light font-bold text-lg uppercase tracking-widest">No activities for this day</p>
                    </div>
                  )}
                </div>
            </div>
         </div>

         {/* 🗺️ RIGHT COLUMN: MAP & HELPERS */}
         <div className="lg:w-[420px] flex flex-col gap-10">
            
            {/* Interactive Map Card */}
            <div className="bg-white rounded-[40px] p-8 shadow-sm border border-border-light flex flex-col gap-6">
               <div className="flex justify-between items-center">
                  <h3 className="font-bold text-text-dark text-xl tracking-tight">Day {activeDay} Route</h3>
                  {routeData?.duration > 0 && (
                    <div className="bg-blue-50 px-4 py-1.5 rounded-full border border-blue-100 flex items-center gap-2">
                       <Clock className="w-3 h-3 text-primary" />
                       <span className="text-[10px] font-bold text-primary uppercase tracking-widest">{routeData.duration} Mins Path</span>
                    </div>
                  )}
               </div>
               
               <div className="h-72 w-full bg-brand-bg rounded-[32px] overflow-hidden relative shadow-inner border border-border-light">
                  {markerPositions.length > 0 ? (
                    <MapContainer center={markerPositions[0]} zoom={13} scrollWheelZoom={false} className="w-full h-full">
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      {dailyItinerary.map((item, i) => (
                        item.placeId?.location?.coordinates && (
                          <Marker 
                            key={i} 
                            position={[item.placeId.location.coordinates[1], item.placeId.location.coordinates[0]]}
                          >
                            <Popup>
                              <div className="p-1">
                                <p className="font-bold text-sm mb-1">{item.placeId?.name}</p>
                                <p className="text-[10px] text-text-light uppercase font-bold">{item.timeSlot}</p>
                              </div>
                            </Popup>
                          </Marker>
                        )
                      ))}
                      {routeData?.geometry && (
                        <Polyline 
                          positions={routeData.geometry.map(coord => [coord[1], coord[0]])}
                          color="#1A56DB"
                          weight={4}
                          opacity={0.7}
                          dashArray="8, 12"
                        />
                      )}
                      <MapUpdater positions={markerPositions} />
                    </MapContainer>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-text-light gap-4 opacity-40">
                      <MapPin className="w-12 h-12" />
                      <span className="font-bold text-xs uppercase tracking-widest">No Location Data</span>
                    </div>
                  )}
                  <button 
                    onClick={() => navigate(`/trips/${id}/map/${activeDay}`)}
                    className="absolute bottom-6 right-6 z-[1000] bg-white text-text-dark font-bold text-[11px] uppercase tracking-widest px-5 py-3 rounded-2xl shadow-2xl border border-border-light flex items-center gap-2 hover:bg-primary hover:text-white transition-all pointer-events-auto"
                  >
                     <ExternalLink className="w-4 h-4" /> Expand Map
                  </button>
               </div>

               <div className="flex flex-col gap-4 mt-2">
                  {dailyItinerary.filter(item => item.placeId).map((item, i) => (
                    <div key={i} className="flex items-center gap-4 group cursor-pointer">
                       <div className="flex flex-col items-center">
                          <div className={`w-3 h-3 rounded-full transition-transform group-hover:scale-125 ${i === 0 ? 'bg-primary ring-4 ring-primary/20' : 'bg-border-light'}`}></div>
                          {i < dailyItinerary.length - 1 && <div className="w-0.5 h-6 bg-border-light/40 my-1"></div>}
                       </div>
                       <span className={`text-[13px] font-bold uppercase tracking-wide group-hover:text-primary transition-colors ${i === 0 ? 'text-text-dark' : 'text-text-light'}`}>{item.placeId?.name || 'Unknown Place'}</span>
                    </div>
                  ))}
               </div>
            </div>

            {/* Travel Partners Card */}
            <div className="bg-white rounded-[40px] p-8 shadow-sm border border-border-light">
               <h3 className="text-xl font-bold text-text-dark mb-8 flex items-center gap-3 uppercase tracking-widest">
                  <Users className="w-6 h-6 text-primary" /> Companions
               </h3>
               <div className="flex flex-col gap-5">
                  {companionSuggestions.length > 0 ? companionSuggestions.slice(0, 3).map((suggestion, i) => (
                    <div key={i} className="flex items-center justify-between p-4 rounded-3xl bg-brand-bg/50 border border-transparent hover:bg-white hover:border-border-light hover:shadow-xl transition-all duration-500 group">
                       <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate(`/companion/${suggestion.user.id}`, { state: { suggestion, trip } })}>
                          <div className="relative">
                            <img src={suggestion.user.profilePhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${suggestion.user.name}`} className="w-14 h-14 object-cover rounded-full border-2 border-white shadow-md group-hover:rotate-6 transition-transform" alt={suggestion.user.name} />
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-green-500 border-2 border-white"></div>
                          </div>
                          <div>
                             <span className="block font-bold text-text-dark text-base tracking-tight">{suggestion.user.name}</span>
                             <span className="block text-[10px] text-text-light font-bold uppercase tracking-[0.2em] mt-1">{Math.round(suggestion.matchScore * 100)}% Match</span>
                          </div>
                       </div>
                       <button onClick={() => navigate(`/companion/${suggestion.user.id}`, { state: { suggestion, trip } })} className="p-3 bg-white rounded-2xl text-text-light hover:text-primary transition-all shadow-sm border border-border-light/50 group-hover:border-primary">
                          <ExternalLink className="w-5 h-5" />
                       </button>
                    </div>
                  )) : (
                    <div className="text-center py-6 text-text-medium font-medium text-sm">
                        No companions found for these dates.
                    </div>
                  )}
               </div>
            </div>

         </div>

      </div>
      <ConfirmationModal 
        isOpen={openDeleteModal} 
        onClose={() => setOpenDeleteModal(false)} 
        onConfirm={handleDeleteTrip}
        isLoading={isDeleting}
        title="Delete Trip"
        message="Are you sure you want to delete this trip? This action cannot be undone."
      />
    </div>
  );
};

export default TripDetailsPage;
