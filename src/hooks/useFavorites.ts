import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

export const useFavorites = (productId?: string) => {
  const [isLiked, setIsLiked] = useState(false);
  const [loading, setLoading] = useState(false);

  // Get current auth user directly from supabase session (reliable)
  const getAuthUserId = async (): Promise<string | null> => {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.user?.id ?? null;
  };

  // Check if specific product is liked
  useEffect(() => {
    const checkFavorite = async () => {
      if (!productId) return;
      const userId = await getAuthUserId();
      if (!userId) return;

      try {
        const { data, error } = await supabase
          .from('favorites')
          .select('id')
          .eq('userId', userId)
          .eq('productId', productId)
          .maybeSingle();

        if (error) throw error;
        setIsLiked(!!data);
      } catch (err) {
        console.error('Error checking favorite:', err);
      }
    };

    checkFavorite();
  }, [productId]);

  const toggleFavorite = async (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }

    if (!productId) return;

    const userId = await getAuthUserId();
    if (!userId) {
      console.warn('Must be logged in to favorite products');
      return;
    }

    setLoading(true);
    try {
      if (isLiked) {
        const { error } = await supabase
          .from('favorites')
          .delete()
          .eq('userId', userId)
          .eq('productId', productId);

        if (error) throw error;
        setIsLiked(false);
      } else {
        const { error } = await supabase
          .from('favorites')
          .insert({ userId, productId });

        if (error) throw error;
        setIsLiked(true);
      }
    } catch (err: any) {
      console.error('Error toggling favorite:', err);
    } finally {
      setLoading(false);
    }
  };

  return { isLiked, toggleFavorite, loading };
};
