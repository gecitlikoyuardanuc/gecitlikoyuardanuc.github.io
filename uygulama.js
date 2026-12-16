const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const SAKIN=matchMedia('(prefers-reduced-motion:reduce)').matches;
// güneşin köydeki yüksekliği (derece), ms cinsinden andan hesaplanır
const GUNES=ms=>{const R=Math.PI/180,g=ms/864e5-10957.5,M=(357.5291+.98560028*g)*R,L=M+(1.9148*Math.sin(M)+.02*Math.sin(2*M)+282.9372)*R,
de=Math.asin(Math.sin(L)*Math.sin(23.4397*R)),ra=Math.atan2(Math.sin(L)*Math.cos(23.4397*R),Math.cos(L)),H=(280.16+360.9856235*g+42.2422)*R-ra,f=41.0403*R;
return Math.asin(Math.sin(f)*Math.sin(de)+Math.cos(f)*Math.cos(de)*Math.cos(H))/R};
const WA=m=>`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(m)}`;
{
const eksi=n=>String(Math.round(n)||0).replace('-','−');
const cm=f=>'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(f.replace(/ /g,'_')).replace(/'/g,'%27');
$('#ad').setAttribute('aria-label','Geçitli');
$('#ad').innerHTML=[...'Geçitli'].map((c,i)=>`<span style="--i:${i}" aria-hidden="true">${c}</span>`).join('');
$('#news').innerHTML=HABER.map(h=>`<li><a href="${h[4]}" target="_blank" rel="noopener"><time>${h[0]}</time><h3>${h[1]}</h3><small>${h[3]}</small><p>${h[2]}</p></a></li>`).join('');

// tarih
$('#hist').innerHTML=TARIH.map(t=>`<li><div class="big">${t[0]}</div><p>${t[1]}</p></li>`).join('');
$('#adlar').innerHTML=ADLAR.map(a=>`<li><span>${a[0]}</span><b>${a[1]}</b>${a[2]?`<bdi lang="${a[3]}">${a[2]}</bdi>`:''}<p>${a[4]}</p></li>`).join('');
const hk=d=>$('#hist').scrollBy({left:d*336,behavior:SAKIN?'auto':'smooth'});
$('#hg').onclick=()=>hk(-1);$('#hi').onclick=()=>hk(1);
$('#pop').innerHTML=NUFUS.map(([y,n])=>`<li class="${n==533?'top':''}"><span>${y}</span><i style="--n:${n}">${y==1835?'~':''}${n}</i></li>`).join('');
$('#hak').innerHTML=FOTO.map(f=>`<li>${f[5]?`<a href="${cm(f[5])}">${f[1]}</a>`:f[1]}: ${f[3]}${/^CC BY-SA/.test(f[4])?`, <a href="https://creativecommons.org/licenses/by-sa/${f[4].slice(-3)}/">${f[4]}</a>`:''}</li>`).join('');

