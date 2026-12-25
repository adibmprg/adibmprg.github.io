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
// acak: total selalu 1 (atau + sisa), tak ada negatif, rupiah pas
const ks='Slp KkYyMm'.replace(' ','');
for(let i=0;i<30000;i++){const g=Math.random()<.5?'L':'P';let s='';if(Math.random()<.5)s+='A';if(Math.random()<.5)s+='I';if(Math.random()<.6)s+='S';
  for(let j=Math.floor(Math.random()*6);j--;)s+='lpKkYyMm'[Math.floor(Math.random()*8)];
  for(const m of['fikih','khi']){const {r,t}=run(g,s,m),b=Object.values(r.bagian);A.equal(b.length,s.length,s);
    if(!s)continue;let num=r.sisa.n,den=r.sisa.d;b.forEach(f=>{A(f.n>=0n);num=num*f.d+f.n*den;den*=f.d});A(num===den,`${g} ${s} ${m}: ${t}`);
    const tot=Math.floor(Math.random()*1e13),rp=bagiRupiah(tot,[...b,r.sisa]);A.equal(rp.reduce((x,y)=>x+y,0),tot);}}
const h=hartaBersih({aset:[{v:900,bersama:true},{v:150}],hutang:[{v:90}],jenazah:10,wasiat:900},true);
A.deepEqual(h,{kotor:1050,gono:450,hutang:90,jenazah:10,wasiat:166,wasiatPotong:true,kurang:0,bersih:334});
A.equal(hartaBersih({aset:[{v:10}],hutang:[{v:50}]},false).kurang,40);
console.log('OK',n,'kasus + 60.000 acak');
