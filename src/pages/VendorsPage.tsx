import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Star, MapPin } from 'lucide-react';
import { supabase } from '../supabaseClient';
import { Vendor } from '../utils/types';

const VendorsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      const { data, error } = await supabase
        .from('vendors')
        .select('*')
        .order('name');
      
      if (error) throw error;
      setVendors(data || []);
    } catch (error) {
      console.error('Error fetching vendors:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredVendors = vendors.filter(vendor => 
    vendor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    vendor.specialty.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20">
      {/* ─── HEADER ────────────────────────────────────── */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-50 rounded-full transition-colors">
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">Our Farmers</h1>
              <div className="text-xs font-bold text-emerald-600 uppercase tracking-widest">{vendors.length} Local Partners</div>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-4 bg-gray-50 px-4 py-2.5 rounded-2xl w-96 border border-gray-100 focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-500/10 transition-all">
            <Search className="w-5 h-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search by name, specialty..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent border-none outline-none w-full text-sm font-medium placeholder-gray-400"
            />
          </div>
          <button className="md:hidden p-3 bg-gray-50 rounded-full text-gray-600">
            <Search className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-8 py-10 md:py-16">
        <div className="mb-12 text-center max-w-2xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 tracking-tight">Meet the Hands that Feed Us</h2>
          <p className="text-gray-500 text-lg font-medium leading-relaxed">Discover the dedicated local farmers and artisans who bring the freshest seasonal produce directly to your table.</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-emerald-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredVendors.map((vendor) => (
              <div key={vendor.id} onClick={() => navigate(`/vendor/${vendor.id}`)} className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-2xl hover:shadow-emerald-100/50 hover:-translate-y-2 transition-all duration-500 overflow-hidden flex flex-col cursor-pointer group">
                <div className="h-44 bg-gradient-to-br from-emerald-50 via-teal-50 to-blue-50 relative shrink-0 overflow-hidden">
                  <img src={vendor.hero_image_url} alt={vendor.name} className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-gray-900/20 to-transparent transitiion-auto duration-500 group-hover:opacity-80"></div>
                  <div className="absolute top-5 right-5 bg-white/20 backdrop-blur-md border border-white/30 text-white text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest">{vendor.badge}</div>
                  <img src={vendor.profile_image_url} alt={vendor.name} className="absolute -bottom-8 left-8 w-20 h-20 rounded-full border-4 border-white shadow-xl group-hover:scale-110 transition-transform duration-500 z-10" />
                </div>
                <div className="pt-12 pb-8 px-8 flex flex-col flex-1">
                  <div className="font-black text-gray-900 text-2xl leading-tight mb-2 group-hover:text-emerald-600 transition-colors">{vendor.name}</div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500 mb-5">
                    <MapPin className="w-4 h-4 text-emerald-500" /> {vendor.location}
                  </div>
                  <p className="text-sm text-gray-600 italic mb-6 leading-relaxed flex-1 line-clamp-3">"{vendor.story}"</p>
                  <div className="flex items-center justify-between mt-auto">
                    <div className="text-[10px] uppercase tracking-widest font-black text-emerald-600 bg-emerald-50/50 px-3 py-1.5 rounded-lg border border-emerald-50">{vendor.specialty}</div>
                    <div className="flex items-center justify-center gap-1 text-sm font-black text-amber-500">
                      <Star className="w-4 h-4 fill-current" /> {vendor.rating}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default VendorsPage;
