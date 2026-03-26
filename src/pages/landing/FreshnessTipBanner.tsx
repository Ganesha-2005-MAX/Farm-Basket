import React from 'react';
import { useNavigate } from 'react-router-dom';

const FreshnessTipBanner: React.FC = () => {
  const navigate = useNavigate();

  return (
    <section className="py-4 bg-white px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-[3rem] p-8 md:p-16 flex flex-col md:flex-row items-center gap-10 shadow-2xl shadow-emerald-200 relative overflow-hidden group">
          {/* Decorative Elements */}
          <div className="absolute right-4 top-0 bottom-0 w-64 opacity-10 flex items-center justify-center text-[220px] pointer-events-none select-none transition-transform duration-1000 group-hover:rotate-12 group-hover:scale-110">🌿</div>
          <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="w-24 h-24 bg-white/20 rounded-[2.5rem] flex items-center justify-center text-6xl shrink-0 shadow-inner backdrop-blur-md border border-white/20 relative">
            <span className="group-hover:scale-110 transition-transform duration-500">💡</span>
          </div>

          <div className="flex-1 text-white text-center md:text-left relative z-10">
            <div className="text-[10px] font-black uppercase tracking-[0.4em] text-white/70 mb-4 bg-white/10 inline-block px-4 py-1.5 rounded-full border border-white/10">Daily Freshness Tip</div>
            <h4 className="text-3xl md:text-4xl font-black leading-tight mb-4 tracking-tight">Store mangoes at room temperature to enhance sweetness!</h4>
            <p className="text-white/80 text-lg font-medium max-w-2xl">Refrigerating too soon stops the natural ripening process. Let them breathe for 2 days first to unlock their full flavor potential.</p>
          </div>

          <button 
            onClick={() => { sessionStorage.setItem('role', 'user'); navigate('/signup'); }} 
            className="bg-white text-emerald-600 hover:bg-emerald-50 font-black px-10 py-5 rounded-2xl text-[10px] uppercase tracking-widest shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all shrink-0 whitespace-nowrap z-10"
          >
            Join the Harvest 🍎
          </button>
        </div>
      </div>
    </section>
  );
};

export default FreshnessTipBanner;
