"use strict";
/* ===== 07-page-beranda.js — halaman Beranda ===== */
/* ---------- Beranda ---------- */
P.beranda=function(){
 return `${SITE.pengumuman?`<div class="w"><p class="notice">📢 ${E(SITE.pengumuman)}</p></div>`:""}<section class="hero-sec"><div class="w hero"><div class="hero-copy"><h1>${E(SITE.heroJudul)}</h1><p class="mut">${E(SITE.heroTeks)}</p></div>
 <div class="sl" role="img" aria-label="Galeri bergantian"><div class="s"><b>Buku acuan</b>Cari di OPAC dan ambil di rak</div><div class="s"><b>Jurnal langganan</b>Akses lewat Wi-Fi atau SSO UM</div><div class="s"><b>Repository UM</b>Karya ilmiah sivitas akademika</div></div>
 <div class="opt"><a class="a1" href="#/penelusuran" data-start><span class="ic" aria-hidden="true">🚀</span><span><b>Mulai penelusuran subjek →</b>Dituntun 6 langkah: fakultas, prodi, mata kuliah, kata kunci, sumber, sampai buku di OPAC dan artikel jurnal.</span></a><a class="a2" href="#/panduan"><span class="ic" aria-hidden="true">📖</span><span><b>Panduan & cara akses →</b>Pelajari langkah menelusur literatur dan cara mengakses e-resources UM.</span></a></div></div></section>
 <div class="stats"><div class="w"><a href="#/koleksi/langganan"><b>${UM.length}</b>Langganan Perpustakaan UM</a><a href="#/koleksi/terbitan"><b>${JM.length}</b>Jurnal terbitan UM</a><a href="#/koleksi/terbuka"><b>${OA.length}</b>Rekomendasi terbuka</a></div></div>
 ${sec("Katalog UM (OPAC) dan nomor rak",'<a href="#/opac">Cari nomor rak →</a>',opacBox()+'<div style="height:16px"></div>'+cards(OPAC_STEPS.map(x=>info(...x))),"alt")}
 ${sec("Rekomendasi database",'<a href="#/koleksi/langganan">Lihat semua →</a>',cards(UM.slice(0,6).map(resCard)))}
 ${sec("Pilih fakultas",'<a href="#/fakultas">Cari program studi →</a>',cards(AB.map(facCard)),"alt")}
 ${sec("Pencarian Boolean",'<a href="#/boolean">Buka perakit rumus →</a>',cards(OPS.slice(0,3).map(opCard)))}
 ${sec("Panduan & cara akses",'<a href="#/panduan">Panduan lengkap →</a>',cards(STEPS.map(s=>info(...s))),"alt")}

 ${sec("Pertanyaan umum","",`<div class="stack">${FAQ.slice(0,3).map(faqItem).join("")}</div>`)}`;
};