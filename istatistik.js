/* İSTATİSTİK SAYFASI: sayac.js'in tuttuğu sayıları okur, sayıları artırmaz */
{
const $=s=>document.querySelector(s),AD='gecitlikoyuardanuc.github.io',KOK='https://abacus.jasoncameron.dev/get/'+AD+'/',bekle=s=>new Promise(r=>setTimeout(r,s));
// olmayan sayaç 0'dır; servis "çok hızlı" derse (10 saniyede 30 istek) bekleyip yeniden sorulur
const oku=async k=>{for(let i=0;i<5;i++){const c=await fetch(KOK+k,{referrerPolicy:'no-referrer',credentials:'omit',cache:'no-store'});if(c.ok)return(await c.json()).value||0;if(c.status==404)return 0;await bekle(c.status==429?4000:1500)}throw 1};
const kisa=t=>'yer-'+t.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g,c=>'cgiosuaiu'['çğıöşüâîû'.indexOf(c)]).replace(/[^a-z0-9]+/g,'-').slice(0,50);
const el=(t,x,c)=>{const e=document.createElement(t);if(x!==undefined)e.textContent=x;if(c)e.className=c;return e},yaz=n=>n.toLocaleString('tr-TR');
const G=[...Array(14)].map((_,i)=>new Date(Date.now()+108e5-(13-i)*864e5).toISOString().slice(0,10)),BAS='2026-12-17';
const GRUP=[['Hangi cihazla?',[['Telefon','cihaz-telefon'],['Bilgisayar','cihaz-bilgisayar']]],['Nereden?',[['Türkiye','ulke-turkiye'],['Yurt dışı','ulke-yurtdisi']]],
['Siteyi nereden buldu?',[['Facebook','kaynak-facebook'],['Instagram','kaynak-instagram'],['Google','kaynak-google'],['Başka site','kaynak-diger'],['Bilinmiyor','kaynak-bilinmiyor']]],
['Haritada nereye baktı?',[['Karagöl',kisa('Karagöl')],['Geçitli Yaylası',kisa('Yayla')],...YERLER.map(y=>[y[0],kisa(y[0])])],1],['İngilizce kullanan',[['İngilizce','dil-en']]]];
const ciz=async()=>{
const [top,...gun]=await Promise.all([oku('ziyaret'),...G.map(g=>g<BAS?0:oku('gun-'+g))]);
$('#s-toplam').textContent=yaz(top);$('#s-bugun').textContent=yaz(gun[13]);$('#s-hafta').textContent=yaz(gun.slice(7).reduce((a,b)=>a+b,0));
const m=Math.max(1,...gun);
$('#gunler').replaceChildren(...gun.map((n,i)=>{const l=el('li',undefined,G[i]<BAS?'bos-gun':''),c=el('i');c.style.setProperty('--o',n/m);l.append(el('span',G[i]<BAS?'':yaz(n)),c);return l}));
$('#tarihler').replaceChildren(...G.map((g,i)=>{const t=new Date(g+'T12:00'),l=el('li',t.getDate());l.setAttribute('aria-label',t.toLocaleDateString('tr',{day:'numeric',month:'long',weekday:'long'})+': '+(g<BAS?'sayım yok':gun[i]+' ziyaret'));if(!i||t.getDate()==1)l.append(el('span',t.toLocaleDateString('tr',{month:'short'})));return l}));
$('#ozet').hidden=$('#icerik').hidden=false;$('#durum').textContent='Ayrıntılar yükleniyor…';
$('#gruplar').replaceChildren();
for(const[ad,l,sirala]of GRUP){const v=await Promise.all(l.map(async([a,k])=>[a,await oku(k)]));if(sirala)v.sort((a,b)=>b[1]-a[1]);
const t=v.reduce((a,b)=>a+b[1],0),e=Math.max(1,...v.map(x=>x[1])),d=el('div'),u=el('ul',undefined,'cubuk');
d.append(el('h3',ad));if(!t)d.append(el('p','Henüz sayı yok.'));else{u.append(...v.map(([a,n])=>{const s=el('li'),c=el('i');c.style.setProperty('--o',n/e);s.append(el('span',a),el('b',yaz(n)));if(n)s.append(c);return s}));d.append(u)}
$('#gruplar').append(d)}
$('#durum').textContent='Son güncelleme: bugün '+new Date().toLocaleTimeString('tr',{hour:'2-digit',minute:'2-digit'})+'. Yeni sayılar için sayfayı yenileyin.'};
ciz().catch(()=>{$('#durum').textContent='Sayılara şu anda ulaşılamıyor. Birkaç dakika sonra sayfayı yenileyin.'});
// şu anda sitede (bkz. sitede.js); bu sayfa yalnızca bakar, kendini saymaz
sitede(n=>{$('#sitede').hidden=n===null;$('#sitede b').textContent=yaz(n||0)},false);
const s=$('#sayma');try{s.checked=!!localStorage.getItem('sayma')}catch{}
s.onchange=()=>{try{s.checked?localStorage.setItem('sayma','1'):localStorage.removeItem('sayma')}catch{s.checked=false}};
}
