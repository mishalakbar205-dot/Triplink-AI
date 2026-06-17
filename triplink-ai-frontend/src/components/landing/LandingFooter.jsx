import { Globe, Send } from 'lucide-react';

const InstagramIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
  </svg>
);
import { useNavigate } from 'react-router-dom';

// Brand icons removed from lucide-react — using inline SVGs instead
const XIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.392 6.231H2.756l7.73-8.835L1.254 2.25H8.08l4.259 5.63L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
  </svg>
);

const FacebookIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.235 2.686.235v2.97h-1.513c-1.491 0-1.956.93-1.956 1.883v2.258h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
  </svg>
);

const LandingFooter = () => {
  const navigate = useNavigate();

  return (
    <footer className="bg-white border-t border-border-light px-8 py-16">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start gap-12 mb-12">
          
          {/* 🚀 Brand Section */}
          <div className="flex flex-col items-start gap-4">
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
            <p className="text-text-medium text-sm max-w-[240px] leading-relaxed">
              Empowering travelers to discover the hidden jewels of Pakistan with AI.
            </p>
          </div>

          {/* 🧭 Quick Links */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-12 flex-1 md:pl-20">
             <div className="flex flex-col gap-4">
                <span className="font-bold text-text-dark text-[12px] uppercase tracking-widest">Platform</span>
                <a href="#" className="text-text-medium text-sm hover:text-primary transition-colors">Explore</a>
                <a href="#features" className="text-text-medium text-sm hover:text-primary transition-colors">AI Planner</a>
                <a href="#" className="text-text-medium text-sm hover:text-primary transition-colors">Community</a>
             </div>
             <div className="flex flex-col gap-4">
                <span className="font-bold text-text-dark text-[12px] uppercase tracking-widest">Company</span>
                <a href="#" className="text-text-medium text-sm hover:text-primary transition-colors">About Us</a>
                <a href="#" className="text-text-medium text-sm hover:text-primary transition-colors">Careers</a>
                <a href="#" className="text-text-medium text-sm hover:text-primary transition-colors">Contact</a>
             </div>
             <div className="flex flex-col gap-4">
                <span className="font-bold text-text-dark text-[12px] uppercase tracking-widest">Legal</span>
                <a href="#" className="text-text-medium text-sm hover:text-primary transition-colors">Privacy</a>
                <a href="#" className="text-text-medium text-sm hover:text-primary transition-colors">Terms</a>
             </div>
          </div>

          {/* 📱 Social Icons */}
          <div className="flex items-center gap-3">
            <button className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-text-medium hover:bg-primary hover:text-white transition-all shadow-sm">
              <XIcon size={18} />
            </button>
            <button className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-text-medium hover:bg-primary hover:text-white transition-all shadow-sm">
              <InstagramIcon size={18} />
            </button>
            <button className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-text-medium hover:bg-primary hover:text-white transition-all shadow-sm">
              <FacebookIcon size={18} />
            </button>
          </div>
        </div>

        <div className="pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
           <p className="text-text-light text-[12px] font-bold uppercase tracking-widest">
              © 2024 TripLink AI. All Rights Reserved.
           </p>
           <p className="text-text-light text-[12px] font-bold uppercase tracking-widest">
              Made with Pride in Pakistan 🇵🇰
           </p>
        </div>
      </div>
    </footer>
  );
};

export default LandingFooter;
