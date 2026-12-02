"use strict";
/* ===== 05-ui-components.js — komponen tampilan reusable (kartu, listing, head, search, select, dll.) ===== */
function resCard(x){
 const j=!!x.publisherUnit;
 const tag=j?`<span class="tag or">${E(sinta(x))}</span><span class="tag">Jurnal terbitan UM</span>`:`<span class="tag or">${E(x.workType)}</span><span class="tag">${x.accessType==="UM"?"Langganan UM":"Akses terbuka"}</span>`;
 return `<a class="card" data-res href="${E(x.url)}" ${ext}><div>${tag}</div><h3>${E(x.name)}</h3><p class="d">${E(j?x.publisherUnit:x.description)}</p>${!j&&x.tips?`<p class="tip"><b>Tips:</b> ${E(x.tips)}</p>`:""}<span class="go">Buka laman resmi ↗<br><span class="hint">${E(shortUrl(x.url))}</span></span></a>`;
}
const info=(title,body,tag="")=>`<div class="card">${tag?`<div><span class="tag">${tag}</span></div>`:""}<h3>${E(title)}</h3><p class="d">${E(body)}</p></div>`;
const opCard=o=>`<div class="card"><h3>${E(o[0])}</h3><p class="d">${E(o[1])}</p><div class="code">${E(o[2])}</div></div>`;
const presetCard=p=>`<div class="card"><div><span class="tag">${E(p.label)}</span></div><h3>${E(p.title)}</h3><div class="code">${E(p.query)}</div><div class="row go"><button type="button" class="btn f sm" data-use="${E(p.query)}">Pakai rumus ini</button></div></div>`;
const prodiCard=(p,k)=>`<button type="button" class="card" data-prodi="${E(p)}" data-k="${k}"><h3>${E(p)}</h3><p class="d">${E(F[k][0])}</p></button>`;
const facCard=k=>`<button type="button" class="card" data-fac="${k}"><div><span class="tag or">${k}</span></div><h3>${E(F[k][0])}</h3><p class="d">${F[k][1].length} program studi</p></button>`;
const faqItem=f=>`<details><summary>${E(f[0])}</summary><p>${E(f[1])}</p></details>`;
function listing(id,items,render,cls="",step=24){
 const n=st.pg[id]||step;
 return `<p class="count" aria-live="polite">${items.length} hasil</p><div class="grid ${cls}">${items.slice(0,n).map(render).join("")||'<p class="empty">Tidak ada hasil. Coba kata kunci lain.</p>'}</div>${items.length>n?`<div class="moreb"><button type="button" class="btn" data-more="${id}" data-n="${n+step}">Tampilkan lebih banyak (${items.length-n} lagi)</button></div>`:""}`;
}
const quote=t=>{t=t.trim();return /\s/.test(t)&&!/["()]/.test(t)?`"${t}"`:t};
const DB=[["Google Scholar","https://scholar.google.com/scholar?q="],["ScienceDirect","https://www.sciencedirect.com/search?qs="],["Springer Link","https://link.springer.com/search?query="],["Taylor & Francis","https://www.tandfonline.com/action/doSearch?AllField="],["Wiley","https://onlinelibrary.wiley.com/action/doSearch?AllField="],["PubMed","https://pubmed.ncbi.nlm.nih.gov/?term="]];
const allRes=()=>[...D.res,...JM];
const resText=x=>[x.name,x.workType,x.description,x.publisherUnit,x.publisherUnit?sinta(x):"",(x.faculties||[]).join(" ")].filter(Boolean);
const boolHint='<p class="hint">Mendukung pencarian Boolean: <b>AND</b>, <b>OR</b>, <b>NOT</b> (huruf besar), <b>"frasa"</b>, <b>kata*</b>, dan <b>( )</b>. <a href="#/boolean">Buka perakit Boolean →</a></p>';
const errLine=q=>{const e=compile(q).err;return e?`<p class="hint err">⚠ ${e}</p>`:""};
/* "Cara Akses" digabung ke dalam "Panduan" */
const MENU=[["beranda","Beranda"],["penelusuran","Penelusuran Subjek"],["panduan","Panduan & Akses"],["koleksi","Koleksi"],["boolean","Boolean"],["bantuan","Tanya Pustakawan"]];
const head=(t,sub,right="")=>`<div class="ph"><div><div class="crumb"><a href="#/beranda">Beranda</a> / ${t}</div><h1>${t}</h1><p class="mut">${sub}</p></div>${right}</div>`;
const wrap=h=>`<div class="page"><div class="w">${h}</div></div>`;
const search=(key,ph,extra="")=>`<div class="bar"><input class="in" type="search" data-s="${key}" value="${E(st.q[key]||"")}" placeholder="${ph}" aria-label="${ph}">${extra}</div>`;
const select=(key,label,opts)=>`<select class="in" data-sel="${key}" aria-label="${label}"><option value="">${label}: semua</option>${opts.map(o=>`<option ${st.sel[key]===o?"selected":""}>${E(o)}</option>`).join("")}</select>`;
const sec=(title,link,body,alt="")=>`<section class="${alt}"><div class="w"><div class="sh"><h2>${title}</h2>${link}</div>${body}</div></section>`;
const cards=(a,cls="")=>`<div class="grid ${cls}">${a.join("")}</div>`;
