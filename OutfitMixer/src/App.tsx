import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Home, Shirt, WandSparkles, CalendarDays, UserRound, Plus, Search, SlidersHorizontal, LayoutGrid, Images, Heart, Sparkles, ArrowUpRight, CloudSun, Plane, WashingMachine, Bookmark, Menu, X, LogOut, CloudUpload, RefreshCw } from "lucide-react";
import type { ClothingItem, Outfit, Page, Category } from "./types";
import { demoItems, demoOutfits } from "./lib/demoData";
import { createOutfit } from "./lib/outfitEngine";
import { supabase, isSupabaseConfigured } from "./lib/supabase";
import ItemCard from "./components/ItemCard";
import ItemModal from "./components/ItemModal";
import UploadModal from "./components/UploadModal";

const nav: {label:Page;icon:typeof Home}[] = [
  {label:"Home",icon:Home},{label:"My Wardrobe",icon:Shirt},{label:"Discover Aesthetics",icon:WandSparkles},
  {label:"Outfit Creator",icon:Images},{label:"Planner",icon:CalendarDays},{label:"Profile",icon:UserRound}
];
const categories = ["Everything","Tops","Bottoms","Dresses","Shoes","Bags","Accessories","Outerwear"];
const aesthetics = ["Minimalist","Old Money","Streetwear","Vintage","Academia","Cottagecore","Sporty","Casual Chic","Preppy","Bohemian","Monochrome","Y2K-inspired","Elegant","Classic","Smart Casual"];

