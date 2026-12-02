"use strict";
/* ===== 06-layout-router.js — FAB chat, router (view), navigasi, footer/kontak, menu mobile ===== */
/* ---------- FAB & Panel Chat (#chatbtn & #cp dari index.html) ---------- */
function ensureFab(){
 ["pf-fab","pf-fab-box","pf-fab-style","reopenWidgetBtn","findbotWidget","pf-findbot-modern-style"].forEach(id=>{
  const n=$(id);if(n)n.remove();
 });
}
function renderFab(){
 const cp=$("cp");
 const fab=$("chatbtn");
 if(!fab)return;
 if(!cp){fab.hidden=false;return}
 fab.hidden=!cp.hidden;
}
function pfVisibleMenu(){
 if(typeof MENU==="undefined"||!Array.isArray(MENU))return[];
 return MENU.filter(item=>{
  if(!Array.isArray(item))return false;
  const key=String(item[0]||"").trim().toLowerCase();
  const label=String(item[1]||"").trim().toLowerCase();
  return key!=="panduan"&&label!=="panduan & akses"&&label!=="panduan";
 });
}
const PF_ADMIN_HEADER_NAV=[
 ["admin/chat","Live chat"],
 ["admin/koleksi","Koleksi & jurnal"],
 ["admin/prodi","Prodi & MK"],
 ["admin/panduan","Panduan & akses"],
 ["admin/pengaturan","Pengaturan"]
];
let __pfAdminMenuSyncing = false;

