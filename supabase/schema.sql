-- Supabase SQL Schema for Smart Seasonal Fruit Marketplace

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- DROP EXISTING TABLES TO FORCE RECREATION
DROP TABLE IF EXISTS public.order_items CASCADE;
DROP TABLE IF EXISTS public.orders CASCADE;
DROP TABLE IF EXISTS public.vendors CASCADE;
DROP TABLE IF EXISTS public.products CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;
DROP TABLE IF EXISTS public.categories CASCADE;
DROP TABLE IF EXISTS public.trust_signals CASCADE;
DROP TABLE IF EXISTS public.ticker_items CASCADE;
DROP TABLE IF EXISTS public.home_content CASCADE;
DROP TABLE IF EXISTS public.seasonal_picks_content CASCADE;
DROP TABLE IF EXISTS public.hot_deals_content CASCADE;
DROP TABLE IF EXISTS public.home_stats CASCADE;
DROP TABLE IF EXISTS public.recipes CASCADE;
DROP TABLE IF EXISTS public.browse_page_content CASCADE;
DROP TABLE IF EXISTS public.favorites CASCADE;

-- USERS TABLE (Extends Supabase Auth if needed, or standalone)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'vendor')),
    location TEXT,
    "profilePic" TEXT,
    "shopName" TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- AUTO-SYNC TRIGGER FOR USERS
-- This ensures that every time a user signs up via Supabase Auth, 
-- a record is created in our public.users table.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, username, phone, role, "shopName")
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'phone',
    COALESCE(new.raw_user_meta_data->>'role', 'customer'),
    new.raw_user_meta_data->>'shopName'
  )
  ON CONFLICT (id) DO UPDATE SET
    username = EXCLUDED.username,
    phone = EXCLUDED.phone,
    role = EXCLUDED.role,
    "shopName" = EXCLUDED."shopName";
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Uncomment the line below after verifying permissions in your Supabase project
-- CREATE TRIGGER on_auth_user_created
--   AFTER INSERT ON auth.users
--   FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    image TEXT,
    category TEXT NOT NULL,
    freshness INTEGER NOT NULL CHECK (freshness >= 0 AND freshness <= 100),
    origin TEXT NOT NULL,
    "harvestDate" DATE,
    description TEXT,
    "healthBenefits" TEXT[],
    "nutritionalValues" JSONB,
    "usageIdeas" TEXT[],
    "vendorId" UUID REFERENCES public.users(id),
    "inSeason" BOOLEAN DEFAULT true,
    season TEXT CHECK (season IN ('Spring', 'Summer', 'Autumn', 'Winter', 'All Year')),
    stock INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    is_hot BOOLEAN DEFAULT false,
    is_seasonal BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "userId" UUID REFERENCES public.users(id),
    total NUMERIC(10, 2) NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered')),
    "orderDate" TIMESTAMPTZ DEFAULT now(),
    "deliveryDate" TIMESTAMPTZ
);

-- ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "orderId" UUID REFERENCES public.orders(id) ON DELETE CASCADE,
    "productId" UUID REFERENCES public.products(id),
    quantity INTEGER NOT NULL CHECK (quantity > 0)
);

-- INSERT MOCK DATA (Optional)
-- Insert a test vendor
-- INSERT INTO public.users (id, username, email, phone, role, location) 
-- VALUES ('d8a34fdc-9d62-4211-9a2c-f3e4933bedca', 'farmfresh', 'farm@fresh.com', '1234567890', 'vendor', 'California');

-- Enable Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Basic Policies (Update these based on your exact security requirements)

-- Anyone can read products
DROP POLICY IF EXISTS "Products are viewable by everyone" ON public.products;
CREATE POLICY "Products are viewable by everyone" ON public.products
    FOR SELECT USING (true);

-- Vendors can insert their own products
DROP POLICY IF EXISTS "Vendors can insert products" ON public.products;
CREATE POLICY "Vendors can insert products" ON public.products
    FOR INSERT WITH CHECK (auth.uid() = "vendorId");

-- Users can view their own profile
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
CREATE POLICY "Users can view own profile" ON public.users
    FOR SELECT USING (auth.uid() = id);

-- Users can see their own orders
DROP POLICY IF EXISTS "Users can view own orders" ON public.orders;
CREATE POLICY "Users can view own orders" ON public.orders
    FOR SELECT USING (auth.uid() = "userId");

-- HOME PAGE CONTENT TABLES

-- CATEGORIES
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    icon TEXT,
    bg_color TEXT,
    text_color TEXT,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- TRUST SIGNALS
CREATE TABLE IF NOT EXISTS public.trust_signals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    subtitle TEXT,
    icon_name TEXT,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- TICKER ITEMS
