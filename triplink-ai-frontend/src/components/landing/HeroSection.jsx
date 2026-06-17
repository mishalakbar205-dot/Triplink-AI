import { useNavigate } from 'react-router-dom';

const HeroSection = () => {
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden min-h-screen flex items-center">
      {/* Background Image with Dark Overlay */}
      <div 
        className="absolute inset-0 z-0"
        style={{
          backgroundColor: '#0F1923',
          backgroundImage: 'linear-gradient(to right, rgba(15, 25, 35, 0.9) 20%, rgba(15, 25, 35, 0.4) 100%), url(https://images.unsplash.com/photo-1588636737525-46fd6ae3864b?q=80&w=2070&auto=format&fit=crop)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      ></div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-8 flex flex-col md:flex-row items-center justify-between py-20 md:py-0">
        {/* Left Side Content */}
        <div className="md:w-3/5 text-white">
          <div className="inline-block bg-white/10 backdrop-blur-md text-white rounded-full px-5 py-2 text-sm font-bold mb-8 border border-white/20 shadow-lg animate-in fade-in slide-in-from-left-4 duration-700">
            ✦ Your AI Concierge is Ready
          </div>
          
          <h1 className="text-[52px] lg:text-[72px] font-bold leading-[1.1] mb-8 animate-in fade-in slide-in-from-left-8 duration-700 delay-100">
            Discover Pakistan <br />
            with Your <span className="text-primary">Intelligent</span> <br />
            AI Travel Companion
          </h1>
          
          <p className="text-white/70 text-lg md:text-xl mb-12 max-w-xl leading-relaxed animate-in fade-in slide-in-from-left-12 duration-700 delay-200">
            Tailor-made itineraries, local gems, and seamless planning powered by AI. 
            Experience the heart of Pakistan like never before.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-5 animate-in fade-in slide-in-from-left-16 duration-700 delay-300">
            <button 
              onClick={() => navigate('/register')}
              className="bg-primary hover:bg-blue-600 text-white rounded-full px-10 py-5 font-bold text-lg shadow-2xl shadow-primary/30 transition-all hover:scale-[1.05]"
            >
              Get Started
            </button>
            <button 
              onClick={() => navigate('/discover')}
              className="bg-transparent border-2 border-white/30 text-white rounded-full px-10 py-5 font-bold text-lg hover:border-white hover:bg-white/10 transition-all shadow-xl"
            >
              Explore Destinations
            </button>
          </div>
        </div>
        
        {/* Right Side Decorative Arch */}
        <div className="hidden md:flex md:w-2/5 relative h-[600px] justify-end items-center animate-in fade-in zoom-in-95 duration-1000">
           
           {/* Glow Effect Behind the Window */}
           <div className="absolute w-[340px] h-[520px] bg-primary/20 rounded-t-full blur-3xl transform rotate-3 right-0 top-10 animate-pulse"></div>
           
           <div className="w-[340px] h-[520px] rounded-t-full border-[10px] border-white/10 overflow-hidden transform rotate-3 shadow-[0_40px_100px_rgba(0,0,0,0.6)] backdrop-blur-sm relative group cursor-pointer transition-all duration-700 hover:-rotate-2 hover:border-primary/50 hover:shadow-[0_20px_80px_rgba(59,130,246,0.3)] z-10">
              
              {/* Overlay Gradient for readability of anything below / aesthetic */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              
              <img 
                src="/images/hero-image.png" 
                alt="Beautiful Swat Valley Landscape" 
                className="w-full h-full object-cover transform scale-100 group-hover:scale-110 transition-transform duration-1000 ease-out"
              />
           </div>
           
           {/* Floating Badge Overlay */}
           <div className="absolute bottom-20 -left-6 bg-white/95 backdrop-blur-sm p-4 rounded-2xl shadow-2xl flex items-center gap-4 animate-bounce hover:scale-105 transition-transform cursor-default z-20">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center shadow-inner">
                 <Globe className="text-primary w-6 h-6 animate-pulse" />
              </div>
              <div className="flex flex-col">
                 <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Global Reach</span>
                 <span className="text-sm font-bold text-gray-900">10k+ Trips Planned</span>
              </div>
           </div>
        </div>
      </div>
    </section>
  );
};

import { Globe } from 'lucide-react';
export default HeroSection;
