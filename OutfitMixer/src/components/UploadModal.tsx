import { useRef, useState } from "react";
import { Camera, ImagePlus, X, UploadCloud } from "lucide-react";
import type { ClothingItem, Category } from "../types";

export default function UploadModal({onClose,onAdd}:{onClose:()=>void;onAdd:(item:ClothingItem,file:File)=>Promise<void>}) {
  const input = useRef<HTMLInputElement>(null);
  const [file,setFile] = useState<File|null>(null);
  const [name,setName] = useState("");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const preview = file ? URL.createObjectURL(file) : "";
  async function submit() {
    if(!file) return;
    if(file.size>12*1024*1024){setError("Please choose an image smaller than 12 MB.");return;}
    setBusy(true);setError("");
    const item:ClothingItem = {
      id:crypto.randomUUID(),item_name:name.trim()||file.name.replace(/\.[^.]+$/,""),
      primary_category:"Tops" as Category,clothing_type:"",main_colour:"",secondary_colours:[],pattern:"Plain",
      style_tags:[],occasion_tags:[],season_tags:[],original_image_url:preview,availability_status:"Available",
      is_favourite:false,notes:"",created_at:new Date().toISOString(),processing_status:"pending"
    };
    try{await onAdd(item,file);onClose();}catch(e){setError(e instanceof Error?e.message:"Upload failed.");}finally{setBusy(false);}
  }
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget&&!busy)onClose();}}>
    <section className="modal upload-modal">
      <header className="modal-head"><div><span className="eyebrow">MAKE IT YOURS</span><h2>Add to your wardrobe</h2></div><button className="icon-button" onClick={onClose} disabled={busy}><X/></button></header>
      <div className="modal-content">
        <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" capture="environment" hidden onChange={e=>setFile(e.target.files?.[0]||null)}/>
        <button className={`upload-drop ${file?"has-file":""}`} onClick={()=>input.current?.click()}>
          {file?<img src={preview} alt="Selected clothing"/>:<><UploadCloud size={32}/><strong>Choose a clothing photo</strong><span>JPG, PNG or WebP · up to 12 MB</span></>}
        </button>
        <div className="upload-actions"><button className="button secondary" onClick={()=>input.current?.click()}><ImagePlus size={16}/> Browse photos</button><button className="button secondary" onClick={()=>{if(input.current){input.current.setAttribute("capture","environment");input.current.click();}}}><Camera size={16}/> Use camera</button></div>
        <div className="field"><label>Give it a name (optional)</label><input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. My favourite denim jacket"/></div>
        {error&&<p className="error-text">{error}</p>}
        <p className="hint">Your original photo is kept. Background removal and AI tagging can be connected after you add your service credentials.</p>
      </div>
      <footer className="modal-foot"><span/><button className="button primary" disabled={!file||busy} onClick={submit}>{busy?"Adding…":"Add to wardrobe"}</button></footer>
    </section>
  </div>;
}
