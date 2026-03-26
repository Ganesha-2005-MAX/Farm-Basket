import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, Utensils } from 'lucide-react';
import { supabase } from '../../supabaseClient';
import { Recipe } from '../../utils/types';

const RecipesSection: React.FC = () => {
  const navigate = useNavigate();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecipes();
  }, []);

  const fetchRecipes = async () => {
    try {
      const { data, error } = await supabase
        .from('recipes')
        .select('*')
        .limit(4);

      if (error) throw error;
      setRecipes(data || []);
    } catch (error) {
      console.error('Error fetching recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRecipeClick = () => {
    sessionStorage.setItem('role', 'user');
    navigate('/signup');
  };

  return (
    <section className="py-4 bg-gray-50/50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="inline-block bg-orange-50 text-orange-500 text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest mb-4 border border-orange-100">🍳 Fresh Ideas</div>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight">Farm to Table Recipes</h2>
            <p className="mt-4 text-gray-500 text-lg font-medium max-w-xl">Inspiration for your kitchen, featuring the best of this season's harvest with simple, delicious steps.</p>
          </div>
          <button onClick={handleRecipeClick} className="hidden md:flex items-center gap-2 text-[10px] font-black text-emerald-600 hover:text-emerald-700 uppercase tracking-widest group">
            All Recipes <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-emerald-500"></div>
          </div>
        ) : (
          <div className="flex gap-8 overflow-x-auto pb-8 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
            {recipes.map((recipe) => (
              <div key={recipe.id} onClick={handleRecipeClick} className="w-72 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-2xl hover:shadow-emerald-100/50 hover:-translate-y-2 transition-all duration-500 overflow-hidden flex flex-col cursor-pointer shrink-0 group">
                <div className="h-44 relative overflow-hidden">
                  <img src={recipe.image_url} alt={recipe.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity"></div>
                  <div className={`absolute top-5 left-5 text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest border border-white/30 backdrop-blur-md shadow-lg ${recipe.badge_class}`}>
                    {recipe.tag}
                  </div>
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="text-lg font-black text-gray-900 mb-2 truncate group-hover:text-emerald-600 transition-colors">{recipe.title}</h3>
                  <p className="text-xs text-gray-500 font-medium mb-6 line-clamp-2 leading-relaxed">{recipe.description}</p>
                  <div className="flex items-center justify-between mt-auto pt-6 border-t border-gray-50">
                    <div className="flex items-center gap-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-emerald-500" /> {recipe.cooking_time}</span>
                      <span className="flex items-center gap-1.5"><Utensils className="w-4 h-4 text-orange-500" /> {recipe.difficulty}</span>
                    </div>
                    <div className="w-10 h-10 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white transition-all transform group-hover:rotate-45 shadow-sm">
                      <ArrowRight className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <button onClick={handleRecipeClick} className="md:hidden w-full mt-8 flex items-center justify-center gap-2 text-[10px] font-black text-emerald-600 border-2 border-emerald-100 py-4 rounded-2xl uppercase tracking-widest active:scale-95 transition-all">
          Explore All Recipes <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};

export default RecipesSection;