export default function App(){
  const [page,setPage]=useState<Page>("Home");
  const [items,setItems]=useState<ClothingItem[]>([]);
  const [outfits,setOutfits]=useState<Outfit[]>(demoOutfits);
  const [selected,setSelected]=useState<ClothingItem|null>(null);
  const [uploadOpen,setUploadOpen]=useState(false);
  const [search,setSearch]=useState("");
  const [category,setCategory]=useState("Everything");
  const [view,setView]=useState<"grid"|"collage">("grid");
  const [filterFav,setFilterFav]=useState(false);
  const [mobileOpen,setMobileOpen]=useState(false);
  const [notice,setNotice]=useState("");
  const [session,setSession]=useState<any>(null);
  const [authMode,setAuthMode]=useState<"login"|"signup">("login");
  const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
  const [authBusy,setAuthBusy]=useState(false);
  const [authError,setAuthError]=useState("");

  useEffect(()=>{
    if(!supabase){setItems(demoItems);return;}
    supabase.auth.getSession().then(({data})=>setSession(data.session));
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,s)=>setSession(s));
    return ()=>subscription.unsubscribe();
  },[]);
  useEffect(()=>{
    async function load(){
      if(!supabase||!session?.user)return;
      const {data,error}=await supabase.from("clothing_items").select("*").order("created_at",{ascending:false});
      if(error){setNotice(error.message);return;}
      const mapped=(data||[]).map((r:any)=>({...r,original_image_url:r.original_image_url||"",transparent_image_url:r.transparent_image_url||null}));
      setItems(mapped);
      const {data:os}=await supabase.from("outfits").select("*, outfit_items(clothing_item_id)");
      if(os)setOutfits(os.map((o:any)=>({...o,item_ids:(o.outfit_items||[]).map((x:any)=>x.clothing_item_id)})));
    }
    load();
  },[session]);

  const filtered=useMemo(()=>items.filter(i=>{
    const q=search.toLowerCase();
    const matches=[i.item_name,i.primary_category,i.clothing_type,i.main_colour,i.pattern,...i.style_tags,...i.occasion_tags,...i.season_tags].join(" ").toLowerCase().includes(q);
    return matches&&(category==="Everything"||i.primary_category===category)&&(!filterFav||i.is_favourite);
  }),[items,search,category,filterFav]);
  const notify=(s:string)=>{setNotice(s);window.setTimeout(()=>setNotice(""),4500);};

  async function addItem(item:ClothingItem,file:File){
    if(supabase&&session?.user){
      const ext=file.name.split(".").pop()||"jpg", path=`${session.user.id}/${item.id}/original.${ext}`;
      const {error:upErr}=await supabase.storage.from("wardrobe-images").upload(path,file,{upsert:true,contentType:file.type});
      if(upErr)throw upErr;
      const {data:urlData}=supabase.storage.from("wardrobe-images").getPublicUrl(path);
      const payload={user_id:session.user.id,item_name:item.item_name,primary_category:item.primary_category,clothing_type:"",main_colour:"",secondary_colours:[],pattern:"Plain",style_tags:[],occasion_tags:[],season_tags:[],original_image_path:path,original_image_url:urlData.publicUrl,availability_status:"Available",is_favourite:false,notes:"",processing_status:"pending"};
      const {data,error}=await supabase.from("clothing_items").insert(payload).select().single();
      if(error)throw error;
      setItems(prev=>[ {...item,...data,original_image_url:urlData.publicUrl},...prev ]);
      notify("Photo saved. Add its details by opening the item.");
    }else{
      const localUrl=URL.createObjectURL(file);
      setItems(prev=>[{...item,original_image_url:localUrl},...prev]);
      notify("Added to this browser preview. Connect Supabase to save your wardrobe between devices.");
    }
  }
  async function saveItem(item:ClothingItem){
    setItems(prev=>prev.map(i=>i.id===item.id?item:i));
    if(supabase&&session?.user&&!item.id.startsWith("demo-")){
      const {error}=await supabase.from("clothing_items").update({item_name:item.item_name,primary_category:item.primary_category,clothing_type:item.clothing_type,main_colour:item.main_colour,pattern:item.pattern,availability_status:item.availability_status,is_favourite:item.is_favourite,notes:item.notes}).eq("id",item.id);
      if(error)notify(error.message);
    }
    notify("Wardrobe item updated.");
  }
  async function deleteItem(id:string){
    setItems(prev=>prev.filter(i=>i.id!==id));
    if(supabase&&session?.user){const {error}=await supabase.from("clothing_items").delete().eq("id",id);if(error)notify(error.message);}
    setOutfits(prev=>prev.map(o=>({...o,item_ids:o.item_ids.filter(x=>x!==id)})));
    notify("Item removed from your wardrobe.");
  }
  async function toggleFavourite(item:ClothingItem){
    const updated={...item,is_favourite:!item.is_favourite};setItems(prev=>prev.map(i=>i.id===item.id?updated:i));
    if(supabase&&session?.user)await supabase.from("clothing_items").update({is_favourite:updated.is_favourite}).eq("id",item.id);
  }
  async function authSubmit(e:React.FormEvent){
    e.preventDefault();if(!supabase)return;setAuthBusy(true);setAuthError("");
    const result=authMode==="signup"?await supabase.auth.signUp({email,password}):await supabase.auth.signInWithPassword({email,password});
    if(result.error)setAuthError(result.error.message);else if(authMode==="signup"&&!result.data.session)setAuthError("Check your email to confirm your account.");
    setAuthBusy(false);
  }
  async function saveOutfit(outfit:Outfit){
    setOutfits(prev=>[outfit,...prev]);
    if(supabase&&session?.user){
      const {data,error}=await supabase.from("outfits").insert({user_id:session.user.id,name:outfit.name,aesthetic:outfit.aesthetic,occasion:outfit.occasion,season:outfit.season,description:outfit.description,is_favourite:outfit.is_favourite}).select().single();
      if(error){notify(error.message);return;}
      const rows=outfit.item_ids.map((id,index)=>({outfit_id:data.id,clothing_item_id:id,position:index,category_role:items.find(i=>i.id===id)?.primary_category||"Other"}));
      if(rows.length)await supabase.from("outfit_items").insert(rows);
    }
    notify("Outfit saved.");
  }
  function generate(){
    const next=createOutfit(items,outfits);
    if(!next){notify("Add at least a top, bottom and shoes (or a dress and shoes) to create an outfit.");return;}
    setCurrentOutfit(next);
  }
  const [currentOutfit,setCurrentOutfit]=useState<Outfit|null>(null);

  if(isSupabaseConfigured&&!session){
    return <main className="auth-screen"><div className="auth-card"><div className="brand-mark">OM</div><span className="eyebrow">YOUR PERSONAL STYLE STUDIO</span><h1>Outfit<span>Mixer</span></h1><p>Step into a wardrobe that feels entirely yours.</p>
      <form onSubmit={authSubmit}><div className="field"><label>Email address</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></div><div className="field"><label>Password</label><input type="password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/></div>{authError&&<p className="error-text">{authError}</p>}<button className="button primary full" disabled={authBusy}>{authBusy?"Please wait…":authMode==="login"?"Log in":"Create account"}</button></form>
      <button className="text-button" onClick={()=>setAuthMode(authMode==="login"?"signup":"login")}>{authMode==="login"?"New here? Create an account":"Already have an account? Log in"}</button>
      <small className="hint">Your wardrobe is private to your account. Never share your password or API keys.</small></div></main>;
  }

  const pageTitle=page==="My Wardrobe"?"A wardrobe, well considered":page==="Discover Aesthetics"?"Find your fashion language":page==="Outfit Creator"?"Compose something lovely":page==="Planner"?"A little plan for every day":page==="Profile"?"Your style, your space":"Good things to wear";
  const pageSubtitle=page==="My Wardrobe"?"Every piece you own, all in one place.":page==="Discover Aesthetics"?"Explore combinations hiding in the pieces you already own.":page==="Outfit Creator"?"Mix, match and make the most of what you have.":page==="Planner"?"Give future-you one less thing to think about.":page==="Profile"?"Your personal style studio.":"A fresh perspective on the clothes you already love.";
  const visibleOutfits=outfits.filter(o=>o.item_ids.every(id=>items.some(i=>i.id===id)));
  const renderOutfit=(o:Outfit)=><article className="outfit-card" key={o.id}><div className="outfit-images">{o.item_ids.map(id=>items.find(i=>i.id===id)).filter(Boolean).slice(0,5).map(i=><div className="outfit-piece" key={i!.id}>{(i!.transparent_image_url||i!.original_image_url)?<img src={i!.transparent_image_url||i!.original_image_url} alt={i!.item_name}/>:<span>{i!.item_name}</span>}</div>)}</div><div className="outfit-info"><span className="eyebrow">{o.aesthetic} · {o.occasion}</span><h3>{o.name}</h3><p>{o.description}</p><button className="text-button" onClick={()=>setCurrentOutfit(o)}>View outfit <ArrowUpRight size={14}/></button></div></article>;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen?"mobile-open":""}`}><div className="brand"><div className="brand-mark">OM</div><div><strong>outfitmixer</strong><small>YOUR PERSONAL STYLE STUDIO</small></div><button className="icon-button mobile-close" onClick={()=>setMobileOpen(false)}><X/></button></div>
      <div className="side-label">YOUR SPACE</div><nav>{nav.map(n=><button key={n.label} className={`nav-link ${page===n.label?"active":""}`} onClick={()=>{setPage(n.label);setMobileOpen(false);}}><n.icon size={18}/>{n.label}{n.label==="My Wardrobe"&&<span className="nav-count">{items.length}</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="side-note"><Sparkles size={17}/><p>Style isn't about more. It's about seeing what you already have in a new way.</p></div>{session&&<button className="nav-link" onClick={()=>supabase?.auth.signOut()}><LogOut size={17}/> Log out</button>}<small>OUTFITMIXER · 2026</small></div>
    </aside>
    <main className="main-area"><header className="topbar"><button className="icon-button mobile-menu" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="breadcrumb">YOUR SPACE <span>/</span> {page.toUpperCase()}</div><div className="top-actions"><span className="status-dot"/><span>{session?.user?.email||"Preview mode"}</span><button className="avatar" onClick={()=>setPage("Profile")}>M</button></div></header>
      <div className="content-wrap">
        <section className="page-intro"><div><span className="eyebrow">THE OUTFITMIXER EDIT</span><h1>{pageTitle}</h1><p>{pageSubtitle}</p></div>{page==="My Wardrobe"&&<button className="button primary" onClick={()=>setUploadOpen(true)}><Plus size={17}/> Add clothing</button>}</section>
        {!isSupabaseConfigured&&<div className="demo-banner"><CloudUpload size={17}/><span><strong>Preview mode.</strong> Changes stay in this browser session. Connect Supabase to enable accounts and persistent cloud storage.</span></div>}
        {notice&&<div className="toast">{notice}</div>}

        {page==="Home"&&<><section className="hero-panel"><div className="hero-copy"><span className="eyebrow">A MORE THOUGHTFUL WARDROBE</span><h2>Wear what you have.<br/><em>See it differently.</em></h2><p>Your clothes, brought together in one considered space. Discover new combinations without buying something new.</p><button className="button dark" onClick={()=>setPage("My Wardrobe")}>Explore my wardrobe <ArrowUpRight size={16}/></button></div><div className="hero-art"><div className="hero-circle"/><div className="hero-sticker">THE<br/>DAILY<br/>EDIT</div><div className="hero-caption">A STUDY IN PERSONAL STYLE · NO. 01</div></div></section>
          <div className="section-heading"><div><span className="eyebrow">A QUICK LOOK</span><h2>Your wardrobe at a glance</h2></div><button className="text-button" onClick={()=>setPage("My Wardrobe")}>View all <ArrowUpRight size={14}/></button></div>
          <div className="stat-grid"><div className="stat-card"><span>PIECES IN YOUR WARDROBE</span><strong>{items.length}</strong><small>and countless ways to wear them</small></div><div className="stat-card"><span>FAVOURITES</span><strong>{items.filter(i=>i.is_favourite).length}</strong><small>the pieces you reach for most</small></div><div className="stat-card"><span>SAVED OUTFITS</span><strong>{visibleOutfits.length}</strong><small>combinations worth keeping</small></div></div>
          <div className="section-heading"><div><span className="eyebrow">FROM YOUR CLOSET</span><h2>Recently added pieces</h2></div><button className="text-button" onClick={()=>setPage("My Wardrobe")}>Open wardrobe <ArrowUpRight size={14}/></button></div><div className="item-grid compact">{items.slice(0,4).map(i=><ItemCard key={i.id} item={i} onClick={()=>setSelected(i)} onFavourite={()=>toggleFavourite(i)}/>)}</div>
        </>}

        {page==="My Wardrobe"&&<><div className="wardrobe-toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search pieces, colours, styles…"/></div><button className={`button ${filterFav?"primary":"secondary"}`} onClick={()=>setFilterFav(!filterFav)}><Heart size={16}/> Favourites</button><div className="view-switch"><button className={view==="grid"?"selected":""} onClick={()=>setView("grid")} aria-label="Grid view"><LayoutGrid size={17}/></button><button className={view==="collage"?"selected":""} onClick={()=>setView("collage")} aria-label="Collage view"><Images size={17}/></button></div></div>
          <div className="category-row">{categories.map(c=><button key={c} className={`chip ${category===c?"active":""}`} onClick={()=>setCategory(c)}>{c}</button>)}</div>
          <div className="results-line"><span>{filtered.length} {filtered.length===1?"piece":"pieces"} {filterFav?"· favourites":""}</span><button className="text-button" onClick={()=>{setSearch("");setCategory("Everything");setFilterFav(false);}}>Reset filters <RefreshCw size={13}/></button></div>
          {filtered.length?<div className={`item-grid ${view==="collage"?"collage-grid":""}`}>{filtered.map(i=><ItemCard key={i.id} item={i} onClick={()=>setSelected(i)} onFavourite={()=>toggleFavourite(i)}/>)}</div>:<div className="empty-state"><Shirt size={30}/><h3>No pieces found</h3><p>Try a different search or add something to your wardrobe.</p><button className="button primary" onClick={()=>setUploadOpen(true)}><Plus size={16}/> Add your first piece</button></div>}
        </>}

        {page==="Discover Aesthetics"&&<><div className="aesthetic-grid">{aesthetics.map((a,i)=><button className={`aesthetic-tile tile-${i%6}`} key={a} onClick={()=>{const match=outfits.find(o=>o.aesthetic===a);if(match)setCurrentOutfit(match);else{const generated=createOutfit(items,outfits);if(generated){generated.aesthetic=a;generated.name=`The ${a} edit`;setCurrentOutfit(generated);}else notify("Add more wardrobe pieces to discover outfit combinations.");}}}><span className="eyebrow">STYLE STUDY {String(i+1).padStart(2,"0")}</span><strong>{a}</strong><span>Explore the edit <ArrowUpRight size={14}/></span></button>)}</div>
          <div className="section-heading"><div><span className="eyebrow">SAVED COMBINATIONS</span><h2>Your style discoveries</h2></div></div>{visibleOutfits.length?<div className="outfit-grid">{visibleOutfits.map(renderOutfit)}</div>:<div className="empty-state"><Sparkles/><h3>Your next favourite outfit is waiting</h3><p>Create a combination from your wardrobe to start your collection.</p><button className="button primary" onClick={()=>setPage("Outfit Creator")}>Create an outfit</button></div>}
        </>}

        {page==="Outfit Creator"&&<><section className="creator-panel"><div><span className="eyebrow">A LITTLE EXPERIMENT</span><h2>What if you wore it<br/><em>a different way?</em></h2><p>Let your existing pieces do the interesting work.</p><button className="button dark" onClick={generate}><WandSparkles size={17}/> Surprise me</button></div><div className="creator-decoration"><span>01</span><Images size={75}/><small>THE ART OF MIXING</small></div></section>
          {currentOutfit&&<div className="generated-panel"><div className="section-heading"><div><span className="eyebrow">YOUR NEW COMBINATION</span><h2>{currentOutfit.name}</h2></div><button className="button primary" onClick={()=>saveOutfit(currentOutfit)}><Bookmark size={16}/> Save outfit</button></div><div className="generated-pieces">{currentOutfit.item_ids.map(id=>items.find(i=>i.id===id)).filter(Boolean).map(i=><div className="generated-piece" key={i!.id}>{(i!.transparent_image_url||i!.original_image_url)?<img src={i!.transparent_image_url||i!.original_image_url} alt={i!.item_name}/>:<span>{i!.item_name}</span>}<small>{i!.item_name}</small></div>)}</div><p>{currentOutfit.description}</p><button className="text-button" onClick={generate}><RefreshCw size={14}/> Try another combination</button></div>}
          <div className="section-heading"><div><span className="eyebrow">YOUR SAVED EDITS</span><h2>Outfits to come back to</h2></div></div>{visibleOutfits.length?<div className="outfit-grid">{visibleOutfits.map(renderOutfit)}</div>:<p className="muted">Your saved outfits will appear here.</p>}
        </>}

        {page==="Planner"&&<><div className="planner-intro"><CalendarDays size={28}/><div><h2>Plan a week that feels like you.</h2><p>Choose an outfit for each day. Your plans are kept locally in this first build; cloud syncing is part of the next planner integration step.</p></div></div><div className="week-grid">{["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].map((d,i)=><div className="day-card" key={d}><span className="eyebrow">DAY 0{i+1}</span><h3>{d}</h3><select defaultValue="" onChange={e=>{const o=outfits.find(x=>x.id===e.target.value);if(o)notify(`${o.name} selected for ${d}.`);}}><option value="">Choose an outfit…</option>{outfits.map(o=><option value={o.id} key={o.id}>{o.name}</option>)}</select></div>)}</div><div className="coming-grid"><div><CloudSun/><strong>Weather-aware suggestions</strong><small>Connect a weather provider to tailor your daily edits.</small></div><div><Plane/><strong>Travel packing</strong><small>Build a packing list from your own wardrobe.</small></div><div><WashingMachine/><strong>Laundry-aware outfits</strong><small>Keep unavailable pieces out of your suggestions.</small></div></div></>}

        {page==="Profile"&&<><div className="profile-panel"><div className="profile-avatar">M</div><div><span className="eyebrow">YOUR ACCOUNT</span><h2>{session?.user?.email||"Preview wardrobe"}</h2><p>{session?"Your private wardrobe is connected to Supabase.":"Connect Supabase to create a private account and sync your wardrobe."}</p></div></div><div className="section-heading"><div><span className="eyebrow">STYLE PREFERENCES</span><h2>Your personal edit</h2></div></div><div className="preferences-panel"><p>Choose the aesthetics you enjoy exploring. These preferences will guide future outfit recommendations.</p><div className="category-row">{aesthetics.slice(0,10).map(a=><button className="chip" key={a} onClick={e=>e.currentTarget.classList.toggle("active")}>{a}</button>)}</div></div><div className="section-heading"><div><span className="eyebrow">YOUR DATA</span><h2>Privacy & storage</h2></div></div><div className="preferences-panel"><p>OutfitMixer uses Supabase for account and wardrobe storage when configured. Your API keys belong in server-side environment secrets, never in frontend code.</p>{session&&<button className="button secondary" onClick={()=>supabase?.auth.signOut()}><LogOut size={16}/> Log out</button>}</div></>}
      </div>
      <footer className="main-footer"><span>OUTFITMIXER</span><span>YOUR WARDROBE. YOUR STYLE. ENDLESS COMBINATIONS.</span></footer>
    </main>
    {selected&&<ItemModal item={selected} onClose={()=>setSelected(null)} onSave={saveItem} onDelete={deleteItem}/>}
    {uploadOpen&&<UploadModal onClose={()=>setUploadOpen(false)} onAdd={addItem}/>}
    {currentOutfit&&page!=="Outfit Creator"&&<div className="floating-outfit"><button className="icon-button" onClick={()=>setCurrentOutfit(null)}><X size={16}/></button><strong>{currentOutfit.name}</strong><span>{currentOutfit.item_ids.length} pieces</span><button className="text-button" onClick={()=>{setPage("Outfit Creator");}}>Open <ArrowUpRight size={13}/></button></div>}
  </div>;
}
