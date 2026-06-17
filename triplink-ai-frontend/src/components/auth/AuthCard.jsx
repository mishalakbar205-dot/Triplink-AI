import { Globe, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AuthCard = ({ children, title, subtitle, showLogo = true, maxWidth = 'max-w-[480px]' }) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-6 relative overflow-hidden">
      
      {/* 🚀 Interactive Card */}
      <div className={`bg-card-white rounded-[40px] p-10 md:p-12 w-full ${maxWidth} z-10 shadow-[0_20px_60px_rgba(0,0,0,0.03)] border border-border-light animate-in fade-in zoom-in-95 duration-500`}>
        {showLogo && (
          <div className="flex items-center gap-3 mb-10 cursor-pointer" onClick={() => navigate('/')}>
             <div className="relative bg-primary w-11 h-11 rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
               <Globe className="text-white w-6 h-6" />
               <div className="absolute -top-1 -right-1 bg-white rounded-full p-0.5 shadow-sm">
                   <Send className="text-primary w-2.5 h-2.5 rotate-[-15deg]" />
               </div>
             </div>
             <div>
               <div className="flex items-center">
                 <span className="font-bold text-text-dark text-2xl tracking-tight">TripLink</span>
                 <span className="font-bold text-primary text-2xl tracking-tight ml-1">AI</span>
               </div>
               <p className="text-[9px] font-bold text-text-light uppercase tracking-widest leading-none mt-0.5">
                  YOUR TRAVEL COMPANION
               </p>
             </div>
          </div>
        )}
        
        <h1 className="text-[34px] font-bold text-text-dark mb-3 leading-tight tracking-tight">{title}</h1>
        {subtitle && <p className="text-text-medium mb-10 text-lg leading-relaxed">{subtitle}</p>}
        
        {children}
      </div>
      
      {/* Footer Branding */}
      <div className="absolute bottom-10 text-center w-full">
        <p className="text-[10px] text-text-light font-bold uppercase tracking-[0.4em] opacity-40">
           ✦ Next-Gen Travel Planning ✦
        </p>
      </div>
    </div>
  );
};

export default AuthCard;
