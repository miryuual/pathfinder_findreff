"use strict";
/* ===== 12-admin-config.js — konfigurasi admin: menu, skema form, util (el, waktu), data POC lokal ===== */
/* ---------- POC Pustakawan sebagai Admin ---------- */
const ADMIN_MENU=[
 ["chat","Live chat"],
 ["koleksi","Koleksi & jurnal"],
 ["prodi","Prodi & MK"],
 ["panduan","Panduan & akses"],
 ["pengaturan","Pengaturan"]
];
const SEKSI={
 koleksi:["res","jum","presets"],
 prodi:["fak","prodi","mk"],
 panduan:["panduan","steps","opac","ops","faq"]
};
const admSchema={
 res:{label:"Database & sumber",fields:[
  {k:"name",l:"Nama sumber",t:"text"},
  {k:"accessType",l:"Jenis akses",t:"select",o:["UM","OA"]},
  {k:"workType",l:"Jenis karya (mis. Jurnal, Buku, Repository)",t:"text"},
  {k:"url",l:"URL resmi",t:"text"},
  {k:"isGeneral",l:"Berlaku umum untuk semua fakultas",t:"bool"},
  {k:"faculties",l:"Fakultas terkait",t:"multi"},
  {k:"description",l:"Deskripsi singkat",t:"area"},
  {k:"tips",l:"Tips penelusuran / akses",t:"area"}
 ]},
 jum:{label:"Jurnal terbitan UM",fields:[
  {k:"name",l:"Nama jurnal",t:"text"},
  {k:"accreditation",l:"Akreditasi (mis. Sinta 2, Sinta 3)",t:"text"},
  {k:"publisherUnit",l:"Unit penerbit di UM",t:"text"},
  {k:"url",l:"URL jurnal",t:"text"},
  {k:"faculties",l:"Fakultas terkait",t:"multi"}
 ]},
 presets:{label:"Contoh rumus Boolean",fields:[
  {k:"k",l:"Fakultas",t:"select",o:"FAK"},
  {k:"label",l:"Label topik",t:"text"},
  {k:"title",l:"Judul contoh",t:"text"},
  {k:"query",l:"Rumus Boolean",t:"text"}
 ]},
 fak:{label:"Fakultas",fields:[
  {k:"id",l:"Kode fakultas (mis. FIP)",t:"text"},
  {k:"nama",l:"Nama lengkap fakultas",t:"text"}
 ]},
 prodi:{label:"Program studi & rak DDC",fields:[
  {k:"fak",l:"Fakultas",t:"select",o:"FAK"},
  {k:"nama",l:"Nama program studi",t:"text"},
  {k:"rak",l:"Nomor kelas DDC / rak",t:"text"},
  {k:"lokasi",l:"Lokasi / keterangan rak",t:"text"}
 ]},
 mk:{label:"Mata kuliah per prodi",fields:[
  {k:"fak",l:"Fakultas",t:"select",o:"FAK"},
  {k:"prodi",l:"Nama program studi (persis)",t:"text"},
  {k:"nama",l:"Nama mata kuliah",t:"text"},
  {k:"kataKunci",l:"Kata kunci bawaan (opsional)",t:"text"}
 ]},
 panduan:{label:"Tahap panduan",fields:[
  {k:"judul",l:"Judul tahap",t:"text"},
  {k:"isi",l:"Penjelasan tahap",t:"area"},
  {k:"tujuan",l:"Halaman tujuan (mis. penelusuran, boolean, opac)",t:"text"},
  {k:"tombol",l:"Label tombol",t:"text"}
 ]},
 steps:{label:"Langkah cara akses",fields:[
  {k:"judul",l:"Judul langkah",t:"text"},
  {k:"isi",l:"Uraian langkah",t:"area"}
 ]},
 opac:{label:"Langkah OPAC & rak",fields:[
  {k:"judul",l:"Judul langkah",t:"text"},
  {k:"isi",l:"Uraian langkah",t:"area"}
 ]},
 ops:{label:"Operator Boolean",fields:[
  {k:"nama",l:"Nama / simbol operator",t:"text"},
  {k:"arti",l:"Arti & fungsi",t:"area"},
  {k:"contoh",l:"Contoh penggunaan",t:"text"}
 ]},
 faq:{label:"Pertanyaan umum (FAQ)",fields:[
  {k:"tanya",l:"Pertanyaan",t:"text"},
  {k:"jawab",l:"Jawaban",t:"area"}
 ]}
};
const admSite=[
 {k:"heroJudul",l:"Judul utama beranda",t:"text"},
 {k:"heroTeks",l:"Teks pengantar beranda",t:"area"},
 {k:"pengumuman",l:"Pengumuman berjalan (kosongkan jika tidak ada)",t:"text"},
 {k:"opacUrl",l:"URL Katalog OPAC UM",t:"text"},
 {k:"email",l:"Email layanan referensi",t:"text"},
 {k:"alamat",l:"Alamat perpustakaan",t:"text"},
 {k:"buka",l:"Jam buka (HH:MM)",t:"text"},
 {k:"tutup",l:"Jam tutup (HH:MM)",t:"text"}
];
function labelOf(col,x){return x.name||x.nama||x.title||x.judul||x.tanya||x.id||"Tanpa judul"}
function detailOf(col,x){
 if(col==="res")return [x.accessType==="UM"?"Langganan UM":"Akses terbuka",x.workType,x.url].filter(Boolean).join(" · ");
 if(col==="jum")return [x.accreditation,x.publisherUnit,x.url].filter(Boolean).join(" · ");
 if(col==="presets")return [x.k,x.label,x.query].filter(Boolean).join(" · ");
 if(col==="fak")return "Kode: "+x.id;
 if(col==="prodi")return [x.fak,x.rak?"DDC "+x.rak:"",x.lokasi].filter(Boolean).join(" · ");
 if(col==="mk")return [x.k,x.p,x.kataKunci?"KW: "+x.kataKunci:""].filter(Boolean).join(" · ");
 if(col==="ops")return [x.arti,x.contoh].filter(Boolean).join(" · ");
 return x.isi||x.jawab||"";
}
function waktu(ts){
 if(!ts)return "";
 const d=new Date(ts),diff=Math.max(0,Math.floor((Date.now()-ts)/1000));
 if(diff<60)return "Baru saja";
 if(diff<3600)return Math.floor(diff/60)+" mnt lalu";
 if(diff<86400)return Math.floor(diff/3600)+" jam lalu";
 return d.toLocaleDateString("id-ID",{day:"2-digit",month:"short"});
}
function jamWib(ts){
 if(!ts)return "";
 return new Date(ts).toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"})+" WIB";
}
function el(tag,cls="",txt=""){
 const n=document.createElement(tag);
 if(cls&&typeof cls==="string")n.className=cls;
 if(txt!==null&&txt!==undefined&&txt!==""){
  if(txt instanceof Node||(typeof txt==="object"&&typeof txt.nodeType==="number")){
   n.append(txt);
  }else if(typeof txt==="string"||typeof txt==="number"||typeof txt==="boolean"){
   n.textContent=String(txt);
  }
 }
 return n;
}
/* POC lokal di memori apabila pfCore tidak tersedia */
let pocChats=[
 {id:"c1",name:"Rina Pratama",prodi:"Teknologi Pendidikan · FIP",contact:"rina@um.ac.id",state:"menunggu",unread:1,updated:Date.now()-180000,done:false,messages:[{from:"user",name:"Rina Pratama",text:"Permisi Bu/Pak, bagaimana cara akses ScienceDirect dari rumah pakai SSO UM?",at:Date.now()-180000}]},
 {id:"c2",name:"Dimas Aditya",prodi:"Teknik Informatika · FT",contact:"08123456789",state:"aktif",unread:0,updated:Date.now()-900000,done:false,messages:[{from:"user",name:"Dimas Aditya",text:"Apakah ada referensi skripsi tentang computer vision di rak?",at:Date.now()-1200000},{from:"admin",name:"Pustakawan Referensi",text:"Silakan cek di OPAC UM dengan kata kunci computer vision atau kunjungi meja referensi.",at:Date.now()-900000}]}
];
let pocForms=[
 {id:"f1",nama:"Siti Nurhaliza",fakultas:"Fakultas Sastra (FS)",kontak:"siti.fs@um.ac.id",jenis:"Konsultasi literatur",isi:"Butuh bantuan kata kunci Boolean untuk topik pembelajaran bahasa Indonesia berbasis proyek.",at:Date.now()-3600000}
];
function ensurePocDefaults(){
 if(!CONTENT.mk||!CONTENT.mk.length){
  CONTENT.mk=[
   {id:"mk1",fak:"FIP",prodi:"Teknologi Pendidikan",nama:"Pengembangan Media Pembelajaran",kataKunci:"instructional media, multimedia learning"},
   {id:"mk2",fak:"FT",prodi:"Teknik Informatika",nama:"Pembelajaran Mesin",kataKunci:"machine learning, classification"}
  ];
  apply(CONTENT);
 }
}
function pocSaveLocal(col,item){
 ensurePocDefaults();
 const arr=CONTENT[col]||(CONTENT[col]=[]);
 if(item.id){
  const idx=arr.findIndex(x=>x.id===item.id);
  if(idx>=0)arr[idx]={...arr[idx],...item};else arr.push(item);
 }else{
  item.id=col+"_"+Date.now().toString(36);
  arr.push(item);
 }
 apply(CONTENT);
}
function pocDeleteLocal(col,id){
 if(!Array.isArray(CONTENT[col]))return;
 CONTENT[col]=CONTENT[col].filter(x=>x.id!==id);
 apply(CONTENT);
}