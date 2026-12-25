/* Antarmuka Penghitung Warisan (#waris): bagan keluarga interaktif. Hitungan ada di faraid.js */
{
const $=id=>document.getElementById(id),{hitung,bagiRupiah,hartaBersih,str}=Faraid;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rp=n=>'Rp '+Math.round(n).toLocaleString('id-ID');
const KEY='mpg-waris',kosong=()=>({g:'',nama:'',orang:[],aset:[],hutang:[],jenazah:'',wasiat:'',metode:'fikih',seq:1});
let S=kosong(),muat=false,urung=null;
try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&Array.isArray(x.orang))S={...S,...x}}catch(e){}
const simpan=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const id=()=>'n'+S.seq++;
const balik=g=>g=='L'?'P':'L';
const rel=r=>S.orang.filter(o=>o.rel==r);
const gender=o=>o.rel=='pasangan'?balik(S.g):o.g;
const sebut=o=>{const l=gender(o)=='L';return o.rel=='cucu'?(l?'Cucu laki-laki':'Cucu perempuan'):o.rel=='keponakan'?(l?'Keponakan laki-laki':'Keponakan perempuan'):o.rel=='kakek'?(l?'Kakek':'Nenek'):o.rel=='ortu'?(l?'Ayah':'Ibu'):o.rel=='pasangan'?(l?'Suami':'Istri'):o.rel=='anak'?(l?'Anak laki-laki':'Anak perempuan'):(l?'Saudara ':'Saudari ')+o.jenis};
const namaOf=o=>{if(o.nama)return o.nama;const k=S.orang.filter(x=>!x.nama&&sebut(x)==sebut(o));return sebut(o)+(k.length>1?' '+(k.indexOf(o)+1):'')};
const TURUN={anak:'cucu',saudara:'keponakan',ortu:'kakek'};
const turunan=o=>S.orang.filter(x=>x.par==o.id);
const lewatSiapa=o=>{const p=o.par&&S.orang.find(x=>x.id==o.par);return p?(o.rel=='kakek'?' dari pihak '+(p.g=='L'?'ayah':'ibu'):' dari '+namaOf(p)):''};
const mayit=()=>S.g=='L'?'Almarhum':'Almarhumah';
const boleh=(r,par)=>r=='kakek'?S.orang.filter(o=>o.par==par).length<2:r=='ortu'?rel(r).length<2:r=='pasangan'?rel(r).length<(S.g=='L'?4:1):rel(r).length<30;
const LABEL={ortu:'Orang tua',saudara:'Saudara',pasangan:'Pasangan',anak:'Anak',cucu:'Cucu',keponakan:'Keponakan',kakek:'Kakek/nenek'};
const labelRel=r=>r=='pasangan'?(S.g=='L'?'Istri':'Suami'):LABEL[r];

const avatar=(g,c='')=>g=='L'
 ?`<svg class="wav L ${c}" viewBox="0 0 32 32" aria-hidden="true"><path d="M4 32c0-8 5-11 12-11s12 3 12 11z"/><circle cx="16" cy="14" r="6.5" class="muka"/><path d="M8.6 11.5 9.6 5q6.4-2.6 12.8 0l1 6.5q-7.4-2-14.8 0z"/></svg>`
 :`<svg class="wav P ${c}" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3c-7 0-9.500 5-9.500 11 0 5-1.500 7-3.500 9.500 0 0 0 5 1 8.500h24c1-3.500 1-8.500 1-8.500-2-2.500-3.500-4.500-3.500-9.500 0-6-2.500-11-9.500-11z"/><ellipse cx="16" cy="14" rx="5.200" ry="6" class="muka"/></svg>`;

/* ---------- hitung ---------- */
function kira(metode=S.metode){
  const org=S.orang.map(o=>({...o,g:gender(o)})),r=hitung(org,{g:S.g,metode}),h=hartaBersih(S,rel('pasangan').length>0);
  const uang=bagiRupiah(h.bersih,[...org.map(o=>r.bagian[o.id]),r.sisa]);
  return{...r,h,uang:Object.fromEntries(org.map((o,i)=>[o.id,uang[i]])),uangSisa:uang[org.length]};
}

