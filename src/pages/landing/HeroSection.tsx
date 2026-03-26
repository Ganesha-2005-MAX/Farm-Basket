import React, { useState } from 'react';
import { ArrowRight, Star } from 'lucide-react';
import RoleSelectionModal from '../../components/RoleSelectionModal';

const HeroSection: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleScrollToProducts = () => {
    const section = document.getElementById('fresh-arrivals');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenRoleModal = () => {
    setIsModalOpen(true);
  };

  return (
    <section
      id="hero"
      className="relative pt-8 pb-4 flex items-center justify-center overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-green-100"
    >
      {/* Decorative blobs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-200 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-pulse" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-green-200 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-pulse delay-1000" />
      <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-lime-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-0 pb-0 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 text-sm font-medium px-4 py-1.5 rounded-full mt-4 mb-6 shadow-sm">
          <Star className="w-4 h-4 fill-emerald-500 text-emerald-500" />
          Trusted by 10,000+ happy customers
        </div>

        {/* Heading */}
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-gray-900 leading-[1.1] mb-8 tracking-tight">
          <span className="text-emerald-600 font-black">Fresh Fruits</span> from Farm to Home
        </h1>

        {/* Subtext */}
        <p className="text-xl sm:text-2xl text-gray-600 max-w-3xl mx-auto mb-12 leading-relaxed font-medium">
          Buy fresh, seasonal fruits directly from farmers.<br />
          Get better quality, better prices, and fast delivery to your home.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <button
            onClick={() => { sessionStorage.setItem('role', 'user'); handleScrollToProducts(); }}
            className="group flex items-center gap-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold px-10 py-5 rounded-2xl shadow-xl shadow-green-200 hover:shadow-2xl hover:shadow-green-300 transition-all duration-300 transform hover:-translate-y-1 hover:scale-105 active:scale-95"
          >
            <span className="text-lg text-white">Shop Fresh Now 🍎</span>
            <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
          </button>
          <button
            onClick={handleOpenRoleModal}
            className="flex items-center gap-3 bg-white text-green-600 border-2 border-green-500 hover:bg-green-50 font-bold px-10 py-5 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 hover:scale-105 active:scale-95"
          >
            <span className="text-lg">Choose Your Role →</span>
          </button>
        </div>

        {/* Social Proof / Stats Section */}
        <div className="mt-8 pt-8 pb-8 px-8 rounded-[4rem] bg-emerald-50/40 backdrop-blur-xl border border-white/60 shadow-2xl shadow-emerald-100/20 relative overflow-hidden group/stats max-w-5xl mx-auto animate-fade-in-up">
          <div className="absolute inset-0 bg-gradient-to-tr from-emerald-100/20 to-green-100/20 opacity-0 group-hover/stats:opacity-100 transition-opacity duration-1000" />
          
          <div className="relative z-10">
            <h3 className="text-sm font-black text-emerald-800/60 mb-12 flex items-center justify-center gap-4 uppercase tracking-[0.3em]">
              <span className="h-px w-10 bg-emerald-200"></span>
              Market Network
              <span className="h-px w-10 bg-emerald-200"></span>
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              {[
                { value: '500+', label: 'Local Farmers', icon: '👨‍🌾', color: 'bg-emerald-500' },
                { value: '50+', label: 'Prime Fruits', icon: '🍎', color: 'bg-orange-500' },
                { value: '99%', label: 'Quality Score', icon: '✅', color: 'bg-blue-500' },
              ].map((stat, idx) => (
                <div
                  key={stat.label}
                  className={`bg-white rounded-[2.5rem] p-8 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-4 group/card border border-gray-50 flex flex-col items-center`}
                  style={{ animationDelay: `${idx * 150}ms` }}
                >
                  <div className={`w-16 h-16 ${stat.color} rounded-[1.5rem] flex items-center justify-center text-3xl mb-6 shadow-xl shadow-gray-100 group-hover/card:scale-110 group-hover/card:rotate-6 transition-all duration-500`}>
                    <span className="group-hover/card:animate-icon-pulse">{stat.icon}</span>
                  </div>
                  <div className="text-4xl font-black text-gray-900 mb-1 group-hover/card:text-emerald-600 transition-colors">
                    {stat.value}
                  </div>
                  <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
      <RoleSelectionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </section>
  );
};

export default HeroSection;
