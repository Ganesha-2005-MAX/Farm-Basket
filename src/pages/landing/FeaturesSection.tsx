import React from 'react';
import { Truck, Sparkles, HeartPulse, Leaf } from 'lucide-react';

const features = [
  {
    icon: Leaf,
    title: 'Farm to Home',
    description:
      'Direct partnerships with local farmers ensure produce goes from farm to your door with minimal handling.',
    color: 'bg-emerald-100 text-emerald-600',
    border: 'border-emerald-200',
  },
  {
    icon: Truck,
    title: 'Fast Delivery',
    description:
      'Same-day and next-day delivery options so your fruits arrive at peak freshness, every single time.',
    color: 'bg-blue-100 text-blue-600',
    border: 'border-blue-200',
  },
  {
    icon: Sparkles,
    title: 'Smart Recommendations',
    description:
      'AI-powered suggestions based on season, your health goals, and past orders to help you eat better.',
    color: 'bg-purple-100 text-purple-600',
    border: 'border-purple-200',
  },
  {
    icon: HeartPulse,
    title: 'Health Insights',
    description:
      'Detailed nutritional data, freshness scores, and health benefits for every product in our marketplace.',
    color: 'bg-rose-100 text-rose-600',
    border: 'border-rose-200',
  },
];

const FeaturesSection: React.FC = () => {
  return (
    <section id="features" className="py-4 bg-white animate-fade-in-up">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-6">
          <span className="inline-block bg-emerald-100 text-emerald-700 text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
            Why Choose Us
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">
            Everything you need for{' '}
            <span className="text-emerald-600">fresh, healthy living</span>
          </h2>
          <p className="text-gray-500 max-w-xl mx-auto text-lg">
            We combine technology with nature to bring you the freshest experience possible.
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature) => (
            <div
              key={feature.title}
              className={`group border ${feature.border} rounded-3xl p-8 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-3 bg-white cursor-default relative overflow-hidden shadow-sm`}
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-gray-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div className={`inline-flex p-4 rounded-2xl ${feature.color} mb-6 shadow-sm group-hover:scale-110 transition-transform duration-500`}>
                <feature.icon className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-4 tracking-tight">{feature.title}</h3>
              <p className="text-gray-500 leading-relaxed text-base font-medium">{feature.description}</p>
              
              <div className="mt-6 inline-flex items-center bg-green-100 text-green-700 px-4 py-2 rounded-full font-bold text-sm hover:bg-green-200 hover:scale-105 transition-all duration-300 shadow-sm opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 cursor-pointer">
                <span>Learn More →</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
