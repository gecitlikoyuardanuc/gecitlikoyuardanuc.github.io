/* SAYAÇLAR: yalnızca yayındaki adres sayar; istatistik.html gösterir. Kişisel bilgi tutulmaz, her tarayıcı günde bir kez sayılır.
   "Bu cihazı sayma" istatistik sayfasındaki kutuyla açılır (sayma=1). */
{
const AD='gecitlikoyuardanuc.github.io',SERVIS='https://abacus.jasoncameron.dev/',YAYIN=location.hostname==AD;
const al=k=>{try{return localStorage.getItem(k)}catch{return null}},koy=(k,v)=>{try{localStorage.setItem(k,v);return localStorage.getItem(k)==v}catch{return false}};
const iste=(is,k)=>fetch(`${SERVIS}${is}/${AD}/${k}`,{referrerPolicy:'no-referrer',credentials:'omit',keepalive:is=='hit'});
const gun=new Date(Date.now()+108e5).toISOString().slice(0,10);
// günde bir kez: bugün sayılanların listesi bu tarayıcıda tutulur
let bugun={};try{bugun=JSON.parse(al('bugun')||'{}')}catch{}if(bugun.g!=gun)bugun={g:gun,k:[]};
const say=(k,ad=k)=>{if(al('sayma')||bugun.k.includes(k))return;bugun.k.push(k);if(!koy('bugun',JSON.stringify(bugun)))return;if(YAYIN)iste('hit',ad).catch(()=>{});else console.debug('sayılacaktı:',ad)};

(async()=>{try{const yeni=YAYIN&&!al('sayildi')&&!al('sayma'),c=await iste(yeni?'hit':'get','ziyaret');if(!c.ok)return;
const n=(await c.json()).value;if(!(n>0))return;if(yeni)koy('sayildi','1');document.querySelector('#sayac b').textContent=n.toLocaleString(document.documentElement.lang=='en'?'en':'tr-TR');document.querySelector('#sayac').hidden=false}catch{}})();

if(!bugun.k.includes('gun')){
say('gun','gun-'+gun);
const u=navigator.userAgent,h=(()=>{try{return new URL(document.referrer).hostname}catch{return''}})(),s=h+' '+u;
say('cihaz',/Mobi|Android|iPhone|iPad/i.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)?'cihaz-telefon':'cihaz-bilgisayar');
say('yer',(Intl.DateTimeFormat().resolvedOptions().timeZone||'').match(/Istanbul|Turkey/)?'ulke-turkiye':'ulke-yurtdisi');
say('kaynak','kaynak-'+(/instagram/i.test(s)?'instagram':/facebook|FBA[NV]|fb\.com/i.test(s)?'facebook':/(^|\.)google\./.test(h)?'google':!h||h==location.hostname?'bilinmiyor':'diger'))}
if(document.documentElement.lang=='en')say('dil-en');

// şu anda sitede (bkz. sitede.js)
sitede(n=>{document.querySelector('#sitede b').textContent=n;document.querySelector('#sitede').hidden=!n},YAYIN&&!al('sayma'));

// hangi yerlere bakıldı
const kisa=t=>'yer-'+t.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g,c=>'cgiosuaiu'['çğıöşüâîû'.indexOf(c)]).replace(/[^a-z0-9]+/g,'-').slice(0,50);
document.addEventListener('click',e=>{const b=e.target.closest?.('#uc button,#gol3b,[data-yer],#billis li button');if(!b)return;
const t=b.id=='gol3b'||b.dataset.v=='gol'?'Karagöl':b.dataset.v=='yayla'?'Yayla':b.dataset.v?'':b.dataset.yer||b.textContent;if(t)say(kisa(t))});
}
