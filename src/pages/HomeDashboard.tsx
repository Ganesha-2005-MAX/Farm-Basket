import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Gift, Zap, Package, ShoppingCart, ArrowRight, Clock, Plus, Truck, Shield, Leaf, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { supabase } from '../supabaseClient';
import { Product, Recipe, Vendor } from '../utils/types';

interface HomeCategory {
  name: string;
  icon: string;
  bg_color: string;
  text_color: string;
}

interface TrustSignal {
  title: string;
  subtitle: string;
  icon_name: string;
}

interface HomeContent {
  section: string;
  title: string;
  subtitle: string;
  image_url: string;
  badge_text: string;
  cta_text: string;
  cta_link: string;
  footer_text: string;
}

interface HomeStat {
  label: string;
  count_text: string;
  icon_name: string;
  color_class: string;
}

const HomeDashboard: React.FC = () => {
  const { user } = useAuth();
  const { getTotalItems, getTotalPrice, addToCart } = useCart();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<HomeCategory[]>([]);
  const [trustSignals, setTrustSignals] = useState<TrustSignal[]>([]);
  const [tickerItems, setTickerItems] = useState<string[]>([]);
  const [heroContent, setHeroContent] = useState<HomeContent | null>(null);
  const [flashDealContent, setFlashDealContent] = useState<HomeContent | null>(null);
  const [freshnessTipContent, setFreshnessTipContent] = useState<HomeContent | null>(null);
  const [hotDealsContent, setHotDealsContent] = useState<HomeContent | null>(null);
  const [seasonalPicksContent, setSeasonalPicksContent] = useState<HomeContent | null>(null);
  const [hotFruits, setHotFruits] = useState<Product[]>([]);
  const [seasonalFruits, setSeasonalFruits] = useState<Product[]>([]);
  const [stats, setStats] = useState<HomeStat[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch Categories
        const { data: catData } = await supabase.from('categories').select('*').order('display_order');
        setCategories(catData || []);

        // Fetch Trust Signals
        const { data: trustData } = await supabase.from('trust_signals').select('*').order('display_order');
        setTrustSignals(trustData || []);

        // Fetch Ticker Items
        const { data: tickerData } = await supabase.from('ticker_items').select('content').eq('is_active', true);
        setTickerItems(tickerData?.map(t => t.content) || []);

        // Fetch Home Content (Hero, Flash Deal, Freshness Tip)
        const { data: contentData } = await supabase.from('home_content').select('*').eq('is_active', true);
        setHeroContent(contentData?.find(c => c.section === 'hero') || null);
        setFlashDealContent(contentData?.find(c => c.section === 'flash_deal') || null);
        setFreshnessTipContent(contentData?.find(c => c.section === 'freshness_tip') || null);

        // Fetch What's Hot Content (Separate Table)
        const { data: hotContentData } = await supabase.from('hot_deals_content').select('*').eq('is_active', true).single();
        setHotDealsContent(hotContentData);

        // Fetch Seasonal Picks Content (Separate Table)
        const { data: seasonalContentData } = await supabase.from('seasonal_picks_content').select('*').eq('is_active', true).single();
        setSeasonalPicksContent(seasonalContentData);

        // Fetch Hot Fruits (Unified Table)
        const { data: hotData } = await supabase.from('products').select('*').eq('is_hot', true).eq('is_active', true).limit(6);
        setHotFruits(hotData || []);

        // Fetch Seasonal Fruits (Unified Table)
        const { data: seasonalData } = await supabase.from('products').select('*').eq('is_seasonal', true).eq('is_active', true).limit(6);
        setSeasonalFruits(seasonalData || []);

        // Fetch Stats
        const { data: statData } = await supabase.from('home_stats').select('*').order('display_order');
        setStats(
          statData?.map(s => ({
            label: s.label,
            count_text: s.count_text,
            icon_name: s.icon_name,
            color_class: s.color_class
          })) || []
        );

        // Fetch Recipes
        const { data: recipeData } = await supabase.from('recipes').select('*').limit(4);
        setRecipes(recipeData || []);

        // Fetch Vendors
        const { data: vendorData } = await supabase.from('vendors').select('*').limit(4);
        setVendors(
          vendorData?.map(v => ({
            id: v.id,
            name: v.name,
            location: v.location,
            specialty: v.specialty,
            rating: v.rating,
            profile_image_url: v.profile_image_url,
            hero_image_url: v.hero_image_url,
            badge: v.badge,
            story: v.story
          })) || []
        );
      } catch (error) {
        console.error('Error fetching home data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Flash Deal Countdown – resets every hour
  const [timeLeft, setTimeLeft] = useState({ h: '04', m: '22', s: '59' });
  useEffect(() => {
    let total = 4 * 3600 + 22 * 60 + 59;
    const timer = setInterval(() => {
      total = Math.max(0, total - 1);
      const h = String(Math.floor(total / 3600)).padStart(2, '0');
      const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
      const s = String(total % 60).padStart(2, '0');
      setTimeLeft({ h, m, s });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Icon Mapping Helper
  const getIcon = (iconName: string, className: string = "w-5 h-5") => {
    const icons: Record<string, JSX.Element> = {
      Truck: <Truck className={className} />,
      Leaf: <Leaf className={className} />,
      Star: <Star className={className} />,
      Shield: <Shield className={className} />,
      Package: <Package className={className} />,
      MapPin: <MapPin className={className} />,
      Gift: <Gift className={className} />,
      Zap: <Zap className={className} />,
      ShoppingCart: <ShoppingCart className={className} />,
    };
    // Case-insensitive lookup fallback
    const normalizedName = Object.keys(icons).find(
      key => key.toLowerCase() === iconName?.toLowerCase()
    );
    return normalizedName ? icons[normalizedName] : <Leaf className={className} />;
  };

  // Color Mapping Helper to ensure Tailwind classes are bundled/recognized
  const getColorClass = (colorName: string) => {
    const colors: Record<string, string> = {
      'bg-emerald-500': 'bg-emerald-500',
      'bg-blue-500': 'bg-blue-500',
      'bg-amber-500': 'bg-amber-500',
      'bg-rose-500': 'bg-rose-500',
      'bg-orange-500': 'bg-orange-500',
      'bg-teal-500': 'bg-teal-500',
    };
    return colors[colorName] || colorName || 'bg-emerald-500';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-24 md:pb-12 font-sans selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden">
      {/* Decorative Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-50/50 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[35%] h-[35%] bg-blue-50/50 rounded-full blur-[100px]" />
      </div>

      {/* ─── MARQUEE TICKER ────────────────────────────────── */}
      <div className="bg-[#0f172a] py-2.5 overflow-hidden relative z-20">
        <div className="flex items-center gap-0 animate-[marquee_30s_linear_infinite] whitespace-nowrap">
          {[...tickerItems, ...tickerItems].map((item, i) => (
            <span key={i} className="text-[11px] font-black text-white/80 uppercase tracking-widest px-10">
              {item} <span className="text-emerald-400 mx-4">•</span>
            </span>
          ))}
        </div>
        <style>{`
          @keyframes marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
        `}</style>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">

        {/* ─── HEADER ────────────────────────────────────────── */}
        <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="relative">
            <div className="absolute -left-4 top-1/2 -translate-y-1/2 w-1.5 h-12 bg-emerald-500 rounded-full shadow-[0_0_20px_rgba(16,185,129,0.4)]" />
            <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight leading-tight">
              Hey <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">{user?.username || 'Freshness Seeker'}</span>,
              <br /><span className="text-2xl md:text-3xl text-gray-400 font-bold">Nature's calling! 🍏</span>
            </h1>
            <div className="flex items-center gap-2 mt-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
              <MapPin className="w-3.5 h-3.5 text-emerald-500" />
              <span>Delivering to {user?.location || 'Your doorstep'}</span>
            </div>
          </div>

          {getTotalItems() > 0 ? (
            <Link
              to="/cart"
              className="group bg-white/70 backdrop-blur-xl border border-emerald-100 rounded-[2.5rem] p-5 flex items-center gap-5 hover:shadow-2xl hover:shadow-emerald-200/40 transition-all duration-500 hover:-translate-y-1 shadow-xl shadow-gray-200/30"
            >
              <div className="w-16 h-16 bg-emerald-500 rounded-[1.5rem] flex items-center justify-center text-white shadow-lg shadow-emerald-200 group-hover:scale-110 group-hover:rotate-6 transition-all">
                <ShoppingCart className="w-8 h-8" />
              </div>
              <div>
                <div className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1 opacity-70">Active Cart</div>
                <div className="text-lg font-black text-gray-900 leading-none">
                  {getTotalItems()} Items • ₹{Number(getTotalPrice()).toFixed(0)}
                </div>
              </div>
              <div className="ml-2 w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-all shadow-inner">
                <ArrowRight className="w-5 h-5" />
              </div>
            </Link>
          ) : (
            <div className="flex items-center gap-5 bg-white/60 backdrop-blur-md rounded-[2rem] px-8 py-5 border border-white shadow-xl shadow-gray-200/20">
              <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Next Delivery Slot</div>
                <div className="text-base font-black text-gray-900 leading-none">Today, 5 PM - 7 PM</div>
              </div>
            </div>
          )}
        </div>

        {/* ─── TRUST SIGNALS STRIP ────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {trustSignals.map((t) => (
            <div key={t.title} className="flex items-center gap-4 bg-white hover:bg-emerald-50/20 rounded-[2rem] p-5 border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-emerald-100/30 hover:-translate-y-1 transition-all duration-500 group cursor-default">
              <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-500 shrink-0 group-hover:bg-emerald-600 group-hover:text-white group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-inner">
                {getIcon(t.icon_name)}
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-black text-gray-900 leading-tight mb-0.5 group-hover:text-emerald-700 transition-colors uppercase tracking-tight">{t.title}</div>
                <div className="text-[11px] font-bold text-gray-400 leading-tight group-hover:text-gray-500 transition-colors">{t.subtitle}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ─── CATEGORY BUBBLES ───────────────────────────── */}
        <div className="mb-14 overflow-x-auto pb-6 -mx-4 px-4 no-scrollbar">
          <div className="flex gap-5 md:gap-8 min-w-max">
            {categories.map((cat) => (
              <button
                key={cat.name}
                onClick={() => navigate(`/products?category=${cat.name}`)}
                className="group flex flex-col items-center gap-3 focus:outline-none"
              >
                <div className={`w-20 h-20 md:w-24 md:h-24 ${cat.bg_color} rounded-[2.5rem] flex items-center justify-center text-4xl md:text-5xl shadow-sm border-4 border-white transform group-hover:shadow-2xl group-hover:shadow-emerald-100 group-hover:-translate-y-2 group-hover:rotate-3 transition-all duration-500`}>
                  {cat.icon}
                </div>
                <span className={`text-[11px] font-black uppercase tracking-[0.1em] transition-all duration-300 ${cat.text_color} group-hover:scale-110`}>
                  {cat.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ─── HERO BANNER ────────────────────────────────── */}
        <div className="relative mb-14 group">
          <div className="relative bg-[#0f172a] rounded-[4rem] overflow-hidden shadow-[0_30px_100px_rgba(0,0,0,0.1)] flex flex-col lg:flex-row min-h-[420px]">
            <div className="lg:w-2/5 relative h-56 lg:h-auto overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-[#0f172a] to-transparent z-10 hidden lg:block" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] to-transparent z-10 lg:hidden" />
              {heroContent?.image_url && (
                <img
                  src={heroContent.image_url}
                  alt={heroContent.title}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-[2s]"
                />
              )}
              <div className="absolute top-6 left-6 z-20">
                <div className="bg-emerald-500 text-white text-[10px] font-black px-4 py-2 rounded-xl uppercase tracking-widest shadow-2xl animate-bounce">
                  {heroContent?.badge_text || '🔥 Spotlight'}
                </div>
              </div>
            </div>

            <div className="lg:w-3/5 p-10 lg:p-20 relative flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 text-emerald-400 text-[10px] font-black px-5 py-2 rounded-full uppercase tracking-[0.3em] mb-6">
                <Zap className="w-4 h-4 fill-emerald-400" /> Seasonal Peak
              </div>
              <h2 className="text-5xl md:text-7xl font-black text-white mb-6 tracking-tighter leading-[0.9]">
                {heroContent?.title?.split(' Alphonso ').map((part: string, i: number) => (
                  <React.Fragment key={i}>
                    {part}
                    {i === 0 && <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300"> Alphonso </span>}
                  </React.Fragment>
                )) || (
                  <>Sweet <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">Alphonso</span> Harvesting Now</>
                )}
              </h2>
              <p className="text-gray-400 text-base font-medium mb-10 leading-relaxed max-w-md">
                {heroContent?.subtitle || 'Ratnagiri\'s finest organic alphonsos, handpicked and delivered in 4 hours.'}
              </p>
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => navigate(heroContent?.cta_link || '/products?search=mango')}
                  className="bg-emerald-500 hover:bg-emerald-400 text-white px-10 py-5 rounded-[2rem] font-black text-xs uppercase tracking-widest transition-all shadow-2xl shadow-emerald-500/20 active:scale-95 flex items-center gap-3 group/btn"
                >
                  {heroContent?.cta_text || 'Start Shopping'} <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                </button>
                {heroContent?.footer_text && (
                  <div className="bg-white/5 border border-white/10 px-6 py-5 rounded-[2rem] flex items-center gap-3 backdrop-blur-xl">
                    <span className="text-gray-500 line-through text-xs font-bold">₹499</span>
                    <span className="text-white text-2xl font-black">{heroContent.footer_text}<span className="text-xs font-bold text-emerald-400 ml-0.5">/dz</span></span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ─── FLASH DEAL COUNTDOWN ───────────────────────── */}
        <div className="mb-14">
          <div className="bg-gradient-to-r from-rose-500 via-orange-400 to-amber-400 rounded-[3rem] p-1 shadow-2xl shadow-rose-100">
            <div className="bg-[#0f172a]/80 backdrop-blur-xl rounded-[2.8rem] px-8 py-7 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="flex items-center gap-5">
                <div className="text-5xl animate-bounce">🍓</div>
                <div className="text-white">
                  <div className="text-[10px] font-black uppercase tracking-[0.3em] text-rose-400 mb-1">{flashDealContent?.badge_text || 'Today Only'}</div>
                  <div className="text-2xl md:text-3xl font-black tracking-tight leading-none">{flashDealContent?.title || 'Monsoon Berry Bash — 50% OFF!'}</div>
                  <div className="text-xs font-bold text-white/50 mt-1 uppercase tracking-widest">{flashDealContent?.subtitle || 'All seasonal berries & citruses'}</div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                {/* Countdown */}
                <div className="flex items-center gap-2">
                  {[timeLeft.h, timeLeft.m, timeLeft.s].map((unit, i) => (
                    <React.Fragment key={i}>
                      <div className="bg-white/10 backdrop-blur-sm rounded-2xl px-4 py-3 text-center min-w-[56px] border border-white/10">
                        <div className="text-2xl font-black text-white leading-none">{unit}</div>
                        <div className="text-[8px] font-black text-white/40 uppercase tracking-widest mt-0.5">
                          {['HRS', 'MIN', 'SEC'][i]}
                        </div>
                      </div>
                      {i < 2 && <span className="text-white/50 text-xl font-black">:</span>}
                    </React.Fragment>
                  ))}
                </div>

                <button
                  onClick={() => navigate(flashDealContent?.cta_link || '/products?category=Berries')}
                  className="bg-white hover:bg-rose-50 text-rose-600 font-black px-8 py-4 rounded-2xl text-[10px] uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all whitespace-nowrap"
                >
                  {flashDealContent?.cta_text || 'Claim Now'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ─── WHAT'S HOT — HORIZONTAL SCROLL ─────────────── */}
        <div className="mb-14">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="inline-block bg-rose-50 text-rose-500 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest mb-2 border border-rose-100">
                {hotDealsContent?.badge_text || '🔥 TRENDING'}
              </div>
              <h3 className="text-3xl font-black text-gray-900 tracking-tight">
                {hotDealsContent?.title || "What's Hot"}
              </h3>
            </div>
            <Link to={hotDealsContent?.cta_link || "/products"} className="text-[10px] font-black text-emerald-600 hover:text-emerald-700 flex items-center gap-1.5 uppercase tracking-widest group">
              {hotDealsContent?.cta_text || 'See All'} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="overflow-x-auto pb-4 -mx-4 px-4 no-scrollbar">
            <div className="flex gap-4 min-w-max">
              {hotFruits.map((product) => (
                <div
                  key={product.id}
                  className="group w-56 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-emerald-100/50 hover:-translate-y-2 transition-all duration-500 overflow-hidden cursor-pointer shrink-0"
                  onClick={() => navigate(`/product/${product.id}`)}
                >
                  <div className="h-56 bg-emerald-50/30 relative overflow-hidden flex items-center justify-center">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      onError={(e) => { 
                        (e.target as HTMLImageElement).parentElement!.classList.add('bg-gradient-to-br', 'from-emerald-50', 'to-teal-100');
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md text-emerald-600 text-[10px] font-black px-3 py-1 rounded-full shadow-sm border border-emerald-50">
                      {product.freshness}% Fresh
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="font-black text-gray-900 text-lg leading-tight mb-3 group-hover:text-emerald-600 transition-colors uppercase tracking-tight">{product.name}</div>
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">{product.origin}</span>
                        <span className="text-emerald-600 font-black text-xl">₹{product.price}</span>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); addToCart(product); }}
                        className="w-10 h-10 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-lg shadow-emerald-200 group/btn"
                      >
                        <Plus className="w-5 h-5 group-hover/btn:rotate-90 transition-transform" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ─── SEASONAL PICKS LIST ────────────────────────── */}
        <div className="mb-14">
          <div className="flex items-end justify-between mb-6">
            <div>
              <div className="inline-block bg-blue-50 text-blue-500 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest mb-2 border border-blue-100">
                {seasonalPicksContent?.badge_text || '🌿 Just Harvested'}
              </div>
              <h3 className="text-3xl font-black text-gray-900 tracking-tight">
                {seasonalPicksContent?.title || 'Seasonal Picks'}
              </h3>
            </div>
            <Link to={seasonalPicksContent?.cta_link || "/products"} className="text-[10px] font-black text-emerald-600 hover:text-emerald-700 flex items-center gap-1.5 uppercase tracking-widest group">
              {seasonalPicksContent?.cta_text || 'All Fruits'} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="space-y-3">
            {seasonalFruits.map((product, i) => {
              const freshColor = product.freshness >= 90 ? 'text-emerald-600 bg-emerald-50' : product.freshness >= 70 ? 'text-amber-600 bg-amber-50' : 'text-red-600 bg-red-50';
              return (
                <div
                  key={product.id}
                  className="group flex items-center gap-4 bg-white hover:bg-emerald-50/40 rounded-[2rem] px-5 py-4 border border-gray-100 hover:border-emerald-100 shadow-sm hover:shadow-lg hover:shadow-emerald-100/40 transition-all duration-300 cursor-pointer"
                  onClick={() => navigate(`/product/${product.id}`)}
                >
                  <div className="shrink-0 w-8 h-8 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-[10px] font-black text-gray-400">
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  <div className="shrink-0 w-14 h-14 rounded-2xl overflow-hidden bg-gray-50 border border-gray-100">
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-black text-gray-900 text-base leading-tight truncate group-hover:text-emerald-700 transition-colors">{product.name}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest ${freshColor}`}>{product.freshness}% Fresh</span>
                      {product.inSeason && <span className="text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest text-blue-600 bg-blue-50">In Season</span>}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-xl font-black text-gray-900">₹{product.price}</div>
                    <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest">/kg</div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); addToCart(product); }}
                    className="shrink-0 w-10 h-10 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-200 hover:scale-110 active:scale-95 transition-all"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* ─── STATS STRIP ─────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-14">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white rounded-[2.5rem] p-7 border border-gray-50 shadow-xl shadow-gray-200/40 hover:shadow-2xl hover:shadow-emerald-100/50 transition-all duration-500 group">
              <div className={`w-12 h-12 ${getColorClass(stat.color_class)} rounded-[1rem] flex items-center justify-center text-white mb-5 shadow-lg transform group-hover:scale-110 group-hover:rotate-6 transition-transform`}>
                {getIcon(stat.icon_name, "w-6 h-6")}
              </div>
              <div className="text-3xl font-black text-gray-900 mb-0.5">{stat.count_text}</div>
              <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* ─── RECIPES ──────────────────────────── */}
        <div className="mb-14">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="inline-block bg-orange-50 text-orange-500 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest mb-2 border border-orange-100">🍳 Fresh Ideas</div>
              <h3 className="text-3xl font-black text-gray-900 tracking-tight">Farm to Table Recipes</h3>
            </div>
            <Link to="/recipes" className="text-[10px] font-black text-emerald-600 hover:text-emerald-700 flex items-center gap-1.5 uppercase tracking-widest group">
              All Recipes <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="overflow-x-auto pb-4 -mx-4 px-4 no-scrollbar">
            <div className="flex gap-4 min-w-max">
              {recipes.map((recipe) => (
                <div key={recipe.title} onClick={() => navigate(`/recipe/${recipe.id}`)} className="w-72 bg-white rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden cursor-pointer shrink-0 group">
                  <div className="h-40 overflow-hidden relative">
                    <img src={recipe.image_url} alt={recipe.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <div className={`absolute top-3 left-3 text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest border border-white/50 backdrop-blur-md shadow-sm ${recipe.badge_class}`}>
                      {recipe.tag}
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="font-black text-gray-900 text-lg leading-tight mb-2 group-hover:text-emerald-600 transition-colors">{recipe.title}</div>
                    <div className="flex items-center gap-3 text-xs font-bold text-gray-400">
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {recipe.cooking_time}</span>
                      <span>•</span>
                      <span>👨‍🍳 {recipe.difficulty}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ─── FARM STORIES ───────────────────────────────── */}
        <div className="mb-14">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="inline-block bg-teal-50 text-teal-600 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest mb-2 border border-teal-100">🌾 Our Farmers</div>
              <h3 className="text-3xl font-black text-gray-900 tracking-tight">Farm Stories</h3>
            </div>
            <button onClick={() => navigate('/vendors')} className="text-[10px] font-black text-emerald-600 hover:text-emerald-700 flex items-center gap-1.5 uppercase tracking-widest group">
              All Vendors <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
          <div className="overflow-x-auto pb-3 -mx-4 px-4 no-scrollbar">
            <div className="flex gap-4 min-w-max">
              {vendors.map((farm) => (
                <div key={farm.name} onClick={() => navigate(`/vendor/${farm.id}`)} className="w-72 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-2xl hover:shadow-emerald-100/50 hover:-translate-y-2 transition-all duration-500 overflow-hidden flex flex-col cursor-pointer shrink-0 group">
                  <div className="h-32 bg-gradient-to-br from-emerald-50 via-teal-50 to-blue-50 relative shrink-0">
                    <div className="absolute inset-0 opacity-20 text-[100px] flex items-center justify-center overflow-hidden">🌿</div>
                    <img src={farm.profile_image_url} alt={farm.name} className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-20 h-20 rounded-full border-[5px] border-white shadow-xl group-hover:scale-110 transition-transform duration-500 z-10" />
                  </div>
                  <div className="pt-14 pb-8 px-8 text-center flex flex-col flex-1">
                    <div className="inline-block bg-emerald-50 text-emerald-600 text-[9px] font-black px-3 py-1 rounded-full mb-3 border border-emerald-100 mx-auto">{farm.badge}</div>
                    <div className="font-black text-gray-900 text-lg leading-tight mb-1">{farm.name}</div>
                    <div className="text-xs font-bold text-gray-400 mb-4">{farm.location}</div>
                    <div className="flex flex-col items-center gap-3 mt-auto w-full">
                      <div className="text-[10px] font-black text-emerald-600 bg-emerald-50/50 w-full px-3 py-2 rounded-xl border border-emerald-50 tracking-widest uppercase">{farm.specialty}</div>
                      <div className="flex items-center justify-center gap-1.5 text-xs font-black text-amber-500 bg-amber-50 w-full px-3 py-2 rounded-xl border border-amber-100">⭐ {farm.rating} Rating</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ─── FRESHNESS TIP ──────────────────────────────── */}
        <div className="mb-14 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-[3rem] p-8 md:p-12 flex flex-col md:flex-row items-center gap-8 shadow-2xl shadow-emerald-200 relative overflow-hidden">
          <div className="absolute right-4 top-0 bottom-0 w-48 opacity-10 flex items-center justify-center text-[160px] pointer-events-none select-none">🌿</div>
          <div className="w-20 h-20 bg-white/20 rounded-[2rem] flex items-center justify-center text-5xl shrink-0 shadow-inner">💡</div>
          <div className="flex-1 text-white">
            <div className="text-[10px] font-black uppercase tracking-[0.3em] text-white/60 mb-2">{freshnessTipContent?.badge_text || 'Daily Freshness Tip'}</div>
            <h4 className="text-xl md:text-2xl font-black leading-tight mb-2">{freshnessTipContent?.title || 'Store mangoes at room temperature for 2 days to enhance sweetness!'}</h4>
            <p className="text-white/70 text-sm font-medium">{freshnessTipContent?.subtitle || 'Refrigerating too soon stops the ripening process. Let them breathe first.'}</p>
          </div>
          <button onClick={() => navigate(freshnessTipContent?.cta_link || '/products?category=Mangoes')} className="bg-white text-emerald-600 hover:bg-emerald-50 font-black px-8 py-4 rounded-2xl text-[10px] uppercase tracking-widest shadow-lg hover:scale-105 active:scale-95 transition-all shrink-0 whitespace-nowrap">
            {freshnessTipContent?.cta_text || 'Shop Mangoes →'}
          </button>
        </div>


      </div>
    </div>
  );
};

export default HomeDashboard;