// hava: önce ayın ortalaması; dış bağlantıya izin veren bir barındırmada anlık sıcaklık
const ay=new Date().getMonth(),AY=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
$('#ay').innerHTML=AY.map((a,i)=>`<li class="${i==ay?'on':''}" style="--a:${((MIN[i]+10)/34).toFixed(3)};--b:${((MAX[i]-MIN[i])/34).toFixed(3)}"><span class="x">${eksi(MAX[i])}</span><i></i><span class="n">${eksi(MIN[i])}</span><em>${a}</em></li>`).join('');
$('#h-s').textContent=`${eksi(MIN[ay])} / ${eksi(MAX[ay])}°`;
$('#h-a').textContent=`Köyde ${new Date().toLocaleDateString('tr',{month:'long'}).toLocaleLowerCase('tr')} ayının ortalama gece ve gündüz sıcaklığı.`;
const HAL=k=>k==0?'Açık':k==1?'Az bulutlu':k==2?'Parçalı bulutlu':k==3?'Çok bulutlu':k<49?'Sisli':k<58?'Çisenti':k<68?'Yağmurlu':k<78?'Kar yağıyor':k<83?'Sağanak yağmur':k<87?'Kar sağanağı':'Gök gürültülü';
const panel=$('#canli'),sayi=n=>String(Math.round(n)).replace('-','−');
{const a=new Date().getMonth();panel.innerHTML=`<b>${sayi(MIN[a])} / ${sayi(MAX[a])} °C</b><span>Bu ayın ortalaması</span>`}
const canli=c=>{window.HAVA=c;panel.innerHTML=`<b>${sayi(c.temperature_2m)} °C</b><span>${HAL(c.weather_code)}</span><span>Hissedilen ${sayi(c.apparent_temperature)} °C, rüzgâr ${sayi(c.wind_speed_10m)} km/sa</span><small>Canlı, saat ${c.time.slice(11)}</small>`;dispatchEvent(new Event('hava'))};
const havaAl=()=>fetch('https://api.open-meteo.com/v1/forecast?latitude=41.0403&longitude=42.2422&elevation=1707&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,cloud_cover,snow_depth&daily=weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum&timezone=Europe%2FIstanbul').then(r=>r.json()).then(d=>{canli(d.current);haftaYaz(d.daily);
const k=+d.current.weather_code,h=k==0?'açık':k<4?'bulutlu':k<50?'sisli':k<70||(k>79&&k<83)?'yağmurlu':k<87?'karlı':'fırtınalı';
$('#h-s').textContent=eksi(+d.current.temperature_2m)+' °C';
$('#h-a').textContent=`Şu anda hava ${h}. Bugün en düşük ${eksi(+d.daily.temperature_2m_min[0])}, en yüksek ${eksi(+d.daily.temperature_2m_max[0])} °C.${d.current.snow_depth>=.01?` Yerde yaklaşık ${Math.round(d.current.snow_depth*100)} cm kar var.`:''} Open-Meteo model tahmini.`}).catch(()=>{});
havaAl();setInterval(havaAl,6e5);

// köyde şimdi: saat ve güneşin bugünkü yolu
{const iki=n=>String(n).padStart(2,'0'),sa=m=>iki(m/60|0)+'.'+iki(Math.round(m)%60),G=864e5,U3=108e5;let gun=-1,bas=0,dg=0,bt=0;
const X=m=>m/1440*800,Y=a=>a>=0?170-a*2.1:170-a*1.15;
const cizG=()=>{const L=[];dg=bt=0;let e=GUNES(bas);for(let m=0;m<=1440;m++){const a=GUNES(bas+m*6e4);if(e<-.83&&a>=-.83)dg=m;if(e>=-.83&&a<-.83)bt=m;e=a;if(m%15==0)L.push(X(m).toFixed(1)+','+Y(a).toFixed(1))}
$('#gunes').innerHTML=`<defs><clipPath id="ust-y"><rect width="800" height="170"/></clipPath></defs><polygon clip-path="url(#ust-y)" fill="#e8c95c" points="0,170 ${L.join(' ')} 800,170"/><polyline fill="none" stroke="#10262e" stroke-width="3" points="${L.join(' ')}"/><path d="M0 170H800" stroke="#10262e" stroke-width="2"/><g font-size="20" font-weight="600" fill="#10262e"><text x="${X(dg)-8}" y="160" text-anchor="end">${sa(dg)}</text><text x="${X(bt)+8}" y="160">${sa(bt)}</text></g><circle id="gn" r="17" stroke="#10262e" stroke-width="3"/>`};
const tik=()=>{const s=Date.now(),g=Math.floor((s+U3)/G);if(g!=gun){gun=g;bas=g*G-U3;cizG()}
const m=(s-bas)/6e4,a=GUNES(s),c=$('#gn');c.setAttribute('cx',X(m));c.setAttribute('cy',Y(a));c.setAttribute('fill',a>-.83?'#fff':'#10262e');
$('#saat').textContent=iki(m/60|0)+':'+iki(m%60|0)+':'+iki(m*60%60|0);
const k=m<dg?dg-m:m<bt?bt-m:1440-m+dg,u=bt-dg;$('#gunes-yazi').textContent=`${m>=dg&&m<bt?'Güneşin batmasına':'Güneşin doğmasına'} ${k>=60?(k/60|0)+' saat ':''}${k%60|0} dakika var. Bugün gündüz ${u/60|0} saat ${u%60} dakika sürüyor.`};
tik();setInterval(()=>document.hidden||tik(),1000)}
const haftaYaz=d=>{$('#hafta').innerHTML=d.time.map((t,i)=>`<li><b>${i?new Date(t+'T12:00').toLocaleDateString('tr',{weekday:'long'}):'Bugün'}</b><span class="big">${eksi(d.temperature_2m_max[i])}°</span><span>Gece ${eksi(d.temperature_2m_min[i])}°</span><span>${HAL(d.weather_code[i])}</span>${d.snowfall_sum[i]>=.5?`<em>${Math.round(d.snowfall_sum[i])} cm yeni kar</em>`:''}</li>`).join('');$('#hafta').hidden=false};

