import { Globe, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const LandingNavbar = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('triplink_token');

  return (
    <nav className="bg-white border-b border-border-light px-8 py-5 flex items-center justify-between sticky top-0 z-50">
      
      {/* 🚀 Logo Section */}
      <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
        <div className="relative bg-primary w-9 h-9 rounded-lg flex items-center justify-center shadow-md shadow-primary/20">
          <Globe className="text-white w-5 h-5" />
          <div className="absolute -top-0.5 -right-0.5 bg-white rounded-full p-0.5 shadow-sm">
              <Send className="text-primary w-2 h-2 rotate-[-15deg]" />
          </div>
        </div>
        <div className="flex items-center">
          <span className="font-bold text-text-dark text-lg tracking-tight">TripLink</span>
          <span className="font-bold text-primary text-lg tracking-tight ml-0.5">AI</span>
        </div>
      </div>

      {/* 🧭 Nav Links */}
      <div className="hidden md:flex gap-10 items-center">
        <button onClick={() => navigate('/discover')} className="text-text-medium font-bold text-sm hover:text-primary transition-all flex items-center gap-1 group">Explore <span className="opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all">→</span></button>
        <button onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })} className="text-text-medium font-bold text-sm hover:text-primary transition-all">Features</button>
        <button onClick={() => document.getElementById('community')?.scrollIntoView({ behavior: 'smooth' })} className="text-text-medium font-bold text-sm hover:text-primary transition-all">Community</button>
      </div>

      {/* 🛠️ Auth Actions */}
      <div className="flex items-center gap-6">
        {token ? (
           <button onClick={() => navigate('/home')} className="bg-primary text-white rounded-full px-6 py-2.5 font-bold text-sm hover:scale-[1.02] transition-all">
             Go to Dashboard
           </button>
        ) : (
          <>
            <button onClick={() => navigate('/login')} className="text-text-medium font-bold text-sm hover:text-primary transition-all">
              Login
            </button>
            <button onClick={() => navigate('/register')} className="bg-primary text-white rounded-full px-6 py-2.5 font-bold text-sm shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all">
              Get Started
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default LandingNavbar;
