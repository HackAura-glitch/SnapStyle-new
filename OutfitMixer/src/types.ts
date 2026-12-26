export type Category = "Tops" | "Bottoms" | "Dresses" | "Shoes" | "Bags" | "Accessories" | "Outerwear";
export type Availability = "Available" | "In laundry" | "Unavailable" | "Packed";
export type ProcessingStatus = "uploading" | "pending" | "processing" | "completed" | "failed";

export interface ClothingItem {
  id: string;
  user_id?: string;
  item_name: string;
  primary_category: Category;
  clothing_type: string;
  main_colour: string;
  secondary_colours: string[];
  pattern: string;
  style_tags: string[];
  occasion_tags: string[];
  season_tags: string[];
  original_image_url: string;
  transparent_image_url?: string | null;
  thumbnail_url?: string | null;
  availability_status: Availability;
  is_favourite: boolean;
  notes: string;
  created_at: string;
  processing_status?: ProcessingStatus;
}
export interface Outfit {
  id: string;
  name: string;
  aesthetic: string;
  occasion: string;
  season: string;
  description: string;
  item_ids: string[];
  is_favourite: boolean;
  created_at: string;
}
export type Page = "Home" | "My Wardrobe" | "Discover Aesthetics" | "Outfit Creator" | "Planner" | "Profile";
