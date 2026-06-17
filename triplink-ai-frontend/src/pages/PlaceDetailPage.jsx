import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { MapPin, Star, Info, ChevronLeft, ChevronRight, Compass, Sun } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { getPlaceImage } from '../utils/image.util';

const PlaceDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [place, setPlace] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeImg, setActiveImg] = useState(0);

    useEffect(() => {
        const fetchPlace = async () => {
            try {
                const res = await api.get(`/recommendations/place/${id}`);
                setPlace(res.data.data.place);
            } catch (err) {
                toast.error('Place not found');
                navigate('/home');
            } finally {
                setLoading(false);
            }
        };
        fetchPlace();
    }, [id, navigate]);

    if (loading) return <div className="h-96 flex items-center justify-center animate-pulse text-primary font-bold">Discovering landmark...</div>;
    if (!place) return null;

    const apiBase = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api/v1', '') : 'http://localhost:5000';
    const images = place.images?.length > 0 
        ? place.images.map(img => img.startsWith('/api/') ? `${apiBase}${img}` : img)
        : [getPlaceImage(place)];

    return (
        <div className="flex flex-col gap-6">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-text-light font-medium px-2">
                <Link to="/home" className="hover:text-primary">Home</Link>
                <ChevronRight className="w-4 h-4" />
                <Link to="/discover" className="hover:text-primary">{place.city}</Link>
                <ChevronRight className="w-4 h-4" />
                <span className="text-text-dark font-bold">{place.name}</span>
            </div>

            <div className="flex flex-col lg:flex-row gap-10">
                
                {/* LEFT: PHOTO CAROUSEL (55%) */}
                <div className="lg:w-[55%] flex flex-col gap-4">
                    <div className="relative h-[480px] rounded-[32px] overflow-hidden shadow-lg group">
                        <img 
                            src={images[activeImg]} 
                            className="w-full h-full object-cover transition-transform duration-700" 
                            alt={place.name} 
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                        
                        {images.length > 1 && (
                            <div className="absolute inset-0 flex items-center justify-between px-6 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                    onClick={() => setActiveImg((prev) => (prev === 0 ? images.length - 1 : prev - 1))}
                                    className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white hover:bg-white/40"
                                >
                                    <ChevronLeft className="w-6 h-6" />
                                </button>
                                <button 
                                    onClick={() => setActiveImg((prev) => (prev === images.length - 1 ? 0 : prev + 1))}
                                    className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white hover:bg-white/40"
                                >
                                    <ChevronRight className="w-6 h-6" />
                                </button>
                            </div>
                        )}
                    </div>

                    {images.length > 1 && (
                        <div className="flex gap-4 overflow-x-auto pb-2">
                            {images.map((img, i) => (
                                <button 
                                    key={i}
                                    onClick={() => setActiveImg(i)}
                                    className={`w-24 h-20 rounded-2xl overflow-hidden border-2 transition-all flex-shrink-0 ${activeImg === i ? 'border-primary scale-105 shadow-md' : 'border-transparent'}`}
                                >
                                    <img src={img} className="w-full h-full object-cover" alt="" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* RIGHT: INFO PANEL (45%) */}
                <div className="flex-1 flex flex-col gap-6">
                    <div className="flex flex-col gap-2">
                        <div className="flex justify-between items-center">
                            <span className="bg-teal-50 text-teal-600 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">{place.category}</span>
                            <div className="flex items-center gap-1.5 font-bold text-text-dark">
                                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                {place.rating?.toFixed(1) || '4.8'} 
                                <span className="text-text-light font-normal text-xs ml-1">({place.totalReviews || '1.2k'} reviews)</span>
                            </div>
                        </div>
                        <h1 className="text-4xl lg:text-[44px] font-bold text-text-dark leading-tight">{place.name}</h1>
                        <p className="flex items-center gap-1.5 text-text-light font-medium">
                            <MapPin className="w-4 h-4 text-primary" /> {place.city}, Pakistan
                        </p>
                    </div>

                    <div className="flex">
                        <div className="flex-1 bg-white border border-gray-100 p-5 rounded-3xl shadow-sm">
                            <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Best Time to Visit</span>
                            <div className="flex items-center gap-2">
                                <Sun className="w-4 h-4 text-orange-400" />
                                <span className="font-bold text-text-dark">
                                    {place.bestTime?.[0] || 'Early Morning'}
                                </span>
                            </div>
                            <span className="text-orange-500 text-xs font-bold">
                                {place.category === 'nature' ? 'Golden Hour Views' : 'Best Experience'}
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col gap-3">
                        <h3 className="text-xl font-bold text-primary flex items-center gap-2">
                            <Info className="w-5 h-5" /> The Mughal Heritage
                        </h3>
                        <p className="text-text-medium leading-relaxed">
                            {place.description || "Discover the architectural majesty of this historic landmark. Built during the peak of the Mughal era, it stands as a testament to the cultural richness and artistic grandeur of the sub-continent."}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {place.tags?.map((tag, i) => (
                            <span key={i} className="bg-gray-100 text-text-medium px-4 py-1.5 rounded-full text-xs font-bold">#{tag}</span>
                        ))}
                    </div>

                    <button 
                        onClick={() => navigate(`/place/${id}/route`)}
                        className="btn-primary flex items-center justify-center gap-3 py-4 text-lg mt-4 shadow-xl shadow-primary/20"
                    >
                        <Compass className="w-6 h-6" /> Get Exact Route
                    </button>
                </div>

            </div>
        </div>
    );
};

export default PlaceDetailPage;
