import React from 'react';
import HeroSection from './landing/HeroSection';
import FeaturesSection from './landing/FeaturesSection';
import ProductPreviewSection from './landing/ProductPreviewSection';
import FarmStoriesSection from './landing/FarmStoriesSection';
import RecipesSection from './landing/RecipesSection';
import FreshnessTipBanner from './landing/FreshnessTipBanner';
import HowItWorksSection from './landing/HowItWorksSection';
import AboutSection from './landing/AboutSection';
import ContactSection from './landing/ContactSection';
import FooterSection from './landing/FooterSection';

const LandingPage: React.FC = () => {
  return (
    <div className="font-sans space-y-0">
      <HeroSection />
      <div className="animate-fade-in-up"><FeaturesSection /></div>
      <div className="animate-fade-in-up"><ProductPreviewSection /></div>
      <div className="animate-fade-in-up"><FarmStoriesSection /></div>
      <div className="animate-fade-in-up"><RecipesSection /></div>
      <div className="animate-fade-in-up"><FreshnessTipBanner /></div>
      <div className="animate-fade-in-up"><HowItWorksSection /></div>
      <div className="animate-fade-in-up"><AboutSection /></div>
      <div className="animate-fade-in-up"><ContactSection /></div>
      <FooterSection />
    </div>
  );
};

export default LandingPage;
