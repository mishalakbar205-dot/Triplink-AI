import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, MapPin, Globe, Calendar, Edit2, LogOut, Lock, BookOpen, Users, Compass, Plus, Star, ChevronRight, Bookmark } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import api from '../services/api';
import ProfileEditModal from '../components/ProfileEditModal';
import ChangePasswordModal from '../components/ChangePasswordModal';
import InterestsEditModal from '../components/InterestsEditModal';
import PreferencesEditModal from '../components/PreferencesEditModal';

const ProfilePage = () => {
    const { user: authUser, logout } = useAuth();
    const navigate = useNavigate();
    const [profileData, setProfileData] = useState(null);
    const [diaries, setDiaries] = useState([]);
    const [savedTrips, setSavedTrips] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isCollectionsModalOpen, setIsCollectionsModalOpen] = useState(false);
    const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);
    const [isInterestsModalOpen, setIsInterestsModalOpen] = useState(false);
    const [isPreferencesModalOpen, setIsPreferencesModalOpen] = useState(false);
    const [uploadingPhoto, setUploadingPhoto] = useState(false);
    const fileInputRef = useRef(null);

    const handlePhotoUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('photo', file);

        try {
            setUploadingPhoto(true);
            const res = await api.patch('/user/profile-photo', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            handleProfileUpdate({ profilePhoto: res.data.data.profilePhoto });
            toast.success("Profile photo updated successfully!");
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to upload photo");
        } finally {
            setUploadingPhoto(false);
        }
    };

    useEffect(() => {
        const fetchProfileData = async () => {
            try {
                // Fetch each API independently so one failure doesn't block the others
                const profileRes = await api.get('/user/profile');
                setProfileData(profileRes.data.data);
            } catch (err) {
                console.error('❌ Profile Load Error:', err);
                toast.error("Failed to load profile data");
            }

            try {
                const diariesRes = await api.get('/diary');
                setDiaries(diariesRes.data.data.diaries || []);
            } catch (err) {
                console.error('❌ Diaries Load Error:', err);
            }

            try {
                const tripsRes = await api.get('/trips?saved=true');
                setSavedTrips(tripsRes.data.data.trips || []);
            } catch (err) {
                console.error('❌ Saved Trips Load Error:', err);
            }

            setLoading(false);
        };
        fetchProfileData();
    }, []);

    const handleLogout = () => {
        logout();
        toast.success("Logged out successfully");
        navigate('/login');
    };

    const handleProfileUpdate = (updatedUser) => {
        setProfileData(prev => ({
            ...prev,
            user: { ...prev.user, ...updatedUser }
        }));
    };

    const handleInterestsUpdate = (updatedInterests) => {
        setProfileData(prev => ({
            ...prev,
            preferences: { ...prev.preferences, interests: updatedInterests }
        }));
    };

    const handlePreferencesUpdate = (updatedPreferences) => {
        setProfileData(prev => ({
            ...prev,
            preferences: { ...prev.preferences, ...updatedPreferences }
        }));
    };

    if (loading) return (
        <div className="flex items-center justify-center h-[60vh]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
    );

    if (!profileData) return (
        <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
            <p className="text-red-500 font-semibold">Failed to load profile. Please check if the backend is running.</p>
            <button onClick={() => window.location.reload()} className="px-6 py-2 bg-primary text-white rounded-full font-bold">Retry</button>
        </div>
    );

    const { user, preferences, stats } = profileData;

    return (
        <div className="flex flex-col gap-10 pb-20 max-w-6xl mx-auto">
            
            {/* 1. COVER & AVATAR SECTION */}
            <div className="relative">
                <div className="h-64 rounded-[32px] overflow-hidden shadow-sm border border-gray-100 relative group">
                    <img 
                        src={user.coverImage || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=2000&auto=format&fit=crop"} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                        alt="Cover" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
                    <button 
                        onClick={() => setIsEditModalOpen(true)}
                        className="absolute top-6 right-6 px-5 py-2.5 bg-black/40 backdrop-blur-md text-white rounded-full text-sm font-bold flex items-center gap-2 border border-white/20 hover:bg-black/60 transition-all"
                    >
                        <Edit2 className="w-4 h-4" /> Edit Profile
                    </button>
                    
                    <div className="absolute bottom-6 left-10 flex items-end gap-6">
                        <div className="relative">
                            <img 
                                src={user.profilePhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`} 
                                className={`w-32 h-32 rounded-[32px] border-6 border-white bg-white shadow-2xl object-cover ${uploadingPhoto ? 'opacity-50' : ''}`} 
                                alt="Avatar" 
                            />
                            {uploadingPhoto && (
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                                </div>
                            )}
                            <button 
                                onClick={() => fileInputRef.current?.click()}
                                disabled={uploadingPhoto}
                                className="absolute -bottom-2 -right-2 w-10 h-10 bg-primary text-white rounded-2xl flex items-center justify-center shadow-lg border-4 border-white hover:bg-blue-700 transition-all cursor-pointer disabled:opacity-50"
                            >
                                <Camera className="w-5 h-5" />
                            </button>
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                className="hidden" 
                                accept="image/*" 
                                onChange={handlePhotoUpload} 
                            />
                        </div>
                        <div className="mb-2">
                             <h1 className="text-4xl font-bold text-white mb-1">{user.name}</h1>
                             <div className="flex items-center gap-3 text-blue-50 text-sm font-medium">
                                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {user.location || 'Pakistan'}</span>
                                <span className="opacity-40">|</span>
                                <span className="flex items-center gap-1">
                                    <Calendar className="w-3.5 h-3.5" /> 
                                    Joined {new Date(user.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
                                </span>
                             </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* LEFT COLUMN */}
                <div className="lg:w-[35%] flex flex-col gap-6">
                    <div className="bg-white rounded-3xl p-8 border border-gray-50 shadow-sm flex flex-col gap-4">
                        <h3 className="text-primary font-bold uppercase tracking-widest text-[10px]">About Me</h3>
                        <p className="text-text-medium leading-relaxed font-semibold opacity-80">{user.bio || 'Passionate traveler.'}</p>
                    </div>

                    <div className="flex flex-col gap-4">
                        <div className="bg-primary rounded-3xl p-8 text-white shadow-xl shadow-primary/20 flex flex-col items-center text-center">
                            <span className="text-5xl font-bold mb-2">{stats.trips}</span>
                            <span className="text-xs font-bold uppercase tracking-[4px] opacity-70">Trips Planned</span>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white rounded-3xl p-6 border border-gray-50 shadow-sm flex flex-col items-center text-center">
                                <span className="text-2xl font-bold text-primary mb-1">{stats.companions}</span>
                                <span className="text-[10px] font-bold text-text-light uppercase tracking-widest">Matches</span>
                            </div>
                            <div className="bg-white rounded-3xl p-6 border border-gray-50 shadow-sm flex flex-col items-center text-center">
                                <div className="p-2 bg-blue-50 rounded-xl mb-2"><BookOpen className="w-5 h-5 text-primary" /></div>
                                <span className="text-[10px] font-bold text-text-medium uppercase tracking-widest">{stats.diaries} Diaries</span>
                            </div>
                            <div className="bg-white rounded-3xl p-6 border border-gray-50 shadow-sm flex flex-col items-center text-center">
                                <div className="p-2 bg-green-50 rounded-xl mb-2"><MapPin className="w-5 h-5 text-green-500" /></div>
                                <span className="text-[10px] font-bold text-text-medium uppercase tracking-widest">{stats.visitedCount || 0} Visited</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-3xl p-8 border border-gray-50 shadow-sm flex flex-col gap-4">
                        <h3 className="text-text-light font-bold uppercase tracking-widest text-[10px]">Account Settings</h3>
                        <div className="flex flex-col gap-3">
                            <button onClick={() => setIsCollectionsModalOpen(true)} className="w-full text-left p-4 rounded-2xl bg-primary/5 border border-primary/20 text-primary font-bold text-sm flex justify-between items-center hover:bg-primary/10 transition-all">
                                <span className="flex items-center gap-3"><Bookmark className="w-4 h-4" /> My Collections</span> 
                                <span className="bg-primary text-white text-[10px] px-2 py-0.5 rounded-full">{savedTrips.length}</span>
                            </button>
                            <button onClick={() => setIsChangePasswordModalOpen(true)} className="w-full text-left p-4 rounded-2xl border border-gray-100 font-bold text-text-medium text-sm flex justify-between items-center hover:bg-gray-50 transition-all">
                                <span>Change Password</span> <Lock className="w-4 h-4 text-gray-300" />
                            </button>
                            <button onClick={handleLogout} className="w-full text-left p-4 rounded-2xl border border-red-50 text-red-500 font-bold text-sm flex justify-between items-center hover:bg-red-50 transition-all">
                                <span>Logout Session</span> <LogOut className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN */}
                <div className="flex-1 flex flex-col gap-8">
                    <div className="bg-white rounded-[40px] p-8 md:p-10 border border-gray-50 shadow-sm flex flex-col gap-8">
                        <div className="flex justify-between items-center">
                            <h3 className="text-xl font-bold text-text-dark">My Interests</h3>
                            <button 
                                onClick={() => setIsInterestsModalOpen(true)}
                                className="text-primary font-bold text-sm uppercase tracking-widest hover:underline"
                            >
                                Manage
                            </button>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            {preferences?.interests?.map((tag) => (
                                <span key={tag} className="bg-gray-100 text-text-dark px-6 py-2.5 rounded-full text-sm font-bold border border-transparent hover:border-primary hover:bg-blue-50 transition-all capitalize">{tag}</span>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white rounded-[40px] p-10 border border-gray-50 shadow-sm">
                        <div className="flex justify-between items-center mb-8">
                            <h3 className="font-bold text-text-dark text-xl">Travel Preferences</h3>
                            <button 
                                onClick={() => setIsPreferencesModalOpen(true)}
                                className="text-primary font-bold text-sm uppercase tracking-widest hover:underline"
                            >
                                Manage
                            </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                                <span className="text-[10px] font-bold text-primary uppercase tracking-[2px] mb-3 block">Travel Style</span>
                                <p className="font-bold text-text-dark capitalize">{preferences?.travelType || 'Solo'}</p>
                            </div>
                            <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                                <span className="text-[10px] font-bold text-primary uppercase tracking-[2px] mb-3 block">Budget</span>
                                <p className="font-bold text-text-dark capitalize">{preferences?.budgetType || 'Normal'}</p>
                            </div>
                            <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                                <span className="text-[10px] font-bold text-primary uppercase tracking-[2px] mb-3 block">Transport</span>
                                <p className="font-bold text-text-dark capitalize">{preferences?.transportPreference || 'Any'}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-[40px] p-10 border border-gray-50 shadow-sm flex flex-col gap-8">
                        <div className="flex justify-between items-center">
                            <h3 className="font-bold text-text-dark text-xl uppercase tracking-widest">Recent Diaries</h3>
                            <button onClick={() => navigate('/diary')} className="px-5 py-2.5 bg-blue-50 text-primary rounded-xl font-bold text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-primary hover:text-white transition-all">
                                <Plus className="w-4 h-4" /> New Entry
                            </button>
                        </div>
                        {diaries.length === 0 ? (
                            <div className="py-10 text-center border-2 border-dashed border-gray-100 rounded-3xl">
                                <p className="text-text-light font-medium uppercase tracking-[4px]">No published diaries yet</p>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-4">
                                {diaries.slice(0, 3).map((diary) => (
                                    <div key={diary._id} className="group p-6 rounded-3xl hover:bg-gray-50 transition-all border border-transparent hover:border-gray-100 flex gap-6 cursor-pointer">
                                        <div className="w-24 h-24 rounded-2xl bg-gray-100 overflow-hidden flex-shrink-0">
                                            <img src={diary.photos?.[0] || "https://images.unsplash.com/photo-1596422846543-74c6eb28f09d?q=80&w=200&fit=crop"} className="w-full h-full object-cover opacity-80 group-hover:opacity-100" />
                                        </div>
                                        <div className="flex-1 flex flex-col gap-1">
                                            <div className="flex justify-between items-start">
                                                <h4 className="font-bold text-lg text-text-dark">{diary.title}</h4>
                                                <span className="text-[10px] text-text-light">{new Date(diary.createdAt).toLocaleDateString()}</span>
                                            </div>
                                            <p className="text-sm text-text-medium line-clamp-2 opacity-70">{diary.notes}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <ProfileEditModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} user={user} onUpdate={handleProfileUpdate} />
            <ChangePasswordModal isOpen={isChangePasswordModalOpen} onClose={() => setIsChangePasswordModalOpen(false)} />
            <InterestsEditModal isOpen={isInterestsModalOpen} onClose={() => setIsInterestsModalOpen(false)} currentInterests={preferences?.interests} onUpdate={handleInterestsUpdate} />
            <PreferencesEditModal isOpen={isPreferencesModalOpen} onClose={() => setIsPreferencesModalOpen(false)} currentPreferences={preferences} onUpdate={handlePreferencesUpdate} />

            {isCollectionsModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsCollectionsModalOpen(false)}></div>
                    <div className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[80vh]">
                        <div className="p-8 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="text-2xl font-bold text-text-dark flex items-center gap-3"><Bookmark className="w-6 h-6 text-primary" /> My Collections</h3>
                            <button onClick={() => setIsCollectionsModalOpen(false)} className="w-10 h-10 rounded-full border flex items-center justify-center"><Plus className="w-6 h-6 rotate-45" /></button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-8">
                            {savedTrips.length === 0 ? (
                                <div className="py-20 text-center flex flex-col items-center gap-4">
                                    <h4 className="text-xl font-bold">No trips saved</h4>
                                    <button onClick={() => navigate('/planner')} className="bg-primary text-white px-8 py-3 rounded-full font-bold">Start Planning</button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-4">
                                    {savedTrips.map((trip) => (
                                        <div key={trip._id} onClick={() => { setIsCollectionsModalOpen(false); navigate(`/trips/${trip._id}`); }} className="p-6 bg-white border rounded-3xl flex items-center justify-between hover:border-primary transition-all cursor-pointer">
                                            <h5 className="font-bold text-xl">{trip.city}</h5>
                                            <ChevronRight className="w-5 h-5 text-primary" />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProfilePage;
