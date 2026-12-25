/* Mesin hitung faraid. Tanpa DOM, bisa diuji: node test/faraid.test.js
   hitung(orang, {g, metode}) -> {bagian:{id:{n,d,ket,mahjub}}, catatan:[...], sisa:{n,d}}
   orang: {id, rel:'ortu'|'saudara'|'pasangan'|'anak'|'cucu'|'keponakan'|'kakek', g:'L'|'P', jenis:'kandung'|'seayah'|'seibu', wafat, par}
   par = id anak/saudara/orang tua (yang wafat lebih dulu) penghubung cucu/keponakan/kakek-nenek
   metode: 'fikih' (jumhur, detail mazhab Syafi'i) | 'khi' (Kompilasi Hukum Islam + yurisprudensi MA) */
(function(root){
const gcd=(a,b)=>{while(b)[a,b]=[b,a%b];return a};
const F=(n,d=1n)=>{n=BigInt(n);d=BigInt(d);if(n===0n)return{n:0n,d:1n};let g=gcd(n,d);if((d/g)<0n)g=-g;return{n:n/g,d:d/g}};
const add=(a,b)=>F(a.n*b.d+b.n*a.d,a.d*b.d),sub=(a,b)=>F(a.n*b.d-b.n*a.d,a.d*b.d),mul=(a,b)=>F(a.n*b.n,a.d*b.d),div=(a,b)=>F(a.n*b.d,a.d*b.n);
const O=F(0),I=F(1),cmp=(a,b)=>{const x=a.n*b.d-b.n*a.d;return x<0n?-1:x>0n?1:0};
const str=f=>f.d===1n?String(f.n):f.n+'/'+f.d;

function hitung(orang,{g,metode='fikih'}){
  const khi=metode=='khi',hidup=orang.filter(o=>!o.wafat),byId=Object.fromEntries(orang.map(o=>[o.id,o]));
  const by=(rel,s,j)=>hidup.filter(o=>o.rel==rel&&(!s||o.g==s)&&(!j||o.jenis==j));
  const bagian={},catatan=[],grup=[];           // grup fardh: {org, f, ket, pas}
  let ash=null;                                 // {org, ket, bobot?}
  const mahjub=(os,ket)=>os.forEach(o=>bagian[o.id]={...O,ket,mahjub:true});
  const fardh=(org,n,d,ket,x={})=>{if(org.length)grup.push({org,f:F(n,d),ket,...x})};
  orang.filter(o=>o.wafat).forEach(o=>bagian[o.id]={...O,ket:'Wafat lebih dulu daripada pewaris',wafat:true});

  // Turunan pengganti hanya bermakna bila orang tuanya sudah wafat
  const lewat=(rel,s)=>by(rel,s).filter(o=>{const p=byId[o.par];if(p&&p.wafat)return true;mahjub([o],'Terhalang karena '+(rel=='kakek'?'anaknya (orang tua pewaris)':'orang tuanya')+' masih hidup');return false});
  const cucu=lewat('cucu'),kpn=lewat('keponakan'),kk=lewat('kakek');
  const ayah=by('ortu','L'),ibu=by('ortu','P'),pas=by('pasangan');
  const kakek=kk.filter(o=>o.g=='L'&&byId[o.par].g=='L'),nenek=kk.filter(o=>o.g=='P');
  mahjub(kk.filter(o=>o.g=='L'&&byId[o.par].g=='P'),'Kakek dari pihak ibu termasuk zawil arham, tidak mendapat bagian selama ada ahli waris utama');
  let al=by('anak','L'),ap=by('anak','P'),cl=[],cp=[];const ganti=[];
  if(khi){                                      // KHI 185: cucu menempati kedudukan orang tuanya
    orang.filter(o=>o.rel=='anak'&&o.wafat).forEach(o=>{const c=cucu.filter(x=>x.par==o.id);if(c.length){const v={id:'v'+o.id,g:o.g,c};ganti.push(v);(o.g=='L'?al:ap).push(v)}});
  }else{
    const dariL=cucu.filter(o=>byId[o.par].g=='L');cl=dariL.filter(o=>o.g=='L');cp=dariL.filter(o=>o.g=='P');
    mahjub(cucu.filter(o=>byId[o.par].g=='P'),'Cucu dari anak perempuan termasuk zawil arham; dalam KHI ia dapat menjadi ahli waris pengganti (Pasal 185)');
  }
  const tL=al.length+cl.length,tP=ap.length+cp.length,anak=tL+tP,ket=cl.length+cp.length?'anak/cucu':'anak';
  const kl=by('saudara','L','kandung'),kp=by('saudara','P','kandung');
  const sl=by('saudara','L','seayah'),sp=by('saudara','P','seayah'),si=by('saudara',null,'seibu');
  const nSdr=by('saudara').length,sdr=[...kl,...kp,...sl,...sp];

  // Pasangan
  if(pas.length){const l=g=='P';
    fardh(pas,1,l?(anak?4:2):(anak?8:4),(l?'Suami':'Istri')+(anak?', ada '+ket:', tidak ada anak')+(pas.length>1?', dibagi rata antar-istri':'')+(l?' (QS 4:12; KHI 179)':' (QS 4:12; KHI 180)'),{pas:true});}
  // Ibu dan nenek
  if(ibu.length){
    if(anak)fardh(ibu,1,6,`Ibu, ada ${ket} (QS 4:11; KHI 178)`);
    else if(nSdr>1)fardh(ibu,1,6,'Ibu, ada dua saudara atau lebih (QS 4:11; KHI 178)');
    else if(ayah.length&&pas.length)fardh(ibu,1,g=='P'?6:4,'Ibu: 1/3 dari sisa setelah bagian pasangan (gharrawain; KHI 178 ayat 2)');
    else fardh(ibu,1,3,'Ibu, tanpa anak dan kurang dari dua saudara (QS 4:11; KHI 178)');
    mahjub(nenek,'Terhalang oleh ibu');
  }else{
    const n=nenek.filter(o=>!(ayah.length&&byId[o.par].g=='L'));
    mahjub(nenek.filter(o=>!n.includes(o)),'Terhalang oleh ayah');
    fardh(n,1,6,'Nenek: 1/6'+(n.length>1?', dibagi rata':'')+' (hadis; ijmak)');
  }
  // Anak dan cucu
  const dua=(o,w)=>fardh(o,o.length>1?2:1,o.length>1?3:2,o.length>1?w+' dua orang atau lebih: 2/3 bersama (QS 4:11; KHI 176)':w+' tunggal (QS 4:11; KHI 176)');
  if(al.length){ash={org:[...al,...ap],ket:ap.length?'Sisa dibagi antar-anak, laki-laki 2 : perempuan 1 (QS 4:11; KHI 176)':'Anak laki-laki mengambil sisa (ashabah)'};
    const v=ganti.some(x=>x.g=='L');
    if(v&&!by('anak','L').length&&by('anak','P').length){ash.bobot=()=>1;ash.ket='Sisa dibagi rata antar-anak, karena bagian pengganti dibatasi Pasal 185 ayat 2 KHI';
      catatan.push('Cucu menggantikan anak laki-laki, sedangkan anak yang masih hidup hanya perempuan. Bagian pengganti dibatasi agar tidak melebihi anak perempuan (KHI 185 ayat 2). Penerapan ayat ini di pengadilan bisa berbeda.');}
    mahjub([...cl,...cp],'Cucu terhalang oleh anak laki-laki yang masih hidup; dalam KHI ia dapat menjadi ahli waris pengganti (Pasal 185)');}
  else{
    if(ap.length)dua(ap,'Anak perempuan');
    if(cl.length)ash={org:[...cl,...cp],ket:cp.length?'Sisa dibagi antar-cucu dari anak laki-laki, laki-laki 2 : perempuan 1':'Cucu laki-laki dari anak laki-laki mengambil sisa (ashabah)'};
    else if(cp.length){
      if(!ap.length)dua(cp,'Cucu perempuan dari anak laki-laki');
      else if(ap.length==1)fardh(cp,1,6,'Cucu perempuan dari anak laki-laki: 1/6 penyempurna 2/3 bersama satu anak perempuan');
      else mahjub(cp,'Terhalang karena dua anak perempuan sudah mengambil 2/3; dalam KHI ia dapat menjadi ahli waris pengganti (Pasal 185)');}
  }
  // Ayah, atau kakek bila ayah sudah wafat
  const bpk=ayah.length?ayah:kakek,nb=ayah.length?'Ayah':'Kakek';
  if(ayah.length)mahjub(kakek,'Terhalang oleh ayah');
  const tertutup=tL?(al.length?'anak laki-laki':'cucu laki-laki'):ayah.length?'ayah':khi&&anak?'anak perempuan (putusan MA No. 86 K/AG/1994)':'';
  const berbagi=!ayah.length&&kakek.length&&sdr.length&&!tertutup;
  if(bpk.length&&!berbagi){
    if(tL)fardh(bpk,1,6,`${nb}, ada ${al.length?'anak':'cucu'} laki-laki (QS 4:11${ayah.length?'; KHI 177':''})`);
    else if(tP){fardh(bpk,1,6,`${nb}: 1/6 ditambah sisa, karena hanya ada ${ap.length?'anak':'cucu'} perempuan (QS 4:11)`);ash={org:bpk}}
    else ash={org:bpk,ket:`${nb} mengambil seluruh sisa (ashabah), karena tidak ada anak`};
  }

  // Saudara
  if(tertutup)mahjub(sdr,'Terhalang oleh '+tertutup);
  else if(berbagi)jad();
  else{
    if(kl.length)ash={org:[...kl,...kp],ket:kp.length?'Sisa dibagi antar-saudara kandung, laki-laki 2 : perempuan 1 (QS 4:176; KHI 182)':'Saudara laki-laki kandung mengambil sisa (ashabah)'};
    else if(kp.length&&tP)ash={org:kp,ket:`Saudari kandung mengambil sisa bersama ${ap.length?'anak':'cucu'} perempuan (ashabah ma‘al ghair)`};
    else if(kp.length)fardh(kp,kp.length>1?2:1,kp.length>1?3:2,kp.length>1?'Saudari kandung dua orang atau lebih: 2/3 bersama (QS 4:176; KHI 182)':'Saudari kandung tunggal (QS 4:176; KHI 182)');
    if(kl.length)mahjub([...sl,...sp],'Terhalang oleh saudara laki-laki kandung');
    else if(kp.length&&tP)mahjub([...sl,...sp],'Terhalang oleh saudari kandung yang menjadi ashabah');
    else if(sl.length)ash={org:[...sl,...sp],ket:sp.length?'Sisa dibagi antar-saudara seayah, laki-laki 2 : perempuan 1':'Saudara laki-laki seayah mengambil sisa (ashabah)'};
    else if(sp.length){
      if(tP)ash={org:sp,ket:'Saudari seayah mengambil sisa bersama anak perempuan (ashabah ma‘al ghair)'};
      else if(!kp.length)fardh(sp,sp.length>1?2:1,sp.length>1?3:2,sp.length>1?'Saudari seayah dua orang atau lebih: 2/3 bersama':'Saudari seayah tunggal');
      else if(kp.length==1)fardh(sp,1,6,'Saudari seayah: 1/6 penyempurna 2/3 bersama satu saudari kandung');
      else mahjub(sp,'Terhalang karena dua saudari kandung sudah mengambil 2/3');
    }
  }
  if(si.length){
    if(anak||bpk.length)mahjub(si,'Saudara seibu terhalang oleh '+(ayah.length?'ayah':anak?ket:'kakek'));
    else fardh(si,1,si.length>1?3:6,si.length>1?'Saudara seibu dua orang atau lebih: 1/3 dibagi rata (QS 4:12; KHI 181)':'Saudara seibu seorang (QS 4:12; KHI 181)',{seibu:true});
  }
  // Keponakan: hanya anak laki-laki dari saudara laki-laki kandung/seayah (ashabah)
  if(kpn.length){
    const dari=j=>kpn.filter(o=>o.g=='L'&&byId[o.par].g=='L'&&byId[o.par].jenis==j),k1=dari('kandung'),k2=dari('seayah');
    const niece=kpn.filter(o=>!k1.includes(o)&&!k2.includes(o));
    mahjub(niece,'Bukan ahli waris ashabah (zawil arham); hanya keponakan laki-laki dari saudara laki-laki kandung/seayah yang mewarisi');
    if(khi&&!anak&&niece.some(o=>o.g=='P'&&byId[o.par].g=='L'&&byId[o.par].jenis=='kandung'))catatan.push('Anak perempuan dari saudara laki-laki kandung dapat diberi bagian lewat wasiat wajibah (SEMA No. 3 Tahun 2015). Besarnya ditetapkan hakim, jadi tidak dihitung di sini.');
    const hal=tL||khi&&anak?'anak atau cucu pewaris':ayah.length?'ayah':kakek.length?'kakek':ash?'saudara yang lebih dekat':'';
    if(hal)mahjub([...k1,...k2],'Terhalang oleh '+hal);
    else if(k1.length){ash={org:k1,ket:'Keponakan laki-laki dari saudara kandung mengambil sisa (ashabah)'};mahjub(k2,'Terhalang oleh keponakan dari saudara kandung')}
    else if(k2.length)ash={org:k2,ket:'Keponakan laki-laki dari saudara seayah mengambil sisa (ashabah)'};
  }

  // Kakek bersama saudara kandung/seayah (Zaid bin Tsabit; Syafi'i, Maliki, Hanbali)
  function jad(){
    const j=grup.reduce((s,x)=>add(s,x.f),O),sisa=sub(I,j);
    catatan.push('Kakek mewarisi bersama saudara menurut pendapat Zaid bin Tsabit (Syafi‘i, Maliki, Hanbali): kakek mengambil bagian yang paling menguntungkan. Menurut Hanafi, saudara terhalang oleh kakek.');
    if(g=='P'&&pas.length&&ibu.length&&!anak&&sdr.length==1&&sdr[0].g=='P'){   // akdariyyah
      grup.push({org:[kakek[0],sdr[0]],f:F(2,3),ket:'Akdariyyah: bagian kakek dan saudari digabung, lalu dibagi 2 : 1',bobot:o=>o.g=='L'?2:1});return}
    const w=2*(kl.length+sl.length)+kp.length+sp.length,muq=mul(sisa,F(2,2+w));
    const ops=grup.length?[[F(1,6),'1/6 harta'],[mul(sisa,F(1,3)),'1/3 sisa']]:[[F(1,3),'1/3 harta']];ops.push([muq,'muqasamah (dihitung seperti saudara laki-laki)']);
    if(cmp(sisa,F(1,6))<=0){fardh(kakek,1,6,'Kakek bersama saudara: 1/6 harta');sdr.forEach(o=>bagian[o.id]={...O,ket:'Ashabah, tetapi harta sudah habis untuk bagian tetap'});return}
    let best=ops[0];ops.forEach(o=>{if(cmp(o[0],best[0])>0)best=o});
    const s2=sub(sisa,best[0]),bagi=(os,f,k)=>{const c=os.some(o=>o.g=='L')?o=>o.g=='L'?2:1:()=>1,t=os.reduce((s,o)=>s+c(o),0);os.forEach(o=>bagian[o.id]={...mul(f,F(c(o),t)),ket:k})};
    bagian[kakek[0].id]={...best[0],ket:'Kakek bersama saudara: '+best[1]};
    const sy=[...sl,...sp];
    if(kl.length){bagi([...kl,...kp],s2,'Sisa setelah kakek, dibagi antar-saudara kandung');mahjub(sy,'Terhalang oleh saudara laki-laki kandung')}
    else if(kp.length&&sy.length){const cap=kp.length>1?F(2,3):F(1,2),f=cmp(cap,s2)<0?cap:s2,r=sub(s2,f);bagi(kp,f,'Saudari kandung bersama kakek dan saudara seayah');bagi(sy,r,r.n?'Sisa setelah kakek dan saudari kandung':'Sisa sudah habis untuk kakek dan saudari kandung')}
    else bagi(kp.length?kp:sy,s2,'Sisa setelah bagian kakek');
    ash={org:[]};
  }

  let jml=grup.reduce((s,x)=>add(s,x.f),O);
  // Musytarakah: suami + ibu/nenek + >=2 seibu + saudara kandung laki-laki, sisa nol
  const gs=grup.find(x=>x.seibu);
  if(gs&&si.length>1&&kl.length&&cmp(jml,I)==0){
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
        :'Terjadi rad: sisa dikembalikan secara berimbang kepada ahli waris sedarah; suami/istri tidak ikut (pendapat jumhur).')+(khi&&anak?'':' Ini berlaku bila tidak ada ashabah lain, misalnya paman dari pihak ayah atau anak laki-lakinya.'));
    }else if(grup.length)catatan.push('Sisa di luar bagian pasangan menjadi hak kerabat lain (ashabah atau zawil arham) atau baitulmal, karena menurut jumhur pasangan tidak menerima rad.');
  }
  if(ash){
    const camp=ash.org.some(o=>o.g=='L')&&ash.org.some(o=>o.g=='P'),bob=ash.bobot||(o=>camp&&o.g=='L'?2:1),t=ash.org.reduce((s,o)=>s+bob(o),0);
    ash.org.forEach(o=>{bagian[o.id]={...mul(sisa,F(bob(o),t)),ket:ash.ket||''};if(cmp(sisa,O)==0&&ash.ket)bagian[o.id].ket='Ashabah, tetapi harta sudah habis untuk bagian tetap'});
    sisa=O;
  }
  grup.forEach(x=>{const b=x.bobot||(()=>1),t=x.org.reduce((s,o)=>s+b(o),0);x.org.forEach(o=>{const f=mul(x.f,F(b(o),t)),a=bagian[o.id];
    bagian[o.id]={...(a?add(a,f):f),ket:x.ket}})});
  // Turunkan bagian anak yang digantikan kepada para cucu
  ganti.forEach(v=>{const f=bagian[v.id],c=v.c.some(o=>o.g=='L')?o=>o.g=='L'?2:1:()=>1,t=v.c.reduce((s,o)=>s+c(o),0);delete bagian[v.id];
    v.c.forEach(o=>bagian[o.id]={...mul(f,F(c(o),t)),ket:`Ahli waris pengganti ${v.g=='L'?'anak laki-laki':'anak perempuan'} yang wafat lebih dulu (KHI 185)`})});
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
