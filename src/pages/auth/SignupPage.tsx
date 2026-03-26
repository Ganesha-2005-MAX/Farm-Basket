import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, Mail, Phone, Lock, Check, X, ShoppingCart, Store } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Toast from '../../components/Toast';
import Loader from '../../components/Loader';

const SignupPage: React.FC = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    shopName: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);

  const { signup } = useAuth();
  const navigate = useNavigate();
  const role = sessionStorage.getItem('role') || 'user';
  const isVendor = role === 'vendor';

  const passwordsMatch = formData.password && formData.confirmPassword && formData.password === formData.confirmPassword;
  const passwordStrength = {
    length: formData.password.length >= 8,
    uppercase: /[A-Z]/.test(formData.password),
    lowercase: /[a-z]/.test(formData.password),
    number: /\d/.test(formData.password)
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!passwordsMatch) {
      setToast({ message: 'Passwords do not match!', type: 'error' });
      return;
    }

    setIsLoading(true);

    try {
      const { success, error } = await signup({
        username: formData.username,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        role: role,
        shopName: isVendor ? formData.shopName : undefined
      });
      
      if (success) {
        setToast({ message: 'Account created successfully! Welcome!', type: 'success' });
        const role = sessionStorage.getItem('role');
        const target = role === 'vendor' ? '/vendor-dashboard' : '/products';
        setTimeout(() => navigate(target), 1000);
      } else {
        setToast({ message: error || 'Signup failed. Please try again.', type: 'error' });
      }
    } catch (error: any) {
      setToast({ message: error.message || 'Signup failed. Please try again.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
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
        <div className="bg-white rounded-2xl shadow-xl p-8 my-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className={`${isVendor ? 'bg-orange-600' : 'bg-emerald-500'} p-3 rounded-xl w-fit mx-auto mb-4 text-white`}>
              {isVendor ? <Store className="w-8 h-8" /> : <ShoppingCart className="w-8 h-8" />}
            </div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isVendor ? 'Vendor Signup' : 'Create Account'}
            </h1>
            <p className="text-gray-600 mt-2">
              {isVendor ? 'Start selling your fresh harvest' : 'Join our fresh fruit marketplace'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Shop Name Field (Vendor Only) */}
            {isVendor && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Shop Name
                </label>
                <div className="relative">
                  <Store className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${isVendor ? 'text-orange-400' : 'text-gray-400'} w-5 h-5`} />
                  <input
                    type="text"
                    name="shopName"
                    value={formData.shopName}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 ${isVendor ? 'focus:ring-orange-500 focus:border-orange-500' : 'focus:ring-emerald-500 focus:border-emerald-500'} transition-colors`}
                    placeholder="Enter your shop name"
                    required={isVendor}
                  />
                </div>
              </div>
            )}

            {/* Username Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {isVendor ? 'Full Name / Business Owner' : 'Username'}
              </label>
              <div className="relative">
                <User className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${isVendor ? 'text-orange-400' : 'text-gray-400'} w-5 h-5`} />
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 ${isVendor ? 'focus:ring-orange-500 focus:border-orange-500' : 'focus:ring-emerald-500 focus:border-emerald-500'} transition-colors`}
                  placeholder="Choose a username"
                  required
                />
              </div>
            </div>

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

            {/* Phone Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>
              <div className="relative">
                <Phone className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${isVendor ? 'text-orange-400' : 'text-gray-400'} w-5 h-5`} />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 ${isVendor ? 'focus:ring-orange-500 focus:border-orange-500' : 'focus:ring-emerald-500 focus:border-emerald-500'} transition-colors`}
                  placeholder="Enter your phone number"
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
                  placeholder="Create a password"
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
              
              {/* Password Strength Indicator */}
              {formData.password && (
                <div className="mt-2 space-y-1">
                  {Object.entries({
                    '8+ characters': passwordStrength.length,
                    'Uppercase letter': passwordStrength.uppercase,
                    'Lowercase letter': passwordStrength.lowercase,
                    'Number': passwordStrength.number
                  }).map(([requirement, met]) => (
                    <div key={requirement} className="flex items-center space-x-2 text-xs">
                      {met ? (
                        <Check className={`w-3 h-3 ${isVendor ? 'text-orange-500' : 'text-emerald-500'}`} />
                      ) : (
                        <X className="w-3 h-3 text-red-500" />
                      )}
                      <span className={met ? (isVendor ? 'text-orange-600' : 'text-emerald-600') : 'text-red-600'}>
                        {requirement}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Confirm Password Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${isVendor ? 'text-orange-400' : 'text-gray-400'} w-5 h-5`} />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 ${isVendor ? 'focus:ring-orange-500 focus:border-orange-500' : 'focus:ring-emerald-500 focus:border-emerald-500'} transition-colors`}
                  placeholder="Confirm your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              
              {/* Password Match Indicator */}
              {formData.confirmPassword && (
                <div className="mt-2 flex items-center space-x-2 text-xs">
                  {passwordsMatch ? (
                    <>
                      <Check className={`w-3 h-3 ${isVendor ? 'text-orange-500' : 'text-emerald-500'}`} />
                      <span className={isVendor ? 'text-orange-600' : 'text-emerald-600'}>Passwords match</span>
                    </>
                  ) : (
                    <>
                      <X className="w-3 h-3 text-red-500" />
                      <span className="text-red-600">Passwords don't match</span>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || !passwordsMatch}
              className={`w-full ${isVendor ? 'bg-orange-600 hover:bg-orange-700' : 'bg-emerald-500 hover:bg-emerald-600'} disabled:bg-gray-300 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center`}
            >
              {isLoading ? <Loader /> : (isVendor ? 'Create Vendor Account' : 'Create Account')}
            </button>
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <span className="text-gray-600">Already have an account? </span>
            <Link
              to="/login"
              className={`${isVendor ? 'text-orange-600 hover:text-orange-500' : 'text-emerald-600 hover:text-emerald-500'} font-medium`}
            >
              Sign in here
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

export default SignupPage;