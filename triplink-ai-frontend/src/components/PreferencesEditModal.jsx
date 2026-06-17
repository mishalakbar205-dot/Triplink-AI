import { useState, useEffect } from 'react';
import { X, Users, User, Heart, Compass, Car, Train, Globe, Check } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const BUDGET_OPTIONS = [
    { id: 'normal', label: 'Budget Friendly', sub: 'Economy focus' },
    { id: 'midRange', label: 'Mid Range', sub: 'Comfort & Value' },
    { id: 'luxury', label: 'Luxury', sub: 'Premium Experience' }
];

const TRAVEL_OPTIONS = [
    { id: 'solo', label: 'Solo', icon: User },
    { id: 'couple', label: 'Couple', icon: Heart },
    { id: 'family', label: 'Family', icon: Users },
    { id: 'group', label: 'Group', icon: Compass }
];

const TRANSPORT_OPTIONS = [
    { id: 'public_transport', label: 'Public Transport', icon: Train },
    { id: 'private_car', label: 'Private Car', icon: Car },
    { id: 'any', label: 'Any / Flexible', icon: Globe }
];

const PreferencesEditModal = ({ isOpen, onClose, currentPreferences, onUpdate }) => {
    const [budgetType, setBudgetType] = useState(currentPreferences?.budgetType || 'normal');
    const [travelType, setTravelType] = useState(currentPreferences?.travelType || 'solo');
    const [transportPreference, setTransportPreference] = useState(currentPreferences?.transportPreference || 'any');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (currentPreferences) {
            setBudgetType(currentPreferences.budgetType || 'normal');
            setTravelType(currentPreferences.travelType || 'solo');
            setTransportPreference(currentPreferences.transportPreference || 'any');
        }
    }, [currentPreferences, isOpen]);

    if (!isOpen) return null;

    const handleSave = async () => {
        setLoading(true);
        try {
            const res = await api.post('/user/onboarding', {
                budgetType,
                travelType,
                transportPreference
            });
            onUpdate(res.data.data.preferences);
            toast.success("Preferences updated successfully!");
            onClose();
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Failed to update preferences");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="bg-white w-full max-w-5xl rounded-[40px] shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-300">
                {/* Header */}
                <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <div>
                        <h2 className="text-2xl font-bold text-text-dark">Travel Preferences</h2>
                        <p className="text-sm text-text-light font-medium uppercase tracking-wider mt-1">Tailor your trip planning experience</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <X className="w-6 h-6 text-gray-400" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8 lg:p-10">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                        
                        {/* Budget */}
                        <div className="flex flex-col gap-6">
                            <h3 className="text-sm font-bold text-primary uppercase tracking-widest flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-primary"></div> Budget Type
                            </h3>
                            <div className="flex flex-col gap-3">
                                {BUDGET_OPTIONS.map((opt) => (
                                    <button 
                                        key={opt.id}
                                        onClick={() => setBudgetType(opt.id)}
                                        className={`flex items-center gap-4 p-5 rounded-3xl border-2 transition-all text-left ${budgetType === opt.id ? 'border-primary bg-blue-50/50 shadow-md' : 'border-gray-50 bg-gray-50/50 hover:border-gray-200'}`}
                                    >
                                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${budgetType === opt.id ? 'border-primary' : 'border-gray-300'}`}>
                                            {budgetType === opt.id && <div className="w-3 h-3 rounded-full bg-primary"></div>}
                                        </div>
                                        <div>
                                            <span className={`block font-bold text-sm uppercase tracking-wide ${budgetType === opt.id ? 'text-primary' : 'text-text-dark'}`}>{opt.label}</span>
                                            <span className="block text-[10px] font-bold text-text-light uppercase tracking-widest mt-1">{opt.sub}</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Travel Type */}
                        <div className="flex flex-col gap-6">
                            <h3 className="text-sm font-bold text-primary uppercase tracking-widest flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-primary"></div> Travel Style
                            </h3>
                            <div className="grid grid-cols-2 gap-3">
                                {TRAVEL_OPTIONS.map((opt) => (
                                    <button 
                                        key={opt.id}
                                        onClick={() => setTravelType(opt.id)}
                                        className={`flex flex-col items-center justify-center gap-3 p-6 rounded-3xl border-2 transition-all ${travelType === opt.id ? 'border-primary bg-blue-50/50 text-primary shadow-md' : 'border-gray-50 bg-gray-50/50 text-text-light hover:border-gray-200 hover:text-text-dark'}`}
                                    >
                                        <opt.icon className="w-8 h-8" />
                                        <span className="font-bold text-[10px] uppercase tracking-widest">{opt.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Transport */}
                        <div className="flex flex-col gap-6">
                            <h3 className="text-sm font-bold text-primary uppercase tracking-widest flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-primary"></div> Transport
                            </h3>
                            <div className="flex flex-col gap-3">
                                {TRANSPORT_OPTIONS.map((opt) => (
                                    <button 
                                        key={opt.id}
                                        onClick={() => setTransportPreference(opt.id)}
                                        className={`flex items-center gap-4 p-5 rounded-3xl border-2 transition-all text-left ${transportPreference === opt.id ? 'border-primary bg-blue-50/50 shadow-md' : 'border-gray-50 bg-gray-50/50 hover:border-gray-200'}`}
                                    >
                                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 transition-colors ${transportPreference === opt.id ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-white text-text-light'}`}>
                                            <opt.icon className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <span className={`block font-bold text-sm uppercase tracking-wide ${transportPreference === opt.id ? 'text-primary' : 'text-text-dark'}`}>{opt.label}</span>
                                            <span className="block text-[10px] font-bold text-text-light uppercase tracking-widest mt-1">Preference</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>

                {/* Footer */}
                <div className="p-8 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-4">
                    <button 
                        onClick={onClose}
                        className="px-8 py-3 rounded-2xl border border-gray-200 font-bold text-text-medium hover:bg-white transition-all"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleSave}
                        disabled={loading}
                        className={`px-10 py-3 rounded-2xl bg-primary text-white font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                        {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PreferencesEditModal;
