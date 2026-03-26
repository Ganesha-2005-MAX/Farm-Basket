import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, Utensils, Share2, Heart, ChevronRight, ShoppingCart, Award } from 'lucide-react';
import { supabase } from '../supabaseClient';
import { Recipe, Product } from '../utils/types';

const RecipeDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isLiked, setIsLiked] = useState(false);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [relevantProducts, setRelevantProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchRecipeAndProducts(id);
    }
  }, [id]);

  const fetchRecipeAndProducts = async (recipeId: string) => {
    setLoading(true);
    try {
      // Fetch recipe
      const { data: recipeData, error: recipeError } = await supabase
        .from('recipes')
        .select('*')
        .eq('id', recipeId)
        .single();

      if (recipeError) throw recipeError;
      setRecipe(recipeData);

      // Fetch some relevant products (matching category/tag)
      if (recipeData) {
        const { data: productsData, error: productsError } = await supabase
          .from('products')
          .select('*')
          .ilike('category', `%${recipeData.tag}%`)
          .limit(3);

        if (!productsError && productsData) {
          setRelevantProducts(productsData);
        } else {
          // Fallback: fetch any 3 products if no category match
          const { data: fallbackData } = await supabase
            .from('products')
            .select('*')
            .limit(3);
          setRelevantProducts(fallbackData || []);
        }
      }
    } catch (error) {
      console.error('Error fetching recipe data:', error);
    } finally {
      setLoading(false);
    }
  };
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-8 text-center" aria-live="polite">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500 mb-4"></div>
        <p className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">Loading Recipe Details...</p>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-8 text-center">
        <div className="text-8xl mb-6" aria-hidden="true">🍳</div>
        <h2 className="text-3xl font-black text-gray-900 mb-4">Recipe Not Found</h2>
        <p className="text-gray-500 mb-8 max-w-sm font-medium leading-relaxed">We couldn't find the recipe you're looking for. It might have been removed or the link is broken.</p>
        <button onClick={() => navigate('/recipes')} className="bg-emerald-500 hover:bg-emerald-600 text-white font-black px-8 py-4 rounded-2xl text-[10px] uppercase tracking-widest shadow-lg shadow-emerald-200 transition-all active:scale-95">
          Browse All Recipes
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20 relative">
      {/* ─── FLOATING NAV ──────────────────────────────── */}
      <div className="absolute top-0 left-0 right-0 z-50 p-4 md:p-8 pointer-events-none">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="w-12 h-12 bg-white/80 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-lg pointer-events-auto hover:bg-white hover:scale-105 active:scale-95 transition-all text-gray-900">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-3">
            <button className="w-12 h-12 bg-white/80 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-lg pointer-events-auto hover:bg-white hover:scale-105 active:scale-95 transition-all text-gray-900 border border-white/50">
              <Share2 className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setIsLiked(!isLiked)} 
              className={`w-12 h-12 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-lg pointer-events-auto hover:scale-105 active:scale-95 transition-all ${isLiked ? 'bg-rose-50 border-rose-100 text-rose-500' : 'bg-white/80 text-gray-900 border-white/50 hover:bg-white'}`}
            >
              <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* ─── HERO HEADER ───────────────────────────────── */}
      <div className="h-[45vh] md:h-[55vh] relative bg-gray-900 overflow-hidden">
        <img src={recipe.hero_image_url} alt={recipe.title} className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-[2s]" />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12">
          <div className="max-w-6xl mx-auto flex flex-col items-start gap-6 relative z-10 text-left">
            <div className={`text-[10px] font-black px-4 py-2 rounded-full uppercase tracking-widest border border-white/30 backdrop-blur-md shadow-lg ${recipe.badge_class}`}>
              {recipe.tag}
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-white tracking-tight leading-tight mb-2 max-w-4xl">{recipe.title}</h1>
            <div className="flex flex-wrap items-center gap-6 text-white/90 font-bold text-sm md:text-lg">
              <span className="flex items-center gap-2.5 bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 shadow-lg"><Clock className="w-5 h-5 text-emerald-400" /> {recipe.cooking_time}</span>
              <span className="flex items-center gap-2.5 bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 shadow-lg"><Utensils className="w-5 h-5 text-orange-400" /> {recipe.difficulty}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-8 py-12 md:py-20">
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
          
          {/* ─── LEFT COLUMN: RECIPE CONTENT ────────────── */}
          <div className="flex-1 space-y-12 md:space-y-16">
            
            {/* Description */}
            <section>
              <h3 className="text-3xl font-black text-gray-900 mb-6 tracking-tight">The Story</h3>
              <p className="text-gray-500 text-xl font-medium leading-relaxed italic">
                "{recipe.description}"
              </p>
            </section>

            {/* Ingredients */}
            <section className="bg-white rounded-[3rem] p-8 md:p-12 border border-gray-100 shadow-xl shadow-gray-200/30">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center text-3xl">🧺</div>
                <div>
                  <h3 className="text-2xl font-black text-gray-900 tracking-tight">Ingredients List</h3>
                  <div className="text-[10px] uppercase font-black tracking-widest text-orange-500 mt-1">Farm Fresh Collection</div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recipe.ingredients.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-4 p-4 bg-gray-50 outline outline-1 outline-gray-100 rounded-2xl hover:bg-emerald-50 hover:outline-emerald-100 transition-all group">
                    <div className="w-6 h-6 bg-white rounded-full border border-gray-200 flex items-center justify-center group-hover:border-emerald-200 transition-colors">
                      <div className="w-2 h-2 bg-gray-300 rounded-full group-hover:bg-emerald-500"></div>
                    </div>
                    <span className="text-gray-600 font-bold group-hover:text-emerald-700 transition-colors">{item}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Instructions */}
            <section>
              <div className="flex items-center gap-4 mb-10">
                <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center text-3xl">👨‍🍳</div>
                <div>
                  <h3 className="text-2xl font-black text-gray-900 tracking-tight">Step-by-Step Guide</h3>
                  <div className="text-[10px] uppercase font-black tracking-widest text-emerald-500 mt-1">How it's made</div>
                </div>
              </div>
              <div className="space-y-8">
                {recipe.instructions.map((step, idx) => (
                  <div key={idx} className="flex gap-6 relative group">
                    <div className="flex flex-col items-center shrink-0">
                      <div className="w-10 h-10 bg-gray-900 text-white rounded-full flex items-center justify-center font-black text-sm z-10 group-hover:bg-emerald-500 group-hover:scale-110 transition-all duration-300">
                        {idx + 1}
                      </div>
                      {idx !== recipe.instructions.length - 1 && (
                        <div className="w-0.5 grow bg-gray-100 mt-2 mb-2 group-hover:bg-emerald-100 transition-colors"></div>
                      )}
                    </div>
                    <div className="pb-8">
                      <p className="text-gray-600 font-medium leading-relaxed group-hover:text-gray-900 transition-colors">{step}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Nutrition Table */}
            {recipe.nutrition && (
              <section className="bg-white rounded-[3rem] p-8 md:p-12 border border-gray-100 shadow-xl shadow-gray-200/30">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-3xl">📊</div>
                  <div>
                    <h3 className="text-2xl font-black text-gray-900 tracking-tight">Nutrition Facts</h3>
                    <div className="text-[10px] uppercase font-black tracking-widest text-blue-500 mt-1">Per Serving Analysis</div>
                  </div>
                </div>
                <div className="overflow-hidden rounded-2xl border border-gray-100">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="p-4 text-[10px] uppercase font-black tracking-widest text-gray-400 border-b border-gray-100">Nutrient</th>
                        <th className="p-4 text-[10px] uppercase font-black tracking-widest text-gray-400 border-b border-gray-100 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      <tr className="hover:bg-blue-50/30 transition-colors group">
                        <td className="p-4 font-bold text-gray-600 group-hover:text-blue-600">Calories</td>
                        <td className="p-4 font-black text-gray-900 text-right">{recipe.nutrition.calories}</td>
                      </tr>
                      <tr className="hover:bg-blue-50/30 transition-colors group">
                        <td className="p-4 font-bold text-gray-600 group-hover:text-blue-600">Protein</td>
                        <td className="p-4 font-black text-gray-900 text-right">{recipe.nutrition.protein}</td>
                      </tr>
                      <tr className="hover:bg-blue-50/30 transition-colors group">
                        <td className="p-4 font-bold text-gray-600 group-hover:text-blue-600">Total Fat</td>
                        <td className="p-4 font-black text-gray-900 text-right">{recipe.nutrition.fat}</td>
                      </tr>
                      <tr className="hover:bg-blue-50/30 transition-colors group">
                        <td className="p-4 font-bold text-gray-600 group-hover:text-blue-600">Net Carbs</td>
                        <td className="p-4 font-black text-gray-900 text-right">{recipe.nutrition.carbs}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="mt-6 text-[10px] text-gray-400 font-bold uppercase tracking-widest text-center italic">
                  * Percent Daily Values are based on a 2,000 calorie diet.
                </p>
              </section>
            )}
          </div>

          {/* ─── RIGHT COLUMN: GET INGREDIENTS ──────────── */}
          <div className="lg:w-[400px] shrink-0">
            <div className="bg-gray-900 rounded-[3rem] p-8 md:p-10 border border-gray-800 relative xl:sticky xl:top-32 overflow-hidden group shadow-2xl">
              <div className="absolute -right-10 -top-10 w-40 h-40 bg-orange-500/20 blur-[50px] rounded-full mix-blend-screen pointer-events-none group-hover:scale-150 transition-transform duration-700"></div>
              <div className="flex items-center justify-between mb-8 relative z-10">
                <div>
                  <h3 className="text-2xl font-black text-white tracking-tight">Get Ingredients</h3>
                  <div className="text-[10px] uppercase font-black tracking-widest text-orange-400 mt-1">Shop Local Farms</div>
                </div>
                <button onClick={() => navigate('/products')} className="w-10 h-10 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-colors">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 relative z-10">
                {relevantProducts.length > 0 ? relevantProducts.map(product => (
                  <div key={product.id} onClick={() => navigate(`/product/${product.id}`)} className="flex items-center gap-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-3 cursor-pointer transition-colors group/item backdrop-blur-sm">
                    <img src={product.image} alt={product.name} className="w-16 h-16 rounded-xl object-cover bg-gray-800" />
                    <div className="flex-1 min-w-0">
                      <div className="font-black text-white truncate text-base mb-1 group-hover/item:text-orange-400 transition-colors">{product.name}</div>
                      <div className="text-xs text-white/60 font-medium">₹{product.price}/kg</div>
                    </div>
                    <div className="shrink-0 w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold pb-0.5 group-hover/item:scale-110 shadow-lg shadow-emerald-500/20 transition-transform">
                      +
                    </div>
                  </div>
                )) : (
                  <p className="text-white/40 text-xs font-medium text-center py-4 italic">No matching ingredients in stock right now.</p>
                )}
              </div>
              
              <button onClick={() => navigate('/products')} className="w-full mt-8 py-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-[10px] uppercase tracking-widest hover:scale-105 active:scale-95 shadow-xl shadow-emerald-500/20 transition-all z-10 relative flex items-center justify-center gap-2">
                <ShoppingCart className="w-4 h-4" /> Go Store
              </button>
              
              <div className="mt-8 pt-8 border-t border-white/10 relative z-10">
                <div className="bg-white/5 rounded-2xl p-6 border border-white/5 hover:border-white/10 transition-colors">
                  <div className="text-orange-400 mb-3"><Award className="w-6 h-6" /></div>
                  <div className="text-white font-black text-sm mb-1 uppercase tracking-tight leading-tight">Farmer's Guarantee</div>
                  <p className="text-white/50 text-[10px] uppercase tracking-widest font-black">Direct farm price</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default RecipeDetailPage;
