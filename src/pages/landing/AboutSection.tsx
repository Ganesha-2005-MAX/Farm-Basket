import React from 'react';
import { Users, Sprout, Globe } from 'lucide-react';

const AboutSection: React.FC = () => {
  return (
    <section id="about" className="py-4 bg-gradient-to-r from-green-700 to-emerald-800 text-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Text */}
          <div className="space-y-4">
            <span className="inline-block bg-white/20 text-white text-sm font-semibold px-4 py-1.5 rounded-full mb-2">
              Our Story
            </span>
            <h2 className="text-4xl sm:text-5xl font-black mb-6 leading-tight">
              Connecting Farmers <br /> Directly to Your Home
            </h2>
            <div className="space-y-3 text-emerald-50 text-xl font-medium leading-relaxed mb-8">
              <p className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                <span>Farmers earn more</span>
              </p>
              <p className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                <span>Families pay less</span>
              </p>
              <p className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                <span>Fresh fruits delivered directly from farms</span>
              </p>
            </div>
            
            <button className="mt-8 bg-green-600 text-white px-8 py-3.5 rounded-full font-bold text-base hover:scale-105 transition-all duration-300 shadow-xl shadow-green-900/20 active:scale-95 flex items-center group">
              Explore Fresh Fruits
              <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              {
                icon: Sprout,
                value: '500+',
                label: 'Partner Farmers',
                sub: 'From 20 states',
              },
              {
                icon: Users,
                value: '10K+',
                label: 'Happy Customers',
                sub: 'And growing daily',
              },
              {
                icon: Globe,
                value: '30+',
                label: 'Cities Served',
                sub: 'With same-day delivery',
              },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-white/5 backdrop-blur-md rounded-[2.5rem] p-8 text-center hover:bg-white/20 transition-all duration-500 transform hover:-translate-y-2 border border-white/10 group cursor-default shadow-xl hover:shadow-2xl hover:shadow-emerald-900/40"
              >
                <div className="inline-flex bg-white/20 p-4 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-500">
                  <item.icon className="w-8 h-8 text-white" />
                </div>
                <div className="text-4xl font-black text-white mb-2">{item.value}</div>
                <div className="text-sm font-bold text-emerald-200 uppercase tracking-widest mb-2">{item.label}</div>
                <div className="text-xs text-emerald-300 font-medium opacity-80">{item.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
