import { Brain, MapPin, Navigation, Compass } from 'lucide-react';

const FeaturesSection = () => {
  return (
    <section id="features" className="bg-slate-50 py-32 px-8 relative overflow-hidden">
      
      {/* 🔮 Premium Ambient Mesh Gradient Orbs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
         <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-400/20 blur-[120px]"></div>
         <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-orange-400/15 blur-[150px]"></div>
         <div className="absolute top-[40%] left-[60%] w-[400px] h-[400px] rounded-full bg-purple-400/15 blur-[120px]"></div>
      </div>

      {/* Subtle Map Pattern Overlay (optional texture) */}
      <div 
        className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none mix-blend-multiply"
        style={{
          backgroundImage: 'url("https://www.transparenttextures.com/patterns/topography.png")',
          backgroundRepeat: 'repeat',
          backgroundSize: '400px'
        }}
      ></div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-24 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
          <h2 className="text-[40px] font-bold text-slate-900 mb-6 leading-tight">Curating Excellence with AI</h2>
          <p className="text-slate-600 text-lg leading-relaxed">
            We blend cutting-edge artificial intelligence with deep local knowledge to transform how you explore the land of hospitality.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 auto-rows-fr">
          {/* Card 1: Smart Planning (Large) */}
          <div className="md:col-span-7 bg-brand-bg rounded-[40px] p-10 relative overflow-hidden group cursor-default hover:shadow-[0_20px_80px_rgba(59,130,246,0.15)] hover:bg-white transition-all duration-500 border border-transparent hover:border-primary/20 hover:-translate-y-2">
            <div className="bg-blue-100 w-16 h-16 rounded-2xl flex items-center justify-center mb-8 shadow-sm group-hover:bg-primary transition-colors duration-500">
              <Brain className="text-primary group-hover:text-white w-8 h-8 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500" />
            </div>
            <h3 className="text-[28px] font-bold text-text-dark mb-4">Smart Planning</h3>
            <p className="text-text-medium text-lg leading-relaxed max-w-md">
              AI-generated trips based on your mood and interests. Whether it's a trekking expedition or a food crawl in Lahore, our AI crafts the perfect flow.
            </p>
            {/* Silhouette Illustration Overlay */}
            <div className="absolute right-[-20px] bottom-[-20px] opacity-[0.05] group-hover:opacity-[0.1] transition-opacity duration-500">
                <Globe className="w-80 h-80 text-text-dark" />
            </div>
          </div>

          {/* Card 2: Local Insights */}
          <div className="md:col-span-5 bg-brand-bg rounded-[40px] p-10 group cursor-default hover:shadow-[0_20px_80px_rgba(249,115,22,0.15)] hover:bg-white transition-all duration-500 border border-transparent hover:border-orange-500/20 hover:-translate-y-2 flex flex-col items-start">
            <div className="bg-orange-100 w-16 h-16 rounded-2xl flex items-center justify-center mb-8 shadow-sm group-hover:bg-orange-500 transition-colors duration-500">
              <MapPin className="text-orange-500 group-hover:text-white w-8 h-8 group-hover:scale-110 group-hover:-translate-y-1 transition-transform duration-500" />
            </div>
            <h3 className="text-[24px] font-bold text-text-dark mb-4">Local Insights</h3>
            <p className="text-text-medium leading-relaxed">
              Discover hidden spots and local favorites. We go beyond the tourist traps to find the soul of every city in Pakistan.
            </p>
          </div>

          {/* Card 3: Seamless Journey */}
          <div className="md:col-span-5 bg-brand-bg rounded-[40px] p-10 group cursor-default hover:shadow-[0_20px_80px_rgba(0,0,0,0.08)] hover:bg-white transition-all duration-500 border border-transparent hover:border-gray-300 hover:-translate-y-2 flex flex-col items-start">
            <div className="bg-gray-200 w-16 h-16 rounded-2xl flex items-center justify-center mb-8 shadow-sm group-hover:bg-gray-800 transition-colors duration-500">
              <Navigation className="text-text-dark group-hover:text-white w-8 h-8 group-hover:scale-110 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-500" />
            </div>
            <h3 className="text-[24px] font-bold text-text-dark mb-4">Seamless Journey</h3>
            <p className="text-text-medium leading-relaxed">
              Real-time routing and companion coordination. We handle the logistics so you can focus on the memories.
            </p>
          </div>

          {/* Card 4: Authentic Experiences (Large Dark) */}
          <div className="md:col-span-7 bg-[#1E3A5F] rounded-[40px] p-10 relative overflow-hidden text-white flex flex-col justify-end group cursor-default shadow-[0_20px_50px_rgba(30,58,95,0.3)] hover:shadow-[0_30px_100px_rgba(30,58,95,0.6)] hover:-translate-y-2 transition-all duration-500">
             <div 
              className="absolute inset-0 opacity-40 mix-blend-overlay group-hover:scale-110 group-hover:opacity-60 transition-all duration-1000"
              style={{
                backgroundImage: 'url(https://images.unsplash.com/photo-1625904835711-02be3be699d7?q=80&w=2072&auto=format&fit=crop)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
             ></div>
             <div className="relative z-10">
                <div className="bg-white/20 w-16 h-16 rounded-2xl flex items-center justify-center mb-8 backdrop-blur-md border border-white/20 group-hover:bg-white/30 group-hover:border-white/50 transition-colors duration-500">
                  <Compass className="text-white w-8 h-8 group-hover:scale-110 group-hover:rotate-45 transition-transform duration-700" />
                </div>
                <h3 className="text-[28px] font-bold mb-4">Authentic Experiences</h3>
                <p className="text-white/70 text-lg leading-relaxed max-w-sm">
                  Every recommendation is verified by local AI data models and cultural experts.
                </p>
             </div>
          </div>
        </div>
      </div>
    </section>
  );
};

import { Globe } from 'lucide-react';
export default FeaturesSection;