/* ---------- bagan ---------- */
const W=148,H=126,G=12,V=44,PB=44,PW=84,PH=70;
function gambar(){
  $('w-mulai').hidden=!!S.g;$('w-isi').hidden=!S.g;if(!S.g)return;
  const K=kira(),h=K.h;
  // bilah harta
  $('w-total').textContent=rp(h.kotor);
  const pot=h.kotor-h.bersih;
  $('w-bersih').textContent=h.kotor||h.hutang?(h.kurang?`Hutang dan biaya melebihi harta ${rp(h.kurang)}`:pot?`Dibagikan ke ahli waris ${rp(h.bersih)}, setelah hutang dan potongan ${rp(pot)}`:'Seluruhnya dibagikan ke ahli waris'):'Ketuk untuk mengisi rumah, mobil, tabungan, emas, dan hutang';
  document.querySelectorAll('#w-metode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==S.metode));

  // tata letak: tiap orang satu kolom; yang wafat lebih dulu punya baris penerus (cucu, keponakan, kakek/nenek)
  const box=$('w-gulir'),cw=box.clientWidth;
  if(cw){
  const P=14,lebarBaris=(n,b)=>n?n*W+(n-1)*G+(b?G+PB:0):PW;
  const kolom=o=>{const t=o.wafat&&TURUN[o.rel];if(!t)return{o,w:W};const k=turunan(o),b=boleh(t,o.id);return{o,t,k,b,w:Math.max(W,lebarBaris(k.length,b))}};
  const baris={};let kiri=W/2,kanan=W/2;
  for(const r of['ortu','pasangan','anak']){const c=rel(r).map(kolom),n=c.length,w=c.reduce((s,x)=>s+x.w,0)+(n-1)*G,b=boleh(r);
    baris[r]={c,n,w,b,t:c.some(x=>x.t)};kiri=Math.max(kiri,n?w/2:PW/2);kanan=Math.max(kanan,n?w/2+(b?G+PB:0):PW/2)}
  const sd=rel('saudara').map(kolom),ns=sd.length,sT=sd.some(x=>x.t),pb=baris.pasangan;
  const xSdr=Math.max(W/2+22,sT?(pb.n?pb.w/2+(pb.b?G+PB:0):PW/2)+22:0);
  kanan=Math.max(kanan,xSdr+(ns?sd.reduce((s,x)=>s+x.w+G,0)+PB:PW));
  const butuh=kiri+kanan+2*P,z=muat&&butuh>cw?Math.max(.3,cw/butuh):1,lebar=Math.max(butuh,cw/z);
  const cx=Math.min(Math.max(lebar/2,kiri+P),lebar-kanan-P);
  const tg=r=>baris[r].n?H:PH,tT=c=>c.some(x=>x.t&&x.k.length)?H:PH;
  const y0=P+(baris.ortu.t?tT(baris.ortu.c)+V:0),y1=y0+tg('ortu')+V,y2=y1+H+V,y3=y2+Math.max(tg('pasangan'),sT?tT(sd):0)+V,y4=y3+tg('anak')+V,tinggi=(baris.anak.t?y4+tT(baris.anak.c):y3+tg('anak'))+P;
  let g='',pt='',html='';const L=(d,x)=>{x?pt+=d:g+=d};
  const kartu=(o,x,y)=>{const f=K.bagian[o.id],m=f.mahjub,nol=!f.n,u=rp(K.uang[o.id]);
    const isi=f.wafat?['Wafat lebih dulu','']:m?['Terhalang','tanpa bagian']:h.bersih||nol?[u,nol?'harta sudah habis':str(f)+' · '+pers(f)]:[str(f),pers(f)];
    html+=`<button type="button" class="wn${f.wafat?' off wft':m?' off':''}" data-id="${o.id}" style="left:${x}px;top:${y}px" aria-label="${esc(namaOf(o))}, ${sebut(o)}, ${isi.join(', ')}. Ketuk untuk mengubah"><span class="wa">${avatar(gender(o))}<span><b${o.nama?'':' class="tn"'}>${esc(namaOf(o))}</b>${o.nama?`<i>${sebut(o)}</i>`:''}</span></span><span class="wu${isi[0].length>16?' s':''}">${isi[0]}</span>${isi[1]?`<span class="wf">${isi[1]}</span>`:''}</button>`};
  const plus=(r,x,y,besar,par)=>{html+=`<button type="button" class="wp${besar?' b':''}" data-tambah="${r}"${par?` data-par="${par}"`:''} style="left:${x}px;top:${y}px" aria-label="Tambah ${labelRel(r).toLowerCase()}${par?' dari '+esc(namaOf(S.orang.find(o=>o.id==par))):''}"><span>+</span>${besar?`<em>${labelRel(r)}</em>`:''}</button>`};
  // satu baris: rel dari titik (x,dari) ke kartu-kartu; arah -1 ke atas, 1 ke bawah
  const deret=(c,b,w,x,dari,y,arah,r,par,ty)=>{
    const n=c.length,bus=arah<0?dari-V/2:y-V/2,ujung=arah<0?y+ty:y;
    if(!n){L(`M${x} ${dari}V${arah<0?y+PH-4:y}`,1);plus(r,x-PW/2,y,1,par);return}
    let k=x-w/2;L(`M${x} ${dari}V${bus}`);
    c.forEach(q=>{const m=k+q.w/2;L(`M${x} ${bus}H${m}V${ujung}`);kartu(q.o,m-W/2,y);sambung(q,m,y,arah);k+=q.w+G});
    if(b){L(`M${k-G} ${y+H/2}h${G}`,1);plus(r,k,y+H/2-PB/2,0,par)}};
  const sambung=(q,m,y,arah)=>{if(!q.t)return;const c=q.k.map(o=>({o,w:W})),w=c.length*W+(c.length-1)*G,geser=c.length&&q.b?(G+PB)/2:0;
    const ty=c.length?H:PH,yy=arah<0?y-V-ty:y+H+V,x=q.w>W&&c.length?m-geser:m;
    if(x!=m){L(`M${m} ${arah<0?y:y+H}V${arah<0?y-V/2:yy-V/2}H${x}`);deret(c,q.b,w,x,arah<0?y-V/2:yy-V/2,yy,arah,q.t,q.o.id,ty)}
    else deret(c,q.b,w,x,arah<0?y:y+H,yy,arah,q.t,q.o.id,ty)};
  deret(baris.ortu.c,baris.ortu.b,baris.ortu.w,cx,y1,y0,-1,'ortu','',tg('ortu'));
  deret(pb.c,pb.b,pb.w,cx,y1+H,y2,1,'pasangan','',H);
  deret(baris.anak.c,baris.anak.b,baris.anak.w,cx,y1+H,y3,1,'anak','',H);
  // saudara di samping
  const ys=y1+H/2;let xs=cx+xSdr,dr=cx+W/2;
  sd.forEach(q=>{const m=xs+q.w/2;L(`M${dr} ${ys}H${m-W/2}`);kartu(q.o,m-W/2,y1);sambung(q,m,y1,1);dr=m+W/2;xs+=q.w+G});
  if(!ns){L(`M${dr} ${ys}H${xs+PW/2}`,1);plus('saudara',xs,ys-PB/2,1)}else{L(`M${dr} ${ys}H${xs}`,1);plus('saudara',xs,ys-PB/2)}
  html+=`<button type="button" class="wn mayit" data-id="mayit" style="left:${cx-W/2}px;top:${y1}px" aria-label="${mayit()} ${esc(S.nama)}. Ketuk untuk mengubah"><span class="wa">${avatar(S.g)}<span><b>${esc(S.nama||'Isi nama')}</b><i>${mayit()}</i></span></span><span class="wu${rp(h.bersih).length>16?' s':''}">${rp(h.bersih)}</span><span class="wf">harta waris bersih</span></button>`;
  const c=$('w-kanvas'),lama=+c.dataset.cx||0;
  c.style.width=lebar+'px';c.style.height=tinggi+'px';c.style.zoom=z;
  c.innerHTML=`<svg width="${lebar}" height="${tinggi}" aria-hidden="true"><path class="g" d="${g}"/><path class="p" d="${pt}"/></svg>`+html;
  if(lama)box.scrollLeft+=(cx-lama)*z;else box.scrollLeft=cx*z-cw/2;c.dataset.cx=cx;
  $('w-muat').hidden=butuh<=cw;$('w-muat').textContent=muat?'Ukuran normal':'Lihat seluruh bagan';
  }
  rinci(K);simpan();
}
const pers=f=>(Number(f.n)/Number(f.d)*100).toLocaleString('id-ID',{maximumFractionDigits:2})+'%';
const urut={pasangan:0,ortu:1,kakek:2,anak:3,cucu:4,saudara:5,keponakan:6};
const terurut=()=>S.orang.filter(o=>!o.wafat).sort((a,b)=>urut[a.rel]-urut[b.rel]);

function catatan(K){
  const c=[],h=K.h;
  if(h.kurang)c.push(`Hutang dan biaya melebihi harta sebesar ${rp(h.kurang)}, jadi tidak ada yang dibagikan. Tanggung jawab ahli waris atas hutang terbatas pada nilai harta peninggalan (KHI 175 ayat 2).`);
  if(h.gono)c.push(`Di luar warisan, pasangan yang hidup menerima ${rp(h.gono)} sebagai separuh harta bersama (KHI 96).`+(rel('pasangan').length>1?' Untuk lebih dari satu istri, harta bersama tiap perkawinan dihitung terpisah.':''));
  if(h.wasiatPotong)c.push(`Wasiat dibatasi menjadi ${rp(h.wasiat)}, yaitu 1/3 harta setelah hutang. Selebihnya memerlukan persetujuan semua ahli waris (KHI 201).`);
  c.push(...K.catatan);
  S.orang.filter(o=>o.wafat&&o.rel=='ortu'&&!turunan(o).length).forEach(o=>c.push(`${namaOf(o)} ditandai wafat lebih dulu. Bila kakek atau nenek dari pihaknya masih hidup, tambahkan di bagan.`));
  S.orang.filter(o=>o.wafat&&o.rel=='anak'&&!turunan(o).length).forEach(o=>c.push(`${namaOf(o)} ditandai wafat lebih dulu. Bila ia meninggalkan anak, tambahkan cucunya di bagan.`));
  if(terurut().length&&K.sisa.n)c.push(`Bagian yang belum dimiliki ahli waris di bagan: ${str(K.sisa)}${h.bersih?' atau '+rp(K.uangSisa):''}.`);
  const lain=S.metode=='khi'?'fikih':'khi',X=kira(lain);
  if(S.orang.some(o=>str(K.bagian[o.id])!=str(X.bagian[o.id])))c.push(`Untuk susunan keluarga ini, metode ${lain=='khi'?'KHI (peradilan agama)':'fikih jumhur'} memberi hasil berbeda; angkanya ditulis di bawah nominal.`);
  return c;
}
function rinci(K){
  const t=terurut(),ada=t.length>0;$('w-hasil').hidden=!ada;$('w-kosong').hidden=ada;
  const lain=S.metode=='khi'?'fikih':'khi',X=kira(lain),nl=lain=='khi'?'KHI':'Fikih';
  $('w-pita').innerHTML=t.filter(o=>K.bagian[o.id].n).map(o=>{const f=K.bagian[o.id],p=Number(f.n)/Number(f.d)*100;return `<i class="${gender(o)}" style="flex-grow:${p}"><span>${p>=14?esc(namaOf(o)):''}</span></i>`}).join('')+(K.sisa.n?`<i class="sisa" style="flex-grow:${Number(K.sisa.n)/Number(K.sisa.d)*100}"><span>Sisa</span></i>`:'');
  $('w-baris').innerHTML=t.map(o=>{const f=K.bagian[o.id],x=X.bagian[o.id],beda=str(f)!=str(x);
    return `<tr><td data-l="Ahli waris"><b>${esc(namaOf(o))}</b>${o.nama||o.par?`<br><span class="mute small">${sebut(o)}${esc(lewatSiapa(o))}</span>`:''}</td><td data-l="Bagian">${f.mahjub?'–':`${str(f)} <span class="mute small">(${pers(f)})</span>`}</td><td data-l="Nominal"><b class="nw">${f.mahjub?'Terhalang':rp(K.uang[o.id])}</b>${beda?`<br><span class="beda small">${nl}: ${x.mahjub?'terhalang':K.h.bersih?rp(X.uang[o.id]):str(x)}</span>`:''}</td><td data-l="Dasar" class="small">${esc(f.ket)}</td></tr>`}).join('');
  $('w-catatan').innerHTML=catatan(K).map(x=>`<li>${esc(x)}</li>`).join('');
}

/* ---------- toast + urungkan ---------- */
let tt;
function toast(t,snap){urung=snap||null;$('w-toast').hidden=false;$('w-toast-t').textContent=t;$('w-urung').hidden=!snap;clearTimeout(tt);tt=setTimeout(()=>$('w-toast').hidden=true,7000)}
$('w-urung').addEventListener('click',()=>{if(urung)S=JSON.parse(urung);$('w-toast').hidden=true;gambar()});
const foto=()=>JSON.stringify(S);

/* ---------- dialog orang ---------- */
let E=null; // {id|null, rel, g, jenis}
const dO=$('w-orang'),dH=$('w-harta');
const satuTiap=()=>E.rel=='ortu'||E.rel=='kakek';
const ortuLain=()=>S.orang.filter(o=>o.rel==E.rel&&o.par==E.par&&o.id!=E.id).map(o=>o.g);
function isiOrang(){
  const m=E.rel=='mayit',opsi=m?[['L','Almarhum (laki-laki)'],['P','Almarhumah (perempuan)']]:E.rel=='ortu'?[['L','Ayah'],['P','Ibu']]:E.rel=='kakek'?[['L','Kakek'],['P','Nenek']]:[['L','Laki-laki'],['P','Perempuan']];
  $('w-o-judul').textContent=m?'Data '+mayit().toLowerCase():(E.id?'Ubah ':'Tambah ')+labelRel(E.rel).toLowerCase()+(E.par?lewatSiapa(E):'');
  $('w-o-g').innerHTML=opsi.map(([v,t])=>{const mati=E.rel=='pasangan'?v!=E.g:satuTiap()&&ortuLain().includes(v);
    return `<button type="button" data-v="${v}" aria-pressed="${E.g==v}"${mati?' disabled':''}>${avatar(v)}${t}</button>`}).join('');
  $('w-o-ghint').textContent=E.rel=='pasangan'?`Mengikuti jenis kelamin ${mayit().toLowerCase()}.`:'';
  $('w-o-jenisw').hidden=E.rel!='saudara';
  document.querySelectorAll('#w-o-jenis button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==E.jenis));
  $('w-o-jhint').textContent={kandung:'Seayah dan seibu dengan almarhum/ah.',seayah:'Ayah sama, ibu berbeda.',seibu:'Ibu sama, ayah berbeda.'}[E.jenis]||'';
  $('w-o-statusw').hidden=!TURUN[E.rel];
  document.querySelectorAll('#w-o-status button').forEach(b=>b.setAttribute('aria-pressed',!!E.wafat==(b.dataset.v=='1')));
  $('w-o-shint').textContent=E.wafat?`Setelah disimpan, tombol + ${labelRel(TURUN[E.rel]).toLowerCase()} muncul di bagan.`:'Pada saat pewaris meninggal.';
  $('w-o-hapus').hidden=m||!E.id;$('w-o-lagi').hidden=m||!!E.id||(E.rel=='pasangan'&&S.g=='P')||(satuTiap()&&ortuLain().length>0);
}
function bukaOrang(r,oid,par){
  const o=oid&&S.orang.find(x=>x.id==oid);
  E=r=='mayit'?{rel:r,g:S.g}:o?{...o,g:gender(o)}:{id:null,rel:r,g:r=='pasangan'?balik(S.g):r=='ortu'||r=='kakek'?balik((S.orang.find(x=>x.rel==r&&x.par==par)||{g:'P'}).g):'L',par,jenis:r=='saudara'?'kandung':undefined};
  $('w-o-nama').value=r=='mayit'?S.nama:o?o.nama:'';isiOrang();if(!dO.open)dO.showModal();
}
function simpanOrang(lagi){
  const nama=$('w-o-nama').value.trim();let baru;
  if(E.rel=='mayit'){const s=foto(),ganti=S.g!=E.g;S.nama=nama;S.g=E.g;
    const p=rel('pasangan');if(ganti&&S.g=='P'&&p.length>1){S.orang=S.orang.filter(o=>o.rel!='pasangan'||o==p[0]);toast('Pasangan disisakan satu karena almarhumah hanya memiliki satu suami.',s)}
    baru='mayit'}
  else if(E.id){const o=S.orang.find(o=>o.id==E.id),s=foto(),k=turunan(o);Object.assign(o,{nama,g:E.g,jenis:E.jenis,wafat:!!E.wafat});baru=E.id;if(!o.wafat&&k.length){S.orang=S.orang.filter(x=>x.par!=o.id);toast(`${labelRel(TURUN[o.rel])} dilepas karena ${namaOf(o)} masih hidup.`,s)}}
  else{baru=id();S.orang.push({id:baru,rel:E.rel,g:E.g,jenis:E.jenis,par:E.par,wafat:!!E.wafat,nama})}
  gambar();
  if(lagi&&boleh(E.rel,E.par)){const r=E.rel,j=E.jenis;bukaOrang(r,null,E.par);if(j){E.jenis=j;isiOrang()}$('w-o-nama').focus();toast('Tersimpan. Silakan isi berikutnya.')}
  else{dO.close();lihat(baru)}
}
function lihat(i){const n=document.querySelector(`#w-kanvas [data-id="${i}"]`);if(n){n.focus({preventScroll:true});n.scrollIntoView({block:'nearest',inline:'nearest'})}}
$('w-o-g').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled){E.g=b.dataset.v;isiOrang()}});
$('w-o-jenis').addEventListener('click',e=>{const b=e.target.closest('button');if(b){E.jenis=b.dataset.v;isiOrang()}});
$('w-o-status').addEventListener('click',e=>{const b=e.target.closest('button');if(b){E.wafat=b.dataset.v=='1';isiOrang()}});
$('w-o-form').addEventListener('submit',e=>{e.preventDefault();simpanOrang(false)});
$('w-o-lagi').addEventListener('click',()=>simpanOrang(true));
$('w-o-hapus').addEventListener('click',()=>{const s=foto(),o=S.orang.find(x=>x.id==E.id);const nm=namaOf(o);S.orang=S.orang.filter(x=>x!=o&&x.par!=o.id);dO.close();gambar();toast(nm+' dihapus.',s)});
$('w-kanvas').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.tambah)bukaOrang(b.dataset.tambah,null,b.dataset.par);else if(b.dataset.id=='mayit')bukaOrang('mayit');else{const o=S.orang.find(x=>x.id==b.dataset.id);bukaOrang(o.rel,o.id)}});

