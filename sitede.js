/* ŞU ANDA SİTEDE: açık sayfalar, herkese açık bir mesaj servisi (MQTT) üzerinden birbirine rastgele bir numarayla "buradayım" der.
   Numara her açılışta yenidir, hiçbir yere kaydedilmez. Servise ulaşılamazsa sayı gizlenir. Kullanım: sitede(goster, katil) */
function sitede(goster,katil,adres='wss://broker.emqx.io:8084/mqtt'){
const KONU='gecitlikoyuardanuc-github-io/sitede',ben=[...crypto.getRandomValues(new Uint8Array(5))].map(x=>x.toString(16).padStart(2,'0')).join('');
const E=new TextEncoder(),y=s=>{const b=E.encode(s);return[b.length>>8,b.length&255,...b]},paket=(t,b)=>new Uint8Array([t,b.length,...b]);
let ws,hazir=false,kim=new Map(),buf=[],cevap=0,deneme=0,tekrar=0,son;
const yolla=m=>{if(hazir&&ws.readyState==1)ws.send(paket(0x30,[...y(KONU),...E.encode(m)]))};
const ciz=()=>{const t=Date.now();for(const[k,z]of kim)if(t-z>7e4)kim.delete(k);const n=hazir?kim.size+(katil?1:0):null;if(n!==son)goster(son=n)};
// mesajlar: ? soru, + geldim, = buradayım, - gittim
const gelen=m=>{const[,i,k]=/^([?+=-])([0-9a-f]{10})$/.exec(m)||[];if(!i||k==ben)return;
if(i=='-')kim.delete(k);else if(i!='?'&&(kim.has(k)||kim.size<2000))kim.set(k,Date.now());
if((i=='?'||i=='+')&&katil&&!cevap)cevap=setTimeout(()=>{cevap=0;yolla('='+ben)},Math.random()*1200);ciz()};
const oku=()=>{for(;;){let u=0,c=1,i=1,b;do{if(i>=buf.length)return;b=buf[i++];u+=(b&127)*c;c*=128}while(b&128);if(buf.length<i+u)return;
const t=buf[0]>>4,g=buf.slice(i,i+u);buf=buf.slice(i+u);
if(t==2){if(g[1])return ws.close();ws.send(paket(0x82,[0,1,...y(KONU),0]))}
else if(t==9){hazir=true;deneme=0;yolla((katil?'+':'?')+ben);setTimeout(ciz,2500)}
else if(t==3)gelen(new TextDecoder().decode(new Uint8Array(g.slice(2+g[0]*256+g[1]))))}};
const ac=()=>{clearTimeout(tekrar);if(document.hidden||ws)return;const w=ws=new WebSocket(adres,'mqtt');w.binaryType='arraybuffer';buf=[];
w.onopen=()=>w.send(paket(0x10,[...y('MQTT'),4,katil?6:2,0,60,...y('gk'+ben),...(katil?[...y(KONU),...y('-'+ben)]:[])]));
w.onmessage=e=>{if(w!=ws)return;buf.push(...new Uint8Array(e.data));oku()};
w.onclose=()=>{if(w!=ws)return;ws=null;hazir=false;kim.clear();ciz();if(!document.hidden&&deneme<6)tekrar=setTimeout(ac,3e3*2**deneme++)}};
const kapat=()=>{if(!ws)return;if(katil)yolla('-'+ben);const w=ws;ws=null;hazir=false;kim.clear();w.close()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)kapat();else{deneme=0;ac()}});addEventListener('pagehide',kapat);addEventListener('pageshow',ac);
setInterval(()=>{if(hazir){yolla((katil?'=':'?')+ben);ciz()}},3e4);ac()}