function pfCurrentHashParts(){
 const clean=(location.hash||"").replace(/^#\/?/,"").split("?")[0];
 const parts=clean.split("/").filter(Boolean);
 const p=(parts[0]||"").toLowerCase();
 const s=(parts[1]||"").toLowerCase();
 return {p,s};
}

function pfBindMenuLinks(menuEl){
 if(!menuEl||menuEl.dataset.pfClickDelegated==="1")return;
 menuEl.dataset.pfClickDelegated="1";
 menuEl.addEventListener("click", ev=>{
  const a=ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
  if(!a||!menuEl.contains(a))return;
  const href=a.getAttribute("href")||"";
  if(!href.startsWith("#/"))return;
  ev.preventDefault();
  if($("menu")&&$("menu").classList.contains("open")&&typeof menu==="function"){
   menu(false);
  }
  const targetHash=href;
  if(location.hash!==targetHash){
   location.hash=targetHash;
  }
  if(typeof view==="function"){
   view();
  }
  scrollTo(0,0);
 });
}

function pfRenderHeaderMenu(p, s){
 const menuEl=$("menu");
 if(!menuEl||__pfAdminMenuSyncing)return;
 __pfAdminMenuSyncing=true;
 try{
  const isAdm=p==="admin"||document.body.classList.contains("adm")||/^#\/?admin(\/|$)/i.test(location.hash||"");
  if(isAdm){
   const sub=String(s||"").trim().toLowerCase();
   const activeRoute=(!sub||sub==="ringkasan")?"admin/chat":"admin/"+sub;
   const desiredHtml=PF_ADMIN_HEADER_NAV.map(([route,lbl])=>{
    const href="#/"+route;
    const active=route===activeRoute;
    return `<a href="${href}" data-adm-nav="1"${active?' aria-current="page"':""}>${lbl}</a>`;
   }).join("");
   if(menuEl.innerHTML!==desiredHtml){
    menuEl.innerHTML=desiredHtml;
   }
   pfBindMenuLinks(menuEl);
   return;
  }
  const items=pfVisibleMenu();
  const desiredUserHtml=items.map(([k,l])=>`<a href="#/${k}"${k===p?' aria-current="page"':""}>${l}</a>`).join("");
  if(menuEl.innerHTML!==desiredUserHtml){
   menuEl.innerHTML=desiredUserHtml;
  }
  pfBindMenuLinks(menuEl);
 }finally{
  __pfAdminMenuSyncing=false;
 }
}

function pfKeepAdminHeaderAlive(){
 if(typeof document==="undefined"||__pfAdminMenuSyncing)return;
 const menuEl=$("menu");
 if(!menuEl)return;
 const {p,s}=pfCurrentHashParts();
 const isAdm=p==="admin"||document.body.classList.contains("adm");
 if(!isAdm)return;
 const links=Array.from(menuEl.querySelectorAll("a"));
 const hasAll=PF_ADMIN_HEADER_NAV.every(([route])=>links.some(a=>a.getAttribute("href")==="#/"+route));
 if(links.length!==PF_ADMIN_HEADER_NAV.length||!hasAll){
  pfRenderHeaderMenu("admin",s);
 }
}

const P={};
let page="";
let __pfViewing=false;

function view(){
 if(__pfViewing)return;
 __pfViewing=true;
 try{
  ensureFab();
  let {p,s}=pfCurrentHashParts();
  if(!p)p="beranda";
  if(p==="strategi"||p==="akses"||p==="panduan")p="koleksi";
  if(p!=="admin"&&!P[p])p="beranda";
  page=p;

  const isAdmin=p==="admin";
  document.body.classList.toggle("adm",isAdmin);
  if($("alogout"))$("alogout").hidden=!(isAdmin&&typeof adm!=="undefined"&&adm);
  if($("povlink")){
   $("povlink").textContent=isAdmin?"👁 Tampilan pengguna":"🔐 Admin";
   $("povlink").href=isAdmin?"#/beranda":"#/admin";
  }

  if(typeof demoBar==="function")demoBar();
  if(typeof adminBar==="function")adminBar();

  if(isAdmin){
   if(typeof adminView==="function")adminView(s);
   renderSite();
   pfRenderHeaderMenu("admin",s);
   return;
  }

  if($("main")&&typeof P[p]==="function"){
   $("main").innerHTML=typeof localize==="function"?localize(P[p](s)):P[p](s);
  }
  renderSite();
  pfRenderHeaderMenu(p,s);

  if($("formula")&&typeof bq==="function")bq();
  if($("wf")&&typeof wcheck==="function")wcheck();
  if($("ml")&&typeof mail==="function")mail();
  if(p!=="cari"&&$("gq"))$("gq").value="";
  if(p==="bantuan"){
   setTimeout(()=>window.dispatchEvent(new Event("pfmode")),0);
  }
 }finally{
  __pfViewing=false;
 }
}

function go(h){
 if(location.hash===h){
  view();
  scrollTo(0,0);
 }else{
  location.hash=h;
 }
}

function keep(fn){const y=scrollY;fn();scrollTo(0,y)}

function refresh(sel){
 const a=document.activeElement,pos=a&&a.selectionStart;
 keep(view);
 const e=document.querySelector(sel);
 if(e){e.focus({preventScroll:true});if(pos!=null)try{e.setSelectionRange(pos,pos)}catch(x){}}
}

function renderSite(){
 if($("fkontak")&&typeof SITE!=="undefined"&&typeof jamText==="function"){
  $("fkontak").innerHTML=`<h3>Kontak</h3><p>${E(SITE.alamat)}</p><a href="mailto:${E(SITE.email)}">${E(SITE.email)}</a><p>${E(jamText())}</p>`;
 }
 if(typeof SITE!=="undefined"){
  document.querySelectorAll("[data-mail]").forEach(a=>{a.href="mailto:"+SITE.email});
  document.querySelectorAll("[data-email]").forEach(a=>{a.textContent=SITE.email});
 }
 renderFab();
}

function menu(o){
 if($("menu"))$("menu").classList.toggle("open",!!o);
 if($("mb"))$("mb").setAttribute("aria-expanded",String(!!o));
}

if(typeof addEventListener==="function"){
 addEventListener("hashchange",()=>{
  if($("menu")&&$("menu").classList.contains("open"))menu(false);
  view();
 });
 setInterval(pfKeepAdminHeaderAlive,1000);
}