/* ---------- dialog harta ---------- */
const JENIS=['Rumah','Tanah','Mobil','Motor','Tabungan','Emas','Usaha','Piutang','Lainnya'];
$('w-chip').innerHTML=JENIS.map(j=>`<button type="button" data-j="${j}">+ ${j}</button>`).join('');
const ang=v=>{const n=String(v).replace(/\D/g,'').replace(/^0+(?=\d)/,'').slice(0,15);return n?Number(n):''};
const fmt=v=>v===''||v==null?'':Number(v).toLocaleString('id-ID');
const barisUang=(k,x,lab,ph)=>`<div class="wr" data-k="${k}" data-id="${x.id}"><input data-f="n" id="w-n-${x.id}" value="${esc(x.n)}" maxlength="60" aria-label="${lab}" placeholder="${ph}"><div class="wrp"><span>Rp</span><input data-f="v" id="w-v-${x.id}" inputmode="numeric" value="${fmt(x.v)}" aria-label="Nilai ${esc(x.n||lab)}" placeholder="0"></div><button type="button" class="wx" data-hapus aria-label="Hapus ${esc(x.n||lab)}">×</button>${k=='aset'&&rel('pasangan').length?`<label class="wb"><input type="checkbox" data-f="b"${x.bersama?' checked':''}>Harta bersama (separuhnya milik ${labelRel('pasangan').toLowerCase()})</label>`:''}</div>`;
function isiHarta(){
  $('w-aset').innerHTML=S.aset.map(x=>barisUang('aset',x,'Nama harta','mis. Rumah di Makassar')).join('')||'<p class="mute small">Belum ada harta. Pilih jenisnya di bawah.</p>';
  $('w-hutang').innerHTML=S.hutang.map(x=>barisUang('hutang',x,'Hutang kepada','Kepada siapa')).join('')||'<p class="mute small">Tidak ada hutang tercatat.</p>';
  $('w-bhint').hidden=rel('pasangan').length>0;
  $('w-jenazah').value=fmt(S.jenazah);$('w-wasiat').value=fmt(S.wasiat);ringkas();
}
function ringkas(){const h=kira().h;
  $('w-ring').innerHTML=[['Total harta',h.kotor],h.gono&&['Milik pasangan (harta bersama)',-h.gono],h.jenazah&&['Biaya jenazah',-h.jenazah],h.hutang&&['Hutang',-h.hutang],h.wasiat&&['Wasiat'+(h.wasiatPotong?' (dibatasi 1/3)':''),-h.wasiat]].filter(Boolean).map(([a,b])=>`<div><span>${a}</span><span>${b<0?'− ':''}${rp(Math.abs(b))}</span></div>`).join('')+`<div class="t"><b>${h.kurang?'Kekurangan':'Untuk ahli waris'}</b><b>${rp(h.kurang||h.bersih)}</b></div>`}
