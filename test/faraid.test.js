const {hitung,bagiRupiah,hartaBersih,str}=require('../faraid.js'),A=require('assert');
// kode: S pasangan, A ayah, I ibu, l/p anak, K/k kandung L/P, Y/y seayah, M/m seibu
const M={S:['pasangan'],A:['ortu','L'],I:['ortu','P'],l:['anak','L'],p:['anak','P'],K:['saudara','L','kandung'],k:['saudara','P','kandung'],Y:['saudara','L','seayah'],y:['saudara','P','seayah'],M:['saudara','L','seibu'],m:['saudara','P','seibu']};
const run=(g,s,metode)=>{const o=[...s].map((c,i)=>({id:i,rel:M[c][0],g:M[c][1]||(g=='L'?'P':'L'),jenis:M[c][2]}));const r=hitung(o,{g,metode});return{r,t:o.map(x=>str(r.bagian[x.id])).join(' ')+(r.sisa.n?' sisa '+str(r.sisa):'')}};
let n=0;const T=(g,s,exp,m)=>{A.equal(run(g,s,m).t,exp,`${g} ${s} ${m||''}`);n++};
T('L','Slp','1/8 7/12 7/24');
T('P','Slp','1/4 1/2 1/4');
T('L','SAIlp','1/8 1/6 1/6 13/36 13/72');
T('P','SAI','1/2 1/3 1/6');             // gharrawain
T('L','SAI','1/4 1/2 1/4');
T('L','SAIpp','1/9 4/27 4/27 8/27 8/27'); // mimbariyah, aul 27
T('P','SAIp','3/13 2/13 2/13 6/13');    // aul 13
T('L','AIp','1/3 1/6 1/2');             // ayah 1/6 + sisa
T('L','AIKK','5/6 1/6 0 0');            // saudara terhalang, ibu tetap 1/6
T('L','AIK','2/3 1/3 0');
T('P','Skk','3/7 2/7 2/7');             // aul 7
T('P','SIkkmm','3/10 1/10 1/5 1/5 1/10 1/10'); // syuraihiyah, aul 10
T('P','SIMmKk','1/2 1/6 1/12 1/12 1/12 1/12'); // musytarakah
T('P','SIMmYy','1/2 1/6 1/6 1/6 0 0');  // seayah tidak ikut musytarakah
T('P','SIMK','1/2 1/6 1/6 1/6');        // satu seibu: bukan musytarakah
T('L','ky','3/4 1/4');                  // 1/2+1/6 rad
T('L','kkyM','2/5 2/5 0 1/5');          // 2/3+1/6 rad
T('L','kkYy','1/3 1/3 2/9 1/9');
T('L','pk','1/2 1/2');                  // ma'al ghair
T('L','pkY','1/2 1/2 0');
T('L','pKk','1/2 1/3 1/6');
T('L','pMm','1 0 0');
T('L','pkY','1 0 0','khi');             // anak perempuan menghijab
T('L','Sp','1/8 7/8');                  // rad tanpa istri
T('L','Sp','1/5 4/5','khi');            // rad semua
T('L','Ip','1/4 3/4');
T('L','SIp','1/8 7/32 21/32');
T('L','S','1/4 sisa 3/4');T('L','S','1','khi');
T('L','SSSSl','1/32 1/32 1/32 1/32 7/8');
T('L','lAKkYyMm','5/6 1/6 0 0 0 0 0 0');
T('L','',' sisa 1');

// Susunan bertingkat: "x[..]" = x wafat lebih dulu, isi kurung = anaknya (atau orang tuanya untuk A/I)
const run2=(g,s,metode)=>{const o=[];let par=null;for(const c of s){if(c=='['){o.at(-1).wafat=true;par=o.at(-1);continue}if(c==']'){par=null;continue}
  if(par)o.push({id:o.length,par:par.id,g:c,rel:par.rel=='anak'?'cucu':par.rel=='ortu'?'kakek':'keponakan'});
  else o.push({id:o.length,rel:M[c][0],g:M[c][1]||(g=='L'?'P':'L'),jenis:M[c][2]})}
  const r=hitung(o,{g,metode});return{r,o,t:o.filter(x=>!x.wafat).map(x=>str(r.bagian[x.id])).join(' ')+(r.sisa.n?' sisa '+str(r.sisa):'')}};
