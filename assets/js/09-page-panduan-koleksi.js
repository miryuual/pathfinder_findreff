"use strict";
/* ===== 09-page-panduan-koleksi.js — halaman Fakultas, Koleksi, OPAC & nomor rak ===== */
function setFac(k){cur=k;PR="";st.pg={};st.q.prodi="";if(page==="fakultas")keep(view);else go("#/fakultas")}
P.fakultas=function(){
 const q=st.q.prodi||"";const src=(q||cur==="ALL")?AB:[cur];
 let items=src.flatMap(k=>F[k][1].filter(p=>match(q,p,F[k][0],k)).map(p=>({p,k})));
 if(!q&&cur==="ALL")items=AB.map(k=>({k}));
 return wrap(
  head("Fakultas & Prodi","Pilih fakultas, lalu klik program studi untuk membuka koleksinya.")+
  `<div class="tabs">${["ALL",...AB].map(k=>`<button type="button" class="tab" aria-selected="${k===cur}" data-fac="${k}">${k==="ALL"?"Semua":k}</button>`).join("")}</div>
 ${search("prodi","Cari program studi atau fakultas…")}
 <div class="ban"><b>${E(facName(cur))}</b><a class="btn f sm" href="#/koleksi/langganan" data-clearprodi>Lihat koleksi →</a></div>
 ${listing("l-prodi",items,i=>i.p?prodiCard(i.p,i.k):facCard(i.k),"",100)}`
 );
};
function koleksiSidebarHTML(sub){
 const jenisKoleksi=[
  ["langganan","Langganan UM"],
  ["terbitan","Terbitan UM"],
  ["terbuka","Open Access"],
  ["opac","Buku (OPAC & Rak)"]
 ];
 return `
  <aside class="kol-side" aria-label="Jenis Koleksi">
   <div class="kol-side-box">
    <h3>Jenis Koleksi</h3>
    <div class="kol-side-nav">
     ${jenisKoleksi.map(([k,l])=>`<a class="kol-side-link${k===sub?" is-active":""}" href="#/koleksi/${k}" aria-current="${k===sub?"page":"false"}"><b>${l}</b></a>`).join("")}
    </div>
   </div>
  </aside>
 `;
}
P.koleksi=function(sub){
 sub=["langganan","terbitan","terbuka","opac"].includes(sub)?sub:"langganan";
 cur="ALL";
 PR="";
 const tabsHtml="";
 const aksesEresourcesHtml=`<div class="kol-akses-box"><h2>Cara akses e-resources UM</h2>${cards(STEPS.map(s=>info(...s)))}</div>`;
 const sidebarHtml=koleksiSidebarHTML(sub);
 if(sub==="opac"){
  const items=RAK;
  const mainContent=`
   <div class="kol-main">
    ${opacBox()}
    <h2>Cara mencari buku sampai ke rak</h2>${cards(OPAC_STEPS.map(x=>info(...x)))}
    <h2>Nomor rak per program studi</h2>${rakNote}
    <p id="cmsg" class="hint" aria-live="polite"></p>
    ${listing("l-rak",items,rakCard)}
    <h2>10 kelas utama DDC</h2><div class="rak">${DDC_UTAMA.map(d=>`<button type="button" data-kelas="${d[0]}"><b>${d[0]}</b>${d[1]}</button>`).join("")}</div>
   </div>
  `;
  return wrap(
   head("Koleksi — Katalog OPAC & Nomor Rak","Manfaatkan koleksi buku cetak dan acuan rak di Perpustakaan UM.")+
   tabsHtml+
   `<div class="kol-layout">${sidebarHtml}${mainContent}</div>`
  );
 }
 const base=sub==="terbitan"?JM.filter(inJ):(sub==="langganan"?UM:OA).filter(inF);
 const key="k-"+sub;
 const note={langganan:"Akses lewat Wi-Fi UM, atau dari luar kampus lewat lib.um.ac.id dengan SSO UM.",terbitan:"Jurnal ilmiah yang diterbitkan unit di Universitas Negeri Malang.",terbuka:"Portal Open Access di luar langganan UM."}[sub];
 const mainContent=`
  <div class="kol-main">
   ${listing("l-"+key,base,resCard)}
  </div>
 `;
 return wrap(
  head("Koleksi Referensi",`${note} Klik kartu untuk membuka laman resminya.`)+
  aksesEresourcesHtml+
  `<div class="kol-layout">${sidebarHtml}${mainContent}</div>`
 );
};
P.panduan=function(){return P.koleksi("langganan")};
const DDC_UTAMA=[["000","Komputer, informasi, karya umum"],["100","Filsafat dan psikologi"],["200","Agama"],["300","Ilmu sosial"],["400","Bahasa"],["500","Sains dan matematika"],["600","Teknologi dan ilmu terapan"],["700","Seni, rekreasi, olahraga"],["800","Sastra"],["900","Sejarah dan geografi"]];
const rakNote='<p class="tip"><b>Penting:</b> nomor di bawah adalah kelas DDC sebagai acuan awal, bukan data rak resmi Perpustakaan UM. Nomor panggil dan letak buku yang berlaku mengikuti data di OPAC.</p>';
function opacBox(){
 return `<div class="ban"><div><b>Katalog UM (OPAC)</b><br><span class="mut">Cari buku cetak, skripsi, dan koleksi lain milik perpustakaan.</span></div><div class="row"><a class="btn o" href="${E(OPAC_URL)}" ${ext}>Buka Katalog OPAC ↗</a></div></div>`;
}
function rakCard(r){
 const l=r.lokasi;
 return `<div class="card" data-rak><div><span class="tag or">${r.k}</span></div><h3>${E(r.p)}</h3><p class="rk"><small>Nomor rak (kelas DDC)</small><b>${E(r.no)}</b></p><p class="d">Lokasi: ${l?E(l):"lihat keterangan eksemplar di OPAC atau tanyakan petugas"}</p><div class="row go"><button type="button" class="btn sm" data-salin="${E(subjek(r.p))}">Salin kata kunci</button><a class="btn f sm" href="${E(OPAC_URL)}" ${ext}>Buka OPAC ↗</a></div></div>`;
}
P.opac=function(){
 const q=st.q.rak||"",f=st.sel.rakf||"";
 const kelas=/^(\d)\*$/.exec(q);
 const items=RAK.filter(x=>(!f||x.k===f)&&(kelas?x.no.split("; ").some(n=>n[0]===kelas[1]):match(q,x.p,F[x.k][0],x.k,x.no,x.lokasi)));
 return wrap(
  head("Katalog OPAC & Nomor Rak","Manfaatkan koleksi buku Perpustakaan UM, tidak hanya jurnal.")+opacBox()+
  `<h2>Cara mencari buku sampai ke rak</h2>${cards(OPAC_STEPS.map(x=>info(...x)))}<h2>Nomor rak per program studi</h2>${rakNote}`+
  search("rak","Cari prodi atau nomor rak, misalnya psikologi atau 657…",select("rakf","Fakultas",AB))+`<p id="cmsg" class="hint" aria-live="polite"></p>`+
  listing("l-rak",items,rakCard)+
  `<h2>10 kelas utama DDC</h2><div class="rak">${DDC_UTAMA.map(d=>`<button type="button" data-kelas="${d[0]}"><b>${d[0]}</b>${d[1]}</button>`).join("")}</div>`
 );
};