import { MapPin, X } from 'lucide-react';

const LocationModal = ({ onAllow, onDeny }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-0">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-md transition-opacity"></div>
      
      {/* Modal Card */}
      <div className="relative bg-white rounded-[48px] w-full max-w-md p-10 shadow-[0_32px_120px_-20px_rgba(0,0,0,0.3)] flex flex-col items-center text-center animate-in zoom-in-95 duration-300">
        
        {/* Animated Icon Container */}
        <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center relative mb-8">
            <div className="absolute inset-0 bg-primary/10 rounded-full animate-ping"></div>
            <MapPin className="w-10 h-10 text-primary relative z-10" />
        </div>

        <h2 className="text-2xl font-bold text-text-dark mb-4">Allow Location Access</h2>
        
        <p className="text-text-medium font-medium leading-relaxed mb-8">
          TripLink AI wants to access your location to:
        </p>

        <ul className="text-left w-full mb-10 space-y-3">
          <li className="flex items-center gap-3 text-sm font-bold text-text-dark">
            <div className="w-2 h-2 bg-primary rounded-full"></div>
            Show weather in your city
          </li>
          <li className="flex items-center gap-3 text-sm font-bold text-text-dark">
            <div className="w-2 h-2 bg-primary rounded-full"></div>
            Show trending places near you
          </li>
        </ul>

        <div className="flex flex-col w-full gap-4">
          <button 
            onClick={onAllow}
            className="w-full py-5 bg-primary text-white rounded-[24px] font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all"
          >
            Allow Access
          </button>
          
          <button 
            onClick={onDeny}
            className="w-full py-2 text-text-light font-bold text-sm tracking-wider uppercase hover:text-text-dark transition-colors"
          >
            Don't Allow
          </button>
        </div>
      </div>
    </div>
  );
};

export default LocationModal;
