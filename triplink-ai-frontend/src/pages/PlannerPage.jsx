import { useState, useEffect } from 'react';
import { Calendar, Users, MapPin, Sparkles, ArrowRight, Brain, Wallet, Mic, MicOff } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';

// Voice Recognition
import 'regenerator-runtime/runtime';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';

const EMOTIONS = [
  { id: 'happy', label: 'Happy', emoji: '😊' },
  { id: 'excited', label: 'Excited', emoji: '🤩' },
  { id: 'tired', label: 'Tired', emoji: '😴' },
  { id: 'neutral', label: 'Neutral', emoji: '😐' },
  { id: 'anxious', label: 'Anxious', emoji: '😰' },
  { id: 'sad', label: 'Sad', emoji: '😔' }
];

const PlannerPage = () => {
  const [searchParams] = useSearchParams();
  const cityFromQuery = searchParams.get('city');
  const [step, setStep] = useState(1); // 1: Setup, 2: Emotion, 3: Loading
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    city: cityFromQuery || '',
    budgetAmount: 50000,
    dateFrom: '',
    dateTo: '',
    numberOfPeople: 1,
    selectedEmotion: 'happy',
    emotionText: '',
  });

  const [isGenerating, setIsGenerating] = useState(false);

  // Speech Recognition Hook
  const { transcript, listening, resetTranscript, browserSupportsSpeechRecognition } = useSpeechRecognition();

  useEffect(() => {
    if (cityFromQuery && formData.city !== cityFromQuery) {
      setFormData(prev => ({ ...prev, city: cityFromQuery }));
    }
  }, [cityFromQuery]);

  // Sync transcription to formData.emotionText
  useEffect(() => {
    if (transcript) {
      setFormData(prev => ({ 
        ...prev, 
        emotionText: prev.emotionText + ' ' + transcript 
      }));
      resetTranscript();
    }
  }, [transcript, resetTranscript]);

  const toggleListening = () => {
    if (listening) {
      SpeechRecognition.stopListening();
      toast.success('Voice capture stopped');
    } else {
      resetTranscript();
      SpeechRecognition.startListening({ continuous: true });
      toast.success('Listening... speak now');
    }
  };

  const handleNext = () => {
    if (!formData.city) return toast.error("Please select a destination from the Home page first");
    if (!formData.budgetAmount || formData.budgetAmount <= 0) return toast.error("Please enter a valid budget amount");
    if (!formData.dateFrom || !formData.dateTo) return toast.error("Please select trip dates");
    setStep(2);
  };

  const handleGenerate = async () => {
    if (!formData.selectedEmotion) return toast.error("Select your current mood first!");
    
    setIsGenerating(true);
    setStep(3); // Loading state
    
    try {
      let finalEmotion = formData.selectedEmotion;

      // 🧠 Call AI Emotion Detection if user typed thoughts
      if (formData.emotionText.trim().length > 0) {
          try {
              // We need to use api.post (which carries auth token)
              const emoRes = await api.post('/emotion/detect', { text: formData.emotionText });
              if (emoRes.data && emoRes.data.data && emoRes.data.data.emotion) {
                  finalEmotion = emoRes.data.data.emotion;
                  toast.success(`AI detected mood: ${finalEmotion.toUpperCase()}`);
              }
          } catch (emoErr) {
              console.log('Emotion detection failed, falling back to card selection');
          }
      }

      const response = await api.post('/trips', {
          ...formData,
          emotion: finalEmotion 
      });
      
      const tripId = response.data.data.trip.id;
      
      setTimeout(() => {
         toast.success('Your personalized itinerary is ready!');
         navigate(`/trips/${tripId}`);
      }, 4000);

    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate itinerary. Try again.');
      setIsGenerating(false);
      setStep(2); 
    }
  };

  if (step === 3) {
    return (
      <div className="h-[calc(100vh-120px)] flex flex-col items-center justify-center p-12 text-center animate-in fade-in duration-700">
        <div className="relative mb-12">
           <div className="w-32 h-32 rounded-[40px] bg-white shadow-2xl flex items-center justify-center relative z-10">
              <Sparkles className="w-12 h-12 text-primary animate-pulse" />
           </div>
           <div className="absolute inset-0 w-32 h-32 rounded-[40px] border-4 border-primary border-t-transparent animate-spin"></div>
           <div className="absolute inset-0 w-32 h-32 rounded-[40px] bg-primary/20 animate-ping -z-10"></div>
        </div>

        <h2 className="text-[40px] font-bold text-text-dark mb-4 tracking-tight leading-tight">
           TripLink AI is mapping your mood...
        </h2>
        <p className="text-text-medium text-xl max-w-xl mx-auto leading-relaxed">
           Analyzing current trends in <span className="text-primary font-bold">{formData.city}</span> and aligning them with your <span className="text-primary capitalize">{formData.selectedEmotion}</span> profile.
        </p>

        <div className="mt-16 bg-white rounded-full px-8 py-3 shadow-sm border border-border-light flex items-center gap-4">
           <div className="w-2 h-2 rounded-full bg-primary animate-bounce"></div>
           <div className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]"></div>
           <div className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]"></div>
           <span className="text-xs font-bold text-text-light uppercase tracking-widest">Compiling Itinerary Snippets</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      
      {/* 🧭 Header & Stepper */}
      <div className="mb-12">
         <h1 className="text-[44px] font-bold text-text-dark mb-4 tracking-tight">Plan New Trip</h1>
         <div className="flex gap-4">
            <div className={`h-2 flex-1 rounded-full transition-all duration-500 ${step >= 1 ? 'bg-primary shadow-lg shadow-primary/20' : 'bg-gray-200'}`}></div>
            <div className={`h-2 flex-1 rounded-full transition-all duration-500 ${step >= 2 ? 'bg-primary shadow-lg shadow-primary/20' : 'bg-gray-200'}`}></div>
         </div>
      </div>

      <div className="bg-white rounded-[40px] p-10 md:p-14 shadow-[0_20px_60px_rgba(0,0,0,0.03)] border border-border-light relative overflow-hidden">
         
         {/* --- 📅 SCREEN 9: TRIP SETUP --- */}
         {step === 1 && (
           <div className="animate-in fade-in slide-in-from-right-8 duration-500">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-50 p-4 rounded-2xl">
                        <Calendar className="text-primary w-8 h-8" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-bold text-text-dark tracking-tight">Trip Details</h2>
                        <p className="text-text-light font-bold text-xs uppercase tracking-widest mt-0.5">Where and when are we going?</p>
                    </div>
                  </div>

                  {formData.city && (
                    <div className="bg-brand-bg px-6 py-3 rounded-2xl border border-border-light flex items-center gap-3">
                        <MapPin className="text-primary w-5 h-5" />
                        <div>
                            <span className="block text-[10px] font-bold text-text-light uppercase tracking-widest leading-none mb-1">Planning for</span>
                            <span className="block font-bold text-text-dark leading-none">{formData.city}</span>
                        </div>
                    </div>
                  )}
              </div>

              <div className="flex flex-col gap-8">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                       <label className="block text-[11px] font-bold text-text-light uppercase tracking-[0.2em] mb-3">Trip Budget (PKR)</label>
                       <div className="relative">
                          <Wallet className="absolute left-5 top-1/2 -translate-y-1/2 text-text-light w-5 h-5" />
                          <input 
                            type="number" 
                            className="input-field pl-14"
                            placeholder="e.g. 50000"
                            value={formData.budgetAmount}
                            onChange={e => setFormData({ ...formData, budgetAmount: e.target.value })}
                          />
                          <div className="absolute right-5 top-1/2 -translate-y-1/2 text-[10px] font-black text-text-light/40 uppercase">PKR</div>
                       </div>
                    </div>
                    <div>
                       <label className="block text-[11px] font-bold text-text-light uppercase tracking-[0.2em] mb-3">Travelers</label>
                       <div className="relative">
                          <Users className="absolute left-5 top-1/2 -translate-y-1/2 text-text-light w-5 h-5" />
                          <select 
                            className="input-field pl-14 appearance-none"
                            value={formData.numberOfPeople}
                            onChange={e => setFormData({ ...formData, numberOfPeople: parseInt(e.target.value) })}
                          >
                             {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>{n} {n === 1 ? 'Traveler' : 'Travelers'}</option>)}
                          </select>
                       </div>
                    </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                       <label className="block text-[11px] font-bold text-text-light uppercase tracking-[0.2em] mb-3">Start Date</label>
                       <input 
                         type="date" 
                         className="input-field"
                         value={formData.dateFrom}
                         onChange={e => setFormData({ ...formData, dateFrom: e.target.value })}
                       />
                    </div>
                    <div>
                       <label className="block text-[11px] font-bold text-text-light uppercase tracking-[0.2em] mb-3">End Date</label>
                       <input 
                         type="date" 
                         className="input-field"
                         min={formData.dateFrom}
                         value={formData.dateTo}
                         onChange={e => setFormData({ ...formData, dateTo: e.target.value })}
                       />
                    </div>
                 </div>
              </div>

              <div className="mt-14 flex justify-end">
                 <button 
                   onClick={handleNext}
                   className="bg-primary text-white rounded-full px-12 py-4 font-bold text-lg flex items-center gap-3 shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                 >
                   Continue <ArrowRight className="w-5 h-5" />
                 </button>
              </div>
           </div>
         )}

         {/* --- 🧠 SCREEN 10: TRIP REFLECTION --- */}
         {step === 2 && (
           <div className="animate-in fade-in slide-in-from-right-8 duration-500">
              <div className="mb-10 text-center md:text-left">
                  <h2 className="text-[40px] font-bold text-text-dark tracking-tight leading-tight mb-2">Trip Reflection</h2>
                  <p className="text-text-medium font-medium text-lg leading-relaxed max-w-2xl">
                    How are you feeling about this trip? Select the emotion that best describes your current state.
                  </p>
              </div>

              {/* Emotion Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-10">
                 {EMOTIONS.map((emo) => (
                   <button 
                     key={emo.id}
                     onClick={() => setFormData({ ...formData, selectedEmotion: emo.id })}
                     className={`
                        relative flex flex-col items-center justify-center p-8 rounded-[32px] border-2 transition-all duration-300 group
                        ${formData.selectedEmotion === emo.id 
                          ? 'bg-blue-50 border-primary shadow-xl shadow-primary/5 scale-105' 
                          : 'bg-brand-bg border-transparent hover:border-gray-200'
                        }
                     `}
                   >
                     <span className="text-[44px] mb-3 group-hover:scale-110 transition-transform">{emo.emoji}</span>
                     <span className={`font-bold text-base transition-colors ${formData.selectedEmotion === emo.id ? 'text-primary' : 'text-text-medium'}`}>
                        {emo.label}
                     </span>
                     {formData.selectedEmotion === emo.id && (
                       <div className="absolute top-4 right-4 w-5 h-5 bg-primary rounded-full border-2 border-white flex items-center justify-center">
                          <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                       </div>
                     )}
                   </button>
                 ))}
              </div>

              {/* Additional Thoughts with Voice */}
              <div className="flex flex-col gap-4">
                 <label className="block text-[11px] font-bold text-primary uppercase tracking-[0.2em]">Additional Thoughts</label>
                 <div className="relative group">
                    <textarea 
                      className="w-full bg-brand-bg rounded-[32px] p-8 pb-20 min-h-[160px] text-lg font-medium text-text-dark focus:border-primary border-2 border-transparent outline-none transition-all placeholder:text-text-light/50"
                      placeholder="Write about your expectations, worries, or anything on your mind..."
                      value={formData.emotionText}
                      onChange={e => setFormData({ ...formData, emotionText: e.target.value })}
                    />
                    
                    {/* Voice Button */}
                    {browserSupportsSpeechRecognition && (
                      <button 
                        onClick={toggleListening}
                        className={`
                          absolute bottom-6 right-6 w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-lg
                          ${listening 
                            ? 'bg-error text-white animate-pulse' 
                            : 'bg-white text-text-light hover:text-primary hover:shadow-xl'
                          }
                        `}
                      >
                        {listening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                      </button>
                    )}
                    
                    {listening && (
                      <div className="absolute bottom-10 left-8 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-error animate-ping"></div>
                        <span className="text-[10px] font-bold text-error uppercase tracking-widest">Listening Live...</span>
                      </div>
                    )}
                 </div>
              </div>

              <div className="mt-14 flex flex-col md:flex-row gap-4 items-center justify-between">
                 <button 
                   onClick={() => setStep(1)}
                   className="text-text-light font-bold uppercase tracking-widest text-xs hover:text-text-dark transition-colors px-4 py-2"
                 >
                   Back to Details
                 </button>
                 
                 <div className="flex gap-4 w-full md:w-auto">
                    <button 
                      onClick={handleGenerate}
                      className="flex-1 md:flex-none bg-primary text-white rounded-full px-12 py-4 font-bold text-lg flex items-center justify-center gap-3 shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                      Generate Trip Plan <ArrowRight className="w-5 h-5" />
                    </button>
                 </div>
              </div>
           </div>
         )}

      </div>
    </div>
  );
};

export default PlannerPage;

