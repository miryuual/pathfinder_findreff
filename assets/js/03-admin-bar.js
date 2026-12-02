"use strict";
/* ===== 03-admin-bar.js — state panel admin (A6), bar demo & bar notifikasi admin ===== */
/* ---------- bar status mode & notifikasi admin ---------- */
const A6={sec:"ringkasan",col:"res",q:"",n:30,edit:null,msg:"",filter:"semua",chat:"",over:null};
function demoBar(){
 const b=$("demobar");if(!b)return;
 b.hidden=true;
 b.innerHTML="";
}
function adminBar(){
 const b=$("abar");if(!b)return;
 if(!adm||MODE==="none"){b.hidden=true;return}
 const o=A6.over||{},w=o.waiting||0,u=o.unread||0,fm=o.forms||0;
 b.hidden=false;
 b.innerHTML=`<span>Pustakawan: <b>${E(adm.name)}</b>${MODE==="demo"?" (demo)":""}</span><a href="#/admin/chat">Chat menunggu: <b>${w}</b> · Belum dibaca: <b>${u}</b></a><a href="#/admin/konsultasi">Konsultasi: <b>${fm}</b></a>`;
}
