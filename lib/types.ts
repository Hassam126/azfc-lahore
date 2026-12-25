export type Branch = {
  id: number;
  name: string;
  address: string;
  phone_primary: string;
  phone_secondary?: string | null;
};

export type MenuItem = {
  id: number;
  category: string;
  name: string;
  description: string | null;
  prices: Record<string, number>;
  is_available: boolean | null;
  // Neeche ke columns migration 001 se aate hain; purane DB mein na hon to undefined rahenge.
  image_url?: string | null;
  is_popular?: boolean;
  sort_order?: number;
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  sort_order: number;
  is_active: boolean;
};

export type CartItem = {
  key: string;
  name: string;
  size: string;
  price: number;
  qty: number;
};

export type ShopSettings = {
  restaurant_name: string;
  tagline: string;
  contact_phone: string;
  min_order: number;
  delivery_time: string;
  is_accepting_orders: boolean;
};
