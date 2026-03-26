import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import SignupPage from './pages/auth/SignupPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

// Landing Page
import LandingPage from './pages/LandingPage';

// Main Pages
import HomeDashboard from './pages/HomeDashboard';
import ProductListPage from './pages/ProductListPage';
import ProductDetailPage from './pages/ProductDetailPage';
import Favorites from './pages/Favorites';
import CartPage from './pages/CartPage';
import OrderPage from './pages/OrderPage';
import ProfilePage from './pages/ProfilePage';
// Vendor Pages
import VendorLayout from './components/vendor/VendorLayout';
import VendorDashboardPage from './pages/vendor/Dashboard';
import VendorProductsPage from './pages/vendor/Products';
import VendorOrdersPage from './pages/vendor/Orders';
import VendorInventoryPage from './pages/vendor/Inventory';
import VendorAnalyticsPage from './pages/vendor/Analytics';
import VendorProfilePage from './pages/vendor/Profile';

import RecommendationsPage from './pages/RecommendationsPage';
import VendorsPage from './pages/VendorsPage';
import VendorDetailPage from './pages/VendorDetailPage';
import RecipesPage from './pages/RecipesPage';
import RecipeDetailPage from './pages/RecipeDetailPage';
// Components
import Navbar from './components/Navbar';

// Protected Route wrapper
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

// Public Route wrapper (redirect to dashboard if authenticated)
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return !isAuthenticated ? <>{children}</> : <Navigate to="/dashboard" />;
};

const AppRoutes: React.FC = () => {
  const location = useLocation();
  const shouldHideNavbar = 
    location.pathname.startsWith('/recipes') || 
    location.pathname.startsWith('/recipe/') ||
    location.pathname.startsWith('/vendors') ||
    location.pathname.startsWith('/vendor/') ||
    location.pathname.startsWith('/product/') ||
    location.pathname.startsWith('/vendor-dashboard'); // Legacy support

  return (
    <div className="min-h-screen bg-gray-50">
      {!shouldHideNavbar && <Navbar />}
      <div className={!shouldHideNavbar ? "pt-16 md:pt-20" : ""}>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          } />
          <Route path="/signup" element={
            <PublicRoute>
              <SignupPage />
            </PublicRoute>
          } />
          <Route path="/forgot-password" element={
            <PublicRoute>
              <ForgotPasswordPage />
            </PublicRoute>
          } />

          {/* Protected Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <HomeDashboard />
            </ProtectedRoute>
          } />
          <Route path="/home" element={
            <ProtectedRoute>
              <HomeDashboard />
            </ProtectedRoute>
          } />
          <Route path="/products" element={
            <ProtectedRoute>
              <ProductListPage />
            </ProtectedRoute>
          } />
          <Route path="/product/:id" element={
            <ProtectedRoute>
              <ProductDetailPage />
            </ProtectedRoute>
          } />
          <Route path="/favorites" element={
            <ProtectedRoute>
              <Favorites />
            </ProtectedRoute>
          } />
          <Route path="/cart" element={
            <ProtectedRoute>
              <CartPage />
            </ProtectedRoute>
          } />
          <Route path="/orders" element={
            <ProtectedRoute>
              <OrderPage />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          } />
          {/* Vendor Hub Routes */}
          <Route path="/vendor" element={
            <ProtectedRoute>
              <VendorLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="/vendor/dashboard" replace />} />
            <Route path="dashboard" element={<VendorDashboardPage />} />
            <Route path="products" element={<VendorProductsPage />} />
            <Route path="orders" element={<VendorOrdersPage />} />
            <Route path="inventory" element={<VendorInventoryPage />} />
            <Route path="analytics" element={<VendorAnalyticsPage />} />
            <Route path="profile" element={<VendorProfilePage />} />
          </Route>

          <Route path="/vendor-dashboard" element={
            <ProtectedRoute>
               <Navigate to="/vendor/dashboard" replace />
            </ProtectedRoute>
          } />

          <Route path="/recommendations" element={
            <ProtectedRoute>
              <RecommendationsPage />
            </ProtectedRoute>
          } />
          <Route path="/vendors" element={
            <ProtectedRoute>
              <VendorsPage />
            </ProtectedRoute>
          } />
          <Route path="/vendor/:id" element={
            <ProtectedRoute>
              <VendorDetailPage />
            </ProtectedRoute>
          } />
          <Route path="/recipes" element={
            <ProtectedRoute>
              <RecipesPage />
            </ProtectedRoute>
          } />
          <Route path="/recipe/:id" element={
            <ProtectedRoute>
              <RecipeDetailPage />
            </ProtectedRoute>
          } />

          {/* Landing Page - public */}
          <Route path="/" element={<LandingPage />} />
        </Routes>
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <AppRoutes />
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;