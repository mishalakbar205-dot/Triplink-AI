import { Star } from 'lucide-react';

const REVIEWS = [
  {
    name: "Amna Khalid",
    role: "Adventure Traveler",
    text: "The AI planned our entire Fairy Meadows trip perfectly. It even suggested a small local cafe in Gilgit that wasn't on any map!",
    seed: "Amna"
  },
  {
    name: "Zain Ahmed",
    role: "Digital Nomad",
    text: "As a solo traveler, the real-time routing gave me so much confidence. TripLink AI is like having a local friend in your pocket.",
    seed: "Zain"
  },
  {
    name: "Sara Yusuf",
    role: "Luxury Explorer",
    text: "The itineraries are so dynamic. When our flight was delayed, TripLink AI automatically adjusted our Lahore dinner reservation.",
    seed: "Sara"
  },
  {
    name: "Bilal Tariq",
    role: "Family Vacationer",
    text: "Finally, an app that understands what kids want to do! The anti-fatigue algorithm kept my children entertained all week.",
    seed: "Bilal"
  },
  {
    name: "Hira Khan",
    role: "Cultural Enthusiast",
    text: "The Discover Hub found the most beautiful historical mosques in Multan. The UI is absolutely stunning and so easy to use.",
    seed: "Hira"
  }
];

const TestimonialsSection = () => {
  return (
    <section id="community" className="bg-brand-bg py-32 px-8 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="text-[32px] md:text-[40px] font-bold text-primary mb-12 max-w-4xl mx-auto leading-tight">
            Join thousands of travelers curating their perfect journey.
          </h2>
          
          {/* Partner Logos */}
          <div className="flex flex-wrap justify-center items-center gap-10 md:gap-20 text-text-light font-bold tracking-[0.3em] text-[11px] uppercase opacity-40 mb-16">
            <span className="hover:opacity-100 transition-opacity cursor-default">Travelpak</span>
            <div className="hidden md:block w-[1px] h-4 bg-text-light/30"></div>
            <span className="hover:opacity-100 transition-opacity cursor-default">Indusways</span>
            <div className="hidden md:block w-[1px] h-4 bg-text-light/30"></div>
            <span className="hover:opacity-100 transition-opacity cursor-default">Karakoram X</span>
            <div className="hidden md:block w-[1px] h-4 bg-text-light/30"></div>
            <span className="hover:opacity-100 transition-opacity cursor-default">Peakvisor</span>
          </div>
        </div>

        {/* Clean Static Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {REVIEWS.slice(0, 3).map((review, idx) => (
              <div 
                key={idx} 
                className="bg-white rounded-[32px] p-8 shadow-sm border border-border-light flex flex-col hover:shadow-xl hover:scale-[1.02] transition-all duration-300 group cursor-default"
              >
                <div className="flex gap-1 text-yellow-400 mb-6">
                  {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
                </div>
                <p className="text-text-medium text-lg italic mb-8 grow leading-relaxed">
                  "{review.text}"
                </p>
                <div className="flex items-center gap-4 pt-6 border-t border-gray-100">
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-md ring-1 ring-gray-100 group-hover:ring-primary transition-all">
                    <img 
                      src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${review.seed}`} 
                      alt={review.name} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h4 className="font-bold text-text-dark text-base">{review.name}</h4>
                    <p className="text-xs font-bold text-primary opacity-70 uppercase tracking-widest text-[9px]">{review.role}</p>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
