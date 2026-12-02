"use strict";
/* ===== 01-core.js — helper dasar, variabel global data, jam layanan, apply(content) ===== */
const $=i=>document.getElementById(i);
const E=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let D,F,AB,UM,OA,JM,OPS,STEPS,FAQ,GUIDE,OPAC_STEPS,RAK,MK,SITE,OPAC_URL,CONTENT,VER=-1;
const HARI=["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
function jamText(){
 const h=[...SITE.hari].sort();
 const urut=h.length>2&&h.every((d,i)=>!i||d===h[i-1]+1);
 return (h.length?urut?HARI[h[0]]+"–"+HARI[h.at(-1)]:h.map(d=>HARI[d]).join(", "):"Tidak ada hari layanan")+", "+SITE.buka.replace(":",".")+"–"+SITE.tutup.replace(":",".")+" WIB";
}
function localize(t,html=true){
 const e=v=>html?E(v):v;
 return String(t)
  .replace(/Senin–Jumat,? (· )?08\.00–16\.00 WIB/g,()=>e(jamText()))
  .replace(/library@um\.ac\.id/g,()=>e(SITE.email))
  .replace(/Jl\. Semarang No\. 5, Malang/g,()=>e(SITE.alamat));
}
function apply(C){
 CONTENT=C;SITE=C.site;OPAC_URL=SITE.opacUrl;
 D={res:C.res,jum:C.jum,fd:{}};
 (C.presets||[]).forEach(p=>(D.fd[p.k]=D.fd[p.k]||{presetQueries:[]}).presetQueries.push(p));
 AB=C.fak.map(f=>f.id);F={};
 C.fak.forEach(f=>{F[f.id]=[f.nama,C.prodi.filter(p=>p.fak===f.id).map(p=>p.nama)];});
 UM=C.res.filter(x=>x.accessType==="UM");
 OA=C.res.filter(x=>x.accessType==="OA");
 JM=C.jum;
 const no=a=>(a||[]).map((x,i)=>[(i+1)+". "+x.judul,x.isi]);
 STEPS=no(C.steps);OPAC_STEPS=no(C.opac);
 OPS=(C.ops||[]).map(o=>[o.nama,o.arti,o.contoh]);
 GUIDE=(C.panduan||[]).map(g=>[g.judul,g.isi,g.tujuan,g.tombol]);
 FAQ=(C.faq||[]).map(f=>[f.tanya,f.jawab.replace(/\{langganan\}/g,UM.length).replace(/\{jurnal\}/g,JM.length)]);
 RAK=C.prodi.map(p=>({k:p.fak,p:p.nama,no:p.rak,lokasi:p.lokasi}));
 MK=(C.mk||[]).map(m=>({id:m.id,k:m.fak,p:m.prodi,nama:m.nama,kataKunci:m.kataKunci||""}));
}
if(typeof DEFAULT!=="undefined")apply(DEFAULT);