const U=(g,s,e,m)=>{A.equal(run2(g,s,m).t,e,`${g} ${s} ${m||''}`);n++};
U('L','ll[LP]','1 0 0');U('L','ll[LP]','1/2 1/3 1/6','khi');
U('L','lp[LP]','1 0 0');U('L','lp[LP]','2/3 2/9 1/9','khi');
U('L','pl[P]','3/4 1/4');                 // 1/2 + 1/6, rad
U('L','pl[P]','1/2 1/2','khi');           // dibatasi Pasal 185 (2)
U('L','ppl[P]','1/2 1/2 0');U('L','ppl[LP]','1/3 1/3 2/9 1/9');
U('L','Sl[L]K','1/8 7/8 0');U('L','Sl[P]k','1/8 1/2 3/8');
U('L','A[LP]I[LP]','5/6 1/12 0 1/12');    // kakek sisa, dua nenek berbagi 1/6
U('L','AI[P]l','1/6 1/6 2/3');U('L','A[P]Il','0 1/6 5/6');U('L','A[P]I[P]','1/2 1/2');
U('P','SA[L]I','1/2 1/6 1/3');            // kakek tidak menjadikan gharrawain
// Kakek bersama saudara (contoh As-Sabuni & kasus klasik)
U('L','A[L]KY','1/3 2/3 0');U('L','kA[L]Yyy','1/2 1/3 1/12 1/24 1/24');
U('L','IA[L]Ky','1/6 1/3 1/2 0');U('L','IA[L]kYY','1/6 5/18 1/2 1/36 1/36');
U('L','A[L]K','1/2 1/2');U('L','A[L]kkkkk','1/3 2/15 2/15 2/15 2/15 2/15');
U('P','SIA[L]k','1/3 2/9 8/27 4/27');     // akdariyyah
U('P','SIA[L]K','1/2 1/3 1/6 0');
U('L','IA[L]k','1/3 4/9 2/9');            // kharqa'
U('P','SIppA[L]K','1/5 2/15 4/15 4/15 2/15 0'); // aul 15
U('L','A[L]Mm','1 0 0');U('L','lA[L]K','5/6 1/6 0');
// Keponakan
U('L','SK[LP]','1/4 3/4 0');U('L','kK[LL]','1/2 1/4 1/4');U('L','pkK[L]','1/2 1/2 0');U('L','YK[L]','1 0');
U('L','K[L]Y[L]','1 0');U('L','pK[L]','1/2 1/2');U('L','pK[L]','1 0','khi');U('L','Sk[L]','1/4 0 sisa 3/4');
// acak: total selalu 1, tak ada negatif, semua orang punya hasil, rupiah pas
const R=k=>Math.floor(Math.random()*k),an=()=>{let s='';for(let i=1+R(3);i--;)s+='LP'[R(2)];return s},ot=()=>['L','P','LP'][R(3)];
for(let i=0;i<30000;i++){const g='LP'[R(2)];let s='';for(const c of'AI')if(R(2))s+=c+(R(2)?`[${ot()}]`:'');if(R(5)>1)s+='S';
  for(let j=R(6);j--;){s+='lpKkYyMm'[R(8)];if(!R(4))s+=`[${an()}]`}
  for(const m of['fikih','khi']){const {r,o,t}=run2(g,s,m),b=Object.values(r.bagian);A.equal(b.length,o.length,s);
    if(!s)continue;let num=r.sisa.n,den=r.sisa.d;b.forEach(f=>{A(f.n>=0n);A(f.ket,s+m);num=num*f.d+f.n*den;den*=f.d});A(num===den,`${g} ${s} ${m}: ${t}`);
    const tot=R(1e13),rp=bagiRupiah(tot,[...b,r.sisa]);A.equal(rp.reduce((x,y)=>x+y,0),tot);}}
const h=hartaBersih({aset:[{v:900,bersama:true},{v:150}],hutang:[{v:90}],jenazah:10,wasiat:900},true);
A.deepEqual(h,{kotor:1050,gono:450,hutang:90,jenazah:10,wasiat:166,wasiatPotong:true,kurang:0,bersih:334});
A.equal(hartaBersih({aset:[{v:10}],hutang:[{v:50}]},false).kurang,40);
console.log('OK',n,'kasus + 60.000 acak');
