import React from 'react';
import { Product } from '../utils/types';
import { Star, Calendar, ShoppingCart, Heart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../hooks/useFavorites';

interface ProductCardProps {
  product: Product;
  onClick?: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onClick }) => {
  const { addToCart } = useCart();
  const [imageLoaded, setImageLoaded] = React.useState(false);
  const [imageError, setImageError] = React.useState(false);
  const { isLiked, toggleFavorite, loading } = useFavorites(product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product);
  };

  const getFreshnessColor = (freshness: number) => {
    if (freshness >= 90) return 'text-emerald-500 bg-emerald-50/80 border-emerald-100';
    if (freshness >= 70) return 'text-amber-500 bg-amber-50/80 border-amber-100';
    return 'text-red-500 bg-red-50/80 border-red-100';
  };

  return (
    <div 
      className="bg-white rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_50px_rgba(16,185,129,0.15)] transition-all duration-500 overflow-hidden cursor-pointer group hover:-translate-y-2 border border-gray-100/50 flex flex-col h-full relative"
      onClick={onClick}
    >
      {/* Decorative Blur Background on Hover */}
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-br from-emerald-50 to-teal-50 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

      {/* Image Section */}
      <div className="relative h-56 sm:h-60 overflow-hidden bg-gray-50 flex items-center justify-center m-3 rounded-[2rem]">
        {/* Shimmer/Skeleton Loader */}
        {!imageLoaded && !imageError && (
          <div className="absolute inset-0 bg-gradient-to-r from-gray-100 via-white to-gray-100 bg-[length:200%_100%] animate-shimmer" />
        )}

        {!imageError ? (
          <img 
            src={product.image} 
            alt={`Fresh ${product.name}`}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ${
              imageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-110'
            } group-hover:scale-115 group-hover:rotate-2`}
          />
        ) : (
          <div className="flex flex-col items-center justify-center p-6 text-center">
            <div className="w-20 h-20 bg-emerald-50 rounded-3xl flex items-center justify-center mb-4 transition-transform group-hover:rotate-12">
              <span className="text-4xl grayscale opacity-50">🍎</span>
            </div>
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Image Unavailable</span>
          </div>
        )}

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        


        {/* Heart / Favorite Button — bottom right, separate from badges */}
        <button
          onClick={toggleFavorite}
          disabled={loading}
          className={`absolute bottom-4 right-4 z-20 p-2.5 rounded-2xl backdrop-blur-md border transition-all duration-300 pointer-events-auto opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 ${
            isLiked 
              ? 'bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-200' 
              : 'bg-white/80 text-gray-400 border-white/50 hover:text-rose-500 hover:bg-white shadow-sm'
          }`}
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
        </button>

        {/* Freshness Badge — top RIGHT corner */}
        <div className={`absolute top-3 right-3 z-10 backdrop-blur-md px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm border border-white/50 transition-all duration-500 group-hover:scale-105 ${getFreshnessColor(product.freshness)}`}>
          {product.freshness}% Fresh
        </div>

        {/* Left Badges — In Season + Season */}
        <div className="absolute top-3 left-3 flex flex-col gap-2 z-10 pointer-events-none">
          {product.inSeason && (
            <div className="bg-emerald-500 text-white text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest shadow-lg shadow-emerald-500/20 transform -translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
              In Season
            </div>
          )}
          <div className="bg-white/90 backdrop-blur-md text-gray-900 text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest shadow-sm border border-white/50 flex items-center gap-1.5 transform -translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 delay-75">
            <Calendar className="w-3 h-3 text-emerald-500 shrink-0" />
            <span className="truncate max-w-[80px]">{product.season}</span>
          </div>
        </div>
      </div>
      
      {/* Content Section */}
      <div className="px-6 pb-6 pt-2 flex-1 flex flex-col relative z-10">
        <div className="mb-6">
          <div className="flex items-start justify-between gap-4 mb-2">
            <h3 className="font-black text-2xl text-gray-900 group-hover:text-emerald-600 transition-colors leading-tight tracking-tight">
              {product.name}
            </h3>
            <div className="flex flex-col items-end">
              <span className="text-2xl font-black text-gray-900">₹{product.price}</span>
              <span className="text-[10px] font-black text-emerald-500/70 uppercase tracking-widest leading-none mt-1">per kg</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2 mb-4">
            <div className="flex items-center bg-amber-50 px-2 py-0.5 rounded-lg">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-current mr-1" />
              <span className="text-xs font-black text-amber-600">4.8</span>
            </div>
            <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Premium Quality</span>
          </div>
          
          <p className="text-gray-500 text-sm line-clamp-2 leading-relaxed font-medium mb-4">
            {product.description}
          </p>

          <div className="flex flex-wrap gap-2">
            <span className="bg-gray-50 text-gray-500 text-[9px] font-black px-2.5 py-1.5 rounded-lg uppercase tracking-wider border border-gray-100">{product.origin}</span>
            <span className="bg-emerald-50 text-emerald-600 text-[9px] font-black px-2.5 py-1.5 rounded-lg uppercase tracking-wider border border-emerald-100">Organic</span>
          </div>
        </div>
        
        <div className="mt-auto space-y-4 pt-4 border-t border-gray-50">
          <button
            onClick={handleAddToCart}
            className="w-full bg-emerald-600 text-white hover:bg-[#0f172a] hover:text-white py-5 rounded-[1.5rem] transition-all duration-500 font-black text-xs tracking-widest flex items-center justify-center space-x-3 shadow-xl shadow-emerald-200 hover:shadow-[#0f172a]/20 active:scale-95 group/btn overflow-hidden relative"
          >
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
            <ShoppingCart className="w-5 h-5 transition-transform group-hover/btn:-translate-y-1 relative z-10" />
            <span className="relative z-10">ADD TO BASKET</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;