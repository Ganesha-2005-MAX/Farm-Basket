import React from 'react';
import { MousePointerClick, ShoppingCart, Zap } from 'lucide-react';

const steps = [
  {
    icon: MousePointerClick,
    step: '01',
    title: 'Choose Fruits',
    description:
      'Browse our seasonal catalogue, filter by freshness, category, or health benefit, and pick what you love.',
    color: 'text-emerald-600',
    bg: 'bg-emerald-100',
  },
  {
    icon: ShoppingCart,
    step: '02',
    title: 'Add to Cart',
    description:
      'Add items to your cart, review AI recommendations, and apply any seasonal discounts at checkout.',
    color: 'text-blue-600',
    bg: 'bg-blue-100',
  },
  {
    icon: Zap,
    step: '03',
    title: 'Fast Delivery',
    description:
      'We dispatch your order the same day from local farms — guaranteed fresh on your doorstep.',
    color: 'text-purple-600',
    bg: 'bg-purple-100',
  },
];

const HowItWorksSection: React.FC = () => {
  return (
    <section id="how-it-works" className="py-4 bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-2">
          <span className="inline-block bg-emerald-100 text-emerald-700 text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
            Simple Process
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">
            How It Works
          </h2>
          <p className="text-gray-500 max-w-lg mx-auto text-lg leading-relaxed">
            From field to your table in three simple steps.
          </p>
        </div>

        {/* Steps */}
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Connector Line (desktop) */}
          <div className="hidden md:block absolute top-14 left-1/4 right-1/4 h-[3px] bg-gradient-to-r from-green-400 to-emerald-500" />

          {steps.map((s, index) => (
            <div
              key={s.step}
              className="relative flex flex-col items-center text-center group"
            >
              {/* Step Number Badge */}
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center w-8 h-8 rounded-full bg-emerald-500 text-white text-xs font-black shadow-lg shadow-emerald-200 border-2 border-white group-hover:scale-110 group-hover:bg-emerald-600 transition-all duration-300">
                {index + 1}
              </div>

              {/* Icon Circle */}
              <div
                className={`relative z-10 ${s.bg} p-6 rounded-2xl mb-6 shadow-md shadow-gray-100 group-hover:scale-110 group-hover:shadow-lg transition-all duration-300`}
              >
                <s.icon className={`w-8 h-8 ${s.color}`} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-emerald-600 transition-colors">{s.title}</h3>
              <p className="text-gray-500 leading-relaxed text-sm max-w-xs">{s.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
