/* Mesin hitung faraid. Tanpa DOM, bisa diuji: node test/faraid.test.js
   hitung(orang, {g, metode}) -> {bagian:{id:{n,d,ket,mahjub}}, catatan:[...], sisa:{n,d}}
   orang: {id, rel:'ortu'|'saudara'|'pasangan'|'anak', g:'L'|'P', jenis:'kandung'|'seayah'|'seibu'}
   metode: 'fikih' (jumhur, detail mazhab Syafi'i) | 'khi' (Kompilasi Hukum Islam + yurisprudensi MA) */
(function(root){
const gcd=(a,b)=>{while(b)[a,b]=[b,a%b];return a};
const F=(n,d=1n)=>{n=BigInt(n);d=BigInt(d);if(n===0n)return{n:0n,d:1n};const g=gcd(n,d);return{n:n/g,d:d/g}};
const add=(a,b)=>F(a.n*b.d+b.n*a.d,a.d*b.d),sub=(a,b)=>F(a.n*b.d-b.n*a.d,a.d*b.d),mul=(a,b)=>F(a.n*b.n,a.d*b.d),div=(a,b)=>F(a.n*b.d,a.d*b.n);
const O=F(0),I=F(1),cmp=(a,b)=>{const x=a.n*b.d-b.n*a.d;return x<0n?-1:x>0n?1:0};
const str=f=>f.d===1n?String(f.n):f.n+'/'+f.d;

function hitung(orang,{g,metode='fikih'}){
  const khi=metode=='khi',by=(rel,s,j)=>orang.filter(o=>o.rel==rel&&(!s||o.g==s)&&(!j||o.jenis==j));
  const ayah=by('ortu','L'),ibu=by('ortu','P'),pas=by('pasangan');
  const al=by('anak','L'),ap=by('anak','P'),anak=al.length+ap.length;
  const kl=by('saudara','L','kandung'),kp=by('saudara','P','kandung');
  const sl=by('saudara','L','seayah'),sp=by('saudara','P','seayah'),si=by('saudara',null,'seibu');
  const nSdr=by('saudara').length;
  const bagian={},catatan=[],grup=[];           // grup fardh: {org, f, ket, pas}
  let ash=null;                                 // {org, ket}
  const mahjub=(os,ket)=>os.forEach(o=>bagian[o.id]={...O,ket,mahjub:true});
  const fardh=(org,n,d,ket,x={})=>{if(org.length)grup.push({org,f:F(n,d),ket,...x})};

  // Pasangan
  if(pas.length){const l=g=='P';
    fardh(pas,1,l?(anak?4:2):(anak?8:4),(l?'Suami':'Istri')+(anak?', ada anak':', tidak ada anak')+(pas.length>1?', dibagi rata antar-istri':'')+(l?' (QS 4:12; KHI 179)':' (QS 4:12; KHI 180)'),{pas:true});}
  // Ayah
  if(ayah.length){
    if(al.length)fardh(ayah,1,6,'Ayah, ada anak laki-laki (QS 4:11; KHI 177)');
    else if(ap.length){fardh(ayah,1,6,'Ayah: 1/6 ditambah sisa, karena hanya ada anak perempuan (QS 4:11)');ash={org:ayah}}
    else ash={org:ayah,ket:'Ayah mengambil seluruh sisa (ashabah), karena tidak ada anak'};
  }
  // Ibu
  if(ibu.length){
    if(anak)fardh(ibu,1,6,'Ibu, ada anak (QS 4:11; KHI 178)');
    else if(nSdr>1)fardh(ibu,1,6,'Ibu, ada dua saudara atau lebih (QS 4:11; KHI 178)');
    else if(ayah.length&&pas.length){fardh(ibu,1,g=='P'?6:4,'Ibu: 1/3 dari sisa setelah bagian pasangan (gharrawain; KHI 178 ayat 2)');}
    else fardh(ibu,1,3,'Ibu, tanpa anak dan kurang dari dua saudara (QS 4:11; KHI 178)');
  }
  // Anak
  if(al.length)ash={org:[...al,...ap],ket:ap.length?'Sisa dibagi antar-anak, laki-laki 2 : perempuan 1 (QS 4:11; KHI 176)':'Anak laki-laki mengambil sisa (ashabah)'};
  else if(ap.length)fardh(ap,ap.length>1?2:1,ap.length>1?3:2,ap.length>1?'Anak perempuan dua orang atau lebih: 2/3 bersama (QS 4:11; KHI 176)':'Anak perempuan tunggal (QS 4:11; KHI 176)');

  // Saudara
  const hj=al.length?'anak laki-laki':ayah.length?'ayah':khi&&ap.length?'anak perempuan (putusan MA No. 86 K/AG/1994)':'';
  let musy=false;
  if(hj){mahjub([...kl,...kp,...sl,...sp],'Terhalang oleh '+hj);}
  else{
    if(kl.length)ash={org:[...kl,...kp],ket:kp.length?'Sisa dibagi antar-saudara kandung, laki-laki 2 : perempuan 1 (QS 4:176; KHI 182)':'Saudara laki-laki kandung mengambil sisa (ashabah)'};
    else if(kp.length&&ap.length)ash={org:kp,ket:'Saudari kandung mengambil sisa bersama anak perempuan (ashabah ma‘al ghair)'};
    else if(kp.length)fardh(kp,kp.length>1?2:1,kp.length>1?3:2,kp.length>1?'Saudari kandung dua orang atau lebih: 2/3 bersama (QS 4:176; KHI 182)':'Saudari kandung tunggal (QS 4:176; KHI 182)');
    if(kl.length)mahjub([...sl,...sp],'Terhalang oleh saudara laki-laki kandung');
    else if(kp.length&&ap.length)mahjub([...sl,...sp],'Terhalang oleh saudari kandung yang menjadi ashabah');
    else if(sl.length)ash={org:[...sl,...sp],ket:sp.length?'Sisa dibagi antar-saudara seayah, laki-laki 2 : perempuan 1':'Saudara laki-laki seayah mengambil sisa (ashabah)'};
    else if(sp.length){
      if(ap.length)ash={org:sp,ket:'Saudari seayah mengambil sisa bersama anak perempuan (ashabah ma‘al ghair)'};
      else if(!kp.length)fardh(sp,sp.length>1?2:1,sp.length>1?3:2,sp.length>1?'Saudari seayah dua orang atau lebih: 2/3 bersama':'Saudari seayah tunggal');
      else if(kp.length==1)fardh(sp,1,6,'Saudari seayah: 1/6 penyempurna 2/3 bersama satu saudari kandung');
      else mahjub(sp,'Terhalang karena dua saudari kandung sudah mengambil 2/3');
    }
  }
  if(si.length){
    if(anak||ayah.length)mahjub(si,'Saudara seibu terhalang oleh '+(ayah.length?'ayah':'anak'));
    else fardh(si,1,si.length>1?3:6,si.length>1?'Saudara seibu dua orang atau lebih: 1/3 dibagi rata (QS 4:12; KHI 181)':'Saudara seibu seorang (QS 4:12; KHI 181)',{seibu:true});
  }

  let jml=grup.reduce((s,x)=>add(s,x.f),O);
  // Musytarakah: suami + ibu + >=2 seibu + saudara kandung laki-laki, sisa nol
  const gs=grup.find(x=>x.seibu);
  if(gs&&si.length>1&&kl.length&&cmp(jml,I)==0){musy=true;
    gs.org=[...si,...kl,...kp];gs.ket='Musytarakah: saudara kandung bergabung dengan saudara seibu dalam 1/3, dibagi rata';ash=null;
    catatan.push('Kasus musytarakah: sisa habis sehingga saudara kandung ikut berbagi 1/3 dengan saudara seibu (pendapat Syafi‘i dan Maliki; menurut Hanafi dan Hanbali saudara kandung tidak mendapat bagian).');}

  let sisa=sub(I,jml);
  if(cmp(jml,I)>0){
    catatan.push(`Terjadi aul: jumlah bagian ${str(jml)} melebihi 1, sehingga semua bagian tetap diperkecil secara proporsional (KHI 192).`);
    grup.forEach(x=>{x.f=div(x.f,jml);x.ket+=' · dikurangi aul'});sisa=O;
  }else if(!ash&&cmp(sisa,O)>0){
    const pen=grup.filter(x=>khi||!x.pas),tot=pen.reduce((s,x)=>add(s,x.f),O);
    if(pen.length){
      const k=div(add(tot,sisa),tot);
      pen.forEach(x=>{x.f=mul(x.f,k);x.ket+=' · ditambah rad'});sisa=O;
      catatan.push((khi?'Terjadi rad: sisa dikembalikan secara berimbang kepada semua ahli waris, termasuk pasangan, sesuai bunyi Pasal 193 KHI. Sebagian putusan pengadilan tidak memberi rad kepada pasangan.'
        :'Terjadi rad: sisa dikembalikan secara berimbang kepada ahli waris sedarah; suami/istri tidak ikut (pendapat jumhur).')+' Ini berlaku bila tidak ada ashabah lain, misalnya cucu laki-laki, kakek, keponakan laki-laki, atau paman.');
    }else if(grup.length)catatan.push('Sisa di luar bagian pasangan menjadi hak kerabat lain (ashabah atau zawil arham) atau baitulmal, karena menurut jumhur pasangan tidak menerima rad.');
  }
  if(ash){
    const bob=o=>o.g=='L'?2:1,camp=ash.org.some(o=>o.g=='L')&&ash.org.some(o=>o.g=='P'),t=ash.org.reduce((s,o)=>s+(camp?bob(o):1),0);
    ash.org.forEach(o=>{bagian[o.id]={...mul(sisa,F(camp?bob(o):1,t)),ket:ash.ket||'',ash:true}});
    if(cmp(sisa,O)==0&&ash.ket)ash.org.forEach(o=>bagian[o.id].ket='Ashabah, tetapi harta sudah habis untuk bagian tetap');
    sisa=O;
  }
  grup.forEach(x=>x.org.forEach(o=>{const f=div(x.f,F(x.org.length)),a=bagian[o.id];
    bagian[o.id]={...(a?add(a,f):f),ket:x.ket}}));
  return{bagian,catatan,sisa};
}

// Bagi rupiah bulat: jumlah seluruh bagian selalu tepat sama dengan harta
function bagiRupiah(total,daftar){
  const T=BigInt(Math.max(0,Math.round(total)));
  const r=daftar.map((x,i)=>{const p=T*x.n;return{i,q:p/x.d,s:Number(p%x.d)/Number(x.d)}});
  let sum=r.reduce((s,x)=>s+x.q,0n),target=r.reduce((s,x)=>s+x.s,0),k=Math.round(target);
  [...r].sort((a,b)=>b.s-a.s||a.i-b.i).slice(0,k).forEach(x=>x.q+=1n);
  return r.map(x=>Number(x.q));
}

// Harta bersih: harta bersama -> jenazah -> hutang -> wasiat (maks. 1/3)
function hartaBersih({aset=[],hutang=[],jenazah=0,wasiat=0},adaPasangan){
  const v=x=>+x||0,kotor=aset.reduce((s,a)=>s+v(a.v),0);
  const gono=adaPasangan?aset.reduce((s,a)=>s+(a.bersama?Math.floor(v(a.v)/2):0),0):0;
  const jh=hutang.reduce((s,a)=>s+v(a.v),0),stlh=kotor-gono-v(jenazah)-jh,dasar=Math.max(0,stlh);
  const w=Math.min(v(wasiat),Math.floor(dasar/3));
  return{kotor,gono,hutang:jh,jenazah:v(jenazah),wasiat:w,wasiatPotong:v(wasiat)>w,kurang:Math.max(0,-stlh),bersih:dasar-w};
}
const api={hitung,bagiRupiah,hartaBersih,str};
if(typeof module!='undefined'&&module.exports)module.exports=api;else root.Faraid=api;
})(this);
