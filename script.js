const DATA_URL = "projects.json";
let projects = [];
let showreelUrl = "";
const categories = [
  "Videos",
  "Shorts",
  "Motion & Effect",
  "Design"
];
function youtubeId(url){
  try{
    const u=new URL(url);
    if(u.hostname.includes("drive.google.com")){
      const match=u.pathname.match(/\/file\/d\/([^/]+)/);
      return match ? "drive:"+match[1] : "";
    }
    if(u.hostname.includes("youtu.be")) return u.pathname.slice(1);
    if(u.pathname.includes("/shorts/")) return u.pathname.split("/shorts/")[1].split("/")[0];
    return u.searchParams.get("v") || "";
  }catch(e){return "";}
}
function thumb(id){
  return id.startsWith("drive:")
    ? `https://drive.google.com/thumbnail?id=${id.slice(6)}&sz=w400`
    : `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}
let activeLongFormCategory = "All";
let activeShortsCategory = "All";
const shortsCategories = ["Tech & Talking Head","Real Estate","Gaming","Other Shorts"];
const longFormCategories = [
  "Tech & Talking",
  "Vlog",
  "Faceless Motion",
  "Animation",
  "Podcast",
  "Gaming & Gameplay",
  "AI & Experimental",
  "Other Projects"
];
function renderProjects(){
  const root=document.getElementById("project-sections");
  root.innerHTML="";
  const library=document.createElement("section");
  library.className="work-library section-shell visible";
  library.id="work";
  library.innerHTML='<div class="section-heading"><div><p class="eyebrow">PORTFOLIO / SELECTED WORK</p><h2>MY <span class="outline-word">PROJECTS</span><span class="red-dot">.</span></h2></div><span class="section-count">ALL VIDEOS / ONE PAGE</span></div>';
  categories.forEach((category,sectionIndex)=>{
    const items=projects.filter(p=>p.category===category);
    if(!items.length)return;
    const group=document.createElement("div");
    group.className="work-category"+(category==="Shorts"?" shorts-category":category==="Design"?" design-category":category==="Motion & Effect"?" motion-effect-category":"");
    const heading=document.createElement("div");
    heading.className="work-category-heading";
    const displayCategory=category==="Videos"?"Long-form Videos":category;
    heading.innerHTML='<div><p class="eyebrow">CATEGORY / '+String(sectionIndex+1).padStart(2,"0")+'</p><h3>'+displayCategory+'<span class="red-dot">.</span></h3></div><span class="section-count">'+String(items.length).padStart(2,"0")+(category==="Design"?" DESIGNS":" VIDEOS")+'</span>';
    group.appendChild(heading);

    let visibleItems=items;
    if(category==="Videos" || category==="Shorts"){
      const isShorts=category==="Shorts";
      const filterClass=isShorts?"shorts-filters":"longform-filters";
      const filterState=isShorts?activeShortsCategory:activeLongFormCategory;
      const filterCategories=isShorts?shortsCategories:longFormCategories;
      const fallback=isShorts?"Other Shorts":"Other Projects";
      const filters=document.createElement("div");
      filters.className=filterClass;
      ["All",...filterCategories].forEach(label=>{
        const count=label==="All"?items.length:items.filter(p=>(p.subcategory||fallback)===label).length;
        const button=document.createElement("button");
        button.type="button";
        button.className=(isShorts?"shorts-filter":"longform-filter")+(filterState===label?" active":"");
        button.setAttribute("aria-pressed",String(filterState===label));
        button.innerHTML='<span>'+label+'</span><small>'+count+'</small>';
        button.addEventListener("click",()=>{
          if(isShorts) activeShortsCategory=label;
          else activeLongFormCategory=label;
          renderProjects();
        });
        filters.appendChild(button);
      });
      group.appendChild(filters);
      if(filterState!=="All"){
        visibleItems=items.filter(p=>(p.subcategory||fallback)===filterState);
      }
    }

    const grid=document.createElement("div");
    grid.className="project-grid";
    visibleItems.forEach((p,i)=>{
      const id=youtubeId(p.url);
      const card=document.createElement("button");
      card.className="project-card "+(p.type==="portrait"?"portrait":"");
      card.setAttribute("aria-label","Play "+p.title);
      const cardCategory=(category==="Videos"||category==="Shorts")?(p.subcategory||(category==="Shorts"?"Other Shorts":"Other Projects")):category;
      card.innerHTML='<div class="thumb-wrap"><img loading="lazy" src="'+thumb(id)+'" alt="'+p.title+' thumbnail"><span class="thumb-play"><span>▶</span></span></div><div class="card-meta"><div><div class="card-title">'+p.title+'</div><div class="card-type">'+cardCategory+'</div></div><span class="card-index">'+String(i+1).padStart(2,"0")+'</span></div>';
      card.addEventListener("click",()=>openPlayer(p.url,p.type));
      grid.appendChild(card);
    });
    if(!visibleItems.length){
      const empty=document.createElement("p");
      empty.className="longform-empty";
      empty.textContent="No videos added to this section yet. New work will appear here.";
      group.appendChild(empty);
    }else{
      group.appendChild(grid);
    }
    library.appendChild(group);
  });
  root.appendChild(library);
  observeReveals();
}
const modal=document.getElementById("video-modal"), frame=document.getElementById("modal-frame");
function openPlayer(url,type="landscape"){
  const id=url==="SHOWREEL"?youtubeId(showreelUrl):youtubeId(url);
  if(!id)return;
  frame.className=`modal-frame ${type==="portrait"?"portrait":""}`;
  const playerUrl=id.startsWith("drive:")
    ? `https://drive.google.com/file/d/${id.slice(6)}/preview`
    : `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
  frame.innerHTML=`<iframe src="${playerUrl}" title="DesignYst video player" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
  modal.classList.add("open");modal.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";
}
function closePlayer(){
  modal.classList.remove("open");modal.setAttribute("aria-hidden","true");frame.innerHTML="";document.body.style.overflow="";
}
document.querySelectorAll('[data-play-url="SHOWREEL"]').forEach(el=>el.addEventListener("click",()=>openPlayer("SHOWREEL")));
document.getElementById("modal-close").addEventListener("click",closePlayer);
modal.addEventListener("click",e=>{if(e.target===modal)closePlayer()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closePlayer()});
function observeReveals(){
  const els=document.querySelectorAll(".reveal:not(.visible)");
  if(!("IntersectionObserver" in window)){els.forEach(e=>e.classList.add("visible"));return;}
  const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");io.unobserve(entry.target)}}),{threshold:.08});
  els.forEach(el=>io.observe(el));
}
fetch(DATA_URL+"?v=20261107",{cache:"no-store"}).then(r=>{if(!r.ok)throw new Error("Projects file request failed: "+r.status);return r.json()}).then(data=>{if(!data||!Array.isArray(data.projects))throw new Error("Invalid projects data");projects=data.projects;showreelUrl=data.showreel||"";renderProjects()}).catch(error=>{console.error("DesignYst projects failed to load:",error);document.getElementById("project-sections").innerHTML='<p style="padding:40px;color:#aaa">Projects could not load. Please refresh the page in a moment.</p>'});
observeReveals();


// Lightweight static hero: disable the canvas animation to avoid browser freezes.
(() => {
  const canvas = document.getElementById("smoke-canvas");
  if (canvas) canvas.style.display = "none";
})();
