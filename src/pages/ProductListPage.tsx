import React, { useState, useEffect } from 'react';
import { Filter, Grid2x2 as Grid, List, Search, ShoppingCart, MapPin } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { Product } from '../utils/types';

const ProductListPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSeason, setSelectedSeason] = useState('');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 2000 }); // Updated max price for local currency
  const [freshnessFilter, setFreshnessFilter] = useState(0);
  const [sortBy, setSortBy] = useState('name');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [browseContent, setBrowseContent] = useState<{ title: string; subtitle: string; badge_text: string } | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchBrowseData = async () => {
      try {
        setIsLoading(true);
        
        // Fetch page content
        const { data: contentData } = await supabase
          .from('browse_page_content')
          .select('*')
          .eq('is_active', true)
          .single();
        
        if (contentData) setBrowseContent(contentData);

        // Fetch all active products
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .order('name', { ascending: true });

        if (error) throw error;
        setProducts(data as Product[] || []);
      } catch (error) {
        console.error('Error fetching browse data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBrowseData();
  }, []);

  // Derived categories and seasons
  const categories = ['All', ...Array.from(new Set(products.map(p => p.category).filter(Boolean)))].sort();
  const seasons = ['All', ...Array.from(new Set(products.map(p => p.season).filter(Boolean)))].sort();


  const filteredProducts = products
    .filter(product =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (selectedCategory === '' || selectedCategory === 'All' || product.category === selectedCategory) &&
      (selectedSeason === '' || selectedSeason === 'All' || product.season === selectedSeason) &&
      product.price >= priceRange.min && product.price <= priceRange.max &&
      product.freshness >= freshnessFilter
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-low': return a.price - b.price;
        case 'price-high': return b.price - a.price;
        case 'freshness': return b.freshness - a.freshness;
        case 'rating': return 4.8 - 4.8; // Mock rating sort
        default: return a.name.localeCompare(b.name);
      }
    });

  const handleProductClick = (productId: string) => {
    navigate(`/product/${productId}`);
  };

  const resetFilters = () => {
    setSelectedCategory('');
    setSelectedSeason('');
    setPriceRange({ min: 0, max: 2000 });
    setFreshnessFilter(0);
    setSearchTerm('');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-20 md:pb-0 font-sans">
      {/* Background Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] bg-emerald-50 rounded-full blur-[120px]" />
        <div className="absolute bottom-[10%] left-[-10%] w-[35%] h-[35%] bg-blue-50 rounded-full blur-[100px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        {/* Header Section */}
        <div className="mb-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="inline-block bg-emerald-100 text-emerald-700 text-[10px] font-black px-3 py-1 rounded-lg uppercase tracking-widest mb-3">
                {browseContent?.badge_text || 'Live Marketplace'}
              </div>
              <h1 className="text-5xl font-black text-gray-900 tracking-tight">{browseContent?.title || 'Fruit Collection'}</h1>
              <p className="text-gray-500 font-medium mt-2">{browseContent?.subtitle || "Discover nature's finest seasonal treats"}</p>
            </div>
            
            <div className="flex items-center gap-3">
               <div className="bg-white/80 backdrop-blur-md border border-gray-100 rounded-2xl p-1.5 shadow-xl shadow-gray-200/40 flex items-center">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`px-4 py-2.5 rounded-xl transition-all duration-300 flex items-center gap-2 text-xs font-black uppercase tracking-wider ${viewMode === 'grid' ? 'bg-[#0f172a] text-white shadow-lg' : 'text-gray-400 hover:text-gray-600'}`}
                  >
                    <Grid className="w-4 h-4" />
                    <span className={viewMode === 'grid' ? 'block' : 'hidden md:block'}>Grid</span>
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`px-4 py-2.5 rounded-xl transition-all duration-300 flex items-center gap-2 text-xs font-black uppercase tracking-wider ${viewMode === 'list' ? 'bg-[#0f172a] text-white shadow-lg' : 'text-gray-400 hover:text-gray-600'}`}
                  >
                    <List className="w-4 h-4" />
                    <span className={viewMode === 'list' ? 'block' : 'hidden md:block'}>List</span>
                  </button>
               </div>
            </div>
          </div>

          {/* Search Bar & Primary Actions */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1 group">
              <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                <Search className="w-5 h-5 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
              </div>
              <input
                type="text"
                placeholder="What fresh fruit are you looking for today?"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-14 pr-6 py-5 bg-white/70 backdrop-blur-xl border border-white rounded-[2rem] shadow-xl shadow-gray-200/30 focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500/30 transition-all outline-none font-medium placeholder:text-gray-400"
              />
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-3 px-8 py-5 rounded-[2rem] border transition-all duration-500 font-black text-xs uppercase tracking-widest ${showFilters
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xl shadow-emerald-200'
                : 'bg-white/70 backdrop-blur-xl text-gray-900 border-white hover:border-emerald-200 shadow-xl shadow-gray-200/20'
              }`}
            >
              <Filter className="w-5 h-5" />
              <span>{showFilters ? 'Hide Filters' : 'Show Filters'}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-12">
          {/* Filters Sidebar - Premium Glassmorphism */}
          <div className={`lg:w-80 space-y-6 ${showFilters ? 'block animate-in fade-in slide-in-from-left-6' : 'hidden lg:block'}`}>
            <div className="bg-white/60 backdrop-blur-2xl rounded-[3rem] p-8 lg:p-10 shadow-2xl shadow-gray-200/40 border border-white/50 sticky top-24 max-h-[calc(100vh-6rem)] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">

              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-black text-gray-900 tracking-tight">Filters</h3>
                <button
                  onClick={resetFilters}
                  className="text-[10px] font-black text-emerald-600 hover:text-emerald-700 uppercase tracking-widest underline underline-offset-4"
                >
                  Clear All
                </button>
              </div>

              {/* Categories */}
              <div className="mb-8">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Category</label>
                <div className="flex flex-wrap gap-2">
                   {categories.map(category => (
                      <button
                        key={category}
                        onClick={() => setSelectedCategory(category === 'All' ? '' : category)}
                        className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${
                          (selectedCategory === '' && category === 'All') || selectedCategory === category 
                            ? 'bg-[#0f172a] text-white shadow-lg' 
                            : 'bg-white/50 text-gray-500 hover:bg-white hover:text-gray-900 border border-transparent hover:border-gray-100'
                        }`}
                      >
                        {category}
                      </button>
                   ))}
                </div>
              </div>

              {/* Seasons */}
              <div className="mb-8">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Season</label>
                <div className="flex flex-wrap gap-2">
                   {seasons.map(season => (
                      <button
                        key={String(season)}
                        onClick={() => setSelectedSeason(season === 'All' ? '' : String(season))}
                        className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${
                          (selectedSeason === '' && season === 'All') || selectedSeason === season 
                            ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' 
                            : 'bg-white/50 text-gray-500 hover:bg-white hover:text-emerald-600 border border-transparent hover:border-emerald-100'
                        }`}
                      >
                        {String(season)}
                      </button>
                   ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Max Budget</label>
                  <span className="text-lg font-black text-emerald-600">₹{priceRange.max}</span>
                </div>
                <div className="px-1 relative">
                  <input
                    type="range"
                    min="0"
                    max="2000"
                    step="10"
                    value={priceRange.max}
                    onChange={(e) => setPriceRange({ ...priceRange, max: parseFloat(e.target.value) })}
                    className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-emerald-500 hover:accent-emerald-600 transition-all"
                  />
                  <div className="flex justify-between mt-2 text-[9px] font-black text-gray-300 uppercase tracking-widest">
                     <span>₹0</span>
                     <span>₹2000</span>
                  </div>
                </div>
              </div>

              {/* Freshness */}
              <div className="mb-10">
                <div className="flex items-center justify-between mb-4">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Min Freshness</label>
                  <span className="text-lg font-black text-emerald-600">{freshnessFilter}%</span>
                </div>
                <div className="px-1 relative">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={freshnessFilter}
                    onChange={(e) => setFreshnessFilter(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                  <div className="flex justify-between mt-2 text-[9px] font-black text-gray-300 uppercase tracking-widest">
                     <span>0%</span>
                     <span>100%</span>
                  </div>
                </div>
              </div>

              {/* Sort By Icons */}
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4 text-center">Sort Results</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { val: 'price-low', label: 'Price ↑' },
                    { val: 'price-high', label: 'Price ↓' },
                    { val: 'freshness', label: '% Fresh' },
                    { val: 'name', label: 'A-Z' }
                  ].map((option) => (
                    <button
                      key={option.val}
                      onClick={() => setSortBy(option.val)}
                      className={`px-3 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 text-center ${sortBy === option.val ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100/50 text-gray-400 hover:bg-gray-100'}`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Products Column */}
          <div className="flex-1">

            {/* ─── IN-SEASON SPOTLIGHT BANNER ─────────────── */}
            {(() => {
              const spotlight = products.find(p => p.inSeason && p.freshness >= 90);
              if (!spotlight) return null;
              return (
                <div
                  className="mb-8 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-[2.5rem] p-1 shadow-xl shadow-emerald-200 cursor-pointer"
                  onClick={() => navigate(`/product/${spotlight.id}`)}
                >
                  <div className="bg-[#0f172a]/5 backdrop-blur-sm rounded-[2.3rem] px-6 py-5 flex items-center gap-5">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden bg-white/20 shrink-0 border-2 border-white/30">
                      <img src={spotlight.image} alt={spotlight.name} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display='none'; }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[9px] font-black text-white/60 uppercase tracking-[0.2em] mb-0.5">🌟 In Season Spotlight</div>
                      <div className="font-black text-white text-lg leading-tight truncate">{spotlight.name}</div>
                      <div className="text-[10px] font-bold text-white/70">{spotlight.freshness}% Fresh · ₹{spotlight.price}/kg · {spotlight.origin}</div>
                    </div>
                    <div className="shrink-0 bg-white text-emerald-600 font-black px-5 py-2.5 rounded-xl text-[10px] uppercase tracking-widest shadow-md hover:bg-emerald-50 transition-all">
                      View →
                    </div>
                  </div>
                </div>
              );
            })()}

            <div className="mb-8 flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                 <span className="text-2xl font-black text-gray-900 font-mono">{filteredProducts.length}</span>
                 <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Products Found</span>
              </div>
            </div>

            {isLoading ? (
              <div className="flex flex-col justify-center items-center py-32 space-y-4">
                <div className="relative">
                   <div className="w-16 h-16 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
                   <div className="absolute inset-0 bg-white/50 blur-xl" />
                </div>
                <p className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] animate-pulse">Loading Harvest...</p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-32 bg-white/40 backdrop-blur-md rounded-[3rem] border border-white">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                   <Search className="w-8 h-8 text-gray-300" />
                </div>
                <h3 className="text-xl font-black text-gray-900 mb-2">No fruits found</h3>
                <p className="text-sm font-medium text-gray-400">Try adjusting your filters to find what you need.</p>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onClick={() => handleProductClick(product.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className="bg-white/70 backdrop-blur-xl rounded-[2.5rem] border border-white p-6 hover:shadow-2xl hover:shadow-emerald-100/30 transition-all duration-500 cursor-pointer group flex flex-col md:flex-row items-center gap-8 shadow-[0_8px_30px_rgb(0,0,0,0.02)]"
                    onClick={() => handleProductClick(product.id)}
                  >
                    <div className="relative w-full md:w-48 h-48 flex-shrink-0 overflow-hidden rounded-[2rem] bg-gray-50 border border-gray-100 shadow-inner">
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className={`absolute top-4 right-4 backdrop-blur-md px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest text-emerald-600 bg-white/80`}>
                         {product.freshness}% Fresh
                      </div>
                    </div>

                    <div className="flex-1 w-full text-center md:text-left">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                        <div>
                          <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-1">{product.category}</div>
                          <h3 className="font-black text-2xl text-gray-900 group-hover:text-emerald-600 transition-colors tracking-tight">
                            {product.name}
                          </h3>
                        </div>
                        <div className="flex flex-col md:items-end">
                          <span className="text-3xl font-black text-gray-900">₹{product.price}</span>
                          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">per kg</span>
                        </div>
                      </div>

                      <p className="text-gray-500 text-sm mb-6 line-clamp-2 font-medium leading-relaxed max-w-xl">{product.description}</p>

                      <div className="flex flex-wrap justify-center md:justify-start items-center gap-3">
                        <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg text-[10px] font-black text-gray-400 uppercase tracking-widest border border-gray-100">
                          <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                          {product.origin}
                        </div>
                        <div className="bg-emerald-50 px-3 py-1.5 rounded-lg text-[10px] font-black text-emerald-600 uppercase tracking-widest border border-emerald-100">
                          In Season
                        </div>
                        <button className="md:ml-auto w-full md:w-auto bg-[#0f172a] hover:bg-emerald-600 text-white px-8 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all duration-300 active:scale-95 flex items-center justify-center gap-2 group/btn shadow-lg shadow-gray-200">
                           <ShoppingCart className="w-4 h-4 group-hover/btn:-translate-y-0.5 transition-transform" />
                           Add to Basket
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductListPage;