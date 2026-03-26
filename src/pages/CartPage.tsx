import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import Toast from '../components/Toast';

const CartPage: React.FC = () => {
  const { cart, updateQuantity, removeFromCart, getTotalPrice, getTotalItems } = useCart();
  const [toast, setToast] = React.useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);

  const handleQuantityChange = (productId: string, newQuantity: number) => {
    updateQuantity(productId, newQuantity);
    if (newQuantity === 0) {
      setToast({ message: 'Item removed from cart', type: 'success' });
    }
  };

  const handleRemove = (productId: string, productName: string) => {
    removeFromCart(productId);
    setToast({ message: `${productName} removed from cart`, type: 'success' });
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#f8fafc] relative overflow-hidden flex items-center justify-center p-4">
        {/* Decorative Background */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-50 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-blue-50 rounded-full blur-[100px]" />

        <div className="max-w-md w-full relative z-10">
          <div className="bg-white/70 backdrop-blur-2xl border border-white/50 rounded-[3rem] p-12 shadow-2xl shadow-emerald-200/20 text-center group">
            <div className="w-24 h-24 bg-emerald-50 rounded-[2rem] flex items-center justify-center mx-auto mb-8 transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
              <ShoppingBag className="w-12 h-12 text-emerald-500" />
            </div>
            <h2 className="text-3xl font-black text-gray-900 mb-4 tracking-tight">Your cart is empty</h2>
            <p className="text-gray-500 mb-10 leading-relaxed font-medium">
              Looks like you haven't added anything yet. Discover our fresh seasonal collection!
            </p>
            <Link
              to="/products"
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-5 rounded-2xl transition-all shadow-xl shadow-emerald-200 hover:shadow-emerald-300 flex items-center justify-center space-x-3 group/btn"
            >
              <span className="text-sm tracking-widest uppercase">Start Shopping</span>
              <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-20 md:pb-0 font-sans">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Hero Header */}
      <div className="bg-white border-b border-gray-100 py-12 mb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-block bg-emerald-100 text-emerald-700 text-[10px] font-black px-3 py-1 rounded-lg uppercase tracking-widest mb-3">
                Your Selection
              </div>
              <h1 className="text-4xl font-black text-gray-900 tracking-tight">Shopping Cart</h1>
            </div>
            <div className="flex items-center gap-2 text-gray-400 font-bold text-sm bg-gray-50 px-4 py-2 rounded-xl">
              <ShoppingBag className="w-4 h-4 text-emerald-500" />
              <span>{getTotalItems()} Items Selected</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Cart Items */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] px-4">
              <span>Product Details</span>
              <span className="hidden md:block">Quantity & Price</span>
            </div>
            
            {cart.map((item) => (
              <div key={item.product.id} className="group relative">
                <div className="absolute inset-0 bg-white/50 backdrop-blur-xl rounded-[2.5rem] border border-white opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative bg-white rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-gray-100 p-6 md:p-8 flex flex-col md:flex-row items-center gap-8 transition-all duration-500 group-hover:shadow-2xl group-hover:shadow-emerald-100/30 group-hover:-translate-y-1">
                  <div className="relative w-32 h-32 md:w-36 md:h-36 shrink-0">
                    <div className="absolute inset-0 bg-emerald-50 rounded-3xl transform rotate-3 group-hover:rotate-6 transition-transform" />
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="relative w-full h-full object-cover rounded-3xl shadow-lg transform -rotate-3 group-hover:rotate-0 transition-transform duration-500"
                    />
                  </div>
                  
                  <div className="flex-1 text-center md:text-left">
                    <div className="inline-block bg-emerald-50 text-emerald-600 text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-widest mb-2">
                       {item.product.origin}
                    </div>
                    <h3 className="text-2xl font-black text-gray-900 mb-1 leading-tight group-hover:text-emerald-600 transition-colors">
                      {item.product.name}
                    </h3>
                    <div className="flex items-center justify-center md:justify-start gap-3 mt-4">
                      <span className="text-xl font-black text-gray-900">₹{item.product.price}</span>
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">/kg</span>
                    </div>
                  </div>

                  <div className="flex flex-row md:flex-col items-center justify-between md:items-end gap-6 w-full md:w-auto pt-6 md:pt-0 border-t md:border-t-0 border-gray-50">
                    <div className="flex items-center bg-gray-50 p-1.5 rounded-2xl border border-gray-100 shadow-inner">
                      <button
                        onClick={() => handleQuantityChange(item.product.id, item.quantity - 1)}
                        className="w-10 h-10 flex items-center justify-center bg-white rounded-xl shadow-sm border border-gray-100 hover:text-emerald-600 transition-all active:scale-90"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="text-lg font-black w-12 text-center text-gray-900">{item.quantity}</span>
                      <button
                        onClick={() => handleQuantityChange(item.product.id, item.quantity + 1)}
                        className="w-10 h-10 flex items-center justify-center bg-white rounded-xl shadow-sm border border-gray-100 hover:text-emerald-600 transition-all active:scale-90"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-2xl font-black text-emerald-600 tracking-tight">
                        ₹{Number(item.product.price * item.quantity).toFixed(2)}
                      </div>
                      <button
                        onClick={() => handleRemove(item.product.id, item.product.name)}
                        className="text-red-400 hover:text-red-500 transition-all text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 mt-2 ml-auto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Item</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-[3rem] shadow-2xl shadow-gray-200/50 border border-gray-100 p-10 sticky top-8 group">
              <h3 className="text-2xl font-black text-gray-900 mb-8 tracking-tight">Summary</h3>
              
              <div className="space-y-6 mb-10">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">Subtotal</span>
                  <span className="text-lg font-black text-gray-900 font-mono">₹{Number(getTotalPrice()).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">Delivery</span>
                  <span className="text-lg font-black text-emerald-500 font-mono">₹4.99</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">Tax (8%)</span>
                  <span className="text-lg font-black text-gray-900 font-mono">₹{Number(getTotalPrice() * 0.08).toFixed(2)}</span>
                </div>
                
                <div className="border-t border-dashed border-gray-100 pt-6 mt-6">
                  <div className="flex justify-between items-end">
                    <div>
                      <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-1">Total Payable</div>
                      <div className="text-sm font-bold text-gray-400">Including all taxes</div>
                    </div>
                    <div className="text-4xl font-black text-gray-900 tracking-tighter font-mono">
                      ₹{Number(getTotalPrice() + 4.99 + getTotalPrice() * 0.08).toFixed(2)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Promo Code - Glassmorphic */}
              <div className="mb-10 bg-gray-50/50 p-6 rounded-[2rem] border border-gray-100">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4 text-center">
                  Have a Promo Code?
                </label>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    placeholder="FRESH20"
                    className="w-full pl-6 pr-32 py-4 bg-white border border-gray-100 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all outline-none"
                  />
                  <button className="absolute right-2 bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all shadow-md shadow-emerald-200 active:scale-95">
                    Apply
                  </button>
                </div>
              </div>

              <button className="w-full bg-[#0f172a] hover:bg-emerald-600 text-white font-black py-6 rounded-[1.75rem] transition-all duration-500 flex items-center justify-center gap-4 shadow-2xl shadow-gray-300 hover:shadow-emerald-200 active:scale-[0.98] group/checkout mb-6">
                <span>PROCEED TO CHECKOUT</span>
                <ArrowRight className="w-5 h-5 group-hover/checkout:translate-x-1 transition-transform" />
              </button>
              
              <Link
                to="/products"
                className="flex items-center justify-center gap-2 text-gray-400 hover:text-emerald-500 font-black text-[11px] uppercase tracking-widest transition-colors duration-300"
              >
                <ArrowRight className="w-4 h-4 rotate-180" />
                <span>Continue Shopping</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;