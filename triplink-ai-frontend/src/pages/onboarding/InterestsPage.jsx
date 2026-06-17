import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ArrowLeft } from 'lucide-react';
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

const InterestsPage = () => {
  const [selected, setSelected] = useState([]);
  const navigate = useNavigate();

  const toggleInterest = (id) => {
    setSelected(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleContinue = () => {
    if (selected.length === 0) {
      toast.error('Select at least one vibe to continue');
      return;
    }
    navigate('/onboarding/preferences', { state: { interests: selected } });
  };

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col">
      {/* 🧭 Top Bar / Progress */}
      <div className="bg-white border-b border-border-light sticky top-0 z-50">
        <div className="max-w-6xl w-full mx-auto px-8 h-20 flex justify-between items-center">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => navigate('/register')}
                className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-text-medium"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="font-bold text-text-dark text-xl uppercase tracking-widest">Set Up Profile</h1>
            </div>
            <div className="flex items-center gap-3">
               <span className="text-[11px] font-bold text-text-light uppercase tracking-widest">Step 2 of 4</span>
               <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: '50%' }}></div>
               </div>
            </div>
        </div>
      </div>

      {/* 🚀 Main Content */}
      <div className="flex-grow w-full max-w-6xl mx-auto px-8 py-16">
        <div className="text-center mb-16">
          <h2 className="text-[52px] font-bold text-text-dark mb-4 tracking-tight leading-tight">What are your interests?</h2>
          <p className="text-text-medium text-xl max-w-2xl mx-auto">
            Select your travel vibes to help us personalize your journey.
          </p>
        </div>

        {/* Interests Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-6 mb-20 animate-in fade-in slide-in-from-bottom-8 duration-700">
          {INTERESTS.map((interest) => {
            const isSelected = selected.includes(interest.id);
            return (
              <div 
                key={interest.id}
                onClick={() => toggleInterest(interest.id)}
                className={`group relative h-64 rounded-[40px] overflow-hidden cursor-pointer transition-all duration-500 shadow-sm border-4 ${isSelected ? 'border-primary ring-4 ring-primary/10 scale-[1.02]' : 'border-white hover:border-gray-200'}`}
              >
                <img src={interest.img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={interest.label} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-8">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{interest.emoji}</span>
                    <span className="font-bold text-white text-xl tracking-tight">{interest.label}</span>
                  </div>
                </div>
                {/* Checkmark overlay */}
                {isSelected && (
                  <div className="absolute top-6 right-6 bg-primary text-white w-10 h-10 rounded-full flex items-center justify-center shadow-2xl animate-in zoom-in-50 duration-300">
                    <Check className="w-6 h-6 stroke-[3px]" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 🛠️ Bottom Bar */}
        <div className="flex justify-center">
            <button 
              onClick={handleContinue}
              className="bg-primary hover:bg-blue-600 text-white rounded-full px-20 py-5 font-bold text-xl shadow-2xl shadow-primary/30 transition-all hover:scale-[1.05] active:scale-[0.98]"
            >
              Continue
            </button>
        </div>
      </div>
    </div>
  );
};

export default InterestsPage;
