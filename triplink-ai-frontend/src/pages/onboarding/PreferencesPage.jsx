import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Users, User, Heart, Compass, Car, Train, Globe, ArrowLeft } from 'lucide-react';
import api from '../../services/api';

const PreferencesPage = () => {
  const [budgetType, setBudgetType] = useState('normal');
  const [travelType, setTravelType] = useState('solo');
  const [transportPreference, setTransportPreference] = useState('any');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const interests = location.state?.interests || [];

  const handleFinish = async () => {
    setIsSubmitting(true);
    try {
       await api.post('/user/onboarding', {
           interests,
           budgetType,
           travelType,
           transportPreference
       });
       toast.success('Profile setup complete!');
       navigate('/home');
    } catch (e) {
       toast.error(e.response?.data?.message || 'Failed to save preferences');
    } finally {
       setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col">
      {/* 🧭 Top Bar / Progress */}
      <div className="bg-white border-b border-border-light sticky top-0 z-50">
        <div className="max-w-7xl w-full mx-auto px-8 h-20 flex justify-between items-center">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => navigate('/onboarding/interests')}
                className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-text-medium"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="font-bold text-text-dark text-xl uppercase tracking-widest">Set Up Profile</h1>
            </div>
            <div className="flex items-center gap-3">
               <span className="text-[11px] font-bold text-text-light uppercase tracking-widest">Step 3 of 4</span>
               <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: '75%' }}></div>
               </div>
            </div>
        </div>
      </div>

      {/* 🚀 Main Content */}
      <div className="flex-grow w-full max-w-7xl mx-auto px-8 py-16">
        <div className="text-center mb-16">
          <h2 className="text-[52px] font-bold text-text-dark mb-4 tracking-tight leading-tight">Your Travel Preferences</h2>
          <p className="text-text-medium text-xl max-w-2xl mx-auto text-balance">
            Help us understand how you like to travel. We'll tailor your routes and budget.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20 animate-in fade-in slide-in-from-bottom-8 duration-700">
           
           {/* SECTION 1 - Budget Type */}
           <div className="bg-white rounded-[40px] p-10 shadow-sm border border-border-light flex flex-col h-full">
              <h3 className="text-text-dark font-bold text-xl mb-8 uppercase tracking-widest border-b border-gray-100 pb-4">1. Budget Type</h3>
              <div className="flex flex-col gap-3">
                 {[
                   { id: 'normal', label: 'Budget Friendly', sub: 'Economy focus' },
                   { id: 'midrange', label: 'Mid Range', sub: 'Comfort & Value' },
                   { id: 'luxury', label: 'Luxury', sub: 'Premium Experience' }
                 ].map((opt) => (
                   <button 
                    key={opt.id}
                    onClick={() => setBudgetType(opt.id)}
                    className={`flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left ${budgetType === opt.id ? 'border-primary bg-blue-50/50 shadow-md' : 'border-gray-50 bg-gray-50/50 hover:border-gray-200'}`}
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

           {/* SECTION 2 - Travel Type */}
           <div className="bg-white rounded-[40px] p-10 shadow-sm border border-border-light flex flex-col h-full">
              <h3 className="text-text-dark font-bold text-xl mb-8 uppercase tracking-widest border-b border-gray-100 pb-4">2. Travel Type</h3>
              <div className="grid grid-cols-2 gap-3">
                 {[
                   { id: 'solo', label: 'Solo', icon: User },
                   { id: 'couple', label: 'Couple', icon: Heart },
                   { id: 'family', label: 'Family', icon: Users },
                   { id: 'group', label: 'Group', icon: Compass }
                 ].map((opt) => (
                   <button 
                    key={opt.id}
                    onClick={() => setTravelType(opt.id)}
                    className={`flex flex-col items-center justify-center gap-3 p-6 rounded-2xl border-2 transition-all ${travelType === opt.id ? 'border-primary bg-blue-50/50 text-primary shadow-md' : 'border-gray-50 bg-gray-50/50 text-text-light hover:border-gray-200 hover:text-text-dark font-bold'}`}
                   >
                     <opt.icon className="w-8 h-8" />
                     <span className="font-bold text-[10px] uppercase tracking-widest">{opt.label}</span>
                   </button>
                 ))}
              </div>
           </div>

           {/* SECTION 3 - Transport */}
           <div className="bg-white rounded-[40px] p-10 shadow-sm border border-border-light flex flex-col h-full">
              <h3 className="text-text-dark font-bold text-xl mb-8 uppercase tracking-widest border-b border-gray-100 pb-4">3. Transport</h3>
              <div className="flex flex-col gap-3">
                 {[
                   { id: 'public_transport', label: 'Public Transport', icon: Train },
                   { id: 'private_car', label: 'Private Car', icon: Car },
                   { id: 'any', label: 'Any / Flexible', icon: Globe }
                 ].map((opt) => (
                   <button 
                    key={opt.id}
                    onClick={() => setTransportPreference(opt.id)}
                    className={`flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left ${transportPreference === opt.id ? 'border-primary bg-blue-50/50 shadow-md' : 'border-gray-50 bg-gray-50/50 hover:border-gray-200'}`}
                   >
                     <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${transportPreference === opt.id ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-white text-text-light'}`}>
                        <opt.icon className="w-5 h-5" />
                     </div>
                     <div>
                        <span className={`block font-bold text-sm uppercase tracking-wide ${transportPreference === opt.id ? 'text-primary' : 'text-text-dark'}`}>{opt.label}</span>
                        <span className="block text-[10px] font-bold text-text-light uppercase tracking-widest mt-1">Movement Pref</span>
                     </div>
                   </button>
                 ))}
              </div>
           </div>

        </div>

        {/* 🛠️ Bottom Bar */}
        <div className="flex justify-center">
            <button 
              onClick={handleFinish}
              disabled={isSubmitting}
              className="bg-primary hover:bg-blue-600 text-white rounded-full px-20 py-5 font-bold text-xl shadow-2xl shadow-primary/30 transition-all hover:scale-[1.05] active:scale-[0.98] disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Finish Setup'}
            </button>
        </div>
      </div>
    </div>
  );
};

export default PreferencesPage;