function ketikUang(el){const dari=el.value.length-el.selectionStart,v=ang(el.value);el.value=fmt(v);const p=Math.max(0,el.value.length-dari);el.setSelectionRange(p,p);return v}
$('w-buka').addEventListener('click',()=>{isiHarta();dH.showModal()});
function tambahUang(k,n){const x={id:id(),n,v:''};S[k].push(x);isiHarta();gambar();$((n&&n!='Lainnya'?'w-v-':'w-n-')+x.id).focus()}
$('w-chip').addEventListener('click',e=>{const b=e.target.closest('button');if(b)tambahUang('aset',b.dataset.j=='Lainnya'?'':b.dataset.j)});
$('w-thutang').addEventListener('click',()=>tambahUang('hutang',''));
dH.addEventListener('input',e=>{const t=e.target,r=t.closest('.wr');
  if(r){const x=S[r.dataset.k].find(y=>y.id==r.dataset.id);if(t.dataset.f=='n')x.n=t.value;else if(t.dataset.f=='b')x.bersama=t.checked;else x.v=ketikUang(t)}
  else if(t.id=='w-jenazah')S.jenazah=ketikUang(t);else if(t.id=='w-wasiat')S.wasiat=ketikUang(t);
  ringkas();gambar()});
dH.addEventListener('click',e=>{const b=e.target.closest('[data-hapus]');if(b){const r=b.closest('.wr');S[r.dataset.k]=S[r.dataset.k].filter(x=>x.id!=r.dataset.id);isiHarta();gambar()}});
$('w-h-form').addEventListener('submit',e=>{e.preventDefault();dH.close()});
/* ---------- isi cepat ---------- */
const dC=$('w-cepat'),CEPAT=[['pasangan'],['ortu','L'],['ortu','P'],['anak','L'],['anak','P'],['saudara','L','kandung'],['saudara','P','kandung']];
const cocok=([r,g,j])=>S.orang.filter(o=>o.rel==r&&(!g||o.g==g)&&(!j||o.jenis==j));
function isiCepat(){$('w-c-isi').innerHTML=CEPAT.map((c,i)=>{const [r,g,j]=c,a=cocok(c),n=a.length,o={rel:r,g:g||balik(S.g),jenis:j},maks=r=='ortu'?n>=1:!boleh(r);
  return `<div class="wc">${avatar(o.g)}<span>${sebut(o)}</span><button type="button" data-i="${i}" data-d="-1" aria-label="Kurangi ${sebut(o)}"${a.some(x=>!x.nama&&!x.wafat)?'':' disabled'}>−</button><b aria-live="polite">${n}</b><button type="button" data-i="${i}" data-d="1" aria-label="Tambah ${sebut(o)}"${maks?' disabled':''}>+</button></div>`}).join('')}
