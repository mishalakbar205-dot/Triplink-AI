import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { MapPin, ChevronLeft, Navigation, Clock, Map as MapIcon } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import api from '../services/api';
import toast from 'react-hot-toast';

// Fix for Leaflet default icon issue
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const MapAutoCenter = ({ positions, geometry }) => {
    const map = useMap();
    useEffect(() => {
        if (geometry && geometry.length > 0) {
            const bounds = L.latLngBounds(geometry.map(coord => [coord[1], coord[0]]));
            map.fitBounds(bounds, { padding: [50, 50] });
        } else if (positions && positions.length > 0) {
            const bounds = L.latLngBounds(positions);
            map.fitBounds(bounds, { padding: [50, 50] });
        }
    }, [positions, geometry, map]);
    return null;
};

const FullMapPage = () => {
    const { id, day } = useParams();
    const navigate = useNavigate();
    const [trip, setTrip] = useState(null);
    const [routeData, setRouteData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAll = async () => {
            try {
                const [tripRes, routeRes] = await Promise.all([
                    api.get(`/trips/${id}`),
                    api.get(`/trips/${id}/route/${day}`)
                ]);
                setTrip(tripRes.data.data.trip);
                setRouteData(routeRes.data.data);
            } catch (err) {
                toast.error('Failed to load map data');
                navigate(`/trips/${id}`);
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, [id, day, navigate]);

    if (loading) return <div className="h-screen w-screen flex items-center justify-center bg-brand-bg text-primary font-bold">Loading Pro Map...</div>;
    if (!trip) return null;

    const dailyItems = trip.itinerary.filter(item => item.day === parseInt(day) && item.placeId?.location?.coordinates);
    const markerPositions = dailyItems.map(item => [item.placeId.location.coordinates[1], item.placeId.location.coordinates[0]]);
    const polylineGeometry = routeData?.geometry?.map(coord => [coord[1], coord[0]]) || [];

    return (
        <div className="h-screen w-screen flex flex-col relative overflow-hidden bg-white">
            
            {/* Overlay Header */}
            <div className="absolute top-6 left-6 right-6 z-[1000] flex justify-between items-start pointer-events-none">
                <button 
                    onClick={() => navigate(`/trips/${id}`)}
                    className="pointer-events-auto bg-white/90 backdrop-blur-md border border-border-light p-4 rounded-3xl shadow-2xl flex items-center gap-2 font-bold text-text-dark hover:bg-white transiton-all"
                >
                    <ChevronLeft className="w-5 h-5" /> Back to Itinerary
                </button>

                <div className="pointer-events-auto bg-white/90 backdrop-blur-md border border-border-light p-6 rounded-[32px] shadow-2xl flex flex-col gap-4 min-w-[240px]">
                    <div>
                        <span className="text-[10px] font-bold text-primary uppercase tracking-widest block mb-1">Day {day} Overview</span>
                        <h2 className="text-xl font-bold text-text-dark tracking-tight leading-none">Trip to {trip.city}</h2>
                    </div>
                    <div className="flex flex-col gap-2">
                         <div className="flex items-center gap-3 text-text-medium">
                            <Clock className="w-4 h-4 text-orange-500" />
                            <span className="text-sm font-bold">{routeData?.duration || '--'} min travel time</span>
                         </div>
                         <div className="flex items-center gap-3 text-text-medium">
                            <Navigation className="w-4 h-4 text-blue-500" />
                            <span className="text-sm font-bold">{routeData?.distance || '--'} km total distance</span>
                         </div>
                    </div>
                </div>
            </div>

            {/* Main Map */}
            <MapContainer center={markerPositions[0] || [33.6844, 73.0479]} zoom={13} className="flex-1 w-full h-full z-0">
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                
                {dailyItems.map((item, i) => (
                    <Marker key={i} position={[item.placeId.location.coordinates[1], item.placeId.location.coordinates[0]]}>
                        <Popup>
                            <div className="p-2">
                                <h4 className="font-bold text-text-dark">{item.placeId.name}</h4>
                                <span className="text-[10px] uppercase font-bold text-primary">{item.timeSlot}</span>
                            </div>
                        </Popup>
                    </Marker>
                ))}

                {polylineGeometry.length > 0 && (
                    <Polyline 
                        positions={polylineGeometry} 
                        color="#1A56DB" 
                        weight={5} 
                        opacity={0.8}
                        dashArray="10, 10"
                    />
                )}
                
                <MapAutoCenter positions={markerPositions} geometry={routeData?.geometry} />
            </MapContainer>

            {/* Bottom Timeline Drawer (Desktop Floating) */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-[1000] w-full max-w-4xl px-4">
                <div className="bg-white/90 backdrop-blur-xl border border-border-light rounded-[40px] shadow-2xl p-6 flex items-center justify-around gap-4">
                    {dailyItems.map((item, i) => (
                        <div key={i} className="flex items-center gap-4 group">
                            <div className="flex flex-col items-center gap-1">
                                <div className="w-10 h-10 rounded-full bg-primary/10 border-2 border-primary flex items-center justify-center text-primary font-bold text-sm shadow-sm">
                                    {i + 1}
                                </div>
                                <span className="text-[9px] font-bold text-text-light uppercase tracking-tighter">{item.timeSlot}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-sm font-bold text-text-dark tracking-tight">{item.placeId.name}</span>
                            </div>
                            {i < dailyItems.length - 1 && (
                                <div className="w-12 h-[2px] bg-border-light/40 mx-2"></div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
};

export default FullMapPage;
