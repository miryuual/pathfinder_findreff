"use strict";
/* ===== 11-page-bantuan-cari.js — halaman Tanya Pustakawan (live chat room + FAQ) dan Pencarian global ===== */
/* ---------- Tanya Pustakawan ---------- */
function liveChatHTML(){
 return `<style>
  #main .wa-box{border:1px solid #cbd5e1 !important;border-radius:14px !important;overflow:hidden !important;background:#f8fafc !important;color:#0f172a !important;display:flex !important;flex-direction:column !important;box-shadow:0 4px 18px rgba(15,23,42,.06) !important}
  #main .wa-hd{background:#1e3a8a !important;color:#ffffff !important;padding:12px 16px !important;display:flex !important;align-items:center !important;justify-content:space-between !important;gap:10px !important}
  #main .wa-hd-left{display:flex !important;align-items:center !important;gap:10px !important}
  #main .wa-av{width:38px !important;height:38px !important;border-radius:50% !important;background:#2563eb !important;color:#ffffff !important;display:grid !important;place-items:center !important;font-weight:700 !important;font-size:15px !important;flex:0 0 auto !important}
  #main .wa-title{font-weight:700 !important;font-size:15px !important;line-height:1.25 !important;color:#ffffff !important}
  #main .wa-sub{display:flex !important;align-items:center !important;gap:6px !important;font-size:12px !important;color:#dbeafe !important;margin-top:2px !important}
  #main .wa-sub .od{width:8px !important;height:8px !important;border-radius:50% !important;background:#94a3b8 !important;display:inline-block !important}
  #main .wa-sub .od.on{background:#38bdf8 !important}
  #main .wa-note{font-size:11.5px !important;color:#e2e8f0 !important;text-align:right !important;max-width:190px !important;line-height:1.3 !important}
  #main .wa-msgs{height:340px !important;overflow-y:auto !important;padding:14px 12px !important;display:flex !important;flex-direction:column !important;gap:8px !important;background:#f1f5f9 !important}
  #main .wa-msg{max-width:78% !important;padding:8px 11px 6px !important;border-radius:10px !important;font-size:13.5px !important;line-height:1.45 !important;position:relative !important;box-shadow:0 1px 2px rgba(15,23,42,.06) !important;word-wrap:break-word !important}
  #main .wa-msg.a{align-self:flex-start !important;background:#ffffff !important;color:#0f172a !important;border:1px solid #e2e8f0 !important;border-top-left-radius:2px !important}
  #main .wa-msg.u{align-self:flex-end !important;background:#e2e8f0 !important;color:#0f172a !important;border:1px solid #cbd5e1 !important;border-top-right-radius:2px !important}
  #main .wa-msg.s{align-self:center !important;background:#fef3c7 !important;color:#334155 !important;font-size:12px !important;border-radius:8px !important;max-width:90% !important}
  #main .wa-sender{display:block !important;font-size:11px !important;font-weight:700 !important;color:#1e3a8a !important;margin-bottom:2px !important}
  #main .wa-msg.u .wa-sender{color:#334155 !important}
  #main .wa-text{display:block !important;white-space:pre-wrap !important;color:#0f172a !important}
  #main .wa-time{display:block !important;text-align:right !important;font-size:10.5px !important;color:#64748b !important;margin-top:3px !important}
  #main .wa-ft{background:#f8fafc !important;padding:8px 10px !important;border-top:1px solid #e2e8f0 !important}
  #main .wa-form{display:flex !important;align-items:center !important;gap:8px !important;margin:0 !important}
  #main .wa-form .in{flex:1 !important;border-radius:22px !important;background:#ffffff !important;color:#0f172a !important;border:1px solid #cbd5e1 !important;padding:10px 14px !important}
  #main .wa-send{border-radius:50% !important;width:40px !important;height:40px !important;padding:0 !important;display:grid !important;place-items:center !important;background:#1e3a8a !important;border:1px solid #1e3a8a !important;color:#ffffff !important;flex:0 0 auto !important}
  #main .wa-actions{display:flex !important;justify-content:flex-end !important;gap:8px !important;margin-top:6px !important}
 </style>
 <div class="fm wa-box">
  <div id="lstat" class="wa-hd">
   <div class="wa-hd-left">
    <div class="wa-av">P</div>
    <div>
     <div class="wa-title">Tanya Pustakawan</div>
     <div class="wa-sub"><span id="lod" class="od on"></span><span id="lstatt">Memuat status pustakawan…</span></div>
    </div>
   </div>
   <div id="lnote" class="wa-note"></div>
  </div>
  <div id="lsetup" hidden></div>
  <form id="lform" class="stack" hidden></form>
  <div id="lroom">
   <div id="lmsgs" class="wa-msgs"></div>
   <p id="lerr" class="err" role="alert" style="margin:0;padding:0 12px 4px;background:#f1f5f9;"></p>
   <div class="wa-ft">
    <form id="lsf" class="wa-form">
     <input class="in" id="ltx" type="text" placeholder="Ketik pesan" aria-label="Ketik pesan ke pustakawan" autocomplete="off">
     <button type="submit" class="btn wa-send" id="lsend" aria-label="Kirim pesan">➤</button>
    </form>
    <div class="wa-actions">
     <button type="button" class="btn sm danger" id="lend">Akhiri percakapan</button>
     <button type="button" class="btn sm" id="lnew" hidden>Mulai chat baru</button>
    </div>
   </div>
  </div>
 </div>`;
}
const formInfo='<div class="info"><h2>Tanya pustakawan (live chat)</h2><p>Kirim pertanyaan langsung ke pustakawan referensi untuk penelusuran literatur, cek ketersediaan koleksi, atau kendala akses. Layanan buka Senin–Jumat, 08.00–16.00 WIB.</p><p>Email: <b>library@um.ac.id</b></p></div>';

