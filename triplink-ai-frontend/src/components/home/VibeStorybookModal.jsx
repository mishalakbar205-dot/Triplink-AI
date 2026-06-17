import { useState, useEffect } from 'react';
import { X, Star, MapPin, ArrowRight, Sparkles, Compass } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { getPlaceImage } from '../../utils/image.util';

const VIBE_CONTENT = {
    nature: {
        title: 'Mountain Serenity',
        subtitle: 'Quiet Escape',
        city: 'Skardu',
        poetry: 'Where silence echoes against the sapphire ice, and the earth stops to breathe. This is more than a destination—it is a conversation with the infinite. Discover the hidden mirrors of Satpara and the jagged crowns of the Karakoram.',
        accentColor: 'text-teal-500',
        bgGradient: 'from-teal-900/40',
        heroImage: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
        tips: [
            'Best for: Solo Reflection & Nature Photography',
            'Optimal Month: June to September',
            'Essential Gear: Polarization Filters'
        ]
    },
    heritage: {
        title: 'Chronicles of Soul',
        subtitle: 'Heritage Trail',
        city: 'Lahore',
        poetry: 'Within these walls, every stone has a name, and every shadow tells a thousand years of truth. Step into the majestic embrace of the Mughal spirit, where the scent of jasmine meets the grandeur of red sandstone and marble dreams.',
        accentColor: 'text-orange-500',
        bgGradient: 'from-orange-900/40',
        heroImage: 'https://images.pexels.com/photos/2087391/pexels-photo-2087391.jpeg?auto=compress&cs=tinysrgb&w=1200',
        tips: [
            'Best for: History Buffs & Architecture Enthusiasts',
            'Optimal Month: October to March',
            'Experience: Traditional Street Food at Dusk'
        ]
    },
    adventure: {
        title: 'Epic Exploration',
        subtitle: 'Adventure Peak',
        city: 'Hunza',
        poetry: 'Leave the world behind and cross the threshold where the peaks pierce the sky. Feel the adrenaline of the suspension bridge and the crisp air of the high altitude. This is the playground of the brave and the home of the legendary.',
        accentColor: 'text-blue-500',
        bgGradient: 'from-blue-900/40',
        heroImage: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
        tips: [
            'Best for: Adrenaline Seekers & High-Altitude Hikers',
            'Optimal Month: May to October',
            'Must-Do: Cross the Hussaini Suspension Bridge'
        ]
    }
};

