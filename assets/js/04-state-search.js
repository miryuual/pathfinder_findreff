"use strict";
/* ===== 04-state-search.js — state UI (st), filter fakultas, mesin pencarian Boolean (compile/match) ===== */
let cur="ALL",PR="";
const st={
 q:{},pg:{},sel:{},
 groups:[{text:""},{text:""}],
 exclude:"",formula:"",form:{},
 w:{step:1,fac:"",prodi:"",mk:"",k:["","",""],formula:"",tab:"opac",checks:{}}
};
const facName=k=>k==="ALL"?"Semua fakultas":F[k][0];
const inF=x=>cur==="ALL"||x.isGeneral||(x.faculties||[]).includes(cur);
const inJ=x=>cur==="ALL"||(x.faculties||[]).includes(cur);
const norm=s=>String(s).toLowerCase().replace(/[“”]/g,'"');
/* Mesin Boolean: AND, OR, NOT (huruf besar), "frasa", kata* dan tanda kurung. Spasi berarti AND. */
function compile(q){
 const tk=String(q||"").replace(/[“”]/g,'"').match(/"[^"]*"?|\(|\)|[^\s()"]+/g)||[];
 let i=0,err="";
 const bad=m=>{err=err||m;return null};
 const term=w=>{
  const ph=w[0]==='"';let v=w.replace(/"/g,"").toLowerCase().trim();
  if(!v.replace(/\*/g,""))return null;
  const body=v.split("*").map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("[\\p{L}\\p{N}]*");
  const end=ph&&/"$/.test(w)&&w.length>1?"(?![\\p{L}\\p{N}])":"";
  const re=new RegExp("(?<![\\p{L}\\p{N}])"+body+end,"u");
  return t=>re.test(t);
 };
 const or=()=>{let a=and();while(tk[i]==="OR"){i++;const x=a,y=and();if(!y)bad("Tambahkan kata setelah OR.");a=x&&y?t=>x(t)||y(t):x||y}return a};
 const and=()=>{let a=not();while(i<tk.length&&tk[i]!=="OR"&&tk[i]!==")"){const explicit=tk[i]==="AND";if(explicit)i++;const x=a,y=not();if(!y&&explicit)bad("Tambahkan kata setelah AND.");a=x&&y?t=>x(t)&&y(t):x||y}return a};
 const not=()=>{if(tk[i]==="NOT"){i++;const x=not();if(!x)return bad("Tambahkan kata setelah NOT.");return t=>!x(t)}return atom()};
 const atom=()=>{const w=tk[i];if(w===undefined||w==="AND"||w==="OR")return bad("Rumus belum lengkap.");if(w===")")return null;i++;if(w==="("){const a=or();if(tk[i]===")")i++;else bad("Kurung belum ditutup.");return a}return term(w)};
 let f=null;if(tk.length){f=or();if(i<tk.length)bad("Ada kurung tutup berlebih.")}
 return {err,test:f?s=>f(norm(s)):()=>true};
}
const match=(q,...f)=>compile(q).test(f.join(" \n "));
const sinta=x=>/^Sinta/.test(x.accreditation||"")?x.accreditation:"Belum terakreditasi";
const shortUrl=u=>u.replace(/^https?:\/\//,"");
const presets=()=>Object.entries(D.fd).flatMap(([k,v])=>(v.presetQueries||[]).map(p=>({...p,k})));
const subjek=p=>p.replace(/^(Pendidikan Profesi |Pendidikan Guru |Pendidikan |Ilmu |Teknik )(?=\S)/,m=>/Teknik|Guru|Ilmu/.test(m)?m:"");
const ext='target="_blank" rel="noopener noreferrer"';