$('w-c-isi').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const [r,g,j]=CEPAT[b.dataset.i];
  if(b.dataset.d=='1')S.orang.push({id:id(),rel:r,g:g||balik(S.g),jenis:j,nama:'',wafat:false});else{const x=cocok(CEPAT[b.dataset.i]).filter(o=>!o.nama&&!o.wafat).pop();S.orang=S.orang.filter(o=>o!=x)}
  gambar();isiCepat();const k=$('w-c-isi').querySelector(`[data-i="${b.dataset.i}"][data-d="${b.dataset.d}"]`);if(!k.disabled)k.focus()});
$('w-bcepat').addEventListener('click',()=>{isiCepat();dC.showModal()});
$('w-c-form').addEventListener('submit',e=>{e.preventDefault();dC.close()});
[dO,dH,dC].forEach(d=>d.addEventListener('click',e=>{if(e.target==d||e.target.closest('[data-tutup]'))d.close()}));

/* ---------- lain-lain ---------- */
$('w-pilih').addEventListener('click',e=>{const b=e.target.closest('button');if(b){S.g=b.dataset.v;$('w-kanvas').dataset.cx='';gambar();lihat('mayit')}});
$('w-contoh').addEventListener('click',()=>{S={...kosong(),g:'L',nama:'Ahmad (contoh)',seq:50,
  orang:[{id:'a',rel:'pasangan',g:'P',nama:'Aminah'},{id:'b',rel:'ortu',g:'P',nama:'Siti'},{id:'c',rel:'anak',g:'L',nama:'Rahmat'},{id:'d',rel:'anak',g:'P',nama:'Nur'},{id:'e',rel:'anak',g:'L',nama:'Yusuf',wafat:true},{id:'f',rel:'cucu',par:'e',g:'L',nama:'Fajar'},{id:'g',rel:'cucu',par:'e',g:'P',nama:'Dewi'},{id:'h',rel:'saudara',g:'L',jenis:'kandung',nama:'Budi'}],
  aset:[{id:'x1',n:'Rumah',v:800000000,bersama:true},{id:'x2',n:'Mobil',v:150000000},{id:'x3',n:'Emas',v:95000000}],hutang:[{id:'x4',n:'Bank',v:45000000}]};$('w-kanvas').dataset.cx='';gambar();toast('Ini contoh. Ketuk Mulai ulang untuk mengisi data sendiri.')});