const VibeStorybookModal = ({ vibeType, onClose }) => {
    const [landmarks, setLandmarks] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const content = VIBE_CONTENT[vibeType];

    useEffect(() => {
        const fetchLandmarks = async () => {
            if (!content) return;
            try {
                setLoading(true);
                const res = await api.get(`/weather/trending?city=${content.city}`);
                if (res.data.success) {
                    setLandmarks(res.data.data.places.slice(0, 5));
                }
            } catch (err) {
                console.error("Failed to fetch vibe landmarks", err);
            } finally {
                setLoading(false);
            }
        };
        fetchLandmarks();
    }, [vibeType]);

    if (!content) return null;



    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-500">
            {/* Backdrop */}
            <div 
                className="absolute inset-0 bg-black/60 backdrop-blur-xl transition-opacity"
                onClick={onClose}
            ></div>

            {/* Modal Container */}
            <div className="relative w-full max-w-6xl max-h-[90vh] bg-white rounded-[48px] shadow-2xl overflow-hidden flex flex-col md:flex-row animate-in zoom-in-95 duration-500">
                
                {/* 1. VISUAL SIDE (LEFT/TOP) */}
                <div className="relative w-full md:w-[45%] h-64 md:h-auto overflow-hidden">
                    <img 
                        src={content.heroImage} 
                        className="absolute inset-0 w-full h-full object-cover scale-110" 
                        alt={content.title} 
                    />
                    <div className={`absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r ${content.bgGradient} to-transparent`}></div>
                    
                    <div className="absolute inset-0 p-10 flex flex-col justify-end md:justify-center gap-4">
                        <span className="bg-white/20 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-[0.3em] px-5 py-2 rounded-full w-fit border border-white/20 shadow-lg">
                           {content.subtitle}
                        </span>
                        <h2 className="text-4xl md:text-6xl font-black text-white leading-tight tracking-tighter drop-shadow-2xl">
                            {content.title}
                        </h2>
                    </div>

                    <button 
                        onClick={onClose}
                        className="absolute top-6 left-6 w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-all md:hidden"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* 2. CONTENT SIDE (RIGHT/BOTTOM) */}
                <div className="flex-1 flex flex-col p-8 md:p-14 overflow-y-auto custom-scrollbar no-scrollbar">
                    
                    <div className="flex justify-between items-start mb-10 hidden md:flex">
                         <div className="flex items-center gap-2 text-primary font-bold uppercase tracking-widest text-[11px]">
                             <Sparkles className="w-4 h-4" /> Discover Your Essence
                         </div>
                         <button 
                            onClick={onClose}
                            className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:text-primary hover:bg-blue-50 transition-all"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Narrative Section */}
                    <div className="flex flex-col gap-6 mb-12">
                        <h3 className={`text-4xl font-extrabold italic tracking-tight leading-snug font-serif ${content.accentColor}`}>
                            "{content.poetry}"
                        </h3>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                            {content.tips.map((tip, i) => (
                                <div key={i} className="flex items-center gap-3 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                                    <div className={`w-2 h-2 rounded-full ${content.accentColor.replace('text', 'bg')}`}></div>
                                    <span className="text-sm font-bold text-text-medium">{tip}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Landmarks Section */}
                    <div className="flex flex-col gap-6">
                        <div className="flex justify-between items-center">
                            <h4 className="text-xl font-bold text-text-dark tracking-tight">Top 5 Landmarks in {content.city}</h4>
                            <div className="h-px bg-gray-100 flex-1 mx-6 hidden sm:block"></div>
                        </div>

                        {loading ? (
                            <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                                {[1,2,3].map(i => (
                                    <div key={i} className="w-48 h-56 bg-gray-50 rounded-[32px] animate-pulse shrink-0"></div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex gap-6 overflow-x-auto pb-6 no-scrollbar snap-x">
                                {landmarks.map((place) => (
                                    <div 
                                        key={place._id} 
                                        className="w-56 bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden group/card flex flex-col shrink-0 snap-start hover:shadow-xl transition-all duration-500"
                                    >
                                        <div className="h-32 relative overflow-hidden">
                                            <img 
                                                src={getPlaceImage(place)} 
                                                className="w-full h-full object-cover group-hover/card:scale-110 transition-transform duration-700" 
                                                alt={place.name} 
                                            />
                                            <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-2 py-1 rounded-lg flex items-center gap-1 font-bold text-[10px] shadow-sm">
                                                <Star className="w-2.5 h-2.5 text-yellow-500 fill-yellow-500" />
                                                {place.rating.toFixed(1)}
                                            </div>
                                        </div>
                                        <div className="p-4 flex flex-col flex-1">
                                            <h5 className="font-bold text-sm text-text-dark line-clamp-1 mb-1">{place.name}</h5>
                                            <div className="flex items-center gap-1 text-[10px] text-text-light font-medium mb-4">
                                                <MapPin className="w-2.5 h-2.5" /> {place.city}
                                            </div>
                                            <button 
                                                onClick={() => {
                                                    onClose();
                                                    navigate(`/place/${place._id}`);
                                                }}
                                                className="mt-auto w-full py-2 bg-primary text-white text-[10px] font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-blue-700 transition-all opacity-0 group-hover/card:opacity-100 translate-y-2 group-hover/card:translate-y-0 duration-300"
                                            >
                                                Visit One <ArrowRight className="w-3 h-3" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                <button 
                                    onClick={() => {
                                        onClose();
                                        navigate(`/planner?city=${content.city}`);
                                    }}
                                    className="w-56 rounded-[32px] border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-3 text-gray-400 hover:border-primary hover:text-primary transition-all p-6 shrink-0 snap-start group/all"
                                >
                                    <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center group-hover/all:bg-blue-50 group-hover/all:scale-110 transition-all">
                                        <Compass className="w-6 h-6" />
                                    </div>
                                    <span className="font-bold text-xs uppercase tracking-widest text-center">Start Your Journey in {content.city}</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VibeStorybookModal;
