import React from 'react';
import { createPortal } from 'react-dom';
import { ShoppingCart, Store, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface RoleSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetPath?: string;
}

const RoleSelectionModal: React.FC<RoleSelectionModalProps> = ({ isOpen, onClose, targetPath = '/login' }) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleSelectRole = (role: 'user' | 'vendor') => {
    sessionStorage.setItem('role', role);
    onClose();
    navigate(targetPath);
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-sm flex justify-center overflow-y-auto animate-in fade-in duration-300">
      <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl w-full max-w-2xl mx-4 mt-28 mb-10 p-8 relative border border-white/50 animate-modal-reveal">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-gray-100/50 text-gray-400 hover:bg-white hover:text-emerald-500 hover:shadow-lg transition-all z-10"
        >
          <X className="w-5 h-5" />
        </button>
 
        <div className="text-center mb-12 animate-modal-reveal">
          <h2 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">
            Choose Your <span className="text-emerald-600">Path</span>
          </h2>
          <p className="text-gray-500 font-medium text-lg">How would you like to experience the marketplace today?</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Customer Option */}
          <button
            onClick={() => handleSelectRole('user')}
            className="group p-8 rounded-[2rem] border-2 border-transparent bg-white shadow-xl hover:shadow-2xl hover:border-emerald-500/50 transition-all duration-500 text-center flex flex-col items-center gap-6 animate-modal-reveal delay-200"
          >
            <div className="w-20 h-20 bg-emerald-500/10 rounded-2xl flex items-center justify-center group-hover:bg-emerald-500 transition-all duration-500 group-hover:rotate-6">
              <ShoppingCart className="w-10 h-10 text-emerald-600 group-hover:text-white group-hover:animate-icon-pulse transition-all duration-500" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-gray-900 mb-2">Buy Fresh Fruits</h3>
              <p className="text-sm text-gray-500 font-medium leading-relaxed px-4">Shop seasonal produce from local farmers</p>
            </div>
            <div className="mt-2 w-full bg-emerald-500 text-white font-black text-sm py-4 rounded-2xl shadow-xl shadow-emerald-200 group-hover:bg-emerald-600 group-hover:-translate-y-1 transition-all duration-300">
              Continue as Customer 🛒
            </div>
          </button>

          {/* Vendor Option */}
          <button
            onClick={() => handleSelectRole('vendor')}
            className="group p-8 rounded-[2rem] border-2 border-transparent bg-white shadow-xl hover:shadow-2xl hover:border-orange-500/50 transition-all duration-500 text-center flex flex-col items-center gap-6 animate-modal-reveal delay-200"
          >
            <div className="w-20 h-20 bg-orange-500/10 rounded-2xl flex items-center justify-center group-hover:bg-orange-500 transition-all duration-500 group-hover:-rotate-6">
              <Store className="w-10 h-10 text-orange-600 group-hover:text-white group-hover:animate-icon-pulse transition-all duration-500" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-gray-900 mb-2">Sell Your Harvest</h3>
              <p className="text-sm text-gray-500 font-medium leading-relaxed px-4">Reach families directly and earn more</p>
            </div>
            <div className="mt-2 w-full bg-orange-500 text-white font-black text-sm py-4 rounded-2xl shadow-xl shadow-orange-200 group-hover:bg-orange-600 group-hover:-translate-y-1 transition-all duration-300">
              Become a Vendor 🧑‍🌾
            </div>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default RoleSelectionModal;
