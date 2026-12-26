import type { ClothingItem, Outfit } from "../types";

const neutrals = ["Black","White","Ivory","Cream","Beige","Camel","Brown","Grey","Navy"];
function score(a: ClothingItem, b: ClothingItem) {
  const ca = a.main_colour.toLowerCase(), cb = b.main_colour.toLowerCase();
  if (ca === cb) return 3;
  if (neutrals.includes(a.main_colour) || neutrals.includes(b.main_colour)) return 2;
  if ((ca.includes("blue") && ["white","cream","beige","brown"].some(x=>cb.includes(x))) ||
      (cb.includes("blue") && ["white","cream","beige","brown"].some(x=>ca.includes(x)))) return 2;
  return 1;
}
export function createOutfit(items: ClothingItem[], existing: Outfit[] = []): Outfit | null {
  const available = items.filter(i => i.availability_status === "Available");
  const tops = available.filter(i=>i.primary_category==="Tops");
  const bottoms = available.filter(i=>i.primary_category==="Bottoms");
  const dresses = available.filter(i=>i.primary_category==="Dresses");
  const shoes = available.filter(i=>i.primary_category==="Shoes");
  const bags = available.filter(i=>i.primary_category==="Bags");
  const outerwear = available.filter(i=>i.primary_category==="Outerwear");
  const combos: ClothingItem[][] = [];
  for (const top of tops) for (const bottom of bottoms) for (const shoe of shoes) {
    combos.push([top,bottom,shoe,...(bags.length?[bags[0]]:[]),...(outerwear.length?[outerwear[0]]:[])]);
  }
  for (const dress of dresses) for (const shoe of shoes) combos.push([dress,shoe,...(bags.length?[bags[0]]:[])]);
  const fresh = combos.filter(c=>!existing.some(o=>o.item_ids.length===c.length && o.item_ids.every(id=>c.some(i=>i.id===id))));
  const pool = fresh.length ? fresh : combos;
  if (!pool.length) return null;
  pool.sort((a,b)=>b.reduce((s,i,idx)=>s+(idx?score(a[idx-1],i):0),0)-a.reduce((s,i,idx)=>s+(idx?score(b[idx-1],i):0),0));
  const chosen = pool[0];
  const ids = chosen.map(i=>i.id);
  return { id:crypto.randomUUID(), name:"A fresh combination", aesthetic:"Personal mix", occasion:"Everyday", season:"All-season", description:"A wardrobe-based combination. Try swapping a piece to make it your own.", item_ids:ids, is_favourite:false, created_at:new Date().toISOString() };
}
