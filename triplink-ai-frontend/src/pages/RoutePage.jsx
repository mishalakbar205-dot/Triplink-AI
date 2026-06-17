import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Car, Footprints, Clock, MapPin, ChevronRight, ChevronLeft, AlertCircle, Fuel, Sparkles, Navigation2, CornerUpLeft, CornerUpRight, MoveUp, HelpCircle, Bus, Smartphone } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const RouteUpdater = ({ polyline }) => {
    const map = useMap();
    useEffect(() => {
        if (polyline && polyline.length > 0) {
            map.fitBounds(L.polyline(polyline).getBounds(), { padding: [50, 50] });
        }
    }, [polyline, map]);
    return null;
};

const RoutePage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [place, setPlace] = useState(null);
    const [routes, setRoutes] = useState([]);
    const [selectedRouteIdx, setSelectedRouteIdx] = useState(0);
    const [loading, setLoading] = useState(true);
    const [origin, setOrigin] = useState(null);
    const [currentStepIdx, setCurrentStepIdx] = useState(0);

    useEffect(() => {
        setCurrentStepIdx(0);
    }, [selectedRouteIdx]);

    useEffect(() => {
        const initNavigation = async () => {
            try {
                // 1. Get Place Coords
                const placeRes = await api.get(`/recommendations/place/${id}`);
                const placeData = placeRes.data.data.place;
                setPlace(placeData);

                // 2. Get User Current Location
                navigator.geolocation.getCurrentPosition(
                    async (pos) => {
                        const { latitude, longitude } = pos.coords;
                        setOrigin({ lat: latitude, lon: longitude });

                        // 3. Fetch Routes from Backend
                        try {
                            const destLat = placeData.location?.coordinates ? placeData.location.coordinates[1] : 31.5204;
                            const destLon = placeData.location?.coordinates ? placeData.location.coordinates[0] : 74.3587;

                            const routeRes = await api.get('/routes', {
                                params: {
                                    originLat: latitude,
                                    originLon: longitude,
                                    destLat,
                                    destLon,
                                    mood: 'excited' // fallback mood
                                }
                            });
                            setRoutes(routeRes.data.data.routes);
                        } catch (err) {
                            toast.error('Could not calculate exact route. API might be unavailable.');
                        } finally {
                            setLoading(false);
                        }
                    },
                    (err) => {
                        toast.error('Location access denied. Using city center as origin.');
                        // Fallback logic could go here
                        setLoading(false);
                    }
                );
            } catch (err) {
                toast.error('Target destination not found');
                navigate('/home');
            }
        };

        initNavigation();
    }, [id, navigate]);


    if (loading) return (
        <div className="h-[70vh] flex flex-col items-center justify-center gap-4">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="font-bold text-text-medium animate-pulse">Calculating turn-by-turn routing...</p>
        </div>
    );
    const activeRoute = routes[selectedRouteIdx];
    // Backend ORS returns [lon, lat], Leaflet needs [lat, lon]
    const polyline = activeRoute?.geometry?.map(coord => [coord[1], coord[0]]) || [];

    return (
        <div className="h-[calc(100vh-120px)] flex bg-white overflow-hidden select-none rounded-[40px] border border-gray-100">
            
            {/* LEFT: INTERACTIVE MAP (FILL) */}
            <div className="flex-1 relative">
                <div className="absolute inset-0 z-0">
                    <MapContainer center={origin ? [origin.lat, origin.lon] : [31.5204, 74.3587]} zoom={13} style={{ height: '100%', width: '100%' }} zoomControl={false}>
                        <TileLayer
                            attribution='&copy; Google Maps'
                            url="https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}"
                            subdomains={['mt0', 'mt1', 'mt2', 'mt3']}
                        />
                        {origin && (
                            <Marker position={[origin.lat, origin.lon]}>
                                <Popup>Your Location</Popup>
                            </Marker>
                        )}
                        {place?.location?.coordinates && (
                            <Marker position={[place.location.coordinates[1], place.location.coordinates[0]]}>
                                <Popup>{place.name}</Popup>
                            </Marker>
                        )}
                        {polyline.length > 0 && (
                            <Polyline 
                                pathOptions={{ color: '#1A56DB', weight: 6, opacity: 0.8, lineJoin: 'round', lineCap: 'round' }} 
                                positions={polyline} 
                            />
                        )}
                        <RouteUpdater polyline={polyline} />
                    </MapContainer>
                </div>
                
                {/* FLOATING ACTION BAR */}
                <div className="absolute top-8 left-8 z-[1000] flex flex-col gap-3">
                    <button 
                        onClick={() => navigate(-1)}
                        className="bg-white/80 backdrop-blur-xl p-4 rounded-3xl shadow-2xl shadow-black/10 flex items-center gap-3 font-bold text-text-dark hover:bg-white hover:scale-105 transition-all border border-white/40 group active:scale-95"
                    >
                        <div className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                            <ChevronLeft className="w-5 h-5" />
                        </div>
                        Back to Search
                    </button>
                    
                    {/* Map Context Stats */}
                    <div className="bg-white/90 backdrop-blur-xl p-5 rounded-[32px] shadow-2xl shadow-black/10 border border-white/50 flex items-center gap-6">
                        <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-text-light uppercase tracking-widest">Destination</span>
                            <span className="text-sm font-bold text-text-dark">{place?.name}</span>
                        </div>
                        <div className="w-px h-8 bg-gray-200"></div>
                        <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-text-light uppercase tracking-widest">Distance</span>
                            <span className="text-sm font-bold text-primary">{activeRoute?.distance} KM</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* RIGHT: NAVIGATION PANEL (FIXED) */}
            <div className="w-[450px] bg-white border-l border-gray-100 flex flex-col shadow-[-40px_0_80px_rgba(0,0,0,0.03)] z-50 h-full relative">
                {/* Scrollable Content Container */}
                <div className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col p-6 gap-6" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                    
                    {/* Header Section */}
                    <div className="flex flex-col gap-3">
                        <div className="flex justify-between items-start">
                            <div className="bg-blue-50 text-primary px-4 py-1.5 rounded-2xl text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 border border-blue-100">
                                <Sparkles className="w-3 h-3" /> TripLink Routing
                            </div>
                        </div>
                        <h1 className="text-3xl font-extrabold text-text-dark tracking-tight leading-tight">{place?.name}</h1>
                        <p className="text-[12px] text-text-light font-medium flex items-center gap-2 tracking-wide">
                            <MapPin className="w-3.5 h-3.5 text-primary" /> {place?.address || 'Lahore, Pakistan'}
                        </p>
                    </div>

                    {/* Mode Selection */}
                    <div className="flex flex-col gap-3">
                        <h3 className="text-[10px] font-bold text-text-light uppercase tracking-[0.2em] px-1">Transport</h3>
                        <div className="grid grid-cols-2 gap-3">
                            {routes.map((route, i) => (
                                <button 
                                    key={i}
                                    onClick={() => setSelectedRouteIdx(i)}
                                    className={`relative flex items-center gap-3 p-4 rounded-2xl border-2 transition-all group ${selectedRouteIdx === i ? 'border-primary bg-primary/5' : 'border-gray-50 bg-gray-50/50 hover:bg-white'}`}
                                >
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${selectedRouteIdx === i ? 'bg-primary text-white scale-105' : 'bg-white text-gray-400 border border-gray-100'}`}>
                                        {route.type === 'driving' ? <Car className="w-5 h-5" /> : 
                                         route.type === 'walking' ? <Footprints className="w-5 h-5" /> :
                                         route.type === 'transit' ? <Bus className="w-5 h-5" /> :
                                         <Smartphone className="w-5 h-5" />}
                                    </div>
                                    <div className="text-left">
                                        <span className={`block font-bold text-[12px] capitalize leading-none ${selectedRouteIdx === i ? 'text-primary' : 'text-text-dark'}`}>{route.label || route.type.replace('-', ' ')}</span>
                                        <span className="text-[10px] text-text-light font-extrabold mt-0.5 block">{route.duration || '--'}</span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                {activeRoute && (
                    <div className="flex flex-col gap-8">
                        {/* Transit / Ride-Share Special Info */}
                        {activeRoute.type === 'ride-share' && activeRoute.qrCodeUrls && (
                            <div className="bg-orange-50 border border-orange-100 p-4 rounded-2xl flex flex-col items-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <span className="text-[10px] font-bold text-orange-600 uppercase tracking-widest text-center">Scan to book with {activeRoute.label}</span>
                                <div className="bg-white p-2 rounded-xl shadow-md border border-orange-200">
                                    <img 
                                        src={activeRoute.qrCodeUrls.indrive} 
                                        alt="InDrive QR Code" 
                                        className="w-32 h-32"
                                    />
                                </div>
                                <p className="text-[11px] text-orange-800 text-center font-medium leading-tight">
                                    Scan this QR code with your phone camera to open InDrive and book your ride instantly.
                                </p>
                            </div>
                        )}

                        {activeRoute.available === false && (
                            <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-start gap-3">
                                <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
                                <p className="text-xs text-red-800 font-medium leading-relaxed">{activeRoute.unavailableNote}</p>
                            </div>
                        )}

                        <div className="flex justify-between items-center border-b border-gray-100 pb-4 px-1">
                           <h3 className="text-[11px] font-bold text-text-light uppercase tracking-[0.2em]">Active Maneuver</h3>
                           <span className="text-[10px] bg-gray-100 px-3 py-1 rounded-full font-bold text-text-medium">{activeRoute.steps?.length > 0 ? `${currentStepIdx + 1} / ${activeRoute.steps.length}` : '0 / 0'}</span>
                        </div>
                        
                        <div className="bg-gradient-to-br from-primary via-blue-700 to-primary p-6 rounded-[32px] shadow-2xl shadow-primary/30 text-white relative overflow-hidden group min-h-[180px] flex flex-col justify-between">
                           {/* Decorative background blurs */}
                           <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/10 rounded-full blur-[80px] pointer-events-none transition-all duration-1000 group-hover:bg-white/20"></div>
                           
                           <div className="flex flex-col gap-6 relative z-10 w-full">
                              <div className="flex items-start gap-4">
                                 <div className="w-12 h-12 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center shadow-xl border border-white/20 flex-shrink-0">
                                    {(() => {
                                       const step = activeRoute.steps?.[currentStepIdx]?.toLowerCase() || '';
                                       if (step.includes('left')) return <CornerUpLeft className="w-6 h-6" />;
                                       if (step.includes('right')) return <CornerUpRight className="w-6 h-6" />;
                                       if (step.includes('head') || step.includes('straight') || step.includes('continue')) return <MoveUp className="w-6 h-6" />;
                                       if (step.includes('arrive') || step.includes('destination')) return <MapPin className="w-6 h-6" />;
                                       if (activeRoute.type === 'ride-share') return <Smartphone className="w-6 h-6" />;
                                       return <Navigation2 className="w-6 h-6" />;
                                    })()}
                                 </div>
                                 <div className="flex-1 pt-0.5 overflow-hidden">
                                    <span className="text-[9px] font-bold uppercase tracking-[0.3em] opacity-60 block mb-1">Navigation</span>
                                    <p className="text-lg font-bold leading-tight text-white mb-2">{activeRoute.steps?.[currentStepIdx] || 'No directions available'}</p>
                                 </div>
                              </div>

                              {/* Transit Note */}
                              {activeRoute.type === 'transit' && activeRoute.transitNote && (
                                 <div className="bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/10 mt-2">
                                    <p className="text-[10px] font-medium text-blue-100 italic">
                                       Note: {activeRoute.transitNote}
                                    </p>
                                 </div>
                              )}

                              {/* Progress bar */}
                              <div className="flex flex-col gap-2">
                                 <div className="h-1 bg-white/10 rounded-full overflow-hidden w-full backdrop-blur-md">
                                    <div 
                                        className="h-full bg-white rounded-full transition-all duration-700"
                                        style={{ width: `${((currentStepIdx + 1) / (activeRoute.steps?.length || 1)) * 100}%` }}
                                    ></div>
                                 </div>
                              </div>
                           </div>

                           <div className="flex gap-3 relative z-10 mt-6">
                              <button 
                                 disabled={currentStepIdx === 0}
                                 onClick={() => setCurrentStepIdx(prev => Math.max(0, prev - 1))}
                                 className="w-12 h-12 bg-white/10 hover:bg-white/20 disabled:opacity-20 rounded-xl transition-all flex items-center justify-center border border-white/10"
                              >
                                 <ChevronLeft className="w-6 h-6" />
                              </button>
                              <button 
                                 disabled={!activeRoute.steps || currentStepIdx === activeRoute.steps.length - 1}
                                 onClick={() => setCurrentStepIdx(prev => Math.min(activeRoute.steps.length - 1, prev + 1))}
                                 className="px-6 bg-white text-primary hover:bg-gray-50 disabled:opacity-50 rounded-xl transition-all font-bold text-[12px] flex items-center justify-center gap-2 h-10 ml-auto shadow-sm"
                              >
                                 Next Step <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                           </div>
                        </div>
                    </div>
                )}
                </div>

                {/* Confirm Navigation Action - Sticky at bottom */}
                <div className="p-6 pt-3 bg-white border-t border-gray-100 sticky bottom-0 z-[60] shadow-[0_-15px_40px_rgba(255,255,255,1)]">
                    <button 
                        onClick={() => {
                            if (!place?.location?.coordinates) return toast.error('Location coordinates unavailable');
                            const mode = activeRoute.type === 'driving-car' ? 'driving' : 'walking';
                            const [lng, lat] = place.location.coordinates;
                            window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=${mode}`, '_blank');
                            toast.success('Opening Google Maps for GPS navigation...');
                        }}
                        className="w-full bg-text-dark hover:bg-black text-white rounded-2xl py-4 flex items-center justify-center gap-3 font-bold text-base shadow-lg transition-all active:scale-95 group"
                    >
                        <Navigation2 className="w-5 h-5" />
                        Start GPS Navigation
                    </button>
                    
                    {/* Pro Tip - repositioned for better flow */}
                    <div className="mt-6 flex items-center gap-3 px-2">
                        <div className="w-2 h-2 rounded-full bg-orange-400"></div>
                        <p className="text-[10px] text-text-light font-bold uppercase tracking-widest">
                           Estimated Arrival: {activeRoute?.duration} Minutes
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RoutePage;
