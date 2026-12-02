"use strict";
/* ===== 10-page-boolean.js — perakit rumus Boolean ===== */
function built(){
 let out="",not="";
 st.groups.forEach(g=>{
  const w=g.text.split(/[,;\n]/).map(quote).filter(Boolean);
  if(!w.length)return;
  const part=w.length>1?"("+w.join(" OR ")+")":w[0];
  out+=out?" AND "+part:part;
 });
 const x=st.exclude.split(/[,;\n]/).map(quote).filter(Boolean);
 if(x.length)not=x.map(t=>"NOT "+t).join(" AND ");
 return out&&not?out+" AND "+not:out||not;
}
function bq(){
 const t=st.formula.trim(),c=compile(t),u=encodeURIComponent(t);
 if(!$("bmsg"))return;
 $("bmsg").textContent=t&&c.err?"⚠ "+c.err:t?"✓ Susunan rumus valid.":"Isi kelompok kata kunci atau ketik rumus sendiri.";
 $("bmsg").className=t&&c.err?"hint err":"hint";
 $("dbs").innerHTML=t&&!c.err?DB.map(d=>`<a class="btn sm" href="${d[1]+u}" ${ext}>${d[0]} ↗</a>`).join(""):'<span class="hint">Tombol database muncul setelah rumus lengkap.</span>';
 const items=t&&!c.err?allRes().filter(x=>c.test(resText(x).join(" \n "))):[];
 $("bres").innerHTML=!t||c.err?"":listing("l-bool",items,resCard);
}
P.boolean=function(){
 const groups=st.groups.map((g,i)=>`<div class="grp">${i?'<span class="tag or op">AND</span>':""}<div class="gh"><label for="g${i}">Konsep ${i+1}</label>${st.groups.length>1?`<button type="button" class="btn sm" data-del="${i}">Hapus</button>`:""}</div><input class="in" id="g${i}" data-g="${i}" value="${E(g.text)}" placeholder="${i?"Contoh: higher education, university students":"Contoh: digital literacy, information literacy"}"></div>`).join("");
 const q=st.q.ex||"";const ex=presets().filter(p=>(q||st.sel.exf?true:p.k===cur)&&(!st.sel.exf||p.k===st.sel.exf)&&match(q,p.title,p.label,p.query));
 return wrap(
  head("Pencarian Boolean","Susun rumus, cari jurnal di situs ini, lalu lanjutkan pencarian artikel di database.")+
  `<div class="build"><div class="panel"><h3>1. Masukkan kata kunci</h3><p class="hint">Pisahkan sinonim dengan koma. Sinonim digabung dengan OR, antar konsep digabung dengan AND.</p>${groups}
 <div><button type="button" class="btn sm" id="addg">+ Tambah konsep</button></div>
 <div class="grp"><label for="excl">Kecualikan kata (NOT)</label><input class="in" id="excl" value="${E(st.exclude)}" placeholder="Contoh: gaming"></div></div>
 <div class="panel"><h3>2. Rumus Boolean</h3><textarea class="in q" id="formula" aria-label="Rumus Boolean" placeholder='("digital literacy" OR "information literacy") AND "higher education"'>${E(st.formula)}</textarea>
 <div class="row">${[["AND"," AND "],["OR"," OR "],["NOT"," NOT "],["( )","()"],['" "','""'],["*","*"]].map(o=>`<button type="button" class="opb" data-ins="${E(o[1])}">${E(o[0])}</button>`).join("")}</div>
 <p id="bmsg" aria-live="polite"></p><div class="row"><button type="button" class="btn f sm" id="copy">Salin rumus</button><button type="button" class="btn sm" id="reset">Kosongkan</button></div>
 <h3>3. Cari artikel di database</h3><div class="row" id="dbs"></div><p class="hint">Dukungan operator berbeda di tiap database; misalnya ScienceDirect tidak mendukung tanda *. Database berlangganan memerlukan Wi-Fi UM atau SSO UM.</p></div></div>
 <h2>Jurnal dan database yang cocok di situs ini</h2><p class="hint">Dicocokkan dengan nama, deskripsi, dan penerbit, bukan isi artikel. Banyak jurnal UM berjudul bahasa Indonesia, jadi coba juga: (pendidikan OR education) AND (sains OR science)</p><div id="bres" class="stack"></div>
 <h2>Contoh rumus</h2>${search("ex","Cari contoh rumus…",select("exf","Fakultas",["ALL",...AB]))}${listing("l-ex",ex,presetCard,"wide")}
 <h2>Arti operator</h2>${cards(OPS.map(opCard))}`
 );
};