// yol, telefon, WhatsApp
{const y=$('#yol');y.classList.toggle('acik',!YOL.kapali);y.innerHTML=`<p><b>${YOL.baslik}</b> ${YOL.yazi} Son bilgi: ${YOL.tarih}. Yola çıkmadan <a href="tel:159">159</a>’u arayın.</p>`;
$('#tel').innerHTML=TELEFON.map(t=>`<li><a href="tel:${t[0].replace(/\s/g,'')}"><span class="big">${t[0]}</span><b>${t[1]}</b><span>${t[2]}</span></a></li>`).join('');
const dug=(q,l)=>$(q).innerHTML=l.map(([a,m])=>`<a class="btn" href="${WA(m)}" target="_blank" rel="noopener">${a}</a>`).join('');
dug('#wa-ilan',[['Vefat bildir','Geçitli köyü sitesi için vefat ilanı\nAd soyad: \nCenaze yeri ve saati: \nTaziye adresi: \nAilenin onayı var mı: '],['Düğün veya etkinlik bildir','Geçitli köyü sitesi için etkinlik\nNe: \nTarih ve saat: \nYer: '],['Duyuru gönder','Geçitli köyü sitesi için duyuru: ']]);
dug('#wa-hafiza',[['Eski fotoğraf','Geçitli köyü için eski fotoğraf gönderiyorum.\nFotoğraftakiler: \nYaklaşık yıl: \nSitede yayınlanabilir mi: '],['Hikâye veya anı','Geçitli köyünden bir hikâye: \nKimden duydum: '],['Yemek tarifi','Geçitli köyünden tarif\nYemeğin adı: \nMalzemeler: \nYapılışı: '],['Yerel söz','Köyde kullandığımız bir söz: \nAnlamı: '],['Sülale ve lakap','Geçitli köyünden bir sülale: \nNereden gelmiş: \nLakabı: ']])}

// fotoğraf sahnesi: dört farklı geçiş sırayla
const S=$('#sahne');
S.insertAdjacentHTML('afterbegin',FOTO.map(f=>`<figure><img class="ar" src="foto/${f[0]}.jpg" alt=""><img class="on" src="foto/${f[0]}.jpg" alt="${f[1]}"><figcaption><h3>${f[1]}</h3><p>${f[2]}</p><small>Fotoğraf: ${f[3]}${f[4]?', '+f[4]:''}</small></figcaption></figure>`).join(''));
$$('#sahne .on').forEach(i=>i.onload=()=>i.parentNode.classList.toggle('dik',i.naturalHeight>i.naturalWidth));
const F=$$('#sahne figure');let k=0,g=0,gor=false,oyna=!SAKIN,z;F[0].classList.add('ac');
const gec=d=>{const e=F[k];k=(k+d+F.length)%F.length;F.forEach(f=>f.classList.remove('ac','es','g0','g1','g2','g3'));e.classList.add('es');F[k].classList.add('ac','g'+(g++%4))};
const kur=()=>{clearInterval(z);z=setInterval(()=>gor&&oyna&&!document.hidden&&gec(1),6000)};kur();
const elle=d=>{kur();gec(d)},dur=()=>$('#sd').textContent=oyna?'Durdur':'Oynat';dur();
$('#sg').onclick=()=>elle(-1);$('#si').onclick=()=>elle(1);$('#sd').onclick=()=>{oyna=!oyna;dur()};
S.onkeydown=e=>{if(e.key=='ArrowLeft')elle(-1);if(e.key=='ArrowRight')elle(1)};
const sahneGoz=new IntersectionObserver(e=>gor=e[0].isIntersecting,{threshold:.3});sahneGoz.observe(S);

