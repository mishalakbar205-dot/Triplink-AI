import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, MapPin, Users, Globe, Lock, Trash2, Send, ChevronDown, Check, X, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const DiaryPage = () => {
    const navigate = useNavigate();
    const [trips, setTrips] = useState([]);
    const [loadingTrips, setLoadingTrips] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [previewUrls, setPreviewUrls] = useState([]);
    const [tripPlaces, setTripPlaces] = useState([]);
    const [loadingPlaces, setLoadingPlaces] = useState(false);
    const [selectedPlaces, setSelectedPlaces] = useState([]);
    const [showDiscardModal, setShowDiscardModal] = useState(false);
    const fileInputRef = useRef(null);

    const [form, setForm] = useState({
        tripId: '',
        title: '',
        notes: '',
        mood: '😊',
        visibility: 'private'
    });

    useEffect(() => {
        const fetchTrips = async () => {
            try {
                const res = await api.get('/trips');
                setTrips(res.data.data.trips);
                if (res.data.data.trips.length > 0) {
                    setForm(f => ({ ...f, tripId: res.data.data.trips[0]._id }));
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoadingTrips(false);
            }
        };
        fetchTrips();
    }, []);

    useEffect(() => {
        return () => {
            previewUrls.forEach(url => URL.revokeObjectURL(url));
        };
    }, [previewUrls]);

    useEffect(() => {
        const fetchTripPlaces = async () => {
            if (!form.tripId) return;
            setLoadingPlaces(true);
            try {
                const res = await api.get(`/trips/${form.tripId}`);
                const itinerary = res.data.data.trip?.itinerary || [];
                
                const uniquePlacesMap = new Map();
                itinerary.forEach(item => {
                    if (item.placeId && !uniquePlacesMap.has(item.placeId._id)) {
                        uniquePlacesMap.set(item.placeId._id, item.placeId);
                    }
                });
                setTripPlaces(Array.from(uniquePlacesMap.values()));
                setSelectedPlaces([]);
            } catch (err) {
                console.error("Failed to fetch trip details", err);
            } finally {
                setLoadingPlaces(false);
            }
        };
        fetchTripPlaces();
    }, [form.tripId]);

    const handleFileSelect = (e) => {
        const files = Array.from(e.target.files);
        if (files.length + selectedFiles.length > 5) {
            toast.error("You can only upload up to 5 photos.");
            return;
        }

        const validFiles = files.filter(file => file.type.startsWith('image/'));
        if (validFiles.length !== files.length) {
            toast.error("Some files were not image formats and were skipped.");
        }

        const newFiles = [...selectedFiles, ...validFiles].slice(0, 5);
        setSelectedFiles(newFiles);

        const newUrls = newFiles.map(file => URL.createObjectURL(file));
        setPreviewUrls(newUrls);
        
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const removeFile = (indexToRemove) => {
        const newFiles = selectedFiles.filter((_, idx) => idx !== indexToRemove);
        const newUrls = previewUrls.filter((_, idx) => idx !== indexToRemove);
        setSelectedFiles(newFiles);
        setPreviewUrls(newUrls);
    };

    const handlePlaceToggle = (placeId) => {
        setSelectedPlaces(prev => 
            prev.includes(placeId) ? prev.filter(id => id !== placeId) : [...prev, placeId]
        );
    };

    const handlePublish = async () => {
        if (!form.title || !form.notes) return toast.error("Title and narrative are required");
        setIsSubmitting(true);
        try {
            let photoUrls = [];

            if (selectedFiles.length > 0) {
                const formData = new FormData();
                selectedFiles.forEach(file => {
                    formData.append('photos', file);
                });

                const uploadRes = await api.post('/diary/upload', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                photoUrls = uploadRes.data.data.photos;
            }

            await api.post('/diary', {
                ...form,
                placesVisited: selectedPlaces,
                photos: photoUrls
            });
            toast.success("Diary entry published!");
            navigate('/profile');
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to publish diary");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex flex-col gap-8 pb-10 max-w-6xl mx-auto">
            
            {/* Page Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h1 className="text-3xl font-bold text-text-dark">New Diary Entry</h1>
                    <p className="text-text-medium mt-1">Capture the soul of your journey through stories and light.</p>
                </div>
                <div className="flex gap-4">
                    <button 
                        onClick={() => setShowDiscardModal(true)} 
                        className="btn-secondary"
                    >
                        Discard
                    </button>
                    <button 
                        onClick={handlePublish}
                        disabled={isSubmitting}
                        className="btn-primary flex items-center gap-2 shadow-xl shadow-primary/20"
                    >
                        {isSubmitting ? 'Publishing...' : 'Publish Entry'} <Send className="w-4 h-4" />
                    </button>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
                
                {/* LEFT: CONTENT EDITOR (60%) */}
                <div className="lg:w-[60%] flex flex-col gap-8">
                    <div className="bg-white rounded-3xl p-8 border border-gray-50 shadow-sm flex flex-col gap-8">
                        <div>
                            <label className="block text-[10px] font-bold text-primary uppercase tracking-widest mb-3">Associate with Trip</label>
                            <div className="relative">
                                <select 
                                    className="w-full bg-gray-50 border border-gray-100 rounded-xl p-4 font-bold text-text-dark outline-none appearance-none focus:bg-white focus:border-blue-100 transition-all cursor-pointer"
                                    value={form.tripId}
                                    onChange={(e) => setForm({ ...form, tripId: e.target.value })}
                                >
                                    {loadingTrips ? (
                                        <option>Loading your trips...</option>
                                    ) : (
                                        trips.map(t => (
                                            <option key={t._id} value={t._id}>Trip to {t.city} ({new Date(t.dateFrom).getFullYear()})</option>
                                        ))
                                    )}
                                </select>
                                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold text-primary uppercase tracking-widest mb-3">Entry Title</label>
                            <input 
                                type="text" 
                                placeholder="Where did your mind wander today?" 
                                className="w-full bg-gray-50 border border-gray-100 rounded-xl p-4 font-bold text-xl text-text-dark outline-none focus:bg-white focus:border-blue-100 transition-all"
                                value={form.title}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                            />
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold text-primary uppercase tracking-widest mb-3">The Narrative</label>
                            <textarea 
                                placeholder="Start typing your story..." 
                                className="w-full bg-gray-50 border border-gray-100 rounded-xl p-6 h-64 resize-none font-medium text-text-medium outline-none focus:bg-white focus:border-blue-100 transition-all leading-relaxed"
                                value={form.notes}
                                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                            />
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold text-primary uppercase tracking-widest mb-4">How was the vibe today?</label>
                            <div className="flex gap-4">
                                {[
                                    { emoji: '✨', label: 'Magical' }, 
                                    { emoji: '😊', label: 'Relaxed' }, 
                                    { emoji: '🍜', label: 'Culinary' }, 
                                    { emoji: '⛩️', label: 'Sightseeing' }, 
                                    { emoji: '🚲', label: 'Active' }
                                ].map((mood) => (
                                    <button 
                                        key={mood.emoji}
                                        title={mood.label}
                                        onClick={() => setForm({ ...form, mood: mood.emoji })}
                                        className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl transition-all ${form.mood === mood.emoji ? 'bg-blue-100 ring-4 ring-primary/20 scale-110' : 'bg-gray-50 hover:bg-gray-100'}`}
                                    >
                                        {mood.emoji}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT: PHOTO & SETTINGS (40%) */}
                <div className="flex-1 flex flex-col gap-6">
                    
                    {/* Add Photos */}
                    <div className="bg-white rounded-3xl p-8 border border-gray-50 shadow-sm flex flex-col items-center text-center gap-4">
                        <div 
                            className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-primary mb-2 cursor-pointer hover:bg-blue-100 transition-all"
                            onClick={() => fileInputRef.current?.click()}
                        >
                             <Camera className="w-8 h-8 pointer-events-none" />
                        </div>
                        <div>
                            <h3 className="font-bold text-text-dark">Add Photos</h3>
                            <p className="text-xs text-text-light font-medium mt-1">Drag and drop or click to browse. Max 5 images.</p>
                        </div>

                        <input 
                            type="file" 
                            multiple 
                            accept="image/*" 
                            className="hidden" 
                            ref={fileInputRef} 
                            onChange={handleFileSelect} 
                        />

                        <div className="w-full border-2 border-dashed border-gray-100 rounded-2xl p-4 flex gap-4 overflow-x-auto min-h-24 justify-center items-center">
                             {previewUrls.length === 0 ? (
                                <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest italic">No photos attached</span>
                             ) : (
                                previewUrls.map((url, idx) => (
                                    <div key={idx} className="relative shrink-0 group">
                                        <img src={url} alt="Preview" className="h-20 w-20 object-cover rounded-xl shadow-sm" />
                                        <button 
                                            onClick={() => removeFile(idx)}
                                            className="absolute -top-2 -right-2 bg-white text-red-500 rounded-full p-1 hover:bg-red-50 transition-all shadow-md opacity-0 group-hover:opacity-100"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))
                             )}
                        </div>
                    </div>

                    {/* Places Visited */}
                    <div className="bg-white rounded-3xl p-8 border border-gray-50 shadow-sm flex flex-col gap-4">
                        <h3 className="text-[10px] font-bold text-primary uppercase tracking-widest">Places Visited</h3>
                        {loadingPlaces ? (
                            <p className="text-xs text-text-light font-medium italic">Loading places...</p>
                        ) : tripPlaces.length === 0 ? (
                            <p className="text-xs text-text-light font-medium italic">No places found in this trip itinerary.</p>
                        ) : (
                            <div className="flex flex-col gap-3">
                                {tripPlaces.map((place) => (
                                    <label key={place._id} className="flex items-center gap-3 cursor-pointer group">
                                        <div className={`w-5 h-5 border-2 rounded flex items-center justify-center transition-all ${selectedPlaces.includes(place._id) ? 'border-primary' : 'border-gray-200 group-hover:border-primary'}`}>
                                            <div className={`w-2 h-2 bg-primary rounded-sm transition-opacity ${selectedPlaces.includes(place._id) ? 'opacity-100' : 'opacity-0'}`}></div>
                                        </div>
                                        <input 
                                            type="checkbox" 
                                            className="hidden" 
                                            checked={selectedPlaces.includes(place._id)}
                                            onChange={() => handlePlaceToggle(place._id)}
                                        />
                                        <span className={`text-sm font-bold transition-colors ${selectedPlaces.includes(place._id) ? 'text-primary' : 'text-text-medium'}`}>
                                            {place.name}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Visibility */}
                    <div className="bg-white rounded-3xl p-8 border border-gray-50 shadow-sm flex flex-col gap-6">
                        <div>
                            <h3 className="font-bold text-text-dark">Entry Visibility</h3>
                            <p className="text-xs text-text-light font-medium mt-1">Control who can read this story.</p>
                        </div>
                        <div className="flex gap-2 p-1 bg-gray-50 rounded-full">
                            <button 
                                onClick={() => setForm({ ...form, visibility: 'private' })}
                                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-full text-xs font-bold transition-all ${form.visibility === 'private' ? 'bg-primary text-white shadow-lg' : 'text-gray-400 hover:text-text-medium'}`}
                            >
                                <Lock className="w-4 h-4" /> Private
                            </button>
                            <button 
                                onClick={() => setForm({ ...form, visibility: 'public' })}
                                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-full text-xs font-bold transition-all ${form.visibility === 'public' ? 'bg-primary text-white shadow-lg' : 'text-gray-400 hover:text-text-medium'}`}
                            >
                                <Globe className="w-4 h-4" /> Public
                            </button>
                        </div>
                    </div>

                </div>

            </div>

            <footer className="mt-10 pt-10 border-t border-gray-100 flex flex-col items-center gap-4">
                 <span className="text-[10px] font-bold text-gray-300 uppercase tracking-[4px]">The Fluid Voyager • Diary Module</span>
                 <div className="flex gap-6 text-[11px] font-bold text-gray-400">
                    <span className="hover:text-text-medium cursor-pointer">GUIDELINES</span>
                    <span className="divider bg-gray-200 w-px h-3"></span>
                    <span className="hover:text-text-medium cursor-pointer">DATA PRIVACY</span>
                    <span className="divider bg-gray-200 w-px h-3"></span>
                    <span className="hover:text-text-medium cursor-pointer">SUPPORT</span>
                 </div>
            </footer>

            {/* Custom Discard Modal */}
            {showDiscardModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowDiscardModal(false)}></div>
                    <div className="bg-white rounded-3xl p-8 max-w-md w-full relative z-10 shadow-2xl flex flex-col items-center text-center opacity-100 scale-100 transition-all">
                        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-red-500 mb-6">
                            <AlertTriangle className="w-8 h-8" />
                        </div>
                        <h2 className="text-2xl font-bold text-text-dark mb-2">Discard Entry?</h2>
                        <p className="text-text-medium mb-8 font-medium">Are you sure you want to discard this entry? All your notes and photos will be lost.</p>
                        <div className="flex flex-col gap-3 w-full">
                            <button 
                                onClick={() => navigate('/profile')}
                                className="w-full py-4 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold transition-all shadow-lg shadow-red-500/30"
                            >
                                Yes, Discard
                            </button>
                            <button 
                                onClick={() => setShowDiscardModal(false)}
                                className="w-full py-4 bg-gray-50 hover:bg-gray-100 text-text-dark rounded-xl font-bold transition-all"
                            >
                                Continue Writing
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DiaryPage;