$('w-metode').addEventListener('click',e=>{const b=e.target.closest('button');if(b){S.metode=b.dataset.v;gambar()}});
$('w-muat').addEventListener('click',()=>{muat=!muat;$('w-kanvas').dataset.cx='';gambar()});
$('w-ulang').addEventListener('click',()=>{const s=foto();S=kosong();$('w-kanvas').dataset.cx='';gambar();simpan();toast('Bagan dikosongkan.',s);$('w-pilih').querySelector('button').focus()});
function teks(){const K=kira(),h=K.h;
  return[`Pembagian warisan ${mayit().toLowerCase()}${S.nama?' '+S.nama:''}`,`Metode: ${S.metode=='khi'?'KHI (peradilan agama)':'fikih jumhur'}`,'',...S.aset.map(a=>`${a.n||'Harta'}: ${rp(a.v||0)}${a.bersama&&h.gono?' (harta bersama)':''}`),`Total harta: ${rp(h.kotor)}`,h.gono&&`Bagian pasangan dari harta bersama: ${rp(h.gono)}`,h.jenazah&&`Biaya jenazah: ${rp(h.jenazah)}`,...S.hutang.map(a=>`Hutang kepada ${a.n||'(belum diisi)'}: ${rp(a.v||0)}`),h.wasiat&&`Wasiat: ${rp(h.wasiat)}`,`Dibagikan ke ahli waris: ${rp(h.bersih)}`,'',...terurut().map(o=>{const f=K.bagian[o.id];return `${namaOf(o)}${o.nama||o.par?' ('+sebut(o)+lewatSiapa(o)+')':''}: ${f.mahjub?'terhalang':str(f)+' = '+rp(K.uang[o.id])}`}),'',...catatan(K).map(x=>'Catatan: '+x),'Perkiraan awal; pastikan dengan ahli faraid atau Pengadilan Agama.'].filter(x=>x===''||x).join('\n')}
