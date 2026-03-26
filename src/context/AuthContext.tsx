import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { User } from '../utils/types';
import { supabase } from '../supabaseClient';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (data: SignupData) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  updateProfile: (data: Partial<User>) => Promise<boolean>;
}

interface SignupData {
  username: string;
  email: string;
  phone: string;
  password: string;
  role: string;
  shopName?: string;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(mapSupabaseUser(session.user));
      }
      setIsLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(mapSupabaseUser(session.user));
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const mapSupabaseUser = (supabaseUser: any): User => {
    return {
      id: supabaseUser.id,
      username: supabaseUser.user_metadata?.username || supabaseUser.email?.split('@')[0],
      email: supabaseUser.email || '',
      phone: supabaseUser.user_metadata?.phone || '',
      role: supabaseUser.user_metadata?.role || 'customer',
      location: supabaseUser.user_metadata?.location,
      profilePic: supabaseUser.user_metadata?.profilePic,
      shopName: supabaseUser.user_metadata?.shopName
    };
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const signup = async (data: SignupData): Promise<{ success: boolean; error?: string }> => {
    try {
      const { data: authData, error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            username: data.username,
            phone: data.phone,
            role: data.role,
            shopName: data.shopName
          }
        }
      });
      
      if (error) throw error;

      // Use upsert to handle potential conflicts with database triggers
      const { error: userError } = await supabase
        .from('users')
        .upsert({
          id: authData.user?.id,
          username: data.username,
          email: data.email,
          phone: data.phone,
          role: data.role,
          shopName: data.shopName
        });

      if (userError) {
        console.error('Error creating public user record:', userError);
      }

      // Use upsert for vendor record
      if (data.role === 'vendor' && authData.user) {
        const { error: vendorError } = await supabase
          .from('vendors')
          .upsert({
            id: authData.user.id,
            name: data.shopName || data.username,
            location: '',
            specialty: '',
            rating: 5.0
          });
        
        if (vendorError) {
          console.error('Error creating vendor record:', vendorError);
        }
      }

      return { success: true };
    } catch (error: any) {
      console.error('Signup error:', error);
      return { success: false, error: error.message || 'Signup failed' };
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const updateProfile = async (data: Partial<User>): Promise<boolean> => {
    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          username: data.username,
          phone: data.phone,
          location: data.location,
          profilePic: data.profilePic,
          shopName: data.shopName
        }
      });
      if (error) throw error;

      // Sync with vendors table if user is a vendor
      if (user?.role === 'vendor') {
        const updateData: any = {};
        if (data.shopName) updateData.name = data.shopName;
        if (data.location) updateData.location = data.location;
        if (data.phone) updateData.phone = data.phone;
        // profilePic is in users table as "profilePic"

        if (Object.keys(updateData).length > 0) {
          const { error: vendorError } = await supabase
            .from('vendors')
            .update(updateData)
            .eq('id', user.id);
          
          if (vendorError) {
            console.error('Error syncing vendor record:', vendorError);
          }
        }
      }

      return true;
    } catch (error) {
      console.error('Update profile error:', error);
      return false;
    }
  };

  const isAuthenticated = !!user;

  const value = {
    user,
    login,
    signup,
    logout,
    isAuthenticated,
    isLoading,
    updateProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {!isLoading && children}
    </AuthContext.Provider>
  );
};