// videolar
let tur='Hepsi';
const vciz=()=>{
$('#vf').innerHTML=['Hepsi','Köy','Yayla','Kış','Festival'].map(t=>`<button aria-pressed="${t==tur}" data-t="${t}">${t}</button>`).join('');
$('#vid').innerHTML=VIDEO.filter(v=>tur=='Hepsi'||v[0]==tur).map(v=>`<a class="${v[6]?'w':''}" style="--c:${v[5]}" href="${v[4]}" target="_blank" rel="noopener"><span class="big">${v[1]}</span><b><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="30" fill="#12382f"/><path d="M24 18l20 12-20 12z" fill="#fff"/></svg><span>${v[2]}<small>${v[3]}</small></span></b></a>`).join('')};
vciz();
$('#vf').onclick=e=>{const b=e.target.closest('button');if(!b)return;tur=b.dataset.t;
const yap=()=>{vciz();$(`#vf [data-t="${tur}"]`).focus({preventScroll:true})};
document.startViewTransition&&!SAKIN?document.startViewTransition(yap):yap()};

// fotoğraf kaynakları
$('#album').innerHTML=ALBUM.map(a=>`<li><a href="${a[3].replace(/&/g,'&amp;')}" target="_blank" rel="noopener"><h3>${a[0]}</h3><p>${a[1]}</p><small>${a[2]}</small></a></li>`).join('');