(function initBantuanChatFallback(){
 if(typeof document==="undefined"||window.__pfBantuanChatBound)return;
 window.__pfBantuanChatBound=true;
 const SHARED_KEY="pf_shared_live_chats_v1";
 const SES_KEY="pfLive";

 function getUserName(){
  try{
   if(typeof st!=="undefined"&&st){
    const n=st.userName||st.nama||st.name||(st.user&&(st.user.name||st.user.nama));
    if(typeof n==="string"&&n.trim())return n.trim();
   }
  }catch(e){}
  return "Pemustaka";
 }

 function readShared(){
  try{
   const r=localStorage.getItem(SHARED_KEY);
   const p=r?JSON.parse(r):[];
   return Array.isArray(p)?p:[];
  }catch(e){return []}
 }

 function writeShared(list){
  try{localStorage.setItem(SHARED_KEY,JSON.stringify(list))}catch(e){}
 }

 function ensureSes(){
  let s=null;
  try{s=JSON.parse(localStorage.getItem(SES_KEY)||"null")}catch(e){}
  const uname=getUserName();
  if(!s||!s.id){
   s={id:"ses_"+Date.now()+"_"+Math.random().toString(36).slice(2,6),key:"",name:uname,contact:"",prodi:"",admin:0,shown:0};
   try{localStorage.setItem(SES_KEY,JSON.stringify(s))}catch(e){}
  }
  const list=readShared();
  if(!list.some(x=>String(x.id)===String(s.id))){
   list.unshift({
    id:String(s.id),
    key:s.key||"",
    name:s.name||uname,
    contact:s.contact||"",
    prodi:s.prodi||"",
    state:"menunggu",
    done:false,
    unread:0,
    updatedAt:Date.now(),
    messages:[{id:"m_w_"+Date.now(),from:"admin",name:"Pustakawan",text:"Halo "+uname+", silakan tulis pertanyaan Anda.",at:Date.now()}]
   });
   writeShared(list);
  }
  return s;
 }

 function renderFallbackRoom(){
  const lmsgs=document.getElementById("lmsgs");
  const lstatt=document.getElementById("lstatt");
  const lnote=document.getElementById("lnote");
  if(!lmsgs)return;
  const s=ensureSes();
  const uname=getUserName();
  if(lstatt)lstatt.textContent="Pustakawan online · "+uname;
  if(lnote)lnote.textContent="Layanan Senin–Jumat, 08.00–16.00 WIB.";
  const chat=readShared().find(x=>String(x.id)===String(s.id));
  const msgs=(chat&&Array.isArray(chat.messages))?chat.messages:[];
  lmsgs.innerHTML=msgs.map(m=>{
   const role=m.from==="user"?"u":(m.from==="admin"?"a":"s");
   const who=m.from==="admin"?((m.name||"Pustakawan")+" · Pustakawan"):(m.name||uname);
   const timeStr=new Date(m.at||Date.now()).toLocaleTimeString("id-ID",{timeZone:"Asia/Jakarta",hour:"2-digit",minute:"2-digit"});
   const safeText=String(m.text||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
   const safeWho=String(who).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
   return `<div class="wa-msg ${role}"><span class="wa-sender">${safeWho}</span><span class="wa-text">${safeText}</span><span class="wa-time">${timeStr}</span></div>`;
  }).join("");
  lmsgs.scrollTop=lmsgs.scrollHeight;
 }

 document.addEventListener("submit",e=>{
  if(!e.target||e.target.id!=="lsf")return;
  if(e.target.dataset.pfHandled==="1")return;
  e.preventDefault();
  const ltx=document.getElementById("ltx");
  const text=ltx?ltx.value.trim():"";
  if(!text)return;
  const s=ensureSes();
  const uname=getUserName();
  const list=readShared();
  const idx=list.findIndex(x=>String(x.id)===String(s.id));
  const msg={id:"m_"+Date.now()+"_"+Math.random().toString(36).slice(2,6),from:"user",name:uname,text,at:Date.now()};
  if(idx>=0){
   list[idx].messages=Array.isArray(list[idx].messages)?[...list[idx].messages,msg]:[msg];
   list[idx].last=text;
   list[idx].updatedAt=msg.at;
   list[idx].unread=Number(list[idx].unread||0)+1;
   if(!list[idx].state)list[idx].state="menunggu";
   writeShared(list);
  }
  if(ltx)ltx.value="";
  renderFallbackRoom();
  setTimeout(()=>window.dispatchEvent(new Event("pfmode")),0);
 },true);

 setInterval(()=>{
  if(document.getElementById("lmsgs"))renderFallbackRoom();
 },1500);
})();

P.bantuan=function(){
 setTimeout(()=>window.dispatchEvent(new Event("pfmode")),0);
 return wrap(
  head("Tanya Pustakawan","Live chat langsung dengan pustakawan referensi dan tanya jawab.")+
  `<div class="two">${formInfo}${liveChatHTML()}</div><h2>Tanya jawab</h2><div class="stack">${FAQ.map(faqItem).join("")||'<p class="mut">Tidak ada hasil.</p>'}</div>`
 );
};
P.cari=function(){
 const q=st.q.global||"",c=st.sel.cat||"";
 const all=[];const add=(cat,s,html)=>{if(q&&match(q,...s))all.push({cat,html})};
 RAK.forEach(x=>add("Nomor rak",[x.p,F[x.k][0],x.k,x.no,"opac katalog buku rak"],()=>rakCard(x)));
 MK.forEach(x=>add("Mata kuliah",[x.nama,x.kataKunci,x.p,F[x.k][0],x.k,"mata kuliah mk"],()=>`<div class="card"><div><span class="tag or">${E(x.k)}</span><span class="tag">${E(x.p)}</span></div><h3>${E(x.nama)}</h3>${x.kataKunci?`<p class="d">Kata kunci: ${E(x.kataKunci)}</p>`:""}</div>`));
 D.res.forEach(x=>add("Database",resText(x),()=>resCard(x)));
 JM.forEach(x=>add("Jurnal UM",resText(x),()=>resCard(x)));
 AB.forEach(k=>F[k][1].forEach(p=>add("Prodi",[p,F[k][0],k],()=>prodiCard(p,k))));
 presets().forEach(p=>add("Rumus",[p.title,p.label,p.query],()=>presetCard(p)));
 OPS.forEach(o=>add("Panduan",o,()=>opCard(o)));
 STEPS.forEach(s=>add("Panduan",s,()=>info(...s,"Cara akses")));
 FAQ.forEach(f=>add("Panduan",f,()=>info(...f,"Tanya jawab")));
 const cats=["Nomor rak","Mata kuliah","Database","Jurnal UM","Prodi","Rumus","Panduan"];
 return wrap(
  head("Pencarian",q?`Hasil untuk “${E(q)}”`:"Ketik kata kunci untuk mencari di seluruh situs.")+
  search("global","Cari database, jurnal, prodi, mata kuliah, panduan…")+boolHint+errLine(q)+
  `<div class="tabs">${["",...cats].map(k=>`<button type="button" class="tab" aria-selected="${k===c}" data-cat="${k}">${k||"Semua"} (${k?all.filter(a=>a.cat===k).length:all.length})</button>`).join("")}</div>`+
  listing("l-cari",all.filter(a=>!c||a.cat===c),a=>a.html())
 );
};