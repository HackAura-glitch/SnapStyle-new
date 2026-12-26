import type { ClothingItem, Outfit } from "../types";

export const demoItems: ClothingItem[] = [
  { id:"demo-1", item_name:"Ivory linen shirt", primary_category:"Tops", clothing_type:"Shirt", main_colour:"Ivory", secondary_colours:[], pattern:"Plain", style_tags:["Minimalist","Classic"], occasion_tags:["Everyday","Smart Casual"], season_tags:["Summer","Spring"], original_image_url:"", availability_status:"Available", is_favourite:true, notes:"", created_at:new Date().toISOString() },
  { id:"demo-2", item_name:"Wide-leg blue jeans", primary_category:"Bottoms", clothing_type:"Jeans", main_colour:"Blue", secondary_colours:[], pattern:"Plain", style_tags:["Casual","Classic"], occasion_tags:["Everyday"], season_tags:["All-season"], original_image_url:"", availability_status:"Available", is_favourite:false, notes:"", created_at:new Date().toISOString() },
  { id:"demo-3", item_name:"Black ballet flats", primary_category:"Shoes", clothing_type:"Flats", main_colour:"Black", secondary_colours:[], pattern:"Plain", style_tags:["Classic","Minimalist"], occasion_tags:["Everyday","Formal"], season_tags:["All-season"], original_image_url:"", availability_status:"Available", is_favourite:false, notes:"", created_at:new Date().toISOString() },
  { id:"demo-4", item_name:"Camel cardigan", primary_category:"Outerwear", clothing_type:"Cardigan", main_colour:"Camel", secondary_colours:[], pattern:"Plain", style_tags:["Old Money","Classic"], occasion_tags:["Everyday","Smart Casual"], season_tags:["Autumn","Winter"], original_image_url:"", availability_status:"Available", is_favourite:false, notes:"", created_at:new Date().toISOString() },
  { id:"demo-5", item_name:"Canvas tote", primary_category:"Bags", clothing_type:"Tote bag", main_colour:"Cream", secondary_colours:[], pattern:"Plain", style_tags:["Casual"], occasion_tags:["Everyday","Travel"], season_tags:["All-season"], original_image_url:"", availability_status:"Available", is_favourite:false, notes:"", created_at:new Date().toISOString() }
];

export const demoOutfits: Outfit[] = [
  { id:"outfit-1", name:"The Everyday Edit", aesthetic:"Minimalist", occasion:"Everyday", season:"All-season", description:"An easy, polished combination built around clean lines and a calm neutral palette.", item_ids:["demo-1","demo-2","demo-3","demo-5"], is_favourite:true, created_at:new Date().toISOString() }
];