// paylaşımları resmî oynatıcıyla göster
const goster=u=>{let m;const e=encodeURIComponent(u);if(m=u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})/))return'https://www.youtube-nocookie.com/embed/'+m[1]+'?rel=0';
if(m=u.match(/instagram\.com\/(?:[\w.]+\/)?(p|reel)\/([\w-]+)/))return`https://www.instagram.com/${m[1]}/${m[2]}/embed/`;
if(/facebook\.com\/(.+\/videos\/|reel\/|watch)/.test(u))return'https://www.facebook.com/plugins/video.php?show_text=false&href='+e;
if(/facebook\.com\//.test(u))return'https://www.facebook.com/plugins/post.php?show_text=true&href='+e;return''};
if(!window.claude&&/^http/.test(location.protocol)&&!/claude/.test(location.hostname))$('#paylas').innerHTML=PAYLASIM.map(([b,k,u])=>`<li${/instagram|facebook.+(posts|photo)/.test(u)?' class="dik"':''}><iframe loading="lazy" src="${goster(u).replace(/&/g,'&amp;')}" title="${b}" allow="encrypted-media; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe><h3>${b}</h3><a href="${u.replace(/&/g,'&amp;')}" target="_blank" rel="noopener">${k}</a></li>`).join('');

// videoyu sayfada oynat (claude.ai dış oynatıcıya izin vermez, orada kaynağında açılır)
const gomulu=!window.claude&&/^http/.test(location.protocol)&&!/claude/.test(location.hostname),D=$('#oynat');
if(gomulu)$('#klip-iz').innerHTML='<iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/YiLJCPgcUvA?rel=0" title="Gökhan Türkmen, İhtimaller Perisi klibi" allow="encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
document.addEventListener('click',e=>{const a=e.target.closest('#vid a,a[data-v]');if(!a||!gomulu||e.ctrlKey||e.metaKey)return;
const y=a.href.match(/youtube\.com\/watch\?v=([\w-]{11})/),u=y?`https://www.youtube-nocookie.com/embed/${y[1]}?autoplay=1&rel=0`:'';
if(!u)return;e.preventDefault();const f=document.createElement('iframe');f.src=u;f.title='Video';f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';
D.querySelector('.cer').replaceChildren(f);D.querySelector('.alt a').href=a.href;D.showModal()});
D.onclose=()=>{if(!D.open)D.querySelector('.cer').replaceChildren()};$('#kapat').onclick=()=>D.close();D.onclick=e=>{if(e.target==D)D.close()};

// menüde bulunulan bölüm
const menu=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$('nav a').forEach(a=>a.classList.toggle('on',a.hash=='#'+e.target.id))}),{rootMargin:'-45% 0px -50%'});
$$('main section[id]').forEach(s=>menu.observe(s));
}
{ // vefat ve duyuru panosu (claude.ai veritabanı)
const d=$('#f-d'),b=new Date();let db=null,son=[];
$('#f-tarih').value=[b.getFullYear(),String(b.getMonth()+1).padStart(2,'0'),String(b.getDate()).padStart(2,'0')].join('-');
const gun=t=>/^\d{4}-\d\d-\d\d$/.test(t)?t.split('-').reverse().join('.'):'';
const el=(t,x)=>{const e=document.createElement(t);e.textContent=x;return e};
const ciz=()=>{for(const t of['vefat','duyuru']){
const L=son.filter(x=>(x.v.tur=='vefat')==(t=='vefat'));
$('#l-'+t).replaceChildren(...L.map(x=>{const li=document.createElement('li');
li.append(el('b',x.v.baslik||''),el('small',gun(String(x.v.tarih||''))+(x.v.tur=='etkinlik'?', etkinlik':'')),el('p',x.v.metin||''));
if($('#ekle').open){const k=el('button','Kaldır');k.onclick=async()=>{
if(!k.dataset.e){k.dataset.e=1;k.textContent='Emin misiniz? Kaldır';return}
try{await db.doc('ilanlar/'+x.id).delete()}catch{d.textContent='Kaldırılamadı. Düzenleme yetkiniz olmayabilir.'}};li.append(k)}
return li}));
$('#b-'+t).hidden=!!L.length}};
$('#ekle').ontoggle=ciz;
if(!window.claude){$('#ekle').hidden=true;son=ILAN.map((x,i)=>({id:'i'+i,v:{tur:x[0],tarih:x[1],baslik:x[2],metin:x[3]}})).sort((a,b)=>a.v.tarih<b.v.tarih?1:-1);ciz()}
(async()=>{db=await window.claude?.use?.('db')||null;if(!db)return;
db.collection('ilanlar').orderBy('tarih','desc').limit(60).onSnapshot(s=>{son=s.docs.map(x=>({id:x.id,v:x.data()}));ciz()},()=>{})})().catch(()=>{});
$('#f').onsubmit=async e=>{e.preventDefault();
if(!db){d.textContent='İlan kaydı bu görünümde kullanılamıyor. Sayfayı claude.ai üzerinde oturum açarak açın.';return}
d.textContent='Yayınlanıyor…';
try{await db.doc('ilanlar/'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)).set({tur:$('#f-tur').value,tarih:$('#f-tarih').value,baslik:$('#f-baslik').value.trim(),metin:$('#f-metin').value.trim()});
$('#f-baslik').value=$('#f-metin').value='';d.textContent='İlan yayınlandı.'}
catch{d.textContent='Yayınlanamadı. Düzenleme yetkiniz olmayabilir; yazdıklarınız duruyor, yeniden deneyin.'}};
}
// köylülerin verdiği yer adları ve hikâyeleri
if(YERLER.length){for(const[ad,,,not]of YERLER){const l=document.createElement('li'),b=document.createElement('b'),p=document.createElement('p'),d=document.createElement('button');b.textContent=ad;p.textContent=not||'';d.className='btn';d.dataset.yer=ad;d.textContent='3B haritada gör';d.setAttribute('aria-label',ad+': 3B haritada gör');l.append(b,p,d);document.querySelector('#koyadlari ul').append(l)}document.querySelector('#koyadlari').hidden=false}
/* ZİYARETÇİ SAYACI: her cihaz bir kez sayılır; yalnızca yayındaki adres sayar, servise ulaşılamazsa sayaç gizli kalır */
(async()=>{try{const ad='gecitlikoyuardanuc.github.io',ls={al:()=>{try{return localStorage.getItem('sayildi')}catch{return 1}},koy:()=>{try{localStorage.setItem('sayildi','1')}catch{}}};
const yeni=location.hostname==ad&&!ls.al(),c=await fetch(`https://abacus.jasoncameron.dev/${yeni?'hit':'get'}/${ad}/ziyaret`,{referrerPolicy:'no-referrer',credentials:'omit'});if(!c.ok)return;
const n=(await c.json()).value;if(!(n>0))return;if(yeni)ls.koy();document.querySelector('#sayac b').textContent=n.toLocaleString('tr-TR');document.querySelector('#sayac').hidden=false}catch{}})();
