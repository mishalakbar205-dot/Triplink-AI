import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Home, Map, BookOpen, User, Plus, Globe, Send, MessageCircle, HelpCircle, Mail, Compass } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { label: 'Home', path: '/home', icon: Home },
  { label: 'Discover', path: '/discover', icon: Compass },
  { label: 'My Trips', path: '/trips', icon: Map },
  { label: 'Chat', path: '/chat', icon: MessageCircle },
  { label: 'Diary', path: '/diary', icon: BookOpen },
  { label: 'Profile', path: '/profile', icon: User }
];

const Sidebar = () => {
  const { logoutContext } = useAuth();
  const navigate = useNavigate();
  
  return (
    <div className="w-[240px] h-screen bg-card-white border-r border-border-light flex flex-col fixed left-0 top-0 z-50">
      
      {/* 🚀 Logo Section */}
      <div className="p-8 flex flex-col gap-1">
        <div className="flex items-center gap-3 mb-1">
          <div className="relative bg-primary w-10 h-10 rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <Globe className="text-white w-6 h-6" />
            <div className="absolute -top-1 -right-1 bg-white rounded-full p-0.5 shadow-sm">
                <Send className="text-primary w-2.5 h-2.5 rotate-[-15deg]" />
            </div>
          </div>
          <div>
            <div className="flex items-center">
              <span className="font-bold text-text-dark text-xl tracking-tight">TripLink</span>
              <span className="font-bold text-primary text-xl tracking-tight ml-1">AI</span>
            </div>
          </div>
        </div>
        <span className="text-[9px] font-bold text-text-light uppercase tracking-[0.15em] leading-none">
          Your Intelligent Travel Companion
        </span>
      </div>
      
      {/* 🧭 Navigation */}
      <nav className="flex-1 px-4 flex flex-col gap-1.5 mt-4">
        {NAV_ITEMS.map((item) => (
          <NavLink 
            key={item.path} 
            to={item.path}
            className={({ isActive }) => `
              flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all font-semibold text-[15px]
              ${isActive 
                ? 'bg-blue-50 text-primary' 
                : 'text-text-medium hover:bg-gray-50 hover:text-text-dark'}
            `}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      
      {/* 🛠️ Bottom Section */}
      <div className="p-4 flex flex-col gap-4">
         <button 
           onClick={() => navigate('/planner')}
           className="bg-primary text-white rounded-xl w-full py-3.5 font-bold text-sm shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
         >
           <Plus className="w-5 h-5" />
           Plan New Trip
         </button>

         <div className="px-2 py-2 flex flex-col gap-1">
            <p className="text-[9px] font-bold text-text-light uppercase tracking-[0.2em] px-2 mb-1">Support</p>

            <a 
              href="mailto:mishalakbar205@gmail.com?subject=TripLink AI - Support Request"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-semibold text-[13px] text-text-medium hover:bg-blue-50 hover:text-primary transition-all group"
            >
              <Mail className="w-4 h-4 flex-shrink-0 group-hover:scale-110 transition-transform" />
              Contact Support
            </a>

            <NavLink
              to="/help"
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-semibold text-[13px] transition-all group ${
                  isActive ? 'bg-blue-50 text-primary' : 'text-text-medium hover:bg-blue-50 hover:text-primary'
                }`
              }
            >
              <HelpCircle className="w-4 h-4 flex-shrink-0 group-hover:scale-110 transition-transform" />
              Help Center
            </NavLink>

            <button 
              onClick={logoutContext}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-bold text-[13px] text-error hover:bg-red-50 hover:opacity-80 transition-all w-full text-left group"
            >
              <LogOut className="w-4 h-4 flex-shrink-0 group-hover:scale-110 transition-transform" />
              Logout
            </button>
         </div>
      </div>
    </div>
  );
};

export default Sidebar;
