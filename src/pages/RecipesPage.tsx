import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Clock, Utensils } from 'lucide-react';
import { supabase } from '../supabaseClient';
import { Recipe } from '../utils/types';

const RecipesPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecipes();
  }, []);

  const fetchRecipes = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('recipes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRecipes(data || []);
    } catch (error) {
      console.error('Error fetching recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredRecipes = recipes.filter(recipe => 
    recipe.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    recipe.tag.toLowerCase().includes(searchTerm.toLowerCase())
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
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">Farm Recipes</h1>
              <div className="text-xs font-bold text-orange-500 uppercase tracking-widest">{recipes.length} Fresh Ideas</div>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-4 bg-gray-50 px-4 py-2.5 rounded-2xl w-96 border border-gray-100 focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-500/10 transition-all">
            <Search className="w-5 h-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search recipes, ingredients..." 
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
          <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 tracking-tight">Seasonal Kitchen</h2>
          <p className="text-gray-500 text-lg font-medium leading-relaxed">Delicious ways to enjoy our freshest seasonal harvests. From quick snacks to elaborate desserts.</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredRecipes.map((recipe) => (
              <div key={recipe.id} onClick={() => navigate(`/recipe/${recipe.id}`)} className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-2xl hover:shadow-emerald-100/50 hover:-translate-y-2 transition-all duration-500 overflow-hidden flex flex-col cursor-pointer group">
                <div className="h-56 relative overflow-hidden">
                  <img src={recipe.image_url} alt={recipe.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity"></div>
                  <div className={`absolute top-5 left-5 text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest border border-white/30 backdrop-blur-md shadow-lg ${recipe.badge_class}`}>
                    {recipe.tag}
                  </div>
                </div>
                <div className="p-8 flex flex-col flex-1">
                  <h3 className="text-2xl font-black text-gray-900 mb-2 truncate group-hover:text-emerald-600 transition-colors">{recipe.title}</h3>
                  <p className="text-sm text-gray-500 font-medium mb-6 line-clamp-2 leading-relaxed">{recipe.description}</p>
                  <div className="flex items-center justify-between mt-auto pt-6 border-t border-gray-50">
                    <div className="flex items-center gap-4 text-xs font-black text-gray-400 uppercase tracking-widest">
                      <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-emerald-500" /> {recipe.cooking_time}</span>
                      <span className="flex items-center gap-1.5"><Utensils className="w-4 h-4 text-orange-500" /> {recipe.difficulty}</span>
                    </div>
                    <div className="w-10 h-10 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white transition-all transform group-hover:rotate-45">
                      <ArrowLeft className="w-5 h-5 rotate-180" />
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

export default RecipesPage;
