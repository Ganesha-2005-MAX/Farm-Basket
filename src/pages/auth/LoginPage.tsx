import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, ShoppingCart, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Toast from '../../components/Toast';
import Loader from '../../components/Loader';

const LoginPage: React.FC = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);

  const { login } = useAuth();
  const navigate = useNavigate();
  const role = sessionStorage.getItem('role') || 'user';
  const isVendor = role === 'vendor';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const success = await login(formData.email, formData.password);
      if (success) {
        setToast({ message: 'Login successful! Welcome back!', type: 'success' });
        const role = sessionStorage.getItem('role');
        const target = role === 'vendor' ? '/vendor-dashboard' : '/products';
        setTimeout(() => navigate(target), 1000);
      } else {
        setToast({ message: 'Invalid email or password. Please try again.', type: 'error' });
      }
    } catch (error) {
      setToast({ message: 'Login failed. Please try again.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${isVendor ? 'from-orange-100 via-white to-orange-200' : 'from-emerald-50 via-white to-emerald-100'} flex items-center justify-center p-4`}>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
      
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className={`${isVendor ? 'bg-orange-600' : 'bg-emerald-500'} p-3 rounded-xl w-fit mx-auto mb-4 text-white`}>
              {isVendor ? <User className="w-8 h-8" /> : <ShoppingCart className="w-8 h-8" />}
            </div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isVendor ? 'Vendor Login' : 'Welcome Back'}
            </h1>
            <p className="text-gray-600 mt-2">
              {isVendor ? 'Manage your fruit business' : 'Shop fresh fruits easily'}
            </p>
          </div>


          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${isVendor ? 'text-orange-400' : 'text-gray-400'} w-5 h-5`} />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 ${isVendor ? 'focus:ring-orange-500 focus:border-orange-500' : 'focus:ring-emerald-500 focus:border-emerald-500'} transition-colors`}
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${isVendor ? 'text-orange-400' : 'text-gray-400'} w-5 h-5`} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 ${isVendor ? 'focus:ring-orange-500 focus:border-orange-500' : 'focus:ring-emerald-500 focus:border-emerald-500'} transition-colors`}
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  className={`w-4 h-4 ${isVendor ? 'text-orange-600 focus:ring-orange-500' : 'text-emerald-600 focus:ring-emerald-500'} border-gray-300 rounded`}
                />
                <span className="ml-2 text-sm text-gray-600">Remember me</span>
              </label>
              <Link
                to="/forgot-password"
                className={`text-sm ${isVendor ? 'text-orange-600 hover:text-orange-500' : 'text-emerald-600 hover:text-emerald-500'} font-medium`}
              >
                Forgot password?
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full ${isVendor ? 'bg-orange-600 hover:bg-orange-700' : 'bg-emerald-500 hover:bg-emerald-600'} disabled:bg-gray-300 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center`}
            >
              {isLoading ? <Loader /> : (isVendor ? 'Vendor Login' : 'Login')}
            </button>
          </form>

          {/* Sign Up Link */}
          <div className="mt-6 text-center">
            <span className="text-gray-600">Don't have an account? </span>
            <Link
              to="/signup"
              className={`${isVendor ? 'text-orange-600 hover:text-orange-500' : 'text-emerald-600 hover:text-emerald-500'} font-medium`}
            >
              Sign up now
            </Link>
          </div>

          {/* Back to Home Link */}
          <div className="mt-8 pt-6 border-t border-gray-100 text-center">
            <Link
              to="/"
              className={`${isVendor ? 'text-orange-600 hover:text-orange-500' : 'text-emerald-600 hover:text-emerald-500'} font-medium inline-flex items-center space-x-2`}
            >
              <span>← Back to Home</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;