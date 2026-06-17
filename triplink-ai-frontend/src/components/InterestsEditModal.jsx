import { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const INTERESTS = [
  { id: 'nature', label: 'Nature', emoji: '🌿', img: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=400&auto=format&fit=crop' },
  { id: 'food', label: 'Food', emoji: '🍕', img: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=400&auto=format&fit=crop' },
  { id: 'adventure', label: 'Adventure', emoji: '🧗', img: 'https://images.unsplash.com/photo-1522163182402-834f871fd851?q=80&w=400&auto=format&fit=crop' },
  { id: 'culture', label: 'Culture', emoji: '🏛️', img: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?q=80&w=400&auto=format&fit=crop' },
  { id: 'shopping', label: 'Shopping', emoji: '🛍️', img: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=400&auto=format&fit=crop' },
  { id: 'nightlife', label: 'Nightlife', emoji: '🥂', img: 'https://images.unsplash.com/photo-1566737236500-c8ac43014a67?q=80&w=400&auto=format&fit=crop' },
  { id: 'religious', label: 'Religious', emoji: '🕌', img: 'https://images.unsplash.com/photo-1548661710-7f540c9c56d6?q=80&w=400&auto=format&fit=crop' },
  { id: 'photography', label: 'Photography', emoji: '📷', img: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=400&auto=format&fit=crop' },
  { id: 'wellness', label: 'Wellness', emoji: '🧘', img: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400&auto=format&fit=crop' }
];

const InterestsEditModal = ({ isOpen, onClose, currentInterests, onUpdate }) => {
    const [selected, setSelected] = useState(currentInterests || []);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setSelected(currentInterests || []);
    }, [currentInterests, isOpen]);

    if (!isOpen) return null;

    const toggleInterest = (id) => {
        setSelected(prev => 
            prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
        );
    };

    const handleSave = async () => {
        if (selected.length === 0) {
            toast.error("Please select at least one interest");
            return;
        }

        setLoading(true);
        try {
            const res = await api.post('/user/onboarding', { interests: selected });
            onUpdate(res.data.data.preferences.interests);
            toast.success("Interests updated successfully!");
            onClose();
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Failed to update interests");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="bg-white w-full max-w-4xl rounded-[40px] shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-300">
                {/* Header */}
                <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <div>
                        <h2 className="text-2xl font-bold text-text-dark">Manage Interests</h2>
                        <p className="text-sm text-text-light font-medium uppercase tracking-wider mt-1">Select your travel vibes</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <X className="w-6 h-6 text-gray-400" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8 lg:p-10">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                        {INTERESTS.map((interest) => {
                            const isSelected = selected.includes(interest.id);
                            return (
                                <div 
                                    key={interest.id}
                                    onClick={() => toggleInterest(interest.id)}
                                    className={`group relative h-40 rounded-3xl overflow-hidden cursor-pointer transition-all duration-300 border-4 ${isSelected ? 'border-primary ring-4 ring-primary/10 scale-[1.02]' : 'border-transparent hover:border-gray-200'}`}
                                >
                                    <img src={interest.img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={interest.label} />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-5">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xl">{interest.emoji}</span>
                                            <span className="font-bold text-white text-base tracking-tight">{interest.label}</span>
                                        </div>
                                    </div>
                                    {isSelected && (
                                        <div className="absolute top-4 right-4 bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center shadow-lg animate-in zoom-in-50 duration-300">
                                            <Check className="w-5 h-5 stroke-[3px]" />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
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

export default InterestsEditModal;
