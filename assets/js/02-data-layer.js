"use strict";
/* ===== 02-data-layer.js — koneksi data: server PHP / mode demo, api(), connect(), sync() ===== */
/* ---------- sambungan data: server PHP, mode demo, atau belum tersambung ---------- */
let MODE="none",memDB=null;
const store6={
 get(k){try{return localStorage.getItem(k)}catch(e){return null}},
 set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}},
 del(k){try{localStorage.removeItem(k)}catch(e){}}
};
let adm=null;try{adm=JSON.parse(sessionStorage.getItem("pfAdmin")||"null")}catch(e){}
function setAdmin(a){
 adm=a;
 try{a?sessionStorage.setItem("pfAdmin",JSON.stringify(a)):sessionStorage.removeItem("pfAdmin")}catch(e){}
}
const rand=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>b.toString(16).padStart(2,"0")).join("");
function demoCall(path,body,key){
 let db;try{db=JSON.parse(store6.get("pfDemoDB"))}catch(e){}
 db=db||memDB||{closed:false};
 const seen=+store6.get("pfDemoSeen")||0;
 if(adm&&path.startsWith("admin/"))store6.set("pfDemoSeen",Date.now());
 let code=200,out={ok:true};
 if(typeof pfCore==="function"){
  [code,out]=pfCore(db,{method:body?"POST":"GET",path,body,key,admin:adm?adm.name:null},{
   defaults:typeof DEFAULT!=="undefined"?DEFAULT:CONTENT,
   now:Date.now(),rand,same:(a,b)=>a===b,
   force:store6.get("pfDemoForce")==="1",
   adminOnline:Date.now()-seen<15000
  });
 }else{
  db.chats=db.chats||{};
  db.forms=db.forms||[];
  const isClosed=!!db.closed||store6.get("pfDemoForce")==="1";
  const adminOn=(Date.now()-seen<15000)||!!adm;
  if(path==="status"){
   out={app:"pathfinder",mode:"demo",open:!isClosed,closedByAdmin:!!db.closed,adminOnline:adminOn,testMode:store6.get("pfDemoForce")==="1",ver:VER};
  }else if(path==="content"){
   out={ver:VER||1,content:typeof DEFAULT!=="undefined"?DEFAULT:CONTENT};
  }else if(path==="chat"&&body){
   const cid="chat_"+rand(4),ckey=rand(8),now=Date.now();
   const m=[];
   if(body.text)m.push({from:"user",name:body.name||"Pemustaka",text:body.text,at:now});
   db.chats[cid]={id:cid,key:ckey,name:body.name||"Pemustaka",contact:body.contact||"",prodi:body.prodi||"",state:"menunggu",unread:body.text?1:0,updated:now,done:false,offline:isClosed,messages:m};
   out={id:cid,key:ckey,open:!isClosed,closedByAdmin:!!db.closed,adminOnline:adminOn,done:false,messages:m};
  }else if(/^chat\/([^/]+)$/.test(path)){
   const cid=path.split("/")[1],c=db.chats[cid];
   if(!c){code=404;out={error:"Sesi chat tidak ditemukan."};}
   else out={id:c.id,name:c.name,prodi:c.prodi,contact:c.contact,state:c.state,done:!!c.done,offline:!!c.offline,open:!isClosed,closedByAdmin:!!db.closed,adminOnline:adminOn,messages:c.messages||[]};
  }else if(/^chat\/([^/]+)\/msg$/.test(path)&&body){
   const cid=path.split("/")[1],c=db.chats[cid];
   if(!c){code=404;out={error:"Sesi chat tidak ditemukan."};}
   else{
    const now=Date.now();
    c.messages=c.messages||[];
    c.messages.push({from:"user",name:c.name||"Pemustaka",text:body.text||"",at:now});
    c.updated=now;c.unread=(c.unread||0)+1;if(!c.done)c.state="menunggu";
    out={ok:true,messages:c.messages};
   }
  }else if(/^chat\/([^/]+)\/end$/.test(path)){
   const cid=path.split("/")[1],c=db.chats[cid];
   if(!c){code=404;out={error:"Sesi chat tidak ditemukan."};}
   else{c.done=true;c.state="selesai";c.updated=Date.now();out={ok:true};}
  }else if(path==="konsultasi"&&body){
   db.forms.unshift({id:"f_"+rand(4),...body,at:Date.now()});
   out={ok:true};
  }else if(path==="admin/login"){
   out={name:(body&&body.username)||"Pustakawan",role:"pustakawan",token:"demo"};
  }else if(path==="admin/overview"){
   const list=Object.values(db.chats);
   out={waiting:list.filter(x=>x.state==="menunggu").length,unread:list.reduce((a,x)=>a+(x.unread||0),0),forms:db.forms.length};
  }else if(path==="admin/chats"){
   const list=Object.values(db.chats).map(c=>({
    id:c.id,name:c.name,prodi:c.prodi,contact:c.contact,state:c.state,unread:c.unread||0,updated:c.updated,done:!!c.done,offline:!!c.offline,
    last:(c.messages&&c.messages.length)?c.messages.at(-1).text:""
   }));
   out={chats:list};
  }else if(/^admin\/chats\/([^/]+)$/.test(path)){
   const cid=path.split("/")[2],c=db.chats[cid];
   if(!c){code=404;out={error:"Chat tidak ditemukan."};}
   else{c.unread=0;if(c.state==="menunggu"&&!c.done)c.state="aktif";out={...c};}
  }else if(/^admin\/chats\/([^/]+)\/msg$/.test(path)&&body){
   const cid=path.split("/")[2],c=db.chats[cid];
   if(!c){code=404;out={error:"Chat tidak ditemukan."};}
   else{
    const now=Date.now();
    c.messages=c.messages||[];
    c.messages.push({from:"admin",name:(adm&&adm.name)||"Pustakawan",text:body.text||"",at:now});
    c.updated=now;c.state="aktif";c.unread=0;
    out={ok:true};
   }
  }else if(/^admin\/chats\/([^/]+)\/end$/.test(path)){
   const cid=path.split("/")[2],c=db.chats[cid];
   if(!c){code=404;out={error:"Chat tidak ditemukan."};}
   else{c.done=true;c.state="selesai";c.unread=0;c.updated=Date.now();out={ok:true};}
  }else if(/^admin\/chats\/([^/]+)\/delete$/.test(path)){
   const cid=path.split("/")[2];
   delete db.chats[cid];
   out={ok:true};
  }else if(path==="admin/forms"){
   out={forms:db.forms};
  }else if(/^admin\/forms\/([^/]+)\/delete$/.test(path)){
   const fid=path.split("/")[2];
   db.forms=db.forms.filter(f=>f.id!==fid);
   out={ok:true};
  }
 }
 if(code<400&&(body||/^admin\/chats\//.test(path))){
  memDB=db;
  if(!store6.set("pfDemoDB",JSON.stringify(db))&&body)console.warn("Penyimpanan browser tidak tersedia");
 }
 if(code>=400)throw Object.assign(new Error(out.error),{code});
 return JSON.parse(JSON.stringify(out));
}
async function api(path,body,key){
 if(MODE==="demo")return demoCall(path,body,key);
 if(MODE!=="server")throw Object.assign(new Error("Belum tersambung ke server."),{noServer:true});
 const headers={};
 if(body)headers["Content-Type"]="application/json";
 if(key)headers["x-key"]=key;
 if(adm&&path.startsWith("admin/"))headers.Authorization="Bearer "+adm.token;
 let r,j;
 try{
  r=await fetch("api.php?p="+encodeURIComponent(path),{method:body?"POST":"GET",headers,body:body?JSON.stringify(body):undefined});
  j=await r.json();
 }catch(e){
  throw Object.assign(new Error("Server tidak dapat dihubungi."),{noServer:true});
 }
 if(!r.ok){
  if(r.status===401&&adm&&path.startsWith("admin/")&&path!=="admin/login"){setAdmin(null);setTimeout(()=>view(),0)}
  throw Object.assign(new Error(j.error),{code:r.status});
 }
 return j;
}
async function connect(){
 if(/^https?:$/.test(location.protocol)){
  try{const j=await(await fetch("api.php?p=status")).json();if(j.app==="pathfinder")MODE="server"}catch(e){}
 }
 if(MODE!=="server"){
  if(adm&&adm.token!=="demo")setAdmin(null);
  MODE="demo";
  store6.set("pfDemoOn","1");
 }
}
const rakOf=(k,p)=>(RAK||[]).find(r=>r.k===k&&r.p===p);
const mkOf=(k,p)=>(MK||[]).filter(m=>m.k===k&&m.p===p);
async function sync(){
 if(MODE==="none")return false;
 try{
  const s=await api("status");
  if(s.ver===VER)return false;
  const c=await api("content");
  VER=c.ver;apply(c.content);
  if(cur!=="ALL"&&!F[cur]){cur="ALL";PR=""}
  if(st.w.prodi&&!rakOf(st.w.fac,st.w.prodi)){
   st.w.prodi="";st.w.mk="";st.w.step=Math.min(st.w.step,2);
  }
  if(st.w.mk&&!mkOf(st.w.fac,st.w.prodi).some(m=>m.nama===st.w.mk)){
   st.w.mk="";st.w.step=Math.min(st.w.step,3);
  }
  return true;
 }catch(e){return false}
}
function startDemo(){store6.set("pfDemoOn","1");MODE="demo";VER=-1;sync().then(()=>{view();dispatchEvent(new Event("pfmode"))})}
function stopDemo(){
 if(!confirm("Keluar dari mode demo? Data demo di browser ini akan dihapus."))return;
 ["pfDemoOn","pfDemoDB","pfDemoForce","pfDemoSeen","pfLive"].forEach(store6.del);
 setAdmin(null);location.hash="#/beranda";location.reload();
}
