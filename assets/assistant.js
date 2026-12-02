(function(){
const K="pfChat";
let S={m:[],n:0,ask:""},busy=false;
try{const d=JSON.parse(localStorage.getItem(K)||"null");if(d&&Array.isArray(d.m))S={m:d.m,n:d.n||0,ask:d.ask||""}}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const byId=id=>typeof document!=="undefined"?document.getElementById(id):null;
const E=(typeof window!=="undefined"&&typeof window.E==="function")
 ?window.E
 :s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const wib=()=>new Date(Date.now()+7*36e5);
function isOn(){const d=wib(),h=d.getUTCHours()+d.getUTCMinutes()/60,w=d.getUTCDay();return w>=1&&w<=5&&h>=8&&h<16}
function tm(){const d=wib();return String(d.getUTCHours()).padStart(2,"0")+"."+String(d.getUTCMinutes()).padStart(2,"0")}
const anchor=(u,t)=>`<a href="${u}"${u[0]==="#"?"":' target="_blank" rel="noopener noreferrer"'}>${t}</a>`;
const rich=t=>E(t).replace(/\[([^\]]+)\]\(((?:https?:\/\/|#\/)(?:[^\s()]|\([^\s()]*\))+)\)|(https?:\/\/[^\s<)]*[^\s<).,])/g,(m,l,u,b)=>b?anchor(b,b):anchor(u,l)).replace(/\n/g,"<br>");
function stat(){}
const SG=["Nomor rak buku untuk prodi saya","Rekomendasi database untuk prodi saya","Buatkan rumus Boolean untuk topik saya","Cara akses jurnal dari luar kampus"];

const getCur=()=>typeof cur!=="undefined"?cur:"ALL";
const getPR=()=>typeof PR!=="undefined"?PR:"";
const getF=()=>typeof F!=="undefined"&&F?F:{};
const getAB=()=>typeof AB!=="undefined"&&Array.isArray(AB)?AB:Object.keys(getF());
const getUM=()=>typeof UM!=="undefined"&&Array.isArray(UM)?UM:[];
const getOA=()=>typeof OA!=="undefined"&&Array.isArray(OA)?OA:[];
const getJM=()=>typeof JM!=="undefined"&&Array.isArray(JM)?JM:[];
const getRAK=()=>typeof RAK!=="undefined"&&Array.isArray(RAK)?RAK:[];
const getSTEPS=()=>typeof STEPS!=="undefined"&&Array.isArray(STEPS)?STEPS:[];
const getOPAC_STEPS=()=>typeof OPAC_STEPS!=="undefined"&&Array.isArray(OPAC_STEPS)?OPAC_STEPS:[];
const getOPS=()=>typeof OPS!=="undefined"&&Array.isArray(OPS)?OPS:[];
const getDDC=()=>typeof DDC_UTAMA!=="undefined"&&Array.isArray(DDC_UTAMA)?DDC_UTAMA:[];
const getOpacUrl=()=>typeof OPAC_URL!=="undefined"&&OPAC_URL?OPAC_URL:"https://lib.um.ac.id";
const facLabel=k=>{const f=getF();return k==="ALL"?"semua fakultas":(f[k]&&f[k][0])||k};
const inF=x=>{const c=getCur();return c==="ALL"||x.isGeneral||(x.faculties||[]).includes(c)};
const inJ=x=>{const c=getCur();return c==="ALL"||(x.faculties||[]).includes(c)};
const locText=t=>typeof localize==="function"?localize(t,false):t;

function draw(){
 const m=byId("cm"),cp=byId("cp"),botp=byId("botp");
 if(!m||!cp||!botp||cp.hidden||botp.hidden)return;
 m.innerHTML=(S.m.length?"":'<div class="bb s">Asisten otomatis siap membantu penelusuran literatur.</div><div class="sug">'+SG.map(t=>`<button type="button" class="tab" data-say="${E(t)}">${E(t)}</button>`).join("")+"</div>")+S.m.map(x=>`<div class="bb ${x.f}">${x.f==="a"?rich(x.t):E(x.t)}<small>${E(x.w)}</small></div>`).join("");
 m.scrollTop=m.scrollHeight;
}
function setOpen(o){const cp=byId("cp");if(cp)cp.hidden=!o}
window.drawBot=()=>{draw();const ci=byId("ci");if(ci)ci.focus()};

document.addEventListener("keydown",e=>{
 if(e.key==="Escape"){
  setOpen(false);
  if(typeof menu==="function")menu(false);
 }
});
document.addEventListener("click",e=>{
 const s=e.target.closest("[data-say]");
 if(s){
  const ci=byId("ci"),cf=byId("cf");
  if(ci&&cf){ci.value=s.dataset.say;cf.requestSubmit()}
 }
});

const SYS="Kamu adalah asisten pustakawan layanan referensi Perpustakaan Universitas Negeri Malang (UM). Jawab dalam bahasa Indonesia, ramah, dan ringkas (maksimal sekitar 120 kata kecuali diminta lebih). Tugasmu: merekomendasikan database atau jurnal dari DAFTAR di bawah, menyusun rumus Boolean (kata kunci Inggris untuk database internasional, sinonim dengan OR di dalam tanda kurung), dan menjelaskan akses (Wi-Fi UM, atau lib.um.ac.id menu E-Resources dengan SSO UM, atau Sign in via your institution). Hanya sebut sumber dan URL yang ada di DAFTAR. Jangan mengarang judul artikel, DOI, atau nomor panggil buku. Jika tidak tahu atau butuh pustakawan manusia, arahkan ke library@um.ac.id (Senin–Jumat 08.00–16.00 WIB). Kamu asisten AI; akui itu jika ditanya.";
function ctx(){
 const c=getCur(),pr=getPR(),nm=facLabel(c);
 const um=getUM().filter(inF).map(x=>x.name+" ("+x.workType+") "+x.url).join("\n");
 const oa=getOA().filter(inF).map(x=>x.name+" "+x.url).join("\n");
 const jm=getJM().filter(inJ).slice(0,40).map(x=>x.name+" ["+(x.accreditation||"")+"] "+x.url).join("\n");
 const rk=getRAK().filter(x=>c==="ALL"||x.k===c).map(x=>x.p+" "+x.no).join("\n");
 return "KATALOG OPAC: "+getOpacUrl()+"\nNOMOR RAK (kelas DDC acuan, bukan data rak resmi):\n"+rk+"\nPilihan pengguna: fakultas "+nm+(pr?", prodi "+pr:"")+".\nDAFTAR LANGGANAN UM:\n"+um+"\nDAFTAR REKOMENDASI TERBUKA:\n"+oa+"\nDAFTAR JURNAL TERBITAN UM (maks 40):\n"+jm;
}
function prompt(){
 const h=S.m.filter(x=>x.t!=="Mengetik…").slice(-10).map(x=>(x.f==="u"?"Pemustaka: ":"Pustakawan: ")+x.t).join("\n");
 return locText(SYS)+"\n\n"+ctx()+"\n\nPERCAKAPAN:\n"+h+"\nPustakawan:";
}

/* ---------- penjawab bawaan: bekerja tanpa server, memakai data situs ini ---------- */
const link=(t,u)=>`[${t}](${u})`;
const ALIAS={FIP:["ilmu pendidikan","pgsd","paud","bimbingan konseling"],FS:["sastra","dkv","perpustakaan dan informasi"],FMIPA:["mipa","matematika dan ipa"],FEB:["ekonomi","bisnis"],FT:["fakultas teknik","informatika","elektro"],FIK:["keolahragaan","olahraga","pjkr"],FIS:["ilmu sosial"],FPsi:["psikologi"],FV:["vokasi"],FK:["kedokteran","keperawatan","kebidanan"]};
const has=(t,w)=>typeof compile==="function"?compile('"'+String(w).replace(/"/g,"")+'"').test(t):String(t).toLowerCase().includes(String(w).toLowerCase());
function detect(t){
 const f=getF(),ab=getAB(),c=getCur();
 let best=null;
 for(const k of ab){const prodis=(f[k]&&f[k][1])||[];for(const p of prodis)if(has(t,p)&&(!best||p.length>best.p.length||(p.length===best.p.length&&k===c)))best={k,p}}
 if(best)return best;
 for(const k of ab){const fname=(f[k]&&f[k][0])||"";if((k!=="FV"&&has(t,k))||(fname&&has(t,fname)))return{k,p:""}}
 for(const k of ab)if((ALIAS[k]||[]).some(a=>has(t,a)))return{k,p:""};
 return null;
}
const STOP=new Set("saya aku kami mau ingin butuh perlu tolong mohon bisa dapat cari carikan mencari buatkan buat bikin susun rumus boolean untuk topik tentang mengenai soal judul penelitian skripsi jurnal artikel database rekomendasi rekomendasikan sarankan referensi sumber yang dan atau di ke dari dengan pada the of apa ada dong ya kak min prodi program studi fakultas jurusan terbitan um halo hai bagaimana cara".split(" "));
const keywords=t=>t.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu," ").split(/\s+/).filter(w=>w.length>2&&!STOP.has(w));
function recommend(d){
 const k=d?d.k:getCur();
 const filt=x=>k==="ALL"||(x.faculties||[]).includes(k);
 const spes=a=>a.filter(filt).sort((x,y)=>(x.isGeneral?1:0)-(y.isGeneral?1:0));
 const um=spes(getUM()).slice(0,4),oa=spes(getOA()).slice(0,2);
 const jm=getJM().filter(filt).sort((a,b)=>(typeof sinta==="function"?sinta(a):"").localeCompare(typeof sinta==="function"?sinta(b):"")).slice(0,3);
 const li=x=>"• "+link(x.name,x.url);
 return `Rekomendasi untuk ${d&&d.p?d.p+", ":""}${facLabel(k)} (klik untuk membuka laman resmi):\n\nLangganan UM:\n${um.map(li).join("\n")}${oa.length?"\n\nAkses terbuka:\n"+oa.map(li).join("\n"):""}${jm.length?"\n\nJurnal terbitan UM:\n"+jm.map(x=>li(x)+" ("+(typeof sinta==="function"?sinta(x):"")+")").join("\n"):""}\n\n${link("Lihat semua koleksi","#/koleksi/langganan")}`;
}
function makeFormula(text){
 const parts=text.split(/\s+(?:dan|and|pada|terhadap|dengan|untuk|di)\s+|[;+]/i).map(p=>p.split(/,|\s+(?:atau|or)\s+/i).map(x=>keywords(x).join(" ")).filter(Boolean)).filter(a=>a.length);
 if(!parts.length)return "";
 const qFn=typeof quote==="function"?quote:t=>{t=t.trim();return /\s/.test(t)&&!/["()]/.test(t)?`"${t}"`:t};
 const dbList=typeof DB!=="undefined"&&Array.isArray(DB)&&DB.length>=2?DB:[["Google Scholar","https://scholar.google.com/scholar?q="],["ScienceDirect","https://www.sciencedirect.com/search?qs="]];
 const f=parts.map(a=>{const q=a.map(qFn);return q.length>1?"("+q.join(" OR ")+")":q[0]}).join(" AND "),u=encodeURIComponent(f);
 return `Rumus Boolean:\n${f}\n\nCari dengan rumus ini di ${link(dbList[0][0],dbList[0][1]+u)} atau ${link(dbList[1][0],dbList[1][1]+u)}.\nTips: untuk database internasional, ganti kata kunci ke bahasa Inggris dan tambahkan sinonim dengan OR. ${link("Buka perakit Boolean","#/boolean")}`;
}
function findRes(words){
 const all=typeof allRes==="function"?allRes():[...getUM(),...getOA(),...getJM()];
 const nFn=typeof norm==="function"?norm:s=>String(s).toLowerCase();
 const rtFn=typeof resText==="function"?resText:x=>[x.name,x.description,x.publisherUnit].filter(Boolean);
 const r=all.map(x=>{const t=nFn(rtFn(x).join(" "));return{x,n:words.filter(w=>has(t,w)).length}}).filter(o=>o.n===words.length&&o.n>0);
 return r.slice(0,5).map(o=>"• "+link(o.x.name,o.x.url)).join("\n");
}
function localReply(v){
 const t=v.toLowerCase().trim(),d=detect(t),is=re=>re.test(t);
 const ask=S.ask||"";S.ask="";save();
 const rak=getRAK(),steps=getSTEPS(),opacSteps=getOPAC_STEPS(),ops=getOPS(),ddc=getDDC(),opacUrl=getOpacUrl(),c=getCur(),pr=getPR();
 if(is(/^(halo|hai|hi|hello|assalam\S*|selamat (pagi|siang|sore|malam)|permisi)( kak| min| pak| bu)?[\s!.,]*$/))return "Halo! Saya asisten otomatis FindReff. Saya bisa membantu rekomendasi database, rumus Boolean, katalog OPAC dan nomor rak, cara akses, serta kontak pustakawan. Mau dibantu apa?";
 if(is(/terima ?kasih|makasih|thanks/))return "Sama-sama. Semoga penelusurannya lancar.";
 if(is(/\b(kamu|anda)\b.*\b(siapa|manusia|robot|bot|ai)\b|\bsiapa (kamu|anda)/))return "Saya asisten otomatis, bukan pustakawan manusia. Untuk bantuan langsung, email library@um.ac.id.";
 if(is(/rusak|error|tidak (bisa|dapat) (di)?(akses|buka|login)|gagal|bermasalah|lapor/))return `Coba dulu: pakai Wi-Fi UM, atau masuk lewat https://lib.um.ac.id menu E-Resources dengan SSO UM. Jika masih bermasalah, kirim nama database dan kendalanya lewat ${link("formulir bantuan","#/bantuan")} atau email library@um.ac.id.`;
 if(is(/\bjam\b|buka kapan|kapan buka|jadwal|alamat|lokasi|kontak|email|hubungi|pustakawan/))return `Tim Layanan Referensi melayani Senin–Jumat, 08.00–16.00 WIB.\nEmail: library@um.ac.id\nAlamat: Jl. Semarang No. 5, Malang\n${link("Isi formulir konsultasi","#/bantuan")}\nUntuk bicara dengan pustakawan, pilih tab “Live chat pustakawan” di atas.`;
 if(is(/luar kampus|dari rumah|\bsso\b|wi-?fi|login|cara (meng)?akses|unduh|download/))return steps.map(s=>s[0]+": "+s[1]).join("\n")+`\n\n${link("Buka halaman Cara Akses","#/akses")}`;
 if(is(/repository|repositori|skripsi lama|tugas akhir/))return "Karya ilmiah sivitas akademika ada di Repository UM: https://repository.um.ac.id";
 if(is(/pinjam|kembalikan|denda/))return `Saya tidak memiliki data aturan peminjaman. Silakan cek ${link("portal perpustakaan","https://lib.um.ac.id")} atau email library@um.ac.id.`;
 if(is(/\bopac\b|katalog|nomor panggil|\brak\b|\bbuku\b/)||ask==="rak"){
  const num=(t.match(/\b\d{3}(\.\d+)?/)||[])[0];
  let hit=d?rak.filter(x=>x.k===d.k&&(!d.p||x.p===d.p)):num?rak.filter(x=>String(x.no||"").split("; ").includes(num)):[];
  if(!hit.length&&!num&&/prodi saya/.test(t)&&pr){hit=rak.filter(x=>x.p===pr&&x.k===c)}
  if(!hit.length&&!num&&!/prodi saya/.test(t)){const ws=keywords(t).filter(w=>!/^(opac|katalog|buku|rak|nomor|panggil|letak|dimana|mana|lihat|cek)$/.test(w));if(ws.length)hit=rak.filter(x=>ws.every(w=>has(String(x.p||"").toLowerCase(),w)))}
  const foot=`\n\n${link("Buka Katalog OPAC",opacUrl)} · ${link("Daftar nomor rak","#/opac")}`;
  if(hit.length)return "Nomor rak (kelas DDC, acuan awal):\n"+hit.slice(0,14).map(x=>"• "+x.p+": "+x.no+(x.lokasi?" ("+x.lokasi+")":"")).join("\n")+"\nPastikan nomor panggil dan letak buku di OPAC."+foot;
  if(num){const u=ddc.find(x=>x[0]&&x[0][0]===num[0]);return u?`Nomor ${num} termasuk kelas ${u[0]}: ${u[1]}. Cek judul dan letaknya di OPAC.`+foot:`Nomor ${num}: cek judul dan letaknya di OPAC.`+foot}
  S.ask="rak";save();return "Untuk mencari buku: "+opacSteps.map(x=>x[1]).join(" ")+"\n\nSebutkan prodi Anda untuk melihat nomor raknya."+foot;
 }
 if(is(/panduan|mulai (dari mana|menelusur|penelusuran)|bingung|langkah/))return `Ikuti ${link("penelusuran subjek bertahap","#/penelusuran")} dari memilih fakultas sampai mengunduh artikel, atau baca ${link("panduan penelusuran","#/panduan")}.`;
 if(is(/boolean|rumus|kata kunci/)||ask==="topik"&&!is(/rekomendasi|database|jurnal/)){
  if(is(/apa itu|pengertian|arti/))return ops.map(o=>o[0]+": "+o[1]+" Contoh: "+o[2]).join("\n");
  const topic=ask==="topik"?v:(v.match(/(?:topik|tentang|mengenai|judul|rumus(?: boolean)?)\s*:?\s+(.+)/i)||[])[1]||"";
  const r=topic&&!/^(untuk )?(topik|penelitian) saya\W*$/i.test(topic)?makeFormula(topic):"";
  if(r)return r;S.ask="topik";save();return "Apa topik Anda? Contoh: media pembelajaran dan berpikir kritis. Pisahkan sinonim dengan kata “atau”."
 }
 if(is(/rekomendasi|rekomendasikan|sarankan|database|jurnal|referensi|sumber|artikel/)||ask==="prodi"||d){
  const words=keywords(t);
  if(d)return recommend(d);
  const named=getUM().filter(x=>has(t,x.name));if(named.length)return named.map(x=>link(x.name,x.url)+": "+x.description).join("\n\n");
  const found=words.length?findRes(words):"";if(found)return "Sumber yang cocok dengan “"+words.join(" ")+"”:\n"+found;
  if(!words.length&&(c!=="ALL"))return recommend(null);
  S.ask="prodi";save();return "Anda dari program studi atau fakultas apa? Contoh: Teknik Informatika, Psikologi, atau FEB."
 }
 const words=keywords(t),found=words.length?findRes(words):"";
 if(found)return "Sumber yang cocok dengan “"+words.join(" ")+"”:\n"+found;
 return `Maaf, saya belum memahami pertanyaan itu. Saya bisa membantu:\n• rekomendasi database (sebutkan prodi Anda)\n• nomor rak dan katalog OPAC\n• rumus Boolean (sebutkan topik)\n• cara akses dan lapor tautan\nUntuk pertanyaan lain, email library@um.ac.id.`;
}

const cf=byId("cf");
if(cf)cf.onsubmit=async e=>{
 e.preventDefault();
 if(busy)return;
 const ci=byId("ci"),csend=byId("csend"),cm=byId("cm");
 const v=ci?ci.value.trim():"";
 if(!v)return;
 if(ci)ci.value="";
 S.m.push({f:"u",t:v,w:tm()});save();draw();
 busy=true;if(csend)csend.disabled=true;
 const m={f:"a",t:"Mengetik…",w:tm()};S.m.push(m);draw();
 let sm=null;try{if(typeof claude!=="undefined")sm=await claude.use("sample")}catch(x){}
 let ans="";
 if(sm){try{const r=await sm(prompt(),{cache:false,modelTier:"quick",onText:({text})=>{m.t=text;draw()}});ans=(r&&r.text)||""}catch(x){}}
 if(!ans){await new Promise(r=>setTimeout(r,350));try{ans=locText(localReply(v))}catch(x){ans="Maaf, terjadi kendala. Silakan email library@um.ac.id."}}
 m.t=ans;m.w=tm();busy=false;if(csend)csend.disabled=false;save();draw();
 if(cm&&cm.lastElementChild){
  cm.lastElementChild.scrollIntoView({block:"nearest"});
  const last=cm.lastElementChild;
  if(last.offsetHeight>cm.clientHeight)cm.scrollTop=last.offsetTop-cm.offsetTop-8;
 }
};

addEventListener("storage",e=>{
 if(e.key!==K||busy)return;
 try{const d=JSON.parse(e.newValue||"null");if(d&&Array.isArray(d.m))S={m:d.m,n:d.n||0,ask:d.ask||""}}catch(x){}
 draw();
});
document.addEventListener("click",e=>{if(innerWidth<600&&e.target.closest('#cm a[href^="#"]'))setOpen(false)});
})();