$('w-salin').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(teks());toast('Hasil disalin.')}catch(e){toast('Tidak bisa menyalin di peramban ini.')}});
const bingkai=self!==top;$('w-bagi').hidden=bingkai||!navigator.share;$('w-cetak').hidden=bingkai;
$('w-bagi').addEventListener('click',()=>navigator.share({title:'Pembagian warisan',text:teks()}).catch(()=>{}));
$('w-cetak').addEventListener('click',()=>print());
addEventListener('beforeprint',()=>{const c=$('w-kanvas');c.style.zoom=Math.min(1,660/parseFloat(c.style.width||660));const h=kira().h;
  $('w-pharta').textContent=[...S.aset.map(a=>`${a.n||'Harta'} ${rp(a.v||0)}${a.bersama&&h.gono?' (harta bersama)':''}`),...S.hutang.map(a=>`Hutang kepada ${a.n||'-'} ${rp(a.v||0)}`),h.jenazah&&`Biaya jenazah ${rp(h.jenazah)}`,h.wasiat&&`Wasiat ${rp(h.wasiat)}`].filter(Boolean).join(' · ')});
addEventListener('afterprint',gambar);
let lw=0;const roWaris=new ResizeObserver(()=>{const w=$('w-gulir').clientWidth;if(w&&w!=lw){lw=w;gambar()}});roWaris.observe($('w-gulir'));
gambar();
}
