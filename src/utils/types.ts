export interface User {
  id: string;
  username: string;
  email: string;
  phone: string;
  role: 'customer' | 'vendor';
  location?: string;
  profilePic?: string | null;
  shopName?: string | null;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  freshness: number;
  origin: string;
  harvestDate: string;
  description: string;
  healthBenefits: string[];
  nutritionalValues: {
    calories: number;
    protein: number;
    carbs: number;
    fiber: number;
    vitaminC: number;
  };
  usageIdeas: string[];
  vendorId: string;
  season: 'Spring' | 'Summer' | 'Autumn' | 'Winter' | 'All Year';
  inSeason: boolean;
  stock: number;
  is_active?: boolean;
  is_hot?: boolean;
  created_at?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered';
  orderDate: string;
  deliveryDate?: string;
}

export interface Nutrition {
  calories: string;
  protein: string;
  fat: string;
  carbs: string;
}

export interface Recipe {
  id: string;
  title: string;
  cooking_time: string;
  difficulty: string;
  image_url: string;
  hero_image_url: string;
  tag: string;
  badge_class: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  nutrition: Nutrition;
}

export interface Vendor {
  id: string;
  name: string;
  location: string;
  specialty: string;
  rating: number;
  profile_image_url: string;
  hero_image_url: string;
  badge: string;
  story: string;
}