import React, { useState, useEffect } from 'react';
import { 
  User, 
  Store, 
  MapPin, 
  Tag, 
  BookOpen, 
  Save, 
  ShieldCheck, 
  Mail, 
  Camera,
  Lock,
  ExternalLink
} from 'lucide-react';
import { supabase } from '../../supabaseClient';
import { useAuth } from '../../context/AuthContext';
import Toast from '../../components/Toast';

const Profile: React.FC = () => {
  const { user } = useAuth();
  const [vendorData, setVendorData] = useState<any>(null);
  const [userData, setUserData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      
      // 1. Fetch user data
      const { data: userRecord, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', user?.id)
        .single();

      if (userError) throw userError;
      setUserData(userRecord);

      // 2. Fetch vendor extension data
      const { data: vendorRecord, error: vendorError } = await supabase
        .from('vendors')
        .select('*')
        .eq('id', user?.id)
        .single();

      if (vendorError) {
        if (vendorError.code === 'PGRST116') {
          // Vendor record doesn't exist yet, create one
          const newVendor = {
            id: user?.id,
            name: userRecord.shopName || userRecord.username,
            location: userRecord.location || '',
            specialty: '',
            story: '',
            rating: 5.0
          };
          const { data: created, error: createError } = await supabase
            .from('vendors')
            .insert([newVendor])
            .select()
            .single();
          
          if (createError) throw createError;
          setVendorData(created);
        } else {
          throw vendorError;
        }
      } else {
        setVendorData(vendorRecord);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setToast({ message: 'Failed to load profile', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSaving(true);

      // Update users table for shopName and profilePic
      const { error: userUpdateError } = await supabase
        .from('users')
        .update({
          shopName: vendorData.name,
          location: vendorData.location,
          //"profilePic": userData.profilePic // Add image upload soon
        })
        .eq('id', user?.id);

      if (userUpdateError) throw userUpdateError;

      // Update vendors table
      const { error: vendorUpdateError } = await supabase
        .from('vendors')
        .update({
          name: vendorData.name,
          location: vendorData.location,
          specialty: vendorData.specialty,
          story: vendorData.story
        })
        .eq('id', user?.id);

      if (vendorUpdateError) throw vendorUpdateError;

      setToast({ message: 'Profile updated successfully', type: 'success' });
    } catch (error) {
      console.error('Error saving profile:', error);
      setToast({ message: 'Failed to update profile', type: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mb-4" />
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Loading Identity...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Vendor Identity</h1>
          <p className="text-gray-500 font-bold uppercase text-[10px] tracking-widest mt-1">Manage your brand and business details</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 rounded-2xl border border-emerald-100">
           <ShieldCheck className="w-4 h-4 text-emerald-500" />
           <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Verified Vendor</span>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        {/* Profile Card */}
        <div className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-50 overflow-hidden">
           <div className="h-40 bg-gradient-to-br from-emerald-500 to-teal-600 relative">
              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
              <button type="button" className="absolute bottom-4 right-8 bg-white/20 backdrop-blur-md text-white px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/30 transition-all border border-white/20 flex items-center gap-2">
                 <Camera className="w-4 h-4" /> Change Cover
              </button>
           </div>
           
           <div className="px-10 pb-10">
              <div className="relative -mt-16 mb-8 flex items-end gap-6">
                 <div className="w-32 h-32 rounded-[2.5rem] bg-white p-1 shadow-2xl relative group">
                    <div className="w-full h-full rounded-[2.1rem] bg-gray-50 overflow-hidden flex items-center justify-center">
                       {userData?.profilePic ? (
                         <img src={userData.profilePic} alt="Profile" className="w-full h-full object-cover" />
                       ) : (
                         <User className="w-12 h-12 text-gray-300" />
                       )}
                    </div>
                    <button type="button" className="absolute inset-1 rounded-[2.1rem] bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                       <Camera className="w-6 h-6" />
                    </button>
                 </div>
                 <div className="pb-2">
                    <h2 className="text-2xl font-black text-gray-900 tracking-tight">{vendorData?.name || userData?.username}</h2>
                    <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest flex items-center gap-2">
                       <Mail className="w-3.5 h-3.5" /> {userData?.email}
                    </p>
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Shop Name</label>
                       <div className="relative">
                          <Store className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input 
                            type="text" 
                            required
                            className="w-full bg-gray-50 border-gray-100 rounded-2xl py-4 pl-14 pr-6 font-black text-sm uppercase tracking-widest focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                            value={vendorData?.name || ''}
                            onChange={(e) => setVendorData({...vendorData, name: e.target.value})}
                          />
                       </div>
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Operational Area</label>
                       <div className="relative">
                          <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input 
                            type="text" 
                            className="w-full bg-gray-50 border-gray-100 rounded-2xl py-4 pl-14 pr-6 font-black text-sm uppercase tracking-widest focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                            value={vendorData?.location || ''}
                            onChange={(e) => setVendorData({...vendorData, location: e.target.value})}
                          />
                       </div>
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Primary Specialty</label>
                       <div className="relative">
                          <Tag className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input 
                            type="text" 
                            placeholder="e.g. Alphonso Mango Expert"
                            className="w-full bg-gray-50 border-gray-100 rounded-2xl py-4 pl-14 pr-6 font-black text-sm uppercase tracking-widest focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                            value={vendorData?.specialty || ''}
                            onChange={(e) => setVendorData({...vendorData, specialty: e.target.value})}
                          />
                       </div>
                    </div>
                 </div>

                 <div className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">The Harvest Story</label>
                       <div className="relative h-full">
                          <BookOpen className="absolute left-5 top-5 w-5 h-5 text-gray-400" />
                          <textarea 
                            rows={8}
                            className="w-full bg-gray-50 border-gray-100 rounded-2xl py-4 pl-14 pr-6 font-bold text-sm focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                            placeholder="Tell customers about your legacy, farming practices, and passion..."
                            value={vendorData?.story || ''}
                            onChange={(e) => setVendorData({...vendorData, story: e.target.value})}
                          />
                       </div>
                    </div>
                 </div>
              </div>
           </div>
        </div>

        {/* Security / Public Profile */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-50">
              <div className="flex items-center gap-4 mb-6">
                 <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center">
                    <Lock className="w-5 h-5 text-rose-500" />
                 </div>
                 <h3 className="font-black text-gray-900 uppercase tracking-tight">Security</h3>
              </div>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-6 leading-relaxed">Protect your account and managed access</p>
              <button type="button" className="w-full py-4 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all">
                 Update Password
              </button>
           </div>

           <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-50">
              <div className="flex items-center gap-4 mb-6">
                 <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                    <ExternalLink className="w-5 h-5 text-blue-500" />
                 </div>
                 <h3 className="font-black text-gray-900 uppercase tracking-tight">Public Profile</h3>
              </div>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-6 leading-relaxed">See how customers view your farm store</p>
              <a 
                href={`/vendor/${user?.id}`} 
                target="_blank" 
                rel="noreferrer"
                className="w-full py-4 bg-blue-500 hover:bg-blue-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all shadow-lg shadow-blue-100 flex items-center justify-center"
              >
                 View Store Page
              </a>
           </div>
        </div>

        {/* Save Button Container */}
        <div className="pt-4 sticky bottom-8 z-20">
           <button 
             type="submit" 
             disabled={isSaving}
             className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-6 rounded-3xl font-black uppercase tracking-widest shadow-2xl shadow-emerald-200 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
           >
             {isSaving ? (
               <>
                 <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                 Saving Profile...
               </>
             ) : (
               <>
                 <Save className="w-5 h-5" />
                 Save Profile Changes
               </>
             )}
           </button>
        </div>
      </form>
    </div>
  );
};

export default Profile;
