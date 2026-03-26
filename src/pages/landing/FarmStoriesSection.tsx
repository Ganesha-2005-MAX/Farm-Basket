import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { supabase } from '../../supabaseClient';
import { Vendor } from '../../utils/types';

const FarmStoriesSection: React.FC = () => {
  const navigate = useNavigate();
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
        .limit(4);
      
      if (error) throw error;
      setVendors(data || []);
    } catch (error) {
      console.error('Error fetching vendors for stories:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-4 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="inline-block bg-teal-50 text-teal-600 text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest mb-4 border border-teal-100">🌾 Our Farmers</div>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight">Farm Stories</h2>
            <p className="mt-4 text-gray-500 text-lg font-medium max-w-xl">Meet the dedicated families growing your favorite seasonal fruits with care and tradition.</p>
          </div>
          <button onClick={() => { sessionStorage.setItem('role', 'user'); navigate('/signup'); }} className="hidden md:flex items-center gap-2 text-[10px] font-black text-emerald-600 hover:text-emerald-700 uppercase tracking-widest group">
            See All Vendors <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-emerald-500"></div>
          </div>
        ) : (
          <div className="flex gap-8 overflow-x-auto pb-8 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
            {vendors.map((vendor) => (
              <div key={vendor.id} onClick={() => { sessionStorage.setItem('role', 'user'); navigate('/signup'); }} className="w-72 bg-gray-50/50 rounded-[3rem] border border-gray-100 shadow-sm hover:shadow-2xl hover:shadow-emerald-100/50 hover:-translate-y-2 transition-all duration-500 overflow-hidden flex flex-col cursor-pointer shrink-0 group">
                <div className="h-28 bg-gradient-to-br from-emerald-50 via-teal-50 to-blue-50 relative shrink-0">
                  <div className="absolute inset-0 opacity-20 text-[100px] flex items-center justify-center overflow-hidden">🌿</div>
                  <img src={vendor.profile_image_url} alt={vendor.name} className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-24 h-24 rounded-full border-[6px] border-white shadow-xl group-hover:scale-110 transition-transform duration-500 z-10" />
                </div>
                <div className="pt-14 pb-8 px-6 text-center flex flex-col flex-1">
                  <div className="inline-block bg-emerald-50 text-emerald-600 text-[9px] font-black px-3 py-1 rounded-full mb-3 border border-emerald-100 mx-auto">{vendor.badge}</div>
                  <div className="font-black text-gray-900 text-lg leading-tight mb-1">{vendor.name}</div>
                  <div className="text-xs font-bold text-gray-400 mb-6">{vendor.location}</div>
                  <div className="flex flex-col items-center gap-3 mt-auto w-full">
                    <div className="text-[10px] font-black text-emerald-600 bg-white w-full px-3 py-3 rounded-xl border border-emerald-50 tracking-widest uppercase shadow-sm">{vendor.specialty}</div>
                    <div className="flex items-center justify-center gap-1.5 text-xs font-black text-amber-500 bg-white w-full px-3 py-3 rounded-xl border border-amber-100 shadow-sm">⭐ {vendor.rating} Rating</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <button onClick={() => { sessionStorage.setItem('role', 'user'); navigate('/signup'); }} className="md:hidden w-full mt-8 flex items-center justify-center gap-2 text-[10px] font-black text-emerald-600 border-2 border-emerald-100 py-4 rounded-2xl uppercase tracking-widest active:scale-95 transition-all">
          See All Vendors <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};

export default FarmStoriesSection;
