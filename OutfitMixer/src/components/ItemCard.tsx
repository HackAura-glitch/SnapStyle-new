import { Heart, Image as ImageIcon } from "lucide-react";
import type { ClothingItem } from "../types";

export default function ItemCard({item,onClick,onFavourite}:{item:ClothingItem;onClick:()=>void;onFavourite:()=>void}) {
  const image = item.transparent_image_url || item.thumbnail_url || item.original_image_url;
  return <article className="item-card">
    <button className="item-image" onClick={onClick} aria-label={`Open ${item.item_name}`}>
      {image ? <img src={image} alt={item.item_name} loading="lazy" onError={e=>{(e.currentTarget as HTMLImageElement).style.display="none";}}/> : <span className="image-placeholder"><ImageIcon size={28}/><small>Photo preview</small></span>}
      <span className="item-category">{item.primary_category}</span>
    </button>
    <div className="item-meta"><div><strong>{item.item_name}</strong><small>{item.main_colour} · {item.clothing_type}</small></div>
      <button className={`icon-button ${item.is_favourite?"is-fav":""}`} onClick={onFavourite} aria-label="Toggle favourite"><Heart size={17} fill={item.is_favourite?"currentColor":"none"}/></button>
    </div>
  </article>;
}
