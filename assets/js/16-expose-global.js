"use strict";
/* ===== 16-expose-global.js — ekspor MODE / pfMode / $ ke window agar bisa dipakai script lain (chat widget) ===== */
(function(g){
 if(!g)return;
 try{
  Object.defineProperty(g,"MODE",{
   get(){return MODE},
   set(v){MODE=v;try{dispatchEvent(new Event("pfmode"))}catch(e){}},
   configurable:true
  });
 }catch(e){
  g.MODE=MODE;
 }
 g.pfMode=()=>MODE;
 if(typeof g.$==="undefined")g.$=$;
})(typeof window!=="undefined"?window:(typeof globalThis!=="undefined"?globalThis:null));
