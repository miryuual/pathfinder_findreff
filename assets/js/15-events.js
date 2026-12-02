"use strict";
/* ===== 15-events.js — semua event listener global (click, input, change, submit, hashchange, DOMContentLoaded) ===== */
/* ---------- Event Listeners ---------- */
document.addEventListener("click",e=>{
 const t=s=>e.target.closest(s);
 let b;
 if(t("#mb"))return menu(!$("menu").classList.contains("open"));
 menu(false);
 const w=st.w;
 if(t("[data-start]")){e.preventDefault();st.w={step:1,fac:"",prodi:"",mk:"",k:["","",""],formula:"",tab:"opac",checks:{}};st.q.wp="";st.q.wmk="";go("#/penelusuran")}
 else if(b=t("[data-wgo]"))wstep(+b.dataset.wgo);
 else if(b=t("[data-wfac]")){
  if(w.fac!==b.dataset.wfac){w.fac=b.dataset.wfac;w.prodi="";w.mk="";w.k=["","",""];w.formula="";w.checks={};st.q.wp="";st.q.wmk=""}
  cur=w.fac;PR=w.prodi;wstep(2);
 }else if(b=t("[data-wprodi]")){
  if(w.prodi!==b.dataset.wprodi){w.prodi=b.dataset.wprodi;w.mk="";st.q.wmk=""}
  cur=w.fac;PR=w.prodi;wstep(3);
 }else if(b=t("[data-wmk]")){
  w.mk=b.dataset.wmk;
  const kw=b.dataset.wkw||"";
  if(kw&&!w.k[0].trim()){w.k[0]=kw;w.formula=wformula()}
  wstep(4);
 }else if(b=t("[data-wex]")){w.formula=D.fd[w.fac].presetQueries[+b.dataset.wex].query;w.k=["","",""];keep(view);$("wf").scrollIntoView({block:"center"})}
 else if(b=t("[data-wtab]")){w.tab=b.dataset.wtab;st.pg["l-w"]=0;keep(view)}
 else if(t("[data-copy]")){
  (async()=>{let m;try{await navigator.clipboard.writeText(w.formula);m="Rumus disalin."}catch(x){m="Pilih teks rumus lalu salin secara manual."}if($("cmsg"))$("cmsg").textContent=m})();
 }else if(b=t("[data-fac]"))setFac(b.dataset.fac);
 else if(b=t("[data-prodi]")){cur=b.dataset.k;PR=b.dataset.prodi;st.pg={};st.q={};st.sel={};go("#/koleksi/langganan")}
 else if(b=t("[data-clearprodi]")){PR="";st.pg={}}
 else if(b=t("[data-salin]")){
  const k=b.dataset.salin;
  (async()=>{try{await navigator.clipboard.writeText(k);b.textContent="✓ Tersalin: "+k}catch(x){b.textContent="Kata kunci: "+k}})();
 }else if(b=t("[data-kelas]")){
  st.sel.rakf="";const c=b.dataset.kelas[0];st.q.rak=c+"*";st.pg["l-rak"]=0;
  keep(view);document.querySelector('[data-s="rak"]').scrollIntoView({block:"center"});
 }else if(b=t("[data-use]")){st.formula=b.dataset.use;st.groups=[{text:""},{text:""}];st.exclude="";st.pg["l-bool"]=0;go("#/boolean")}
 else if(t("#addg")){st.groups.push({text:""});keep(view);$("g"+(st.groups.length-1)).focus()}
 else if(b=t("[data-del]")){st.groups.splice(+b.dataset.del,1);st.formula=built();keep(view)}
 else if(t("#reset")){st.groups=[{text:""},{text:""}];st.exclude="";st.formula="";keep(view)}
 else if(b=t("[data-ins]")){
  const a=$("formula"),v=b.dataset.ins,s=a.selectionStart,z=a.selectionEnd,sel=a.value.slice(s,z);
  const pair=v==="()"||v==='""',ins=pair?v[0]+sel+v[1]:v;
  a.value=a.value.slice(0,s)+ins+a.value.slice(z);a.focus();
  const c=s+(pair&&!sel?1:ins.length);a.setSelectionRange(c,c);
  st.formula=a.value;bq();
 }else if(t("#copy")){
  (async()=>{let m;try{await navigator.clipboard.writeText(st.formula);m="Rumus disalin."}catch(x){$("formula").select();m="Teks rumus sudah dipilih, salin secara manual."}if($("bmsg"))$("bmsg").textContent=m})();
 }else if(b=t("[data-cat]")){st.sel.cat=b.dataset.cat;st.pg["l-cari"]=0;keep(view)}
 else if(t("#ksend")){
  const f=st.form,m=$("kmsg");
  if(MODE==="none"){
   pocForms.unshift({id:"f_"+Date.now().toString(36),nama:f.nm||"Pemustaka",fakultas:f.fk||"",kontak:f.ct||"",jenis:f.jn||"Konsultasi literatur",isi:f.ds||"",at:Date.now()});
   st.form={};keep(view);
   $("kmsg").textContent="✓ Tersimpan di antrean POC Pustakawan.";$("kmsg").className="okm";
  }else{
   $("ksend").disabled=true;
   (async()=>{
    try{
     await api("konsultasi",{nama:f.nm,fakultas:f.fk,kontak:f.ct,jenis:f.jn||"Konsultasi literatur",isi:f.ds});
     st.form={};keep(view);
     $("kmsg").textContent=MODE==="demo"?"✓ Tersimpan di kotak konsultasi demo.":"✓ Terkirim ke kotak konsultasi pustakawan.";
     $("kmsg").className="okm";
    }catch(x){$("kmsg").textContent=x.message;$("kmsg").className="err";$("ksend").disabled=false}
   })();
  }
 }else if(b=t("[data-more]")){st.pg[b.dataset.more]=+b.dataset.n;if(b.dataset.more==="l-bool")bq();else keep(view)}
 else if(t("#alogout")){
  (async()=>{try{if(MODE==="server")await api("admin/logout",{})}catch(x){}setAdmin(null);go("#/beranda")})();
 }else if(t("#dstart")){startDemo()}
 else if(t("#dexit")){stopDemo()}
 else if(t("#dforce")){
  const next=store6.get("pfDemoForce")==="1"?"0":"1";
  store6.set("pfDemoForce",next);demoBar();
 }else if(t("#chatbtn")){
  e.preventDefault();
  const cp=$("cp");
  if(cp){
   const willOpen=!!cp.hidden;
   cp.hidden=!willOpen;
   const botp=$("botp"),livep=$("livep");
   if(botp)botp.hidden=!willOpen;
   if(livep)livep.hidden=true;
   renderFab();
   if(willOpen&&typeof window.drawBot==="function"){
    try{window.drawBot()}catch(err){}
   }
  }else if(location.hash!=="#/bantuan"){
   go("#/bantuan");
  }
 }else if(t("[data-chat]")){
  e.preventDefault();
  if(location.hash!=="#/bantuan"){
   go("#/bantuan");
  }
 }else if(t("#cx")){
  const cp=$("cp");
  if(cp){cp.hidden=true;renderFab()}
  const cmEl=$("cm");
  if(cmEl)cmEl.innerHTML="";
 }
});
document.addEventListener("input",e=>{
 const d=e.target.dataset,id=e.target.id;
 if(d.s){st.q[d.s]=e.target.value;st.pg={};refresh(`[data-s="${d.s}"]`)}
 else if(d.wk!==undefined){st.w.k[+d.wk]=e.target.value;st.w.formula=wformula();if($("wf"))$("wf").value=st.w.formula;wcheck()}
 else if(id==="wf"){st.w.formula=e.target.value;wcheck()}
 else if(d.g!==undefined||id==="excl"){
  if(id==="excl")st.exclude=e.target.value;else st.groups[+d.g].text=e.target.value;
  st.formula=built();if($("formula"))$("formula").value=st.formula;st.pg["l-bool"]=0;bq();
 }else if(id==="formula"){st.formula=e.target.value;st.pg["l-bool"]=0;bq()}
 else if(d.f!==undefined){st.form[d.f]=e.target.value;mail()}
});
document.addEventListener("change",e=>{
 if(e.target.dataset.sel){st.sel[e.target.dataset.sel]=e.target.value;st.pg={};keep(view)}
 else if(e.target.dataset.chk!==undefined){
  const i=e.target.dataset.chk;st.w.checks[i]=e.target.checked;
  keep(view);document.querySelector(`[data-chk="${i}"]`).focus({preventScroll:true});
 }
});
document.addEventListener("submit",e=>{
 if(e.target.id==="gf"||e.target.matches("[data-global]")){
  e.preventDefault();
  const v=e.target.querySelector("input").value.trim();
  if(!v)return;
  st.q.global=v;st.sel.cat="";st.pg["l-cari"]=0;go("#/cari");
 }
});
addEventListener("hashchange",async()=>{
 menu(false);view();scrollTo(0,0);
 if(page!=="admin"&&await sync()&&page!=="admin")view();
});
addEventListener("DOMContentLoaded",()=>{
 view();
 connect().then(sync).then(()=>{
  view();
  if(typeof adminTick==="function")adminTick();
  dispatchEvent(new Event("pfmode"));
 });
});
