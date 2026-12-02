"use strict";
/* ===== 08-page-penelusuran.js — wizard Penelusuran Subjek (6 langkah) ===== */
/* ---------- Penelusuran Subjek (6 Langkah) ---------- */
const WS=["Fakultas","Program studi","Mata kuliah","Kata kunci","Pilih sumber","Akses & selesai"];
function wformula(){
 const k=st.w.k.map(x=>x.split(/[,;]/).map(quote).filter(Boolean));
 const g=[...k[0],...k[1]],p=[];
 if(g.length)p.push(g.length>1?"("+g.join(" OR ")+")":g[0]);
 if(k[2].length)p.push(k[2].length>1?"("+k[2].join(" OR ")+")":k[2][0]);
 return p.join(" AND ");
}
const ready=n=>{
 const w=st.w;
 return n<=1
  ||(!!w.fac&&(n<=2
   ||(!!w.prodi&&(n<=3
    ||(!!w.mk&&(n<=4
     ||(!!w.formula.trim()&&!compile(w.formula).err)))))));
};
function wstep(n){
 if(!ready(n))return;
 st.w.step=n;st.pg["l-w"]=0;view();
 const e=$("wtop");if(e){e.scrollIntoView();e.focus({preventScroll:true})}
}
function wcheck(){
 const t=st.w.formula.trim(),e=t&&compile(t).err;
 if(!$("wmsg"))return;
 $("wmsg").textContent=e?"⚠ "+e:t?"✓ Rumus siap. Lanjut ke pemilihan sumber.":"Isi minimal konsep utama untuk melanjutkan.";
 $("wmsg").className=e?"hint err":"hint";
 $("wnext").disabled=!ready(5);
 document.querySelectorAll(".steps [data-wgo]").forEach(b=>{b.disabled=!ready(+b.dataset.wgo)});
}
P.penelusuran=function(){
 const w=st.w;let body="",title="";
 if(w.step===1){
  title="Pilih fakultas Anda";
  body=cards(AB.map(k=>`<button type="button" class="card" data-wfac="${k}" aria-pressed="${w.fac===k}"><div><span class="tag or">${k}</span>${w.fac===k?'<span class="tag">✓ Dipilih</span>':""}</div><h3>${E(F[k][0])}</h3><p class="d">${F[k][1].length} program studi</p></button>`));
 }
 if(w.step===2){
  title="Pilih program studi · "+F[w.fac][0];const q=st.q.wp||"";
  body=search("wp","Cari program studi…")+cards(F[w.fac][1].filter(p=>match(q,p)).map(p=>`<button type="button" class="card" data-wprodi="${E(p)}" aria-pressed="${w.prodi===p}">${w.prodi===p?'<div><span class="tag or">✓ Dipilih</span></div>':""}<h3>${E(p)}</h3></button>`));
 }
 if(w.step===3){
  title="Pilih mata kuliah · "+w.prodi;
  const q=(st.q.wmk||"").trim().toLowerCase();
  const allMk=mkOf(w.fac,w.prodi);
  const listMk=q
   ?allMk.filter(m=>[m.nama,m.kataKunci,m.p,m.k].filter(Boolean).join(" ").toLowerCase().includes(q))
   :allMk;
  body=search("wmk","Cari mata kuliah atau kata kunci…")+
   (listMk.length
    ?cards(listMk.map(m=>`<button type="button" class="card" data-wmk="${E(m.nama)}" data-wkw="${E(m.kataKunci)}" aria-pressed="${w.mk===m.nama}">${w.mk===m.nama?'<div><span class="tag or">✓ Dipilih</span></div>':""}<h3>${E(m.nama)}</h3>${m.kataKunci?`<p class="d">Kata kunci: ${E(m.kataKunci)}</p>`:""}</button>`))
    :`<div class="panel"><p class="mut">${q?`Tidak ada mata kuliah yang cocok dengan “${E(st.q.wmk)}”.`:"Belum ada daftar mata kuliah khusus untuk prodi ini."}</p><div class="row"><button type="button" class="btn sm" data-wmk="${E(st.q.wmk||"Umum / Tugas Akhir")}" data-wkw="">Gunakan topik ini & lanjut</button></div></div>`);
 }
 if(w.step===4){
  title="Tentukan kata kunci"+(w.mk?" · "+w.mk:"");const ex=(D.fd[w.fac]||{}).presetQueries||[];
  const L=[["Konsep utama","Contoh: critical thinking"],["Sinonim (opsional, pisahkan dengan koma)","Contoh: reasoning skills"],["Konsep kedua (opsional)","Contoh: elementary school"]];
  body=`<div class="build"><div class="panel">${L.map((l,i)=>`<div class="grp"><label for="wk${i}">${l[0]}</label><input class="in" id="wk${i}" data-wk="${i}" value="${E(w.k[i])}" placeholder="${l[1]}"></div>`).join("")}</div><div class="panel"><label for="wf"><b>Rumus penelusuran Anda</b> (boleh diedit)</label><textarea class="in q" id="wf">${E(w.formula)}</textarea><p id="wmsg" class="hint" aria-live="polite"></p></div></div><h3>Belum punya topik? Pakai contoh ini</h3><div class="grid wide">${ex.map((p,i)=>`<div class="card"><h3>${E(p.title)}</h3><div class="code">${E(p.query)}</div><div class="go"><button type="button" class="btn sm" data-wex="${i}">Pilih contoh ini</button></div></div>`).join("")}</div>`;
 }
 if(w.step===5){
  title="Pilih sumber dan mulai mencari";
  const f=x=>(x.faculties||[]).includes(w.fac);const rk=rakOf(w.fac,w.prodi);
  const sets={opac:["📕 Buku di OPAC",[rk]],langganan:["Langganan UM",UM.filter(f)],terbitan:["Jurnal terbitan UM",JM.filter(f)],terbuka:["Open Access",OA.filter(f)]};
  body=`<div class="panel"><b>Rumus Anda</b><div class="code">${E(w.formula)}</div><div class="row"><button type="button" class="btn sm" data-copy>Salin rumus</button>${DB.map(d=>`<a class="btn sm" href="${d[1]+encodeURIComponent(w.formula)}" ${ext}>Cari di ${d[0]} ↗</a>`).join("")}</div><p class="hint" id="cmsg" aria-live="polite">Salin rumus, buka sumber di bawah, lalu tempel di kotak pencariannya.</p></div>
  <div class="tabs">${Object.entries(sets).map(([k,v])=>`<button type="button" class="tab" aria-selected="${w.tab===k}" data-wtab="${k}">${v[0]}${k==="opac"?"":` (${v[1].length})`}</button>`).join("")}</div>${w.tab==="opac"?`${rakNote}${cards([rakCard(rk),info("Cara mencari di OPAC",OPAC_STEPS.slice(0,-1).map(x=>x[1]).join(" ")),info("Menemukan di rak",(OPAC_STEPS.at(-1)||["",""])[1])])}`:listing("l-w",sets[w.tab][1],resCard,"",12)}`;
 }
 if(w.step===6){
  title="Akses, temukan, dan selesai";
  const todo=["Sudah mengecek buku di OPAC dan mencatat nomor panggil","Sudah terhubung ke Wi-Fi UM atau login SSO UM","Sudah mencari dengan rumus di database","Sudah menyaring hasil (tahun, teks penuh, peer reviewed)","Sudah mengunduh PDF dan menyimpan sitasi"];
  const n=todo.filter((_,i)=>w.checks[i]).length;
  const rk=rakOf(w.fac,w.prodi);
  body=`${cards(STEPS.map(x=>info(...x)))}<div class="two"><div class="panel"><h3>Ringkasan penelusuran</h3><p><b>Fakultas:</b> ${E(F[w.fac][0])}<br><b>Program studi:</b> ${E(w.prodi)}<br><b>Mata kuliah:</b> ${E(w.mk||"-")}<br><b>Nomor rak (kelas DDC):</b> ${E(rk?rk.no:"-")}</p><div class="row"><a class="btn o sm" href="${E(OPAC_URL)}" ${ext}>Buka Katalog OPAC ↗</a></div><div class="code">${E(w.formula)}</div><div class="row"><button type="button" class="btn sm" data-copy>Salin rumus</button></div><p class="hint" id="cmsg" aria-live="polite"></p></div><div class="panel"><h3>Daftar periksa</h3>${todo.map((x,i)=>`<label class="check"><input type="checkbox" data-chk="${i}" ${w.checks[i]?"checked":""}><span>${x}</span></label>`).join("")}<p><b>${n===todo.length?"🎉 Penelusuran selesai.":n+" dari "+todo.length+" selesai"}</b></p><div class="row"><button type="button" class="btn sm" data-start>Mulai penelusuran baru</button><a class="btn sm" href="#/bantuan">Konsultasi dengan pustakawan</a></div></div></div>`;
 }
 return wrap(
  head("Penelusuran Subjek","Ikuti 6 langkah dari memilih fakultas dan mata kuliah sampai menemukan buku di rak dan mengunduh artikel.")+
  `<ol class="steps">${WS.map((l,i)=>`<li><button type="button" class="${w.step===i+1?"now":ready(i+2)&&i+1<w.step?"done":""}" data-wgo="${i+1}" ${ready(i+1)?"":"disabled"} aria-label="Langkah ${i+1}: ${l}">${i+1}<span>. ${l}</span></button></li>`).join("")}</ol>
 <h2 id="wtop" tabindex="-1" style="scroll-margin-top:80px">Langkah ${w.step} dari 6: ${E(title)}</h2>${body}
 <div class="wnav">${w.step>1?`<button type="button" class="btn" data-wgo="${w.step-1}">← Kembali</button>`:'<a class="btn" href="#/beranda">← Beranda</a>'}${w.step<6?`<button type="button" class="btn f" id="wnext" data-wgo="${w.step+1}" ${ready(w.step+1)?"":"disabled"}>Lanjut: ${WS[w.step]} →</button>`:'<a class="btn f" href="#/beranda">Selesai, ke Beranda</a>'}</div>`
 );
};
