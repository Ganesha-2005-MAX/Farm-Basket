import React, { useState, useEffect } from 'react';
import { Plus, Package, TrendingUp, DollarSign, Users, CreditCard as Edit3, Trash2, Eye } from 'lucide-react';
import Toast from '../components/Toast';
import { supabase } from '../supabaseClient';
import { useAuth } from '../context/AuthContext';
import { Product } from '../utils/types';

const VendorDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);

  useEffect(() => {
    const fetchVendorProducts = async () => {
      if (!user) return;
      try {
        setIsLoading(true);
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('vendorId', user.id);

        if (error) throw error;
        setProducts(data || []);
      } catch (err) {
        console.error('Error fetching vendor products:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchVendorProducts();
  }, [user]);

  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '',
    category: '',
    description: '',
    stock: ''
  });

  const handleAddProduct = () => {
    // Simulate API call
    setTimeout(() => {
      setToast({ message: 'Product added successfully!', type: 'success' });
      setShowAddProduct(false);
      setNewProduct({
        name: '',
        price: '',
        category: '',
        description: '',
        stock: ''
      });
    }, 500);
  };

  const stats = {
    totalProducts: products.length,
    totalSales: 0,
    totalOrders: 0,
    averageRating: 0
  };

  const mockSales: any[] = [];

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Vendor Dashboard</h1>
          <p className="text-gray-600 mt-1">Manage your products and track sales</p>
        </div>

        {isLoading ? (
          <div className="flex flex-col justify-center items-center py-20 bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mb-4" />
            <p className="text-gray-500 font-medium">Loading Dashboard Data...</p>
          </div>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                <div className="flex items-center space-x-3">
                  <div className="bg-blue-100 p-3 rounded-lg">
                    <Package className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Products</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalProducts}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                <div className="flex items-center space-x-3">
                  <div className="bg-emerald-100 p-3 rounded-lg">
                    <DollarSign className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Sales</p>
                    <p className="text-2xl font-bold text-gray-900">₹{stats.totalSales}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                <div className="flex items-center space-x-3">
                  <div className="bg-amber-100 p-3 rounded-lg">
                    <Users className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Orders</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalOrders}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                <div className="flex items-center space-x-3">
                  <div className="bg-purple-100 p-3 rounded-lg">
                    <TrendingUp className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Rating</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.averageRating}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8">
              <div className="border-b border-gray-200">
                <nav className="flex overflow-x-auto">
                  {[
                    { id: 'overview', label: 'Overview' },
                    { id: 'products', label: 'Products' },
                    { id: 'sales', label: 'Sales' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-6 py-4 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                        activeTab === tab.id
                          ? 'border-emerald-500 text-emerald-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </nav>
              </div>

              <div className="p-6">
                {activeTab === 'overview' && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                    <div className="space-y-4">
                      <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                        <Package className="w-8 h-8 text-blue-600" />
                        <div>
                          <p className="font-medium text-gray-900">New order received</p>
                          <p className="text-sm text-gray-600">Fresh Strawberries - ₹24.95</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                        <TrendingUp className="w-8 h-8 text-emerald-600" />
                        <div>
                          <p className="font-medium text-gray-900">Sales milestone reached</p>
                          <p className="text-sm text-gray-600">Monthly sales exceeded ₹1000</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'products' && (
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-semibold text-gray-900">Your Products</h3>
                      <button
                        onClick={() => setShowAddProduct(true)}
                        className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Product</span>
                      </button>
                    </div>

                    {/* Add Product Form */}
                    {showAddProduct && (
                      <div className="bg-gray-50 rounded-lg p-6 mb-6">
                        <h4 className="font-medium text-gray-900 mb-4">Add New Product</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <input
                            type="text"
                            placeholder="Product Name"
                            value={newProduct.name}
                            onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                          />
                          <input
                            type="number"
                            placeholder="Price per kg"
                            value={newProduct.price}
                            onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                          />
                          <select
                            value={newProduct.category}
                            onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                          >
                            <option value="">Select Category</option>
                            <option value="Berries">Berries</option>
                            <option value="Tree Fruits">Tree Fruits</option>
                            <option value="Tropical">Tropical</option>
                            <option value="Citrus">Citrus</option>
                          </select>
                          <input
                            type="number"
                            placeholder="Stock (kg)"
                            value={newProduct.stock}
                            onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                          />
                        </div>
                        <textarea
                          placeholder="Product Description"
                          value={newProduct.description}
                          onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                          className="w-full mt-4 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                          rows={3}
                        />
                        <div className="flex space-x-3 mt-4">
                          <button
                            onClick={handleAddProduct}
                            className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg transition-colors"
                          >
                            Add Product
                          </button>
                          <button
                            onClick={() => setShowAddProduct(false)}
                            className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Products Table */}
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="text-left py-3 text-sm font-medium text-gray-700">Product</th>
                            <th className="text-left py-3 text-sm font-medium text-gray-700">Category</th>
                            <th className="text-left py-3 text-sm font-medium text-gray-700">Price</th>
                            <th className="text-left py-3 text-sm font-medium text-gray-700">Stock</th>
                            <th className="text-left py-3 text-sm font-medium text-gray-700">Freshness</th>
                            <th className="text-left py-3 text-sm font-medium text-gray-700">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {products.map((product) => (
                            <tr key={product.id} className="border-b border-gray-100">
                              <td className="py-4">
                                <div className="flex items-center space-x-3">
                                  <img
                                    src={product.image}
                                    alt={product.name}
                                    className="w-12 h-12 object-cover rounded-lg"
                                  />
                                  <span className="font-medium text-gray-900">{product.name}</span>
                                </div>
                              </td>
                              <td className="py-4 text-gray-600">{product.category}</td>
                              <td className="py-4 font-medium text-gray-900">₹{product.price}</td>
                              <td className="py-4 text-gray-600">{product.stock} kg</td>
                              <td className="py-4">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  product.freshness >= 90
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : product.freshness >= 70
                                    ? 'bg-amber-100 text-amber-700'
                                    : 'bg-red-100 text-red-700'
                                }`}>
                                  {product.freshness}%
                                </span>
                              </td>
                              <td className="py-4">
                                <div className="flex items-center space-x-2">
                                  <button className="p-1 text-blue-600 hover:text-blue-500">
                                    <Eye className="w-4 h-4" />
                                  </button>
                                  <button className="p-1 text-gray-600 hover:text-gray-500">
                                    <Edit3 className="w-4 h-4" />
                                  </button>
                                  <button className="p-1 text-red-600 hover:text-red-500">
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeTab === 'sales' && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-6">Sales History</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="text-left py-3 text-sm font-medium text-gray-700">Date</th>
                            <th className="text-left py-3 text-sm font-medium text-gray-700">Product</th>
                            <th className="text-left py-3 text-sm font-medium text-gray-700">Quantity</th>
                            <th className="text-left py-3 text-sm font-medium text-gray-700">Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {mockSales.map((sale, index) => (
                            <tr key={index} className="border-b border-gray-100">
                              <td className="py-4 text-gray-600">
                                {new Date(sale.date).toLocaleDateString()}
                              </td>
                              <td className="py-4 font-medium text-gray-900">{sale.product}</td>
                              <td className="py-4 text-gray-600">{sale.quantity} kg</td>
                              <td className="py-4 font-medium text-emerald-600">₹{sale.amount}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default VendorDashboard;