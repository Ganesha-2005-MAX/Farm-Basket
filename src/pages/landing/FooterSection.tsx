import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Apple, Instagram, Facebook, Twitter, Mail } from 'lucide-react';

const FooterSection: React.FC = () => {
  const navigate = useNavigate();

  const handleStartShopping = () => {
    sessionStorage.setItem('role', 'user');
    const user = sessionStorage.getItem('user');
    if (!user) {
      navigate('/login');
    } else {
      navigate('/products');
    }
  };
  return (
    <footer className="bg-gray-900 text-gray-300 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand & Contact */}
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <div className="bg-emerald-500 p-2 rounded-lg">
                <Apple className="w-5 h-5 text-white" />
              </div>
              <span className="text-white text-xl font-bold">Farm Basket</span>
            </div>
            <p className="text-sm leading-relaxed text-gray-400">
              Fresh fruits delivered directly from local farmers to your home.
            </p>
            <div className="space-y-2 text-sm text-gray-400">
              <p className="flex items-center gap-2">
                <span>📍</span> Noida Sector-12, Fresh Fruit Shop
              </p>
              <p className="flex items-center gap-2">
                <span>📞</span> +91 98765 43210
              </p>
            </div>
            <div className="flex gap-4">
              {[Instagram, Facebook, Twitter].map((Icon, i) => (
                <a key={i} href="#" className="hover:text-green-400 transition-colors">
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-6">Quick Links</h4>
            <ul className="space-y-3 text-sm">
              {['About', 'Products', 'How it Works', 'Contact'].map((item) => (
                <li key={item}>
                  <a
                    href={`#${item.toLowerCase().replace(/ /g, '-')}`}
                    className="hover:text-green-400 transition-colors"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="text-white font-semibold mb-6">Account</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/login" className="hover:text-green-400 transition-colors">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-green-400 transition-colors">
                  Sign Up
                </Link>
              </li>
              <li>
                <a href="#" className="hover:text-green-400 transition-colors">
                  Privacy Policy
                </a>
              </li>
            </ul>
            <button 
              onClick={handleStartShopping}
              className="mt-8 bg-green-600 text-white px-5 py-2.5 rounded-full font-bold text-xs hover:scale-105 transition-all duration-300 shadow-lg shadow-green-900/20 active:scale-95 flex items-center group"
            >
              Start Shopping
              <span className="ml-1 group-hover:translate-x-0.5 transition-transform">→</span>
            </button>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-white font-semibold mb-6">Stay Fresh</h4>
            <p className="text-sm text-gray-400 mb-4">Get fresh deals in your inbox</p>
            <form className="space-y-3" onSubmit={(e) => e.preventDefault()}>
              <div className="relative">
                <input
                  type="email"
                  placeholder="Your email"
                  className="w-full bg-gray-800 border-none rounded-xl px-4 py-3 text-sm text-white placeholder:text-gray-500 focus:ring-2 focus:ring-green-500 outline-none transition-all"
                />
                <button className="absolute right-2 top-1.5 p-1.5 bg-green-600 rounded-lg hover:bg-green-700 transition-colors">
                  <Mail className="w-4 h-4 text-white" />
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Divider + Copyright */}
        <div className="border-t border-gray-700 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-500">
          <p>© {new Date().getFullYear()} Farm Basket. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-green-400 transition-colors">Privacy</a>
            <a href="#" className="hover:text-green-400 transition-colors">Terms</a>
            <a href="#" className="hover:text-green-400 transition-colors">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default FooterSection;
