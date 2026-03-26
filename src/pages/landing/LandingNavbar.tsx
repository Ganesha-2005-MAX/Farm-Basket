import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Apple, Menu, X } from 'lucide-react';

const LandingNavbar: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav
      className={`fixed top-4 left-1/2 -translate-x-1/2 w-[95%] max-w-7xl z-50 transition-all duration-500 rounded-[2rem] border overflow-hidden ${
        scrolled 
          ? 'bg-white/80 backdrop-blur-xl shadow-2xl border-white/20 py-1' 
          : 'bg-white/10 backdrop-blur-md shadow-lg border-white/10 py-2'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <div className="bg-emerald-500 p-2 rounded-lg shadow-md">
              <Apple className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">Farm Basket</span>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-6">
            <button
              onClick={() => scrollTo('hero')}
              className="text-gray-700 hover:text-emerald-600 font-medium transition-colors"
            >
              Home
            </button>
            <button
              onClick={() => scrollTo('products')}
              className="text-gray-700 hover:text-emerald-600 font-medium transition-colors"
            >
              Products
            </button>
            <button
              onClick={() => scrollTo('about')}
              className="text-gray-700 hover:text-emerald-600 font-medium transition-colors"
            >
              About
            </button>
            <button
              onClick={() => scrollTo('contact')}
              className="text-gray-700 hover:text-emerald-600 font-medium transition-colors"
            >
              Contact
            </button>
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            <Link
              to="/login"
              className="text-emerald-600 border border-emerald-500 hover:bg-emerald-50 font-medium px-5 py-2 rounded-full transition-all"
            >
              Login
            </Link>
            <Link
              to="/signup"
              className="bg-emerald-500 hover:bg-emerald-600 text-white font-medium px-5 py-2 rounded-full shadow-md hover:shadow-lg transition-all"
            >
              Sign Up
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-gray-700"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div className="md:hidden bg-white shadow-lg border-t border-gray-100 px-4 pb-4 pt-2 space-y-3">
          {['hero', 'products', 'about', 'contact'].map((id) => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className="block w-full text-left text-gray-700 hover:text-emerald-600 font-medium py-2 capitalize transition-colors"
            >
              {id === 'hero' ? 'Home' : id.charAt(0).toUpperCase() + id.slice(1)}
            </button>
          ))}
          <div className="flex gap-3 pt-2">
            <Link
              to="/login"
              onClick={() => setMenuOpen(false)}
              className="flex-1 text-center text-emerald-600 border border-emerald-500 hover:bg-emerald-50 font-medium py-2 rounded-full transition-all"
            >
              Login
            </Link>
            <Link
              to="/signup"
              onClick={() => setMenuOpen(false)}
              className="flex-1 text-center bg-emerald-500 hover:bg-emerald-600 text-white font-medium py-2 rounded-full transition-all"
            >
              Sign Up
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default LandingNavbar;
