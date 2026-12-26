import { useEffect, useState } from "react";
import { X, Trash2, Save, Sparkles } from "lucide-react";
import type { Category, ClothingItem } from "../types";

const categories: Category[] = ["Tops","Bottoms","Dresses","Shoes","Bags","Accessories","Outerwear"];
export default function ItemModal({item,onClose,onSave,onDelete}:{item:ClothingItem|null;onClose:()=>void;onSave:(v:ClothingItem)=>void;onDelete:(id:string)=>void}) {
  const [draft,setDraft] = useState<ClothingItem|null>(item);
  useEffect(()=>setDraft(item),[item]);
  if (!draft) return null;
  const set = (key:keyof ClothingItem,value:unknown)=>setDraft({...draft,[key]:value});
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}>
    <section className="modal">
      <header className="modal-head"><div><span className="eyebrow">WARDROBE ITEM</span><h2>{item?"Edit piece":"Add a piece"}</h2></div><button className="icon-button" onClick={onClose}><X/></button></header>
      <div className="modal-content">
        <div className="modal-photo">{(draft.transparent_image_url||draft.original_image_url)?<img src={draft.transparent_image_url||draft.original_image_url} alt="Clothing preview"/>:<span className="image-placeholder"><Sparkles/>Your image preview</span>}</div>
        <div className="field"><label>Item name</label><input value={draft.item_name} onChange={e=>set("item_name",e.target.value)}/></div>
        <div className="field-row">
          <div className="field"><label>Category</label><select value={draft.primary_category} onChange={e=>set("primary_category",e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></div>
          <div className="field"><label>Clothing type</label><input value={draft.clothing_type} onChange={e=>set("clothing_type",e.target.value)}/></div>
        </div>
        <div className="field-row">
          <div className="field"><label>Main colour</label><input value={draft.main_colour} onChange={e=>set("main_colour",e.target.value)}/></div>
          <div className="field"><label>Pattern</label><select value={draft.pattern} onChange={e=>set("pattern",e.target.value)}>{["Plain","Striped","Checked","Floral","Polka dot","Graphic","Printed","Textured","Other"].map(x=><option key={x}>{x}</option>)}</select></div>
        </div>
        <div className="field"><label>Notes</label><textarea value={draft.notes} onChange={e=>set("notes",e.target.value)} placeholder="Anything you want to remember about this piece…"/></div>
        <div className="field"><label>Availability</label><select value={draft.availability_status} onChange={e=>set("availability_status",e.target.value)}>{["Available","In laundry","Unavailable","Packed"].map(x=><option key={x}>{x}</option>)}</select></div>
      </div>
      <footer className="modal-foot">{item&&<button className="button danger subtle" onClick={()=>{onDelete(draft.id);onClose();}}><Trash2 size={16}/> Delete</button>}<span/><button className="button primary" onClick={()=>{onSave(draft);onClose();}}><Save size={16}/> Save changes</button></footer>
    </section>
  </div>;
}