CREATE TABLE IF NOT EXISTS public.ticker_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- HOME CONTENT (Hero, Flash Deal, Freshness Tip)
CREATE TABLE IF NOT EXISTS public.home_content (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    section TEXT NOT NULL, -- 'hero', 'flash_deal', 'freshness_tip', 'hot_deals'
    title TEXT,
    subtitle TEXT,
    image_url TEXT,
    badge_text TEXT,
    cta_text TEXT,
    cta_link TEXT,
    footer_text TEXT,
    is_active BOOLEAN DEFAULT true,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- SEASONAL PICKS CONTENT (Separate Table)
CREATE TABLE IF NOT EXISTS public.seasonal_picks_content (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    subtitle TEXT,
    badge_text TEXT,
    cta_text TEXT,
    cta_link TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);


-- HOT DEALS CONTENT (Separate Table for What's Hot Heading)
CREATE TABLE IF NOT EXISTS public.hot_deals_content (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    subtitle TEXT,
    badge_text TEXT,
    cta_text TEXT,
    cta_link TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);


-- HOME STATS
CREATE TABLE IF NOT EXISTS public.home_stats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    label TEXT NOT NULL,
    count_text TEXT NOT NULL,
    icon_name TEXT,
    color_class TEXT,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- RECIPES
CREATE TABLE IF NOT EXISTS public.recipes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    cooking_time TEXT,
    difficulty TEXT,
    image_url TEXT,
    hero_image_url TEXT,
    tag TEXT,
    badge_class TEXT,
    description TEXT,
    ingredients TEXT[],
    instructions TEXT[],
    nutrition JSONB,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- VENDORS (Extended profile)
CREATE TABLE IF NOT EXISTS public.vendors (
    id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    location TEXT,
    specialty TEXT,
    rating NUMERIC(2,1),
    profile_image_url TEXT,
    hero_image_url TEXT,
    badge TEXT,
    story TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- BROWSE PAGE CONTENT
CREATE TABLE IF NOT EXISTS public.browse_page_content (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    subtitle TEXT,
    badge_text TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- FAVORITES TABLE
CREATE TABLE IF NOT EXISTS public.favorites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "userId" UUID REFERENCES public.users(id) ON DELETE CASCADE,
    "productId" UUID REFERENCES public.products(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE("userId", "productId")
);


-- RLS for new tables
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trust_signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticker_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.home_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.home_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seasonal_picks_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hot_deals_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.browse_page_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

-- Read policies for new tables
DROP POLICY IF EXISTS "Categories are viewable by everyone" ON public.categories;
CREATE POLICY "Categories are viewable by everyone" ON public.categories FOR SELECT USING (true);

DROP POLICY IF EXISTS "Trust signals are viewable by everyone" ON public.trust_signals;
CREATE POLICY "Trust signals are viewable by everyone" ON public.trust_signals FOR SELECT USING (true);

DROP POLICY IF EXISTS "Ticker items are viewable by everyone" ON public.ticker_items;
CREATE POLICY "Ticker items are viewable by everyone" ON public.ticker_items FOR SELECT USING (true);

DROP POLICY IF EXISTS "Home content is viewable by everyone" ON public.home_content;
CREATE POLICY "Home content is viewable by everyone" ON public.home_content FOR SELECT USING (true);

DROP POLICY IF EXISTS "Stats are viewable by everyone" ON public.home_stats;
CREATE POLICY "Stats are viewable by everyone" ON public.home_stats FOR SELECT USING (true);

DROP POLICY IF EXISTS "Recipes are viewable by everyone" ON public.recipes;
CREATE POLICY "Recipes are viewable by everyone" ON public.recipes FOR SELECT USING (true);

DROP POLICY IF EXISTS "Vendors are viewable by everyone" ON public.vendors;
CREATE POLICY "Vendors are viewable by everyone" ON public.vendors FOR SELECT USING (true);

DROP POLICY IF EXISTS "Seasonal content is viewable by everyone" ON public.seasonal_picks_content;
CREATE POLICY "Seasonal content is viewable by everyone" ON public.seasonal_picks_content FOR SELECT USING (true);

DROP POLICY IF EXISTS "Hot deals content is viewable by everyone" ON public.hot_deals_content;
CREATE POLICY "Hot deals content is viewable by everyone" ON public.hot_deals_content FOR SELECT USING (true);

DROP POLICY IF EXISTS "Browse content is viewable by everyone" ON public.browse_page_content;
CREATE POLICY "Browse content is viewable by everyone" ON public.browse_page_content FOR SELECT USING (true);

-- Favorites Policies
DROP POLICY IF EXISTS "Users can view their own favorites" ON public.favorites;
CREATE POLICY "Users can view their own favorites" ON public.favorites FOR SELECT USING (auth.uid() = "userId");

DROP POLICY IF EXISTS "Users can add their own favorites" ON public.favorites;
CREATE POLICY "Users can add their own favorites" ON public.favorites FOR INSERT WITH CHECK (auth.uid() = "userId");

DROP POLICY IF EXISTS "Users can remove their own favorites" ON public.favorites;
CREATE POLICY "Users can remove their own favorites" ON public.favorites FOR DELETE USING (auth.uid() = "userId");

-- SEED DATA

-- Categories
INSERT INTO public.categories (name, icon, bg_color, text_color, display_order) VALUES
('Mangoes', '🥭', 'bg-orange-100', 'text-orange-600', 1),
('Berries', '🍓', 'bg-red-100', 'text-red-600', 2),
('Citruses', '🍋', 'bg-yellow-100', 'text-yellow-600', 3),
('Melons', '🍉', 'bg-emerald-100', 'text-emerald-600', 4),
('Grapes', '🍇', 'bg-purple-100', 'text-purple-600', 5),
('Apples', '🍎', 'bg-rose-100', 'text-rose-600', 6),
('Exotic', '🥑', 'bg-teal-100', 'text-teal-600', 7);

-- Trust Signals
INSERT INTO public.trust_signals (title, subtitle, icon_name, display_order) VALUES
('Free Delivery', 'On orders above ₹299', 'Truck', 1),
('100% Organic', 'Certified fresh produce', 'Leaf', 2),
('4.9★ Rated', 'By 15,000+ customers', 'Star', 3),
('Secure & Safe', 'Encrypted payments', 'Shield', 4);

-- Ticker Items
INSERT INTO public.ticker_items (content) VALUES
('🥭 Alphonso Mango Season is HERE!'),
('🍓 Flash 50% off on all Berries today'),
('🚚 Free delivery on orders above ₹299'),
('🌿 New organic arrivals every morning'),
('⭐ Rated #1 Fruit Marketplace in India'),
('🎁 Earn 500 points on your first order');

-- Home Content: Hero
INSERT INTO public.home_content (section, title, subtitle, image_url, badge_text, cta_text, cta_link, footer_text) VALUES
('hero', 'Sweet Alphonso Harvesting Now', 'Ratnagiri''s finest organic alphonsos, handpicked and delivered in 4 hours.', 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&q=80&w=1000', '🔥 Spotlight', 'Start Shopping', '/products?search=mango', '₹299');

-- Home Content: Flash Deal
INSERT INTO public.home_content (section, title, subtitle, badge_text, cta_text, cta_link) VALUES
('flash_deal', 'Monsoon Berry Bash — 50% OFF!', 'All seasonal berries & citruses', 'Today Only', 'Claim Now', '/products?category=Berries');

-- Home Content: Freshness Tip
INSERT INTO public.home_content (section, title, subtitle, badge_text, cta_text, cta_link) VALUES
('freshness_tip', 'Store mangoes at room temperature for 2 days to enhance sweetness!', 'Refrigerating too soon stops the ripening process. Let them breathe first.', 'Daily Freshness Tip', 'Shop Mangoes →', '/products?category=Mangoes');

-- Hot Deals Content (Dedicated Table)
INSERT INTO public.hot_deals_content (title, subtitle, badge_text, cta_text, cta_link) VALUES
('What''s Hot', 'Trending products picked fresh for you', '🔥 TRENDING', 'See All', '/products');

-- Seasonal Picks Content (Dedicated Table)
INSERT INTO public.seasonal_picks_content (title, subtitle, badge_text, cta_text, cta_link) VALUES
('Seasonal Picks', 'Fresh from the farm this season', '🌿 JUST HARVESTED', 'All Fruits', '/products');

-- Vendors (Seed Data with placeholder IDs)
-- Note: In a real app, these would be real user IDs. 
-- For this demo, we'll insert them with static UUIDs.

-- First, create placeholder entries in public.users to satisfy foreign key
INSERT INTO public.users (id, email, username, role) VALUES
('00000000-0000-0000-0000-000000000001', 'rajan@example.com', 'rajan_orchards', 'vendor'),
('00000000-0000-0000-0000-000000000002', 'priya@example.com', 'priyas_berry_farm', 'vendor'),
('00000000-0000-0000-0000-000000000003', 'greenvalley@example.com', 'green_valley_co', 'vendor'),
('00000000-0000-0000-0000-000000000004', 'suresh@example.com', 'suresh_citrus', 'vendor'),
('00000000-0000-0000-0000-000000000005', 'fatima@example.com', 'fatimas_exotics', 'vendor'),
('00000000-0000-0000-0000-000000000006', 'krishna@example.com', 'krishna_farms', 'vendor')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.vendors (id, name, location, specialty, rating, profile_image_url, hero_image_url, badge, story) VALUES
('00000000-0000-0000-0000-000000000001', 'Rajan''s Orchards', 'Ratnagiri, MH', 'Alphonso Mangoes', 4.9, 'https://i.pravatar.cc/100?img=51', 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&q=80&w=1200', 'Certified Organic', 'Continuing a 3-generation family tradition of growing the sweetest, pesticide-free Alphonso mangoes. Our sun-drenched orchards produce fruit that is naturally ripened and hand-selected for the perfect balance of sweetness and tang.'),
('00000000-0000-0000-0000-000000000002', 'Priya''s Berry Farm', 'Mahabaleshwar, MH', 'Strawberries & Berries', 4.8, 'https://i.pravatar.cc/100?img=45', 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&q=80&w=1200', 'Family Farm', 'Hand-picking every berry at dawn ensures the morning dew locks in the freshness you taste. Our cool climate farm uses sustainable practices to grow the plumpest, reddest strawberries in the valley.'),
('00000000-0000-0000-0000-000000000003', 'Green Valley Co.', 'Nashik, MH', 'Grapes & Pomegranate', 4.7, 'https://i.pravatar.cc/100?img=60', 'https://images.unsplash.com/photo-1596368708356-6e1e1025ee72?auto=format&fit=crop&q=80&w=1200', 'Pesticide-Free', 'Pioneering sustainable farming techniques to grow premium grapes with zero chemical footprint. We believe in working with nature, not against it, to produce fruit that is both delicious and safe.'),
('00000000-0000-0000-0000-000000000004', 'Suresh Citrus', 'Nagpur, MH', 'Oranges & Lemon', 4.9, 'https://i.pravatar.cc/100?img=55', 'https://images.unsplash.com/photo-1580052614034-c55d20bfee3b?auto=format&fit=crop&q=80&w=1200', 'Award-Winning', 'Our citrus orchards are strictly rain-fed, giving our oranges their signature intense tang. Every fruit is left to ripen fully on the branch before being quickly dispatched to perfectly preserve its zest.'),
('00000000-0000-0000-0000-000000000005', 'Fatima''s Exotics', 'Pune, MH', 'Dragonfruit & Avocados', 4.9, 'https://i.pravatar.cc/100?img=42', 'https://images.unsplash.com/photo-1518568853610-18cd8ee15db6?auto=format&fit=crop&q=80&w=1200', 'Eco-Friendly', 'Growing rare dragonfruit and avocados using organic compost from our own free-range dairy. We have transformed barren land into a lush, thriving oasis of exotic fruit production.'),
('00000000-0000-0000-0000-000000000006', 'Krishna Farms', 'Shimla, HP', 'Crisp Apples', 4.8, 'https://i.pravatar.cc/100?img=33', 'https://images.unsplash.com/photo-1567306301408-9b74779a11af?auto=format&fit=crop&q=80&w=1200', 'High Altitude', 'Specializing in export-quality crisp apples, grown slowly in the cool, misty mountain climate. Our altitude gives our apples an unmatched crunch and a beautifully balanced sweet-tart flavor profile.');

-- Unified Products Seed Data
INSERT INTO public.products (name, price, image, category, freshness, origin, season, "inSeason", description, "healthBenefits", "nutritionalValues", "usageIdeas", "vendorId", is_hot, is_seasonal, stock) VALUES
('Guava (Allahabad Safeda)', 80, 'https://images.unsplash.com/photo-1614332287897-cdc485fa562d?auto=format&fit=crop&q=80&w=800', 'Fruits', 90, 'Allahabad, UP', 'Winter', true, 'Firm, sweet white-fleshed guava, perfect for a healthy snack with a pinch of salt.', '{"High in Vitamin C", "Boosts immunity", "Good for diabetics"}', '{"calories": 68, "protein": 2.6, "carbs": 14, "fiber": 5.4, "vitaminC": 228}', '{"Juice", "Chutney", "Snacking"}', '00000000-0000-0000-0000-000000000005', false, true, 110),
('Papaya (Red Lady)', 60, 'https://images.unsplash.com/photo-1526644906-65492d5386f7?auto=format&fit=crop&q=80&w=800', 'Fruits', 85, 'Coimbatore, TN', 'All Year', true, 'Vibrant red-fleshed papaya, exceptionally sweet and rich in digestive enzymes.', '{"Aids digestion", "Boosts immunity", "Skin glow"}', '{"calories": 43, "protein": 0.5, "carbs": 11, "fiber": 1.7, "vitaminC": 60}', '{"Breakfast bowl", "Smoothies", "Fresh slice"}', '00000000-0000-0000-0000-000000000005', false, false, 130),
('Watermelon', 45, 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=800', 'Melons', 95, 'Anantapur, AP', 'Summer', true, 'Deep red, seedless watermelon, the ultimate summer hydrator.', '{"Extremely hydrating", "Contains Lycopene", "Muscle recovery"}', '{"calories": 30, "protein": 0.6, "carbs": 8, "fiber": 0.4, "vitaminC": 8}', '{"Juice", "Salads", "Refreshing snack"}', '00000000-0000-0000-0000-000000000003', false, true, 150),
('Muskmelon', 70, 'https://images.unsplash.com/photo-1592672533206-e137456728eb?auto=format&fit=crop&q=80&w=800', 'Melons', 88, 'Vijayawada, AP', 'Summer', true, 'Fragrant and sweet orange-fleshed muskmelon, smooth and juicy.', '{"Hydrating", "Good for eyes", "Boosts immunity"}', '{"calories": 34, "protein": 0.8, "carbs": 8, "fiber": 0.9, "vitaminC": 36}', '{"Smoothies", "Fruit Salad", "Snacking"}', '00000000-0000-0000-0000-000000000003', false, true, 100),
('Pineapple (Queen)', 110, 'https://images.unsplash.com/photo-1550258114-68bd2968339f?auto=format&fit=crop&q=80&w=800', 'Exotic', 92, 'Agartala, TR', 'Summer', true, 'Dwarf pineapple variety known for its concentrated sweetness and low acidity.', '{"Aids digestion", "Anti-inflammatory", "Rich in Vitamin C"}', '{"calories": 50, "protein": 0.5, "carbs": 13, "fiber": 1.4, "vitaminC": 48}', '{"Juice", "Smoothies", "Grilled"}', '00000000-0000-0000-0000-000000000005', false, true, 60),
('Kiwi (Gold)', 350, 'https://images.unsplash.com/photo-1591735156653-9962083ba729?auto=format&fit=crop&q=80&w=800', 'Exotic', 90, 'New Zealand (Import)', 'Spring', true, 'Sweet, golden-fleshed kiwi with a smoother skin and higher vitamin C.', '{"High in Vitamin C", "Good for digestion", "Boosts immunity"}', '{"calories": 61, "protein": 1.1, "carbs": 15, "fiber": 3, "vitaminC": 92}', '{"Fruit Salad", "Smoothies", "Desserts"}', '00000000-0000-0000-0000-000000000005', false, false, 40),
('Dragonfruit (Pink)', 220, 'https://images.unsplash.com/photo-1527324688151-0e627063f2b1?auto=format&fit=crop&q=80&w=800', 'Exotic', 94, 'Pune, MH', 'Summer', true, 'Vibrant pink skin and magenta pulp, a visually stunning and mildly sweet superfruit.', '{"Rich in antioxidants", "Good for gut health", "Boosts immunity"}', '{"calories": 60, "protein": 1.2, "carbs": 9, "fiber": 3, "vitaminC": 9}', '{"Smoothies", "Fruit Salad", "Desserts"}', '00000000-0000-0000-0000-000000000005', false, true, 30),
('Avocado (Hass)', 450, 'https://images.unsplash.com/photo-1523040673557-f1c3b417cdca?auto=format&fit=crop&q=80&w=800', 'Exotic', 85, 'Kodaikanal, TN', 'All Year', true, 'Creamy, buttery Hass avocados, perfect for health-conscious smoothies and toast.', '{"Healthy fats", "Good for heart", "Rich in potassium"}', '{"calories": 160, "protein": 2, "carbs": 9, "fiber": 7, "vitaminC": 10}', '{"Guacamole", "Toast", "Salads"}', '00000000-0000-0000-0000-000000000005', false, false, 25),
('Blueberry', 600, 'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?auto=format&fit=crop&q=80&w=800', 'Berries', 88, 'Bengaluru, KA', 'Summer', true, 'Plump, antioxidant-rich blueberries grown in climate-controlled farms.', '{"High in antioxidants", "Improves brain function", "Heart healthy"}', '{"calories": 57, "protein": 0.7, "carbs": 14, "fiber": 2.4, "vitaminC": 10}', '{"Smoothies", "Pancakes", "Snacking"}', '00000000-0000-0000-0000-000000000002', false, true, 35),
('Raspberry', 800, 'https://images.unsplash.com/photo-1544070078-a212eda27b49?auto=format&fit=crop&q=80&w=800', 'Berries', 82, 'Solan, HP', 'Summer', true, 'Delicate and tart raspberries, the perfect premium garnish and snack.', '{"Rich in fiber", "High in Vitamin C", "Anti-inflammatory"}', '{"calories": 52, "protein": 1.2, "carbs": 12, "fiber": 6.5, "vitaminC": 26}', '{"Desserts", "Smoothies", "Jams"}', '00000000-0000-0000-0000-000000000002', false, true, 20),
('Blackberry', 750, 'https://images.unsplash.com/photo-1616429532500-f925925a7226?auto=format&fit=crop&q=80&w=800', 'Berries', 84, 'Ooty, TN', 'Summer', true, 'Sweet and earthy blackberries with a deep, complex flavor profile.', '{"High in antioxidants", "Good for digestion", "Boosts immunity"}', '{"calories": 43, "protein": 1.4, "carbs": 9.6, "fiber": 5.3, "vitaminC": 21}', '{"Pies", "Smoothies", "Snacking"}', '00000000-0000-0000-0000-000000000002', false, true, 22),
('Cherry (Bing)', 900, 'https://images.unsplash.com/photo-1528821128474-27f963b062bf?auto=format&fit=crop&q=80&w=800', 'Fruits', 90, 'Kashmir, JK', 'Summer', true, 'Large, dark, and crunchy cherries from the high valleys of Kashmir.', '{"Anti-inflammatory", "Aids sleep", "Rich in antioxidants"}', '{"calories": 50, "protein": 1, "carbs": 12, "fiber": 1.6, "vitaminC": 10}', '{"Snacking", "Desserts", "Juice"}', '00000000-0000-0000-0000-000000000006', false, true, 15),
('Sapodilla (Chikoo)', 70, 'https://images.unsplash.com/photo-1614735241165-6756e1df61ab?auto=format&fit=crop&q=80&w=800', 'Fruits', 82, 'Dahanu, MH', 'Winter', true, 'Brown, grainy skin with a malty, brown-sugar flavored pulp.', '{"Energy booster", "Good for digestion", "Rich in vitamins"}', '{"calories": 83, "protein": 0.4, "carbs": 20, "fiber": 5.3, "vitaminC": 25}', '{"Milkshakes", "Desserts", "Fresh"}', '00000000-0000-0000-0000-000000000005', false, true, 80),
('Jackfruit (Coorg Gold)', 140, 'https://images.unsplash.com/photo-1590159491753-157945d81242?auto=format&fit=crop&q=80&w=800', 'Exotic', 95, 'Coorg, KA', 'Summer', true, 'Sweet, firm, and bright yellow bulbs of premium jackfruit.', '{"Rich in fiber", "Boosts immunity", "Good for skin"}', '{"calories": 95, "protein": 1.5, "carbs": 24, "fiber": 1.5, "vitaminC": 14}', '{"Curries", "Desserts", "Smoothies"}', '00000000-0000-0000-0000-000000000005', false, true, 10),
('Lychee (Muzaffarpur)', 300, 'https://images.unsplash.com/photo-1582281227099-c0c50c5ef034?auto=format&fit=crop&q=80&w=800', 'Fruits', 92, 'Muzaffarpur, BR', 'Summer', true, 'Exquisite, translucent lychees with a floral aroma and honey-like sweetness.', '{"Rich in Vitamin C", "Antioxidant rich", "Good for skin"}', '{"calories": 66, "protein": 0.8, "carbs": 17, "fiber": 1.3, "vitaminC": 72}', '{"Snacking", "Juice", "Desserts"}', '00000000-0000-0000-0000-000000000005', false, true, 45),
('Fig (Pune Anjeer)', 200, 'https://images.unsplash.com/photo-1596464716127-f2a82984de30?auto=format&fit=crop&q=80&w=800', 'Fruits', 85, 'Saswad, MH', 'Winter', true, 'Luscious, candy-sweet fresh figs with a soft, jammy center.', '{"High in fiber", "Good for digestion", "Rich in minerals"}', '{"calories": 74, "protein": 0.7, "carbs": 19, "fiber": 2.9, "vitaminC": 2}', '{"Snacking", "Desserts", "Salads"}', '00000000-0000-0000-0000-000000000005', false, true, 30),
('Passion Fruit', 350, 'https://images.unsplash.com/photo-1534353436294-0dbd4bdac845?auto=format&fit=crop&q=80&w=800', 'Exotic', 90, 'Wayanad, KL', 'Summer', true, 'Intensely aromatic and tart passion fruit, the soul of tropical cocktails.', '{"Rich in Vitamin C", "High in fiber", "Antioxidant rich"}', '{"calories": 97, "protein": 2.2, "carbs": 23, "fiber": 10, "vitaminC": 30}', '{"Juice", "Desserts", "Cocktails"}', '00000000-0000-0000-0000-000000000005', false, true, 20),
('Star Fruit (Carambola)', 120, 'https://images.unsplash.com/photo-1594897030264-ab7d87efc473?auto=format&fit=crop&q=80&w=800', 'Exotic', 88, 'Kochi, KL', 'Summer', true, 'Crisp and tangy star-shaped fruit, perfect for salads and garnishes.', '{"Rich in Vitamin C", "Low in calories", "Antioxidant rich"}', '{"calories": 31, "protein": 1, "carbs": 6.7, "fiber": 2.8, "vitaminC": 34}', '{"Salads", "Garnish", "Juice"}', '00000000-0000-0000-0000-000000000005', false, true, 40),
('Rambutan', 450, 'https://images.unsplash.com/photo-1620937042851-177395027581?auto=format&fit=crop&q=80&w=800', 'Exotic', 94, 'Thrissur, KL', 'Summer', true, 'Hairy red skin with a sweet, translucent grape-like fruit inside.', '{"Rich in Vitamin C", "Good for skin", "Boosts immunity"}', '{"calories": 68, "protein": 0.9, "carbs": 16, "fiber": 1.3, "vitaminC": 4.9}', '{"Snacking", "Desserts", "Fruit Salad"}', '00000000-0000-0000-0000-000000000005', false, true, 25),
('Mangosteen', 700, 'https://images.unsplash.com/photo-1574316071802-0d684efa7bf5?auto=format&fit=crop&q=80&w=800', 'Exotic', 96, 'Munnar, KL', 'Summer', true, 'The Queen of Fruits, featuring melting white segments with a perfect sweet-tang balance.', '{"High in antioxidants", "Anti-inflammatory", "Boosts immunity"}', '{"calories": 73, "protein": 0.6, "carbs": 18, "fiber": 1.8, "vitaminC": 2.9}', '{"Snacking", "Desserts", "Juice"}', '00000000-0000-0000-0000-000000000005', false, true, 15),
('Pomelo (Chakotra)', 150, 'https://images.unsplash.com/photo-1527325672341-3af99120bc71?auto=format&fit=crop&q=80&w=800', 'Fruits', 85, 'Mysuru, KA', 'Winter', true, 'Large citrus fruit with thick pith and sweet, non-acidic pink segments.', '{"Rich in Vitamin C", "Good for heart", "Aids digestion"}', '{"calories": 38, "protein": 0.8, "carbs": 9.6, "fiber": 1, "vitaminC": 61}', '{"Salads", "Juice", "Snacking"}', '00000000-0000-0000-0000-000000000004', false, true, 70),
('Tender Coconut', 55, 'https://images.unsplash.com/photo-1594897030264-ab7d87efc473?auto=format&fit=crop&q=80&w=800', 'Health', 100, 'Pollachi, TN', 'All Year', true, 'Premium quality tender coconut water, the best natural electrolyte.', '{"Hydrating", "Rich in electrolytes", "Good for digestion"}', '{"calories": 19, "protein": 0.7, "carbs": 3.7, "fiber": 1.1, "vitaminC": 2.4}', '{"Drink", "Smoothies", "Curries"}', '00000000-0000-0000-0000-000000000005', false, false, 200),
('Pear (Nashi)', 320, 'https://images.unsplash.com/photo-1514983693064-55121b65e900?auto=format&fit=crop&q=80&w=800', 'Fruits', 88, 'Japan (Import)', 'Autumn', true, 'Exceptionally crisp and sweet Asian pears with a high juice content.', '{"High in fiber", "Good for digestion", "Antioxidant rich"}', '{"calories": 57, "protein": 0.4, "carbs": 15, "fiber": 3.1, "vitaminC": 4.3}', '{"Snacking", "Salads", "Desserts"}', '00000000-0000-0000-0000-000000000006', false, false, 30),
('Apricot (Ladakh)', 380, 'https://images.unsplash.com/photo-1590400032986-e97be6f0301c?auto=format&fit=crop&q=80&w=800', 'Fruits', 84, 'Leh, LD', 'Summer', true, 'Tiny, sweet apricots with a natural sweetness and intense flavor from the high Himalayas.', '{"Rich in Vitamin A", "Good for vision", "High in antioxidants"}', '{"calories": 48, "protein": 1.4, "carbs": 11, "fiber": 2, "vitaminC": 10}', '{"Snacking", "Jams", "Desserts"}', '00000000-0000-0000-0000-000000000006', false, true, 20),
('Custard Apple (Golden)', 220, 'https://images.unsplash.com/photo-1616111559814-fb5fcd7db24f?auto=format&fit=crop&q=80&w=800', 'Exotic', 85, 'Surat, GJ', 'Winter', true, 'Special honey-gold variety of custard apple with fewer seeds and thicker pulp.', '{"Rich in Vitamin C", "Good for skin", "Aids digestion"}', '{"calories": 94, "protein": 2.1, "carbs": 23, "fiber": 4.4, "vitaminC": 35}', '{"Smoothies", "Ice Cream", "Fresh"}', '00000000-0000-0000-0000-000000000005', false, true, 40),
('Langra Mango', 350, 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&q=80&w=800', 'Fruits', 94, 'Varanasi, UP', 'Summer', true, 'Green-skinned mango with an unmatched fiberless texture and sweet juice.', '{"Rich in Vitamin A", "Boosts immunity", "Good for skin health"}', '{"calories": 60, "protein": 0.8, "carbs": 15, "fiber": 1.6, "vitaminC": 36}', '{"Mango Lassi", "Fruit Salad", "Sorbet"}', '00000000-0000-0000-0000-000000000001', false, true, 60),
('Dussehri Mango', 300, 'https://images.unsplash.com/photo-1591073113125-e46713c829ed?auto=format&fit=crop&q=80&w=800', 'Fruits', 90, 'Malihabad, UP', 'Summer', true, 'Long, elegant mangoes with a unique sweet-tangy flavor and smooth pulp.', '{"Rich in Vitamin A", "Good for vision", "Aids digestion"}', '{"calories": 60, "protein": 0.8, "carbs": 15, "fiber": 1.6, "vitaminC": 36}', '{"Mango Shake", "Chutney", "Desserts"}', '00000000-0000-0000-0000-000000000001', false, true, 55),
('Robusta Banana', 60, 'https://images.unsplash.com/photo-1571771894821-ad99026.jpg?auto=format&fit=crop&q=80&w=800', 'Fruits', 98, 'Palakkad, KL', 'All Year', true, 'Classic sweet bananas, nutrient-rich and perfectly ripened in chemical-free chambers.', '{"Energy booster", "Rich in potassium", "Good for heart"}', '{"calories": 89, "protein": 1.1, "carbs": 23, "fiber": 2.6, "vitaminC": 8.7}', '{"Snacking", "Smoothies", "Desserts"}', '00000000-0000-0000-0000-000000000005', false, false, 250),
('Yalakki Banana', 90, 'https://images.unsplash.com/photo-1528821128474-27f963b062bf?auto=format&fit=crop&q=80&w=800', 'Fruits', 95, 'Mysuru, KA', 'All Year', true, 'Bite-sized, thin-skinned bananas with an intense honey-sweet flavor.', '{"Energy booster", "Rich in potassium", "Good for heart"}', '{"calories": 89, "protein": 1.1, "carbs": 23, "fiber": 2.6, "vitaminC": 8.7}', '{"Snacking", "Smoothies", "Desserts"}', '00000000-0000-0000-0000-000000000005', false, false, 180),
('Red Banana', 120, 'https://images.unsplash.com/photo-1571771894821-ad99026.jpg?auto=format&fit=crop&q=80&w=800', 'Fruits', 92, 'Trivandrum, KL', 'All Year', true, 'Creamy, sweet bananas with a hint of raspberry flavor and high beta-carotene.', '{"Energy booster", "Rich in potassium", "Good for heart"}', '{"calories": 89, "protein": 1.1, "carbs": 23, "fiber": 2.6, "vitaminC": 8.7}', '{"Snacking", "Smoothies", "Desserts"}', '00000000-0000-0000-0000-000000000005', false, false, 100),
('Green Apple (Granny Smith)', 280, 'https://images.unsplash.com/photo-1610398676300-8801a22fe19b?auto=format&fit=crop&q=80&w=800', 'Fruits', 90, 'Washington (Import)', 'Winter', true, 'Tart, crisp green apples, perfect for baking or a refreshing acidic snack.', '{"High in fiber", "Supports weight loss", "Good for heart health"}', '{"calories": 52, "protein": 0.3, "carbs": 14, "fiber": 2.4, "vitaminC": 4}', '{"Snacking", "Apple Pie", "Salads"}', '00000000-0000-0000-0000-000000000006', false, false, 70),
('Black Currant', 900, 'https://images.unsplash.com/photo-1616429532500-f925925a7226?auto=format&fit=crop&q=80&w=800', 'Berries', 85, 'Auli, UK', 'Summer', true, 'Intensely flavored berries, packed with Vitamin C and deep purple pigment.', '{"High in Vitamin C", "Antioxidant rich", "Boosts immunity"}', '{"calories": 63, "protein": 1.4, "carbs": 15, "fiber": 4.3, "vitaminC": 181}', '{"Jams", "Juice", "Desserts"}', '00000000-0000-0000-0000-000000000002', false, true, 18),
('Jamun (Java Plum)', 350, 'https://images.unsplash.com/photo-1590159491753-157945d81242?auto=format&fit=crop&q=80&w=800', 'Exotic', 88, 'Lucknow, UP', 'Summer', true, 'Healthy, astringent purple fruit known for its medicinal benefits and sweet-tart juice.', '{"Good for diabetics", "Aids digestion", "Rich in Vitamin C"}', '{"calories": 60, "protein": 0.7, "carbs": 15, "fiber": 0.6, "vitaminC": 14}', '{"Juice", "Snacking", "Vinegar"}', '00000000-0000-0000-0000-000000000005', false, true, 40),
('Bael (Wood Apple)', 60, 'https://images.unsplash.com/photo-1614332287897-cdc485fa562d?auto=format&fit=crop&q=80&w=800', 'Health', 80, 'Gwalior, MP', 'Summer', true, 'Super-healthy hard-shelled fruit known for its cooling properties and digestive benefits.', '{"Good for digestion", "Cooling properties", "Rich in fiber"}', '{"calories": 137, "protein": 1.8, "carbs": 32, "fiber": 2.9, "vitaminC": 8}', '{"Juice", "Sharbat", "Jams"}', '00000000-0000-0000-0000-000000000005', false, true, 90),
('Plum (Satluj Purple)', 240, 'https://images.unsplash.com/photo-1616429532500-f925925a7226?auto=format&fit=crop&q=80&w=800', 'Fruits', 87, 'Solan, HP', 'Summer', true, 'Sweet, purple-skinned plums with a juicy, bright yellow flesh.', '{"High in antioxidants", "Good for digestion", "Rich in Vitamin C"}', '{"calories": 46, "protein": 0.7, "carbs": 11, "fiber": 1.4, "vitaminC": 9.5}', '{"Snacking", "Jams", "Desserts"}', '00000000-0000-0000-0000-000000000006', false, true, 35),
('Peach (July Elberta)', 380, 'https://images.unsplash.com/photo-1534353436294-0dbd4bdac845?auto=format&fit=crop&q=80&w=800', 'Fruits', 82, 'Srinagar, JK', 'Summer', true, 'Soft, fuzzy-skinned peaches with an intoxicating aroma and melting sweetness.', '{"Rich in Vitamin C", "Good for skin", "Aids digestion"}', '{"calories": 39, "protein": 0.9, "carbs": 9.5, "fiber": 1.5, "vitaminC": 6.6}', '{"Snacking", "Desserts", "Salads"}', '00000000-0000-0000-0000-000000000006', false, true, 28);

-- Home Stats
INSERT INTO public.home_stats (label, count_text, icon_name, color_class, display_order) VALUES
('Active Orders', '12', 'Package', 'bg-emerald-500', 1),
('Market Sellers', '08', 'MapPin', 'bg-blue-500', 2),
('Reward Points', '450', 'Gift', 'bg-amber-500', 3),
('Flash Deals', '24', 'Zap', 'bg-rose-500', 4);

-- Recipes (Full Seed Data)
INSERT INTO public.recipes (title, cooking_time, difficulty, image_url, hero_image_url, tag, badge_class, description, ingredients, instructions, nutrition) VALUES
('Mango Lassi', '10 min', 'Easy', 'https://images.unsplash.com/photo-1590089404411-968b6b2781b0?auto=format&fit=crop&q=80&w=400', 'https://images.unsplash.com/photo-1590089404411-968b6b2781b0?auto=format&fit=crop&q=80&w=1200', 'Summer', 'text-orange-600 bg-white/90 border-orange-100', 'A cool, creamy, and refreshing traditional Indian beverage made with the season''s sweetest Alphonso mangoes and fresh yogurt.', '{"2 cups ripe mango pulp (preferably Alphonso)", "1.5 cups plain unflavored yogurt (chilled)", "1/2 cup cold milk or water", "2-3 tablespoons honey or sugar", "A pinch of ground cardamom", "Ice cubes"}', '{"Peel and chop the mangoes", "Add mango pulp, yogurt, milk, honey, and cardamom to blender", "Blend on high until smooth", "Serve immediately with ice"}', '{"calories": "280 kcal", "protein": "8g", "fat": "4g", "carbs": "54g"}'),
('Berry Smoothie Bowl', '15 min', 'Easy', 'https://images.unsplash.com/photo-1590301157890-4810ed352733?auto=format&fit=crop&q=80&w=400', 'https://images.unsplash.com/photo-1590301157890-4810ed352733?auto=format&fit=crop&q=80&w=1200', 'Healthy', 'text-rose-600 bg-white/90 border-rose-100', 'A vibrant, antioxidant-packed breakfast bowl topped with crunchy granola, fresh farm strawberries, and chia seeds.', '{"1 cup mixed frozen berries", "1 fresh frozen banana", "1/2 cup almond milk", "1 tbsp chia seeds", "1/4 cup fresh strawberries", "1/4 cup granola", "Honey or agave"}', '{"Blend frozen berries, banana, and milk until thick", "Pour into a bowl", "Top with granola, seeds, and strawberries", "Drizzle with honey and serve"}', '{"calories": "320 kcal", "protein": "6g", "fat": "12g", "carbs": "48g"}'),
('Citrus Summer Salad', '5 min', 'Very Easy', 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=300', 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=1200', 'Detox', 'text-yellow-700 bg-white/90 border-yellow-100', 'A bright, zesty, and hydrating salad featuring locally sourced oranges, grapefruits, and a light mint vinaigrette.', '{"2 large navel oranges", "1 pink grapefruit", "1/2 red onion, sliced", "1/4 cup mint", "2 tbsp olive oil", "1 tbsp honey", "Salt and pepper"}', '{"Peel and slice citrus into rounds", "Scatter onion and mint over citrus", "Whisk oil, honey, and seasoning", "Drizzle dressing over salad"}', '{"calories": "180 kcal", "protein": "2g", "fat": "14g", "carbs": "22g"}'),
('Fresh Apple Pie', '45 min', 'Medium', 'https://images.unsplash.com/photo-1568571780765-9276ac8b75a2?auto=format&fit=crop&q=80&w=300', 'https://images.unsplash.com/photo-1568571780765-9276ac8b75a2?auto=format&fit=crop&q=80&w=1200', 'Dessert', 'text-red-700 bg-white/90 border-red-100', 'A classic, comforting homemade pie featuring crisp, tart mountain apples spiced with cinnamon and nutmeg inside a flaky butter crust.', '{"6 cups crisp apples", "1/2 cup sugar", "1/4 cup brown sugar", "1 tbsp lemon juice", "1 tsp cinnamon", "2 pie crusts", "2 tbsp butter"}', '{"Preheat oven to 425°F", "Toss apples with lemon and sugar mixture", "Place in crust, dot with butter, and cover with second crust", "Bake for 45-50 minutes until golden"}', '{"calories": "450 kcal", "protein": "4g", "fat": "22g", "carbs": "62g"}'),
('Mint Watermelon Cooler', '5 min', 'Very Easy', 'https://images.unsplash.com/photo-1589733955941-5eeaf752f6dd?auto=format&fit=crop&q=80&w=300', 'https://images.unsplash.com/photo-1589733955941-5eeaf752f6dd?auto=format&fit=crop&q=80&w=1200', 'Refresh', 'text-emerald-700 bg-white/90 border-emerald-100', 'The ultimate summer thirst-quencher. Fresh watermelon blended with cooling mint and a squeeze of lime.', '{"4 cups watermelon cubes", "1/4 cup mint", "2 tbsp lime juice", "1 tbsp honey", "1/2 cup sparkling water", "Ice"}', '{"Blend watermelon, mint, lime, and honey until smooth", "Strain if preferred", "Fill glasses with ice", "Top with sparkling water"}', '{"calories": "120 kcal", "protein": "2g", "fat": "0g", "carbs": "32g"}'),
('Spiced Avocado Toast', '8 min', 'Very Easy', 'https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?auto=format&fit=crop&q=80&w=300', 'https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?auto=format&fit=crop&q=80&w=1200', 'Breakfast', 'text-emerald-700 bg-white/90 border-emerald-100', 'Creamy, rich Hass avocados smashed over artisanal sourdough, topped with chili flakes, lemon zest, and microgreens.', '{"1 ripe Hass avocado", "2 slices sourdough", "1 tbsp lemon juice", "1/2 tsp chili flakes", "Microgreens", "Olive oil"}', '{"Toast bread until golden", "Mash avocado with lemon and seasoning", "Spread on toast", "Top with chili and greens"}', '{"calories": "380 kcal", "protein": "8g", "fat": "24g", "carbs": "36g"}'),
('Honey-Glazed Fruit Skewers', '12 min', 'Easy', 'https://images.unsplash.com/photo-1490818387583-1baba5e638af?auto=format&fit=crop&q=80&w=400', 'https://images.unsplash.com/photo-1490818387583-1baba5e638af?auto=format&fit=crop&q=80&w=1200', 'Gourmet', 'text-amber-700 bg-white/90 border-amber-100', 'Beautifully charred seasonal fruits glazed with a warm honey and lime reduction.', '{"2 cups pineapple", "2 peaches", "1 cup strawberries", "1/4 cup honey", "1 tbsp lime", "Bamboo skewers"}', '{"Thread fruit onto skewers", "Brush with honey and lime mixture", "Grill for 2-3 minutes per side", "Drizzle with glaze and serve warm"}', '{"calories": "160 kcal", "protein": "2g", "fat": "1g", "carbs": "40g"}');


INSERT INTO public.browse_page_content (title, subtitle, badge_text) VALUES
('Fruit Collection', 'Discover nature''s finest seasonal treats', 'Live Marketplace');
