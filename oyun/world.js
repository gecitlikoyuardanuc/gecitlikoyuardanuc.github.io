// Dünya: arazi, yollar, köyler, ağaçlar, gökyüzü. Harita verisi map.js içinden gelir.
"use strict";
const T3=THREE, MAPD=window.MAP, S=MAPD.S, WW=MAPD.W, WH=MAPD.H;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, sst=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash2=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const vnoise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return lerp(lerp(hash2(i,j),hash2(i+1,j),f),lerp(hash2(i,j+1),hash2(i+1,j+1),f),g)};
const HWID=[4,3,2.5,1.9,3.3,9,2.9]; // yol yarı genişliği: ana yol, köy yolu, sokak, toprak yol, şehir caddesi, refüjlü bulvar, parke sokak
const MX=MAPD.DX,MZ=MAPD.DZ,KW=MAPD.W/MAPD.S/256; // eski haritanın sol üst köşesi, haritanın eni (14. düzey karo)
const W={quality:2,night:0};
// Telefonda bellek dar: dokular küçük tutulur. W.hafif, bellek bir kez yetmediyse açılan en tutumlu hâl.
W.tel=matchMedia("(pointer:coarse)").matches;W.hafif=false;
// Ekran kartına gönderilen geometrinin ikinci kopyası bellekte kalmasın
function birak(){this.array=null}const tekKopya=g=>{for(const k in g.attributes)g.attributes[k].onUpload(birak);return g};
async function gunz(b64){
  const b=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
  return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
}
const tick=()=>new Promise(r=>setTimeout(r,0));

/* ---------- yükseklik ---------- */
const BW=Math.round(MAPD.W/MAPD.S),BH=BW/2,B=new Float32Array(BW*BH);
let forest,satPx;
const N=MAPD.nodes.length/3,nx=new Float32Array(N),ny=new Float32Array(N),nz=new Float32Array(N);
for(let i=0;i<N;i++){nx[i]=MAPD.nodes[i*3]/10;ny[i]=MAPD.nodes[i*3+1]/10;nz[i]=MAPD.nodes[i*3+2]/10}
const sa=[],sb=[],sc=[],sn=[]; // yol parçaları: başlangıç düğümü, bitiş düğümü, sınıf, cadde adı
// Bulvar uçlarda daralarak ana yola bağlanır; bh düğümün yarı genişliği, md orta refüj var mı
const bh=new Float32Array(N),md=new Uint8Array(N);
{const jn=new Map;for(const[c,l]of MAPD.roads)if(c!==5)for(const k of[l[0],l[l.length-1],...l])jn.set(k,1);
 for(const[c,l]of MAPD.roads)if(c===5){const s=[0];for(let i=1;i<l.length;i++)s.push(s[i-1]+Math.hypot(nx[l[i]]-nx[l[i-1]],nz[l[i]]-nz[l[i-1]]));const L=s[s.length-1];l.forEach((k,i)=>{bh[k]=lerp(4,HWID[5],sst(0,70,Math.min(s[i],L-s[i])))});l.forEach((k,i)=>{md[k]=bh[k]>8.6&&!l.some((q,j)=>jn.has(q)&&Math.abs(s[j]-s[i])<13)?1:0})}}
const HC=24,HX=Math.ceil(WW/HC)+1,HZ=Math.ceil(WH/HC)+1,rhash=new Array(HX*HZ);
function bspl(g,w,h,u,v){
  const i=Math.floor(u),j=Math.floor(v),f=u-i,t=v-j,f2=f*f,f3=f2*f,t2=t*t,t3=t2*t;
  const a0=(1-3*f+3*f2-f3)/6,a1=(4-6*f2+3*f3)/6,a2=(1+3*f+3*f2-3*f3)/6,a3=f3/6;
  const b0=(1-3*t+3*t2-t3)/6,b1=(4-6*t2+3*t3)/6,b2=(1+3*t+3*t2-3*t3)/6,b3=t3/6;
  const X=k=>k<0?0:k>=w?w-1:k,Y=k=>(k<0?0:k>=h?h-1:k)*w,x0=X(i-1),x1=X(i),x2=X(i+1),x3=X(i+2);
  const r=y=>g[y+x0]*a0+g[y+x1]*a1+g[y+x2]*a2+g[y+x3]*a3;
  return r(Y(j-1))*b0+r(Y(j))*b1+r(Y(j+1))*b2+r(Y(j+2))*b3;
}
const baseH=(x,z)=>bspl(B,BW,BH,x/S-.5,z/S-.5);
const Q={seg:0,t:0,d:0,e:0,c:0,h:0}; // son yol sorgusunun sonucu
function roadQ(x,z){
  const l=rhash[((z/HC)|0)*HX+((x/HC)|0)];if(!l)return false;
  let sw=0,sh=0,best=1e9;
  for(let k=0;k<l.length;k++){
    const i=l[k],a=sa[i],b=sb[i],ax=nx[a],az=nz[a],bx=nx[b]-ax,bz=nz[b]-az;
    const t=clamp(((x-ax)*bx+(z-az)*bz)/(bx*bx+bz*bz+1e-6),0,1),d=Math.hypot(x-ax-bx*t,z-az-bz*t),hw=sc[i]===5?lerp(bh[a],bh[b],t):HWID[sc[i]],e=d-hw;
    if(e>10)continue;
    if(e<best){best=e;Q.seg=i;Q.t=t;Q.d=d;Q.c=sc[i]}
    const q=(e>0?e:0)+.06+.25*d/hw,w=1/(q*q);sw+=w;sh+=w*(ny[a]+(ny[b]-ny[a])*t);
  }
  if(best>10)return false;
  Q.e=best;Q.h=sh/sw;return true;
}
// Viyadük: bu düğümlerin yolu araziye yapışmaz, tabliye olarak havada durur
const brN=new Set(MAPD.br||[]),brS=[];
const DK={h:0,lat:0,d:0,seg:0,a:0};
function deckQ(x,z,m=HWID[0]+.9){
  let best=1e9;if(Math.abs(x-nx[sa[brS[0]]])>200||Math.abs(z-nz[sa[brS[0]]])>200){DK.d=1e9;return false}
  for(const k of brS){const a=sa[k],b=sb[k],ex=nx[b]-nx[a],ez=nz[b]-nz[a],t=clamp(((x-nx[a])*ex+(z-nz[a])*ez)/(ex*ex+ez*ez),0,1),dx=x-nx[a]-ex*t,dz=z-nz[a]-ez*t,d=Math.hypot(dx,dz);
    if(d<best){best=d;DK.h=lerp(ny[a],ny[b],t);DK.seg=k;DK.d=d;const L=Math.hypot(ex,ez);DK.lat=dx*ez/L-dz*ex/L}}
  return best<m;
}
let physH=(x,z,y)=>brS.length&&deckQ(x,z)&&y>DK.h-1.8?DK.h:groundH(x,z);
const bump=(x,z)=>(vnoise(x/17,z/17)-.5)*1.1+(vnoise(x/5.3,z/5.3)-.5)*.28;
// Kaldırım ve refüj yoldan bir bordür kadar yüksektir
const KAL=1.8,kerb=()=>Q.c>3&&(Q.e>0&&Q.e<KAL||Q.c===5&&Q.d<1.7&&md[sa[Q.seg]]&&md[sb[Q.seg]])?.15:0;
const inPoly=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>z)!==(P[j][1]>z)&&x<(P[j][0]-P[i][0])*(z-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c};
const inTown=(x,z)=>inPoly(MAPD.town,x/S,z/S);
function groundH(x,z){const b=baseH(x,z)+bump(x,z);return roadQ(x,z)?lerp(Q.h,b,sst(Q.c>3?1.9:.8,8,Q.e))+kerb():b}
const SPB=new Map; // düzleme ağırlıkları yalnızca gereken 64 x 64'lük parçalarda tutulur
function splat(x,z,y,R){
  const r=Math.ceil(R/S),ci=Math.floor(x/S),cj=Math.floor(z/S);
  for(let j=Math.max(0,cj-r);j<=Math.min(BH-1,cj+r);j++)for(let i=Math.max(0,ci-r);i<=Math.min(BW-1,ci+r);i++){
    const d=Math.hypot((i+.5)*S-x,(j+.5)*S-z);if(d>R)continue;
    const bk=(j>>6)*1024+(i>>6);let b=SPB.get(bk);if(!b){SPB.set(bk,b=new Float32Array(12288));b.fill(1e9,8192)}const k=(j&63)*64+(i&63),w=(1-d/R)**2/(d*d+4);b[k]+=w*y;b[k+4096]+=w;if(d<b[k+8192])b[k+8192]=d;
  }
}
const streams=[],suT={value:0};
async function initHeights(){
  const r=await gunz(MAPD.h),HW=BW/2,HH=BH/2,n=HW*HH,g=new Float32Array(n);
  let prev=0,row=0;
  for(let j=0;j<HH;j++)for(let i=0;i<HW;i++){const k=j*HW+i,z=r[k]|r[k+n]<<8,d=(z>>1)^-(z&1);prev=i?prev+d:(row+=d);g[k]=prev/20+900}
  forest=await gunz(MAPD.f);
  for(let j=0;j<BH;j++)for(let i=0;i<BW;i++)B[j*BW+i]=bspl(g,HW,HH,(i+.5)/2-.5,(j+.5)/2-.5);
  if(MAPD.rock){ // Gevhernik Kalesi'nin kayası: dik kenarlı, üstü düz
    const K=MAPD.rock;for(let j=K[K.length-1][1]-22;j<K[0][1]+22;j++)for(let i=985;i<1045;i++){
      let bd=1e9,hy=0,hw=0;for(let q=0;q+1<K.length;q++){const a=K[q],b=K[q+1],ex=b[0]-a[0],ez=b[1]-a[1],t=clamp(((i+.5-a[0])*ex+(j+.5-a[1])*ez)/(ex*ex+ez*ez),0,1),d=Math.hypot(i+.5-a[0]-ex*t,j+.5-a[1]-ez*t)*S;if(d<bd){bd=d;hy=lerp(a[3],b[3],t);hw=lerp(a[2],b[2],t)}}
      const n=vnoise(i/2.3,j/2.3),e=bd-hw+(n-.5)*13,k=j*BW+i;if(e>95)continue;
      const sc=Math.min(B[k],hy-52-Math.max(0,e-8)*.42+(n-.5)*5);B[k]=e<0?hy+(vnoise(i/1.4+7,j/1.4)-.5)*3:lerp(hy,lerp(sc,B[k],sst(45,95,e)),sst(-1,7,e));
    }}
  const apply=(a,b)=>{for(const[bk,q]of SPB){const i0=(bk&1023)*64,j0=(bk>>10)*64;for(let n=0;n<4096;n++)if(q[n+4096]>0){const k=(j0+(n>>6))*BW+i0+(n&63);B[k]=lerp(q[n]/q[n+4096],B[k],sst(a,b,q[n+8192]))}}SPB.clear()};
  for(const s of MAPD.streams){
    const p=[];
    for(let i=0;i+3<s.length;i+=2){const L=Math.hypot(s[i+2]-s[i],s[i+3]-s[i+1]),m=Math.max(1,Math.round(L/9));for(let t=0;t<m;t++)p.push([lerp(s[i],s[i+2],t/m),lerp(s[i+1],s[i+3],t/m)])}
    const q=p.filter(a=>a[0]>5&&a[0]<WW-5&&a[1]>5&&a[1]<WH-5);if(q.length<8)continue;
    for(const a of q)a.push(baseH(a[0],a[1]));
    for(let n=0;n<30;n++)for(let i=1;i<q.length-1;i++)q[i][2]=q[i][2]*.5+(q[i-1][2]+q[i+1][2])*.25;
    q.w=MAPD.sw&&MAPD.sw[MAPD.streams.indexOf(s)]?1:0;streams.push(q);for(const a of q)splat(a[0],a[1],a[2]-(q.w?2.6:1.2),q.w?30:24);
  }
  apply(4,24);await tick();
  // dere yatağı hep aşağı aksın; Cehennem Deresi'nde dik duvarlı derin kanyon (41°07'59"K 42°02'58"D, ~70 m genişlik, ~200 m derinlik)
  for(const q of streams){
    const n=q.length,ters=q[0][2]<q[n-1][2];let m=1e9;
    for(let k=0;k<n;k++){const p=q[ters?n-1-k:k];m=Math.min(m,p[2]);p[2]=m}
    for(let k=0;k<n;k++){const p=q[k],kd=Math.hypot(p[0]-6857,p[1]-1395),kn=1-sst(1300,2200,kd),fw=lerp(q.w?9:4.5,13,kn),sl=lerp(1.5,4.5,kn),md=lerp(40,230,kn),bed=p[2]-(q.w?2.6:1.2),R=fw+md/sl;
      const r=Math.ceil(R/S),ci=Math.floor(p[0]/S),cj=Math.floor(p[1]/S);
      for(let j=Math.max(0,cj-r);j<=Math.min(BH-1,cj+r);j++)for(let i=Math.max(0,ci-r);i<=Math.min(BW-1,ci+r);i++){
        const x=(i+.5)*S,z=(j+.5)*S,d=Math.hypot(x-p[0],z-p[1]);if(d>R)continue;const kk=j*BW+i,tg=bed+Math.max(0,d-fw)*sl+(vnoise(x/9,z/9)-.5)*kn*6;
        if(tg<B[kk])B[kk]=Math.max(tg,B[kk]-md);
      }}
  }
  await tick();
  for(const[c,l,nm]of MAPD.roads)for(let i=0;i<l.length-1;i++){
    if(l[i]===l[i+1])continue;
    const k=sa.length,a=l[i],b=l[i+1],G=c===5?20:15;sa.push(a);sb.push(b);sc.push(c);sn.push(nm||0);if(c===0&&brN.has(a)&&brN.has(b)){brS.push(k);continue}
    const x0=Math.max(0,(Math.min(nx[a],nx[b])-G)/HC|0),x1=(Math.max(nx[a],nx[b])+G)/HC|0,z0=Math.max(0,(Math.min(nz[a],nz[b])-G)/HC|0),z1=(Math.max(nz[a],nz[b])+G)/HC|0;
    for(let j=z0;j<=z1;j++)for(let u=x0;u<=x1;u++)(rhash[j*HX+u]||(rhash[j*HX+u]=[])).push(k);
    const R=c&&c!==5?30:42;splat(nx[a],nz[a],ny[a],R);splat((nx[a]+nx[b])/2,(nz[a]+nz[b])/2,(ny[a]+ny[b])/2,R);
  }
  apply(7,36);
  for(const q of streams)if(q.w)for(const p of q)if(!(roadQ(p[0],p[1])&&Q.e<4.5))splat(p[0],p[1],p[2]-2.8,16);apply(4,14);
  // viyadüğün altında dere yatağını yol düzlemesinden sonra yeniden aç
  if(brS.length){const bx=nx[sa[brS[0]]],bz=nz[sa[brS[0]]];for(const q of streams)for(const a of q)if(Math.hypot(a[0]-bx,a[1]-bz)<400&&!(roadQ(a[0],a[1],18)&&Q.e<12))splat(a[0],a[1],a[2]-1.6,18);apply(4,18)}
  // su yüzeyi son arazi yatağının hemen üstünde kalsın (havada akan dere olmasın); yol geçişlerinde komşu noktalardan alınır
  for(const q of streams){const off=q.w?1.7:.75,gb=(x,z)=>baseH(x,z)+bump(x,z),T=q.map((p,i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,w=(q.w?6.2:3.4)*.8;
      const y=Math.min(gb(p[0],p[1])+.3,gb(p[0]+dz/L*w,p[1]-dx/L*w)+.6,gb(p[0]-dz/L*w,p[1]+dx/L*w)+.6)+off;return roadQ(p[0],p[1])&&Q.e<6?Math.min(y,Q.h-1.2+off):y});
    for(let i=0;i<q.length;i++)q[i][2]=Math.min(q[i][2],T[i]);
    for(let n=0;n<2;n++)for(let i=1;i<q.length-1;i++)if(T[i]===1e9)q[i][2]=Math.min(q[i][2],Math.max(q[i-1][2],q[i+1][2]))}
}
const forestAt=(x,z)=>forest[clamp(z/S/2|0,0,BH/2-1)*(BW/2)+clamp(x/S/2|0,0,BW/2-1)]/255;

/* ---------- ana güzergâh ---------- */
const RT=MAPD.route,rs=new Float32Array(RT.length),rv=new Float32Array(RT.length),rl=new Float32Array(RT.length); // rl: şerit ortasının yol ortasına uzaklığı
for(let i=1;i<RT.length;i++)rs[i]=rs[i-1]+Math.hypot(nx[RT[i]]-nx[RT[i-1]],nz[RT[i]]-nz[RT[i-1]]);
for(let i=0;i<RT.length;i++){ // viraja göre güvenli hız
  const a=RT[Math.max(0,i-2)],b=RT[i],c=RT[Math.min(RT.length-1,i+2)];
  let k=Math.atan2(nx[c]-nx[b],nz[c]-nz[b])-Math.atan2(nx[b]-nx[a],nz[b]-nz[a]);k=Math.abs(Math.atan2(Math.sin(k),Math.cos(k)))/13;
  rv[i]=clamp(Math.sqrt(4.2/Math.max(k,.002)),5,25);
  if(MAPD.br&&MAPD.br.length&&Math.hypot(nx[b]-nx[MAPD.br[0]],nz[b]-nz[MAPD.br[0]])<150)rv[i]=Math.min(rv[i],13.5); // köy içi, viyadük
  if(inTown(nx[b],nz[b]))rv[i]=Math.min(rv[i],14.5); // ilçe içi ~50 km/sa
  rl[i]=bh[b]?lerp(1.95,5.2,sst(4.5,9,bh[b])):1.95;
}
for(let i=RT.length-2;i>=0;i--)rv[i]=Math.min(rv[i],Math.sqrt(rv[i+1]**2+6*(rs[i+1]-rs[i])));
for(let i=1;i<RT.length;i++)rv[i]=Math.min(rv[i],Math.sqrt(rv[i-1]**2+6*(rs[i]-rs[i-1])));
const RLEN=rs[RT.length-1];
function rIdx(s){let a=0,b=RT.length-1;while(b-a>1){const m=a+b>>1;if(rs[m]<=s)a=m;else b=m}return a}
function routeAt(s,o={}){
  s=clamp(s,0,RLEN-.01);
  const i=rIdx(s),a=RT[i],b=RT[i+1],t=(s-rs[i])/(rs[i+1]-rs[i]||1),c=RT[Math.min(i+2,RT.length-1)],p=RT[Math.max(0,i-1)];
  o.x=lerp(nx[a],nx[b],t);o.z=lerp(nz[a],nz[b],t);o.v=lerp(rv[i],rv[i+1],t);o.l=lerp(rl[i],rl[i+1],t);
  o.yaw=Math.atan2(lerp(nx[b]-nx[p],nx[c]-nx[a],t),lerp(nz[b]-nz[p],nz[c]-nz[a],t));return o;
}
function routeNear(x,z){let b=0,bd=1e12;for(let i=0;i<RT.length;i++){const n=RT[i],d=(nx[n]-x)**2+(nz[n]-z)**2;if(d<bd){bd=d;b=i}}return{s:rs[b],d:Math.sqrt(bd)}}
const place=n=>{const p=MAPD.places.find(p=>p[0]===n);return{x:p[2],z:p[3]}};

/* ---------- renkli geometri torbası ---------- */
class Bag{
  constructor(){this.p=[];this.n=[];this.c=[]}
  add(g,col,m){
    if(g.index)g=g.toNonIndexed();if(m)g.applyMatrix4(m);
    const c=new T3.Color(col),a=g.attributes,k=a.position.count;
    for(let i=0;i<k*3;i++){this.p.push(a.position.array[i]);this.n.push(a.normal.array[i])}
    for(let i=0;i<k;i++)this.c.push(c.r,c.g,c.b);
    return this;
  }
  box(w,h,d,x,y,z,col,m){const g=new T3.BoxGeometry(w,h,d);g.translate(x,y,z);return this.add(g,col,m)}
  geo(){
    const g=new T3.BufferGeometry(),f=a=>new T3.Float32BufferAttribute(a,3);
    g.setAttribute("position",f(this.p));g.setAttribute("normal",f(this.n));g.setAttribute("color",f(this.c));g.computeBoundingSphere();return g;
  }
}
const cv=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);return c};
const ctex=(c,rep,kal)=>{const t=new T3.CanvasTexture(c);if(!kal)t.onUpdate=()=>{t.onUpdate=null;c.width=c.height=0};t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=T3.RepeatWrapping;return t};

/* ---------- doku ---------- */
let macro,detailTex,macroTex,lumPx=null,lumAvg=null,LW=0,LH=0;const SPW=2048,SPH=1024;
// Yüksek çözünürlüklü görüntü Esri'den canlı gelir, hiçbir yere kaydedilmez. Köy sitesindeki kuralın aynısı:
// anahtar yoksa yalnızca bu bilgisayarda (localhost) çalışır; yayında ESRI_ANAHTAR gerekir (ayar.js).
let ESRI_KEY=window.ESRI_ANAHTAR||"";const esriOk=()=>!!ESRI_KEY||/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&!/esri=0/.test(location.search),TX=MAPD.TX,TY=MAPD.TY;
// Köy sitesinde anahtar oyuna kopyalanmaz; sitenin kendi ayar dosyasından (icerik.js) okunur, orada değişirse burada da değişir.
async function esriAnahtar(){
  if(ESRI_KEY||!window.ESRI_AYAR||/esri=0/.test(location.search))return;
  try{const r=await fetch(window.ESRI_AYAR,{signal:AbortSignal.timeout?.(6000)});ESRI_KEY=r.ok&&(await r.text()).match(/^const ESRI_ANAHTAR='([^']*)'/m)?.[1]||""}catch{}
}
W.karo=0;const KARO_SINIR=4000;let karoHata=0; // bir açılışta en çok bu kadar kare istenir
const esriUrl=(z,x,y)=>ESRI_KEY?`https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}?token=${encodeURIComponent(ESRI_KEY)}`:`https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
const tileImg=(z,x,y)=>new Promise((ok,no)=>{const i=new Image();i.crossOrigin="anonymous";const t=setTimeout(()=>{i.src="";no(Error("zaman aşımı"))},12000);W.karo++;i.onload=()=>{clearTimeout(t);karoHata=0;ok(i)};i.onerror=()=>{clearTimeout(t);karoHata++;no(Error("karo gelmedi"))};i.src=esriUrl(z,x,y)});
async function esriBase(z,prog){ // bütün haritanın tabanı; ana yolun ve ilçenin çevresi bir kademe keskin gelir (az karo harcamak için)
  const f=2**(z-14),nX=KW*f,nY=KW/2*f,px=256*f,L=[],c=document.createElement("canvas");for(let j=0;j<nY;j++)for(let i=0;i<nX;i++)L.push([z,i,j]);
  const g0=new Set,u=256*S/f/2,add=(x,z2,r)=>{for(const a of[-r,r])for(const b of[-r,r]){const i=(x+a)/u|0,j=(z2+b)/u|0;if(i>=0&&j>=0&&i<2*nX&&j<2*nY)g0.add(i+","+j)}};
  for(let i=0;i<RT.length;i+=12)add(nx[RT[i]],nz[RT[i]],230);const L2=[...g0].map(q=>[z+1,...q.split(",").map(Number)]);
  const k=W.quality&&!W.tel?2:1;c.width=nX*256*k;c.height=nY*256*k;const g=c.getContext("2d");g.imageSmoothingQuality="high";const tot=L.length+L2.length;let bad=0,done=0;
  for(const Q2 of[L,L2])await Promise.all(Array.from({length:12},async()=>{for(let q;q=Q2.pop();){if(bad>3)return;const d=q[0]===z?256*k:128*k;try{g.drawImage(await tileImg(q[0],TX*2**(q[0]-14)+q[1],TY*2**(q[0]-14)+q[2]),q[1]*d,q[2]*d,d,d)}catch{bad++}prog(++done/tot)}}));
  if(bad>3||bad&&tot<40)throw Error(bad+" karo gelmedi");return c;
}
async function initTextures(maxTex,prog=()=>{}){
  let im=null;await esriAnahtar();
  if(esriOk())try{im=await esriBase(W.quality&&!W.tel&&maxTex>=4096?14:13,prog);W.esri=true}catch(e){console.warn("Esri görüntüsü gelmedi, yerleşik uydu dokusu kullanılıyor",e)}
  if(!im){im=new Image();im.src=MAPD.sat;await im.decode()}
  if(W.esri){ // ağaç yerleri için parlaklık haritası ve çevre ortalaması
    LW=im.width;LH=im.height;const g=im.getContext("2d"),aw=LW>>4,ac=new Float32Array(aw*(LH>>4));lumPx=new Uint8Array(LW*LH);
    for(let y=0;y<LH;y+=256){const d=g.getImageData(0,y,LW,256).data;for(let j=0;j<256;j++)for(let i=0;i<LW;i++){const k=j*LW+i,v=d[k*4]*.3+d[k*4+1]*.59+d[k*4+2]*.11;lumPx[(y+j)*LW+i]=v;ac[((y+j)>>4)*aw+(i>>4)]+=v/256}}lumAvg=ac;
  }
  satPx=cv(SPW,SPH,g=>g.drawImage(im,0,0,SPW,SPH)).getContext("2d").getImageData(0,0,SPW,SPH).data;
  const MW=Math.min(W.hafif?2048:W.tel?3072:W.quality>1?8192:4096,maxTex),k=MW/WW;
  macro=cv(MW,MW/2,(g,w,h)=>{
    g.imageSmoothingQuality="high";g.drawImage(im,0,0,w,h);g.lineCap=g.lineJoin="round";
    const st=(c,wd,col)=>{g.strokeStyle=col;g.lineWidth=wd*k;g.beginPath();for(const[cc,l]of MAPD.roads)if(cc===c){g.moveTo(nx[l[0]]*k,nz[l[0]]*k);for(const n of l)g.lineTo(nx[n]*k,nz[n]*k)}g.stroke()};
    st(0,26,"rgba(176,152,112,.35)");st(0,16,"rgba(170,150,116,.6)");st(3,6,"rgba(178,152,112,.8)");st(2,8,"rgba(165,155,135,.8)");st(1,10,"rgba(150,144,128,.8)");st(0,9,"#74747a");st(4,8,"#74747a");st(6,7,"#85827c");st(5,18,"#74747a");
    g.strokeStyle="rgba(120,140,140,.75)";g.lineWidth=7*k;
    for(const s of streams){g.beginPath();s.forEach((p,i)=>i?g.lineTo(p[0]*k,p[1]*k):g.moveTo(p[0]*k,p[1]*k));g.stroke()}
  });
  if(im.getContext)im.width=im.height=0;macroTex=ctex(macro,false,true);
  const n=512,tn=(x,y,f,s)=>{const X=x*f/n,Y=y*f/n,i=Math.floor(X),j=Math.floor(Y);let a=X-i,b=Y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const h=(p,q)=>hash2((p%f)+s*997,(q%f)+s*331);return lerp(lerp(h(i,j),h(i+1,j),a),lerp(h(i,j+1),h(i+1,j+1),a),b)};
  const d=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const q=(y*n+x)*4;
    d[q]=255*(tn(x,y,32,1)*.25+tn(x,y,90,2)*.35+tn(x,y,220,3)*.4);
    d[q+1]=255*(tn(x,y,8,4)*.5+tn(x,y,24,5)*.3+tn(x,y,64,6)*.2);
    d[q+2]=255*(tn(x,y,24,7)*.6+tn(x,y,128,8)*.4);d[q+3]=255;
  }
  detailTex=new T3.DataTexture(d,n,n);detailTex.wrapS=detailTex.wrapT=T3.RepeatWrapping;detailTex.generateMipmaps=true;
  detailTex.minFilter=T3.LinearMipmapLinearFilter;detailTex.magFilter=T3.LinearFilter;detailTex.anisotropy=4;detailTex.needsUpdate=true;
}
const tmpC=new T3.Color();
function satCol(x,z,c=tmpC){const k=(clamp(z/WH*SPH|0,0,SPH-1)*SPW+clamp(x/WW*SPW|0,0,SPW-1))*4;return c.setRGB(satPx[k]/255,satPx[k+1]/255,satPx[k+2]/255,T3.SRGBColorSpace)}

/* ---------- arazi (dörtlü ağaç, yakında ~1,8 m çözünürlük) ---------- */
const CQ=32,CV=CQ+1,terrLive=new Set(),terrQueue=[],hrLive=new Set();let hrBusy=0;
let terrMat,terrIdx,terrRoots,terrGroup,terrT=0;
const mkNode=(x,z,s,l,p=null)=>({x,z,s,l,p,ch:null,mesh:null,used:0,mat:null,hs:0,hu:0});
const HG=new Float32Array((CV+2)*(CV+2));
function terrMaterial(tex,n){
  const mt=new T3.MeshLambertMaterial({map:macroTex});
  mt.customProgramCacheKey=()=>"arazi";
  mt.onBeforeCompile=s=>{
    s.uniforms.dt={value:detailTex};s.uniforms.hr={value:tex||macroTex};s.uniforms.ho={value:n?new T3.Vector4(n.x,n.z,n.s,1):new T3.Vector4(0,0,1,0)};s.uniforms.ph={value:W.esri?1:0};
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vWP;varying vec3 vWN;")
      .replace("#include <begin_vertex>","#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;vWN=normal;");
    s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nuniform sampler2D dt,hr;uniform vec4 ho;uniform float ph;varying vec3 vWP;varying vec3 vWN;")
      .replace("#include <map_fragment>",`
      vec3 m=texture2D(map,vMapUv).rgb;if(ho.w>.5){vec2 hu=clamp((vWP.xz-ho.xy)/ho.z,.001,.999);m=texture2D(hr,vec2(hu.x,1.-hu.y)).rgb;}float ds=distance(cameraPosition,vWP);float nr=1.-smoothstep(40.,420.,ds);
      float a=texture2D(dt,vWP.xz/6.).r,b=texture2D(dt,vWP.zx/47.).g,c=texture2D(dt,vWP.xz/390.).g;
      if(ph>.5){float n1=1.-smoothstep(12.,90.,ds);m=pow(m,vec3(1.02))*vec3(1.1,1.,1.04);m*=mix(1.,.42+1.16*a,n1*.85)*mix(1.,.8+.4*b,n1);}
      else{m*=mix(1.,.3+1.4*a,nr)*(.62+.76*b)*(.8+.4*c);m=mix(m,m*vec3(1.16,1.02,.72),smoothstep(.5,.72,b)*.5);}
      float tn=(1.-smoothstep(650.,1000.,distance(vWP.xz,vec2(8260.,2760.)))) *ph;
      if(tn>0.){float lu=dot(m,vec3(.3,.59,.11)),ye=smoothstep(.0,.035,m.g-max(m.r,m.b)*1.04);float dy=1.-smoothstep(60.,330.,ds);
        vec3 zem=mix(vec3(.30,.275,.235),vec3(.40,.385,.35),b)*(.62+.6*a)*(.75+.5*clamp(lu*2.2,0.,1.)),cm=mix(vec3(.07,.115,.035),vec3(.15,.2,.07),b)*(.55+.85*a);
        m=mix(mix(m,vec3(lu),.35*tn),mix(zem,cm,ye),tn*dy*.82);}
      float rk=texture2D(dt,vec2(vWP.x+vWP.z*.7,vWP.y*2.6)/23.).b;
      vec3 rock=mix(vec3(.13,.105,.08),vec3(.44,.37,.28),rk)*(.7+.6*a);
      float st=smoothstep(.83,.66,normalize(vWN).y+(b-.5)*.16);
      float stp=smoothstep(.62,.4,normalize(vWN).y);
      if(stp>0.){vec2 kp=vec2(vWP.x+vWP.z*.8,vWP.y);float k1=texture2D(dt,vec2(kp.x/95.,kp.y/17.)).g,k2=texture2D(dt,vec2(kp.x/9.,kp.y/34.)).b,k3=texture2D(dt,vec2(kp.x/31.,kp.y/5.)).b;
        vec3 ky=mix(vec3(.24,.19,.14),vec3(.6,.5,.38),clamp(k1*.75+k2*.45-.08,0.,1.))*(.62+.5*k3)*(.75+.5*a);m=mix(m,ky,stp*.93);}
      m=mix(m,rock,st*(1.-stp)*mix(.8,.22,ph));diffuseColor.rgb*=m;`);
  };
  return mt;
}
function initTerrain(scene){
  terrMat=terrMaterial();
  const id=[],v=(i,j)=>j*CV+i,sk=CV*CV;
  for(let j=0;j<CQ;j++)for(let i=0;i<CQ;i++)id.push(v(i,j),v(i,j+1),v(i+1,j),v(i+1,j),v(i,j+1),v(i+1,j+1));
  for(let e=0;e<4;e++)for(let i=0;i<CQ;i++){ // etekler: parçalar arası boşlukları kapatır
    const t=k=>e===0?v(k,0):e===1?v(k,CQ):e===2?v(0,k):v(CQ,k),a=t(i),b=t(i+1),c=sk+e*CV+i,d=c+1;
    if(e===0||e===3)id.push(a,b,c,b,d,c);else id.push(a,c,b,b,c,d);
  }
  terrIdx=new T3.Uint16BufferAttribute(id,1);terrGroup=new T3.Group();scene.add(terrGroup);
  terrRoots=[];{const s=4*256*S;for(let z=0;z<WH-9;z+=s)for(let x=0;x<WW-9;x+=s)terrRoots.push(mkNode(x,z,s,0))}terrRoots.forEach(buildNode);
}
function buildNode(n){
  const c=n.s/CQ,fine=c<8,low=fine?Math.min(.14*c,.5)+.06:0,w=CV+2;let mn=1e9,mx=-1e9;
  for(let j=0;j<w;j++)for(let i=0;i<w;i++){
    const x=n.x+(i-1)*c,z=n.z+(j-1)*c;let h;
    if(!fine)h=baseH(x,z);
    else{const X=clamp(x,0,WW-1),Z=clamp(z,0,WH-1);h=baseH(X,Z)+bump(X,Z);if(roadQ(X,Z)){const u=Q.c>3?KAL:0;h=lerp(Q.h,h,sst(u?1.9:.8,8,Q.e));h-=low*(1-sst(.3+u,1.4+u+c*.5,Q.e))}}
    HG[j*w+i]=h;if(h<mn)mn=h;if(h>mx)mx=h;
  }
  const tot=CV*CV+4*CV,p=new Float32Array(tot*3),nn=new Float32Array(tot*3),uv=new Float32Array(tot*2);n.y=(mn+mx)/2;
  const put=(k,i,j,drop)=>{
    const q=(j+1)*w+i+1,h=HG[q],dx=HG[q-1]-HG[q+1],dz=HG[q-w]-HG[q+w],L=Math.hypot(dx,2*c,dz);
    p[k*3]=i*c;p[k*3+1]=h-n.y-drop;p[k*3+2]=j*c;nn[k*3]=dx/L;nn[k*3+1]=2*c/L;nn[k*3+2]=dz/L;uv[k*2]=(n.x+i*c)/WW;uv[k*2+1]=1-(n.z+j*c)/WH;
  };
  for(let j=0;j<CV;j++)for(let i=0;i<CV;i++)put(j*CV+i,i,j,0);
  for(let i=0;i<CV;i++){const o=CV*CV,d=c*1.5+.5;put(o+i,i,0,d);put(o+CV+i,i,CQ,d);put(o+2*CV+i,0,i,d);put(o+3*CV+i,CQ,i,d)}
  const g=new T3.BufferGeometry();g.setAttribute("position",new T3.BufferAttribute(p,3));g.setAttribute("normal",new T3.BufferAttribute(nn,3));g.setAttribute("uv",new T3.BufferAttribute(uv,2));g.setIndex(terrIdx);tekKopya(g);
  g.boundingSphere=new T3.Sphere(new T3.Vector3(n.s/2,0,n.s/2),Math.hypot(n.s*.71,(mx-mn)/2+5));
  n.mesh=new T3.Mesh(g,terrMat);n.mesh.position.set(n.x,n.y,n.z);n.mesh.receiveShadow=true;n.mesh.visible=false;n.mesh.matrixAutoUpdate=false;n.mesh.updateMatrix();terrGroup.add(n.mesh);terrLive.add(n);
}
// Her arazi parçası, uzaklığına uygun keskinlikte uydu karesini kullanır (en keskini ~0,45 m)
const hrWant=new Map();
function pick(n,d){
  const mx=W.quality&&!W.tel?5:4;let t=n;while(t.l>mx)t=t.p;if(W.tel&&t.l===4&&d>650)t=t.p;if(W.tel&&t.l===3&&d>2600)t=t.p;
  if(t.l>=3&&!t.mat&&t.hs===0){const o=hrWant.get(t);if(o===undefined||d<o)hrWant.set(t,d)}
  while(t&&!t.mat)t=t.p;if(t)t.hu=terrT;const m=t?t.mat:terrMat;if(n.mesh.material!==m)n.mesh.material=m;
}
function hrPump(){
  if(!W.hafif&&hrBusy<6&&hrWant.size&&(!ESRI_KEY||W.karo<KARO_SINIR&&karoHata<24)){const q=[...hrWant].sort((a,b)=>a[1]+a[0].l*25-b[1]-b[0].l*25);for(const[n]of q){if(hrBusy>=6)break;hrLoad(n)}}
  const cap=W.tel?36:W.quality?170:60,yas=W.tel?45:240;
  if(terrT%(W.tel?30:90)===0&&hrLive.size>cap){const o=[...hrLive].filter(n=>terrT-n.hu>yas).sort((a,b)=>a.hu-b.hu);for(const n of o.slice(0,hrLive.size-cap)){for(const q of terrLive)if(q.mesh.material===n.mat)q.mesh.material=terrMat;n.tex.dispose();n.mat.dispose();n.mat=n.tex=null;n.hs=0;hrLive.delete(n)}}
}
async function hrLoad(n){
  n.hs=1;hrBusy++;
  try{
    const z=13+n.l,f=2**(n.l-1),ix=Math.round(n.x/n.s)*2,iy=Math.round(n.z/n.s)*2,im=await Promise.all([0,1,2,3].map(i=>tileImg(z,TX*f+ix+(i&1),TY*f+iy+(i>>1))));
    const k=512/n.s,c=cv(512,512,g=>{
      im.forEach((q,i)=>g.drawImage(q,(i&1)*256,(i>>1)*256));g.scale(k,k);g.translate(-n.x,-n.z);g.lineCap=g.lineJoin="round";
      const ps=pieces.filter(p=>Math.abs(p.x-n.x-n.s/2)<n.s/2+p.r+15&&Math.abs(p.z-n.z-n.s/2)<n.s/2+p.r+15);
      const st=(cl,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();for(const p of ps)if(p.c===cl){let pv=-1;for(const q of p.l){if(pv<0||cl===0&&brN.has(q)&&brN.has(pv))g.moveTo(nx[q],nz[q]);else g.lineTo(nx[q],nz[q]);pv=q}}g.stroke()};
      st(0,21,"rgba(150,134,108,.28)");st(0,15,"rgba(146,132,108,.5)");st(1,10,"rgba(140,130,108,.5)");st(2,8,"rgba(150,140,118,.5)");st(3,5,"rgba(158,136,104,.6)");st(0,9,"#66666a");st(4,8,"#66666a");st(6,7,"#7b7872");st(5,18,"#66666a");
    });
    n.tex=ctex(c);n.mat=terrMaterial(n.tex,n);n.hu=terrT;n.hs=2;hrLive.add(n);
  }catch{n.hs=3;setTimeout(()=>{n.hs=0},15000)}
  hrBusy--;
}
function updTerrain(cam,ms){
  terrT++;terrQueue.length=0;for(const n of terrLive)n.mesh.visible=false;
  const alt=Math.max(0,cam.y-baseH(clamp(cam.x,0,WW),clamp(cam.z,0,WH)));
  const go=n=>{
    n.used=terrT;const d=Math.hypot(Math.max(n.x-cam.x,0,cam.x-n.x-n.s),Math.max(n.z-cam.z,0,cam.z-n.z-n.s),alt);
    if(n.l<7&&d<n.s*1.35){
      if(!n.ch){const h=n.s/2;n.ch=[mkNode(n.x,n.z,h,n.l+1,n),mkNode(n.x+h,n.z,h,n.l+1,n),mkNode(n.x,n.z+h,h,n.l+1,n),mkNode(n.x+h,n.z+h,h,n.l+1,n)]}
      let ok=true;for(const c of n.ch){c.used=terrT;if(!c.mesh){ok=false;terrQueue.push([d+n.l,c])}}
      if(ok){n.ch.forEach(go);return}
    }
    n.mesh.visible=true;if(W.esri)pick(n,d);
  };
  hrWant.clear();terrRoots.forEach(go);if(W.esri)hrPump();terrQueue.sort((a,b)=>a[0]-b[0]);
  const t=performance.now();let c=0;
  for(const[,n]of terrQueue){buildNode(n);c++;if(performance.now()-t>ms)break}
  if(terrT%120===0&&terrLive.size>(W.tel?320:700))for(const n of[...terrLive])if(n.l>1&&terrT-n.used>600&&!(n.ch&&n.ch.some(c=>c.mesh))){terrGroup.remove(n.mesh);n.mesh.geometry.dispose();n.mesh=null;if(!n.ch||!n.ch.some(c=>c.mat||c.hs===1))n.ch=null;terrLive.delete(n)}
  return terrQueue.length-c;
}
function initFar(scene){ // harita dışındaki uzak dağlar
  const nX=190,nZ=120,E=9000,p=[],c=[],id=[],hiC=new T3.Color(0x7b7a4c);
  for(let j=0;j<=nZ;j++)for(let i=0;i<=nX;i++){
    const x=-E+(WW+2*E)*i/nX,z=-E+(WH+2*E)*j/nZ,cx=clamp(x,20,WW-20),cz=clamp(z,20,WH-20),d=Math.hypot(x-cx,z-cz);
    const y=d<1?baseH(cx,cz)-260:lerp(baseH(cx,cz)-60,1750+750*(vnoise(x/2600,z/2600)*.7+Math.abs(vnoise(x/900+9,z/900)-.5)*1.1),sst(0,3500,d));p.push(x,y,z);
    tmpC.set(vnoise(x/700,z/700)>.5?0x3f5a33:0x2c4a30).lerp(hiC,sst(1900,2400,y)*.8);if(W.esri){const q=tmpC.clone();satCol(cx+(vnoise(x/400,z/400)-.5)*900,cz+(vnoise(x/400+5,z/400)-.5)*900).lerp(q,sst(0,1500,d)*.7)}c.push(tmpC.r,tmpC.g,tmpC.b);
  }
  for(let j=0;j<nZ;j++)for(let i=0;i<nX;i++){const a=j*(nX+1)+i;id.push(a,a+nX+1,a+1,a+1,a+nX+1,a+nX+2)}
  const g=new T3.BufferGeometry();g.setAttribute("position",new T3.Float32BufferAttribute(p,3));g.setAttribute("color",new T3.Float32BufferAttribute(c,3));g.setIndex(id);g.computeVertexNormals();
  scene.add(new T3.Mesh(g,new T3.MeshLambertMaterial({vertexColors:true})));
}

/* ---------- yollar, bariyerler, dereler ---------- */
const railL=new Uint8Array(1e5),railR=new Uint8Array(1e5),pieces=[];
function roadTex(c){return ctex(cv(c===5?1024:c>3?512:256,512,(d,w,h)=>{
  const R=rng(c+5),tw=HWID[c]+1.2,m=1.2/tw/2*w;
  d.fillStyle=["#55565a","#6a6862","#948b79","#a58a63","#55565a","#55565a","#8b8882"][c];d.fillRect(0,0,w,h);
  for(let i=0;i<(c===5?30000:c>3?15000:8000);i++){d.fillStyle=R()>.5?`rgba(255,245,225,${R()*.13})`:`rgba(0,0,0,${R()*.17})`;const s=c===4||c===5?1+R()*1.3:c>1?1+R()*4:1;d.fillRect(R()*w,R()*h,s,c>1?s:1+R()*2)}
  if(c===6){ // kilitli parke
    for(let y=0;y<h;y+=8)for(let x=(y/8&1)*8;x<w;x+=16){const q=118+R()*38|0;d.fillStyle=`rgb(${q},${q-2},${q-7})`;d.fillRect(x+1,y+1,14,6)}d.fillStyle="rgba(30,28,26,.12)";for(const u of[.3,.7])d.fillRect(u*w-14,0,28,h)}
  if(c===4){d.fillStyle="rgba(20,20,24,.13)";for(const u of[.29,.43,.57,.71])d.fillRect(u*w-18,0,36,h);d.fillStyle="#e9e7dd";d.fillRect(w/2-4,0,8,h*.4);for(let i=0;i<5;i++){d.fillStyle=`rgba(35,35,38,${.15+R()*.25})`;d.fillRect(w*(.12+R()*.6),R()*h,20+R()*50,24+R()*70)}}
  if(c===5){const X=v=>w/2+v/tw/2*w;d.fillStyle="rgba(20,20,24,.11)";for(const v of[-7.2,-5.8,-4.2,-2.9,2.9,4.2,5.8,7.2])d.fillRect(X(v)-6,0,12,h);d.fillStyle="#e9e7dd";for(const v of[-8.7,-1.95,1.95,8.7])d.fillRect(X(v)-1.2,0,2.4,h);for(const v of[-5.3,5.3])d.fillRect(X(v)-1.2,0,2.4,h*.35)}
  if(c<2){d.fillStyle="rgba(20,20,24,.13)";for(const u of[.29,.43,.57,.71])d.fillRect(u*w-9,0,18,h)}
  if(c===0){d.fillStyle="#e9e7dd";d.fillRect(m+7,0,4,h);d.fillRect(w-m-11,0,4,h);d.fillRect(w/2-2,0,4,h*.4)}
  if(c===3){d.fillStyle="rgba(92,112,52,.55)";for(let i=0;i<700;i++)d.fillRect(w/2+(R()-.5)*44,R()*h,3,7);d.fillStyle="rgba(84,64,40,.3)";d.fillRect(w*.27,0,26,h);d.fillRect(w*.63,0,26,h)}
  if(c<4)for(const s of[0,1])for(let i=0;i<2600;i++){const q=R(),x=q*q*m*1.25;d.fillStyle=(q=>`rgba(${q+28},${q+12},${q-14},.55)`)(112+R()*36|0);d.fillRect(s?w-x:x,R()*h,2,3)}
  if(c>3)return;d.globalCompositeOperation="destination-out";
  for(const s of[0,1])for(let x=0;x<m;x++){d.fillStyle=`rgba(0,0,0,${(1-x/m)**1.3})`;d.fillRect(s?w-x-1:x,0,1,h)}
}),true)}
function initRoads(scene){
  const mats=[0,1,2,3,4,5,6].map(c=>{const o=[3,2,1,0,2.4,2.8,2.2][c];return new T3.MeshLambertMaterial({map:roadTex(c),transparent:c<4,polygonOffset:true,polygonOffsetFactor:-2-o,polygonOffsetUnits:-4-o*2})});
  const railMat=new T3.MeshStandardMaterial({color:0xb9c0c4,metalness:.5,roughness:.45,side:T3.DoubleSide});
  const F=a=>new T3.Float32BufferAttribute(a,3);let seg=0;
  for(const[c,l0]of MAPD.roads){
    const l=l0.filter((n,i)=>i===0||n!==l0[i-1]),hw=HWID[c],off=[-hw-1.2,-hw,0,hw,hw+1.2],U=[0,.6/(hw+1.2),.5,1-.6/(hw+1.2),1],s0=seg;seg+=l.length-1;
    const row=l.map((n,i)=>{const a=l[Math.max(0,i-1)],b=l[Math.min(l.length-1,i+1)],dx=nx[b]-nx[a],dz=nz[b]-nz[a],L=Math.hypot(dx,dz)||1;return{n,lx:dz/L,lz:-dx/L,v:0}});
    for(let i=1,v=0;i<row.length;i++){v+=Math.hypot(nx[row[i].n]-nx[row[i-1].n],nz[row[i].n]-nz[row[i-1].n]);row[i].v=v/10}
    if(c===0){ // uçurum tarafına bariyer
      for(let i=0;i<row.length-1;i++)for(const sd of[1,-1]){
        const r=row[i],x=nx[r.n]+r.lx*(hw+9)*sd,z=nz[r.n]+r.lz*(hw+9)*sd;if(x<9||z<9||x>WW-9||z>WH-9||brN.has(r.n)||groundH(x,z)>ny[r.n]-2.6)continue;
        const A=sd>0?railL:railR;for(let k=-2;k<=2;k++)if(i+k>=0&&i+k<row.length-1&&!(brN.has(row[i+k].n)&&brN.has(row[i+k+1].n)))A[s0+i+k]=1;
      }
      for(let i=0;i<row.length-1;i++)for(const sd of[1,-1])for(const j of[i,i+1]){const A=sd>0?railL:railR,r=row[j];if(A[s0+i]&&roadQ(nx[r.n]+r.lx*(hw+3)*sd,nz[r.n]+r.lz*(hw+3)*sd)&&Q.e<2)A[s0+i]=0}
    }
    for(let a=0;a<row.length-1;a+=32){
      const b=Math.min(row.length-1,a+32);let x=0,z=0,r=0;for(let i=a;i<=b;i++){x+=nx[row[i].n];z+=nz[row[i].n]}x/=b-a+1;z/=b-a+1;for(let i=a;i<=b;i++)r=Math.max(r,Math.hypot(nx[row[i].n]-x,nz[row[i].n]-z)+hw);
      pieces.push({c,x,z,r,grp:null,l:l.slice(a,b+1),mk(){ // yol parçası ilk kez yaklaşınca kurulur
        const p=[],uv=[],nm=[],id=[],ox=nx[row[a].n],oz=nz[row[a].n],oy=ny[row[a].n];
        for(let i=a;i<=b;i++){
          const r=row[i],n2=row[Math.min(i+1,row.length-1)],n1=row[Math.max(i-1,0)],gr=(ny[n2.n]-ny[n1.n])/((n2.v-n1.v)*10||1),q=Math.hypot(1,gr),H2=c===5?bh[r.n]:hw;
          const bd=c===0&&brN.has(r.n);[-H2-1.2,-H2,0,H2,H2+1.2].forEach((o,k)=>{const x=nx[r.n]+r.lx*o,z=nz[r.n]+r.lz*o;let y;if(bd)y=ny[r.n]+.02;else{y=groundH(clamp(x,0,WW-1),clamp(z,0,WH-1));y+=c>3?[.035,.05,.02][c-4]-kerb()-(k===0||k===4?.05:0):(k===0||k===4?-.2:.02)}p.push(x-ox,y-oy,z-oz);uv.push(U[k],r.v);nm.push(r.lz*gr/q,1/q,-r.lx*gr/q)});
          if(i<b)for(let k=0;k<4;k++){const u=(i-a)*5+k;id.push(u,u+5,u+1,u+1,u+5,u+6)}
        }
      const g=new T3.BufferGeometry();g.setAttribute("position",F(p));g.setAttribute("normal",F(nm));g.setAttribute("uv",new T3.Float32BufferAttribute(uv,2));g.setIndex(id);g.computeBoundingSphere();tekKopya(g);
      const m=new T3.Mesh(g,mats[c]);m.position.set(ox,oy,oz);m.receiveShadow=true;m.renderOrder=c>3?5:4-c;const grp=[m];
      if(c===0){
        const rp=[],pt=(i,sd)=>{const r=row[i],o=(hw+1)*sd,x=nx[r.n]+r.lx*o,z=nz[r.n]+r.lz*o;return[x-ox,groundH(x,z)-oy,z-oz]};
        const quad=(A,C,y0,y1)=>rp.push(A[0],A[1]+y0,A[2],C[0],C[1]+y0,C[2],A[0],A[1]+y1,A[2],A[0],A[1]+y1,A[2],C[0],C[1]+y0,C[2],C[0],C[1]+y1,C[2]);
        for(let i=a;i<b;i++)for(const sd of[1,-1])if((sd>0?railL:railR)[s0+i]){
          const A=pt(i,sd),C=pt(i+1,sd);quad(A,C,.48,.62);quad(A,C,.65,.8);
          for(const[ux,uz]of[[.07,0],[0,.07]])rp.push(A[0]-ux,A[1]-.6,A[2]-uz,A[0]+ux,A[1]-.6,A[2]+uz,A[0]+ux,A[1]+.78,A[2]+uz,A[0]-ux,A[1]-.6,A[2]-uz,A[0]+ux,A[1]+.78,A[2]+uz,A[0]-ux,A[1]+.78,A[2]-uz);
        }
        if(rp.length){const rg=new T3.BufferGeometry();rg.setAttribute("position",F(rp));rg.computeVertexNormals();const rm=new T3.Mesh(rg,railMat);rm.position.copy(m.position);rm.castShadow=true;grp.push(rm)}
      }
        if(c>3)sokak(row.slice(a,b+1),c,ox,oy,oz,grp);
        for(const q of grp){q.matrixAutoUpdate=false;q.updateMatrix();scene.add(q)}return grp;
      }});
    }
  }
  if(brS.length){ // viyadüğün gövdesi: kirişler, ayaklar, korkuluk
    const b=new Bag,CN=0xb7b2a6,hw=HWID[0],seg=(k,w,h,lat,y,col)=>{const a=sa[k],q=sb[k],ex=nx[q]-nx[a],ey=ny[q]-ny[a],ez=nz[q]-nz[a],L=Math.hypot(ex,ez),m=new T3.Matrix4().makeRotationY(Math.atan2(ex,ez)).multiply(new T3.Matrix4().makeRotationX(-Math.atan2(ey,L)));m.setPosition((nx[a]+nx[q])/2+ez/L*lat,(ny[a]+ny[q])/2+y,(nz[a]+nz[q])/2-ex/L*lat);b.box(w,h,L+.35,0,0,0,col,m)};
    let run=0,tot=0;const len=k=>Math.hypot(nx[sb[k]]-nx[sa[k]],nz[sb[k]]-nz[sa[k]]);for(const k of brS)tot+=len(k);const np=Math.max(1,Math.round(tot/24)-1);let pi=1;
    for(const k of brS){
      seg(k,hw*2+2.1,.3,0,-.2,CN);for(const u of[-3.1,-1.05,1.05,3.1])seg(k,.5,1.3,u,-.95,0xa39e92);
      for(const sd of[1,-1]){seg(k,.28,.62,sd*(hw+.88),.3,CN);seg(k,.09,.09,sd*(hw+.88),.98,0xc4c8ca);seg(k,.05,.4,sd*(hw+.88),.78,0x9aa0a3)}
      const L=len(k);while(pi<=np&&run+L>=tot*pi/(np+1)){const t=(tot*pi/(np+1)-run)/L,a=sa[k],q=sb[k],x=lerp(nx[a],nx[q],t),z=lerp(nz[a],nz[q],t),y=lerp(ny[a],ny[q],t),yaw=Math.atan2(nx[q]-nx[a],nz[q]-nz[a]),m=new T3.Matrix4().makeRotationY(yaw).setPosition(x,y,z),g0=groundH(x,z)-2.5,h=y-2.2-g0;
        b.box(hw*2+1,.9,1.5,0,-2,0,CN,m);for(const u of[-2.4,2.4]){const c=new T3.CylinderGeometry(.62,.62,h,14);c.translate(u,-2.2-h/2,0);b.add(c,CN,m)}addCol({x,z,R:4,w:3.1,d:.8,c:Math.cos(yaw),s:Math.sin(yaw),top:y-1.6});pi++}
      run+=L}
    for(const[k,e]of[[brS[0],0],[brS[brS.length-1],1]]){const a=sa[k],q=sb[k],n=e?q:a,yaw=Math.atan2(nx[q]-nx[a],nz[q]-nz[a]),m=new T3.Matrix4().makeRotationY(yaw).setPosition(nx[n],ny[n],nz[n]);b.box(hw*2+2.2,6,1,0,-3.35,0,CN,m)}
    const me=new T3.Mesh(b.geo(),new T3.MeshLambertMaterial({vertexColors:true}));me.castShadow=me.receiveShadow=true;scene.add(me);
  }
  // akan dere: yüksekten alçağa akan dalgacık, kenarda köpük, gökyüzü yansıması
  const wm=new T3.MeshStandardMaterial({color:0x3b5e5a,roughness:.16,metalness:.02,transparent:true,opacity:.92});wm.envMapIntensity=.45;
  wm.onBeforeCompile=sh=>{sh.uniforms.suT=suT;
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nattribute vec3 fl;attribute vec2 fd;varying vec3 vFl;varying vec2 vFd;").replace("#include <begin_vertex>","#include <begin_vertex>\nvFl=fl;vFd=fd;");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vFl;varying vec2 vFd;uniform float suT;
float sh1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float sn1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sh1(i),sh1(i+vec2(1,0)),f.x),mix(sh1(i+vec2(0,1)),sh1(i+vec2(1,1)),f.x),f.y);}
float dalga(vec2 p){return sn1(vec2(p.x*.8,(p.y-suT*1.5)*.32))*.6+sn1(vec2(p.x*2.1+7.,(p.y-suT*2.3)*.9))*.3+sn1(vec2(p.x*4.3,(p.y-suT*3.1)*2.1+5.))*.1;}`)
      .replace("#include <color_fragment>",`#include <color_fragment>
float h0=dalga(vFl.xy),hu=dalga(vFl.xy+vec2(.15,0.))-h0,hv=dalga(vFl.xy+vec2(0.,.15))-h0;float kn=abs(vFl.z),kopuk=smoothstep(.78,.97,kn)*smoothstep(.35,.75,sn1(vec2(vFl.x*3.,(vFl.y-suT*1.6)*1.1)))*.7+smoothstep(.74,.92,h0)*.3;
diffuseColor.rgb=mix(diffuseColor.rgb*(.8+.45*h0),vec3(.8,.85,.84),clamp(kopuk,0.,.75));diffuseColor.a*=smoothstep(1.,.86,kn);`)
      .replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
{vec3 T=vec3(vFd.x,0.,vFd.y),S=vec3(vFd.y,0.,-vFd.x);vec3 nw=normalize(vec3(0.,1.,0.)-(hu*S+hv*T)*2.6);normal=normalize((viewMatrix*vec4(nw,0.)).xyz);}`)
      .replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.6,clamp(kopuk,0.,1.));")};
  if(typeof A_MAT!=="undefined"){wm.envMap=typeof cevreT!=="undefined"?cevreT:null;A_MAT.push(wm)}W.suMat=wm;
  for(const s of streams){
    const p=[],id=[],fl=[],fd=[],o=s[0],yon=s[0][2]>=s[s.length-1][2]?1:-1;let v=0;
    s.forEach((q,i)=>{const a=s[Math.max(0,i-1)],b=s[Math.min(s.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,w=(s.w?6.2:3.4)+vnoise(i/5,3)*1.6;if(i)v+=Math.hypot(q[0]-s[i-1][0],q[1]-s[i-1][1]);
      for(const k of[1,-1]){p.push(q[0]+dz/L*w*k-o[0],q[2]-(s.w?1.7:.75)-o[2],q[1]-dx/L*w*k-o[1]);fl.push(k*w*yon,v*yon,k);fd.push(dx/L*yon,dz/L*yon)}
      if(i)id.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2)});
    const g=new T3.BufferGeometry();g.setAttribute("position",F(p));g.setAttribute("fl",F(fl));g.setAttribute("fd",new T3.Float32BufferAttribute(fd,2));g.setIndex(id);g.computeVertexNormals();const m=new T3.Mesh(g,wm);m.position.set(o[0],o[2],o[1]);m.receiveShadow=true;scene.add(m);
  }
  kanyonDuvar(scene);
}
// Cehennem Deresi Kanyonu: dik, katmanlı kireç taşı duvarlar (yolun geçtiği yerde duvar yok)
function kanyonDuvar(scene){
  const KX=6857,KZ=1395,s=streams.map(q=>[q,Math.min(...q.map(p=>Math.hypot(p[0]-KX,p[1]-KZ)))]).sort((a,b)=>a[1]-b[1])[0];if(!s||s[1]>600)return;
  const q=s[0],R=rng(91),tex=ctex(cv(512,1024,(d,w,h)=>{ // kireç taşı: yatay katmanlar, dikey su izleri, çatlaklar
    d.fillStyle="#c4a888";d.fillRect(0,0,w,h);
    for(let y=0;y<h;){const t=6+R()*34,c=150+R()*70|0;d.fillStyle=`rgb(${c},${c-20|0},${c-48|0})`;d.fillRect(0,y,w,t);d.fillStyle="rgba(60,50,40,.35)";d.fillRect(0,y+t-1.5,w,1.5);y+=t}
    for(let i=0;i<70;i++){const x=R()*w,l=60+R()*500,y=R()*h,g=d.createLinearGradient(0,y,0,y+l);g.addColorStop(0,"rgba(70,62,52,0)");g.addColorStop(.3,`rgba(70,62,52,${.15+R()*.3})`);g.addColorStop(1,"rgba(70,62,52,0)");d.fillStyle=g;d.fillRect(x,y,2+R()*9,l)}
    d.strokeStyle="rgba(40,34,28,.55)";for(let i=0;i<120;i++){d.lineWidth=.6+R()*1.6;d.beginPath();let x=R()*w,y=R()*h;d.moveTo(x,y);for(let k=0;k<5;k++){x+=(R()-.5)*14;y+=6+R()*16;d.lineTo(x,y)}d.stroke()}
    for(let i=0;i<220;i++){d.fillStyle=`rgba(${R()<.5?"255,250,235":"40,36,30"},${.08+R()*.14})`;d.beginPath();d.ellipse(R()*w,R()*h,3+R()*16,2+R()*8,0,0,7);d.fill()}
    for(let i=0;i<40;i++){d.fillStyle=`rgba(60,80,40,${.2+R()*.3})`;d.beginPath();d.ellipse(R()*w,R()*h,4+R()*10,3+R()*7,0,0,7);d.fill()}
  }),true);
  const mat=new T3.MeshStandardMaterial({map:tex,roughness:.93,metalness:0,side:T3.DoubleSide});
  const NR=14,p=[],uv=[],id=[];let col=0;
  for(const sd of[1,-1]){
    let run=[];const bit=()=>{if(run.length>2){const b=p.length/3;run.forEach((c,ci)=>{for(let r=0;r<=NR;r++){const v=c[r];p.push(...v.p);uv.push(v.u,v.v)}if(ci){const a0=b+(ci-1)*(NR+1),a1=b+ci*(NR+1);for(let r=0;r<NR;r++)sd>0?id.push(a0+r,a1+r,a0+r+1,a1+r,a1+r+1,a0+r+1):id.push(a0+r,a0+r+1,a1+r,a1+r,a0+r+1,a1+r+1)}});col+=run.length}run=[]};
    let u=0;
    for(let i=0;i<q.length;i++){
      const c=q[i],kd=Math.hypot(c[0]-KX,c[1]-KZ),kn=1-sst(1300,2200,kd);if(kn<.5){bit();continue}
      const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,nx2=dz/L*sd,nz2=-dx/L*sd;if(i)u+=Math.hypot(c[0]-q[i-1][0],c[1]-q[i-1][1]);
      const fw=lerp(q.w?9:4.5,13,kn),bed=c[2]-(q.w?2.6:1.2)-1.5;let yol=false,top=bed;
      for(let e=fw-2;e<fw+70;e+=4){const x=c[0]+nx2*e,z=c[1]+nz2*e;if(roadQ(x,z)&&Q.e<5){yol=true;break}top=Math.max(top,baseH(x,z))}
      const H=Math.min(top-bed,230);if(yol||H<18){bit();continue}
      const C=[];for(let r=0;r<=NR;r++){const f=r/NR,y=bed+H*f+(r===NR?3:0),n=(vnoise(u/11,y/9)-.5)*5+(vnoise(u/3,y/2.5)-.5)*1.8,
        off=fw-.5+H*f/5.2-Math.abs(n)*.8+(r===NR?H/9:0);C.push({p:[c[0]+nx2*off,y,c[1]+nz2*off],u:u/24,v:y/30})}
      run.push(C);
    }
    bit();
  }
  if(!col)return;
  const g=new T3.BufferGeometry();g.setAttribute("position",new T3.Float32BufferAttribute(p,3));g.setAttribute("uv",new T3.Float32BufferAttribute(uv,2));g.setIndex(id);g.computeVertexNormals();g.computeBoundingSphere();
  const m=new T3.Mesh(g,mat);m.castShadow=m.receiveShadow=true;scene.add(m);W.kanyon=col;
}

/* ---------- sabit engeller ---------- */
const CC=32,colH=new Map();
function addCol(o){const r=o.R;for(let j=(o.z-r)/CC|0;j<=((o.z+r)/CC|0);j++)for(let i=(o.x-r)/CC|0;i<=((o.x+r)/CC|0);i++){const k=j*4096+i;let l=colH.get(k);if(!l)colH.set(k,l=[]);l.push(o)}}

/* ---------- köyler ve tabelalar ---------- */
const houses=[];let winMat,bldMat;
function initVillages(scene){
  bldMat=new T3.MeshLambertMaterial({vertexColors:true});winMat=new T3.MeshBasicMaterial({color:0x26323a});
  const ROOF=[0xa8402e,0xb54a33,0x8f8f8c,0xa3a6a6,0x7d8589,0x8a4a34,0x9c9c98,0x4d6f94,0xb85a3c],WALL=[0xe6dfd0,0xd9cdb8,0xc7b79a,0xe9e4da,0xbfa98a,0xd4d6d2],WOOD=[0x6b4a30,0x7c5a3b,0x5a4130];
  const X=new T3.Matrix4();
  const gable=(w,h,d)=>{const s=new T3.Shape();s.moveTo(-w/2,-.14);s.lineTo(w/2,-.14);s.lineTo(w/2,0);s.lineTo(0,h);s.lineTo(-w/2,0);const g=new T3.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return g};
  const free=(x,z,r)=>houses.every(h=>Math.hypot(h.x-x,h.z-z)>r+h.r);
  const mk=(b,wb,x,z,yaw,w,d,fl,roof,wall,R)=>{
    const hy=[],cs=Math.cos(yaw),sn=Math.sin(yaw);
    for(const i of[-1,1])for(const j of[-1,1]){const lx=i*w/2,lz=j*d/2;hy.push(groundH(x+lx*cs+lz*sn,z-lx*sn+lz*cs))}
    const lo=Math.min(...hy),y=Math.max(...hy)*.55+lo*.45+.25,deep=y-lo+1.2;X.makeRotationY(yaw).setPosition(x,y,z);
    b.box(w,deep,d,0,-deep/2,0,0x8d8579,X);
    for(let f=0;f<fl;f++){
      const o=f?.25:0;b.box(w+o,2.7,d+o,0,1.35+f*2.7,0,f&&R()<.5?WOOD[R()*3|0]:wall,X);
      for(const sd of[1,-1]){const n=Math.max(2,Math.round(d/3));for(let i=0;i<n;i++)wb.box(.06,1.1,.9,sd*(w/2+o/2+.02),1.6+f*2.7,(i+.5)/n*d-d/2,0xffffff,X);for(const q of[-.27,.27])wb.box(.9,1.1,.06,q*w,1.6+f*2.7,sd*(d/2+o/2+.02),0xffffff,X)}
    }
    b.add(gable(w+1.5,w*.27,d+1.5),roof,X.clone().multiply(new T3.Matrix4().makeTranslation(0,fl*2.7+.1,0)));
    b.box(1,2,.06,0,1,d/2+.05,0x4a3424,X);if(R()<.7)b.box(.6,1.5,.6,w*.2,fl*2.7+w*.27,d*.22,0x9a8c7c,X);
    const r=Math.hypot(w,d)/2;houses.push({x,z,r});addCol({x,z,R:r+1,w:w/2,d:d/2,c:cs,s:sn});
  };
  // Güleş, Geçitli ve aradaki dağınık evler: köy sitesinde uydudan çıkarılmış çatı yerleri
  const real=(x,z,red,b,wb,R,yl,yw)=>{
    const w=yl?5+R()*1.5:6.5+R()*2.5,d=yl?7+R()*3:8+R()*4,rd=Math.hypot(w,d)/2;
    for(let t=0;t<14;t++){const a=t*2.4,r=t*1.3,u=x+Math.cos(a)*r,v=z+Math.sin(a)*r,hit=roadQ(u,v);if(hit&&Q.e<rd+.8||!free(u,v,rd*.82))continue;
      const gx=groundH(u-5,v)-groundH(u+5,v),gz=groundH(u,v-5)-groundH(u,v+5);let yaw=hit&&Q.e<14?Math.atan2(nx[sb[Q.seg]]-nx[sa[Q.seg]],nz[sb[Q.seg]]-nz[sa[Q.seg]]):Math.atan2(gx,gz);if(yw!==undefined)yaw=yw;
      const C=red===2?[0x3f6fae,0x4d7fb8,0x4d6f94]:red?[0xa8402e,0xb54a33,0xb85a3c]:[0x8f8f8c,0xa3a6a6,0x7d8589,0x9c9c98,0xb4b6b4,0x7a6a5c,0x4d6f94];mk(b,wb,u,v,yaw+(R()-.5)*.25,w,d,!yl&&R()<.7?2:1,C[R()*C.length|0],WALL[R()*WALL.length|0],R);return}
  };
  // Gerçek bina izi: yeri, boyu, eni ve yönü veriden gelir; yalnızca yola taşıyorsa kenara çekilir
  const foot=(e,b,wb,R)=>{
    const[x0,z0,c,,yaw,l0,w0,fk]=e,w=clamp(w0*.9,3.5,22),l=clamp(l0*.9,4,60),s=Math.sin(yaw),k=Math.cos(yaw);let x=x0,z=z0;
    for(let t=0;;t++){let m=9,ax=0,az=0;for(const i of[-1,0,1])for(const j of[-1,0,1]){const u=x+s*l/2*i+k*w/2*j,v=z+k*l/2*i-s*w/2*j;if(roadQ(u,v)&&Q.e<m){m=Q.e;const a=sa[Q.seg],b2=sb[Q.seg];ax=x-lerp(nx[a],nx[b2],Q.t);az=z-lerp(nz[a],nz[b2],Q.t)}}
      if(m>.7)break;if(t>9)return;const L=Math.hypot(ax,az)||1;x+=ax/L*.9;z+=az/L*.9}
    if(houses.some(h=>Math.hypot(h.x-x,h.z-z)<(h.r+Math.hypot(w,l)/2)*.42))return;
    const big=w*l>190,C=c===1?(fk===2?[0xb02a30,0xa8322e,0xb23a34]:[0xa8402e,0xb54a33,0xb85a3c]):c===2?[0x3f6fae,0x4d7fb8,0x4d6f94]:c===3?[0x8fb5b0,0x86aca6]:fk===2?[0xa9adad,0x9c9a94,0xb4b6b4,0xa08c7a,0x93826f,0xa6a6a2]:[0x8f8f8c,0xa3a6a6,0x7d8589,0x9c9c98,0xb4b6b4,0x7a6a5c],WL=fk===2?(c===1?[0xf0ece4,0xeec9c4,0xe9e4da]:[0xd9d3c6,0xcfc6b4,0x8a7256,0x75604a,0xe4dfd3]):WALL;
    mk(b,wb,x,z,yaw,w,l,big||w<5||groundH(x,z)>2050||R()<.35?1:2,C[R()*C.length|0],WL[R()*WL.length|0],R);
  };
  // Geçitli camisi: kırma çatılı, kubbesiz; tek şerefeli taş minare, yanında mavi çatılı iki katlı ev ve kırmızı çardak
  const gecCami=(b,wb)=>{
    const x=(1155.2+MX)*S,z=(598.7+MZ)*S,yaw=.06,w=14,d=17,y=Math.max(...[-1,1].flatMap(i=>[-1,1].map(j=>groundH(x+i*6,z+j*7))))+.3,M=new T3.Matrix4().makeRotationY(yaw).setPosition(x,y,z),ST=0xe6dcc6,cy=(r0,r1,h,yy,col,n=16)=>{const g=new T3.CylinderGeometry(r0,r1,h,n);g.translate(1.5,yy+h/2,-d/2-2.2);b.add(g,col,M)};
    b.box(w,8,d,0,0,0,0xd8c9a6,M);b.box(w+.1,.35,d+.1,0,.4,0,0xb9ab8c,M);
    {const hx=w/2+.8,hz=d/2+.8,r=hz-hx,y0=4,y1=7.4,v=[],t=(a,b2,c)=>v.push(...a,...b2,...c),A=[-hx,y0,-hz],B2=[hx,y0,-hz],C=[hx,y0,hz],D=[-hx,y0,hz],E=[0,y1,-r],F=[0,y1,r];t(A,E,B2);t(C,F,D);t(B2,E,F);t(B2,F,C);t(D,F,E);t(D,E,A);t(A,B2,C);t(A,C,D);const g=new T3.BufferGeometry();g.setAttribute("position",new T3.Float32BufferAttribute(v,3));g.computeVertexNormals();b.add(g,0xa7aaa8,M)}
    for(const s of[1,-1]){for(let i=-2;i<=2;i++)wb.box(.06,1.7,1,s*(w/2+.02),2,i*3.1,0xffffff,M);for(const i of[-1,0,1])wb.box(1,1.7,.06,i*4,2,s*(d/2+.02),0xffffff,M)}
    cy(1.35,1.5,5,-1.5,ST,8);cy(.95,1.3,1.2,3.5,ST);cy(.88,.95,14.5,4.7,ST);cy(1.5,.9,1,19.2,ST);cy(1.5,1.5,.9,20.2,0xd9ceb6);cy(.72,.76,5,21.1,ST);cy(.05,.95,4.6,26.1,0xc9bea8);cy(.07,.07,1,30.6,0xd9b84a,6);
    houses.push({x,z,r:10});addCol({x,z,R:12,w:w/2,d:d/2,c:Math.cos(yaw),s:Math.sin(yaw)});{const p=new T3.Vector3(1.5,0,-d/2-2.2).applyMatrix4(M);addCol({x:p.x,z:p.z,R:1.6,r:1.5})}
    const R=()=>.2;mk(b,wb,(1151.6+MX)*S,(598+MZ)*S,-.62,7,11.5,2,0x8fb4cf,0xe2cdb2,R);
    {const u=(1152.6+MX)*S,v=(600.4+MZ)*S,q=groundH(u,v);for(const i of[-1.7,1.7])for(const j of[-1.7,1.7])b.box(.12,2.6,.12,u+i,q+1.2,v+j,0x7a5a40);const g=new T3.ConeGeometry(3.1,1.1,4);g.rotateY(Math.PI/4);g.translate(u,q+3,v);b.add(g,0xb02a38)}
  };
  const flush=(b,wb)=>{for(const[g,m,sh]of[[b,bldMat,true],[wb,winMat,false]]){if(!g.p.length)continue;const me=new T3.Mesh(g.geo(),m);me.castShadow=me.receiveShadow=sh;scene.add(me)}};
  const V=[["Güleş",95,150,1],["Geçitli",70,170,1],["Bulanık",60,170,1],["Tosunlu",50,190,1],["Hive Yaylası",32,150,0],["Kirazlı",26,120,0],["yayla",20,110,0],["Müezzinler Yaylası",12,90,0],["Üçırmak Yaylası",9,80,0],["Yeni Rabat",10,80,0]];
  {const R=rng(51),b=new Bag,wb=new Bag;for(const e of MAPD.ev)if(e[3]===2)real(e[0],e[1],e[2],b,wb,R,true);flush(b,wb)}
  {const R=rng(77),G=new Map;for(const e of MAPD.ev)if(e[3]===3){const k=(e[0]/1500|0)+"/"+(e[1]/1500|0);if(!G.has(k))G.set(k,[new Bag,new Bag]);foot(e,...G.get(k),R)}for(const g of G.values())flush(...g)}
  V.forEach(([name,n,sg,mosque],vi)=>{
    const p=place(name),R=rng(vi*77+3),b=new Bag,wb=new Bag;p.z=clamp(p.z,150,WH-150);
    const gs=()=>(R()+R()+R()+R()-2)*sg*1.15;
    if(name==="Geçitli"){gecCami(b,wb);}else if(mosque){
      let best=null;
      for(let k=0;k<400&&!best;k++){const x=p.x+gs()*.6,z=p.z+gs()*.6;if(roadQ(x,z)&&Q.e<9)continue;const s=Math.abs(groundH(x+6,z)-groundH(x-6,z))+Math.abs(groundH(x,z+6)-groundH(x,z-6));if(s<5||k>350)best={x,z}}
      if(best){
        const{x,z}=best,y=groundH(x,z)+.8;X.makeRotationY(-.45).setPosition(x,y,z);
        b.box(12,9,12,0,1.5,0,0xeae6da,X);b.box(12.8,.5,12.8,0,6,0,0x9aa0a0,X);
        const ad=(g,x,y,z,c)=>{g.translate(x,y,z);b.add(g,c,X)};
        ad(new T3.SphereGeometry(5,18,9,0,6.2832,0,1.6),0,6.1,0,0x7f9296);ad(new T3.CylinderGeometry(.85,1.05,21,12),7.6,9,4,0xf0ece0);ad(new T3.CylinderGeometry(1.5,1,1,12),7.6,16,4,0xd9d4c5);ad(new T3.ConeGeometry(1.1,5,12),7.6,22,4,0x6d7f88);
        for(const s of[1,-1])for(const q of[-3.6,0,3.6]){wb.box(.06,2.4,1.1,s*6.02,3,q,0xffffff,X);wb.box(1.1,2.4,.06,q,3,s*6.02,0xffffff,X)}
        houses.push({x,z,r:11});addCol({x,z,R:10,w:6,d:6,c:Math.cos(-.45),s:Math.sin(-.45)});
      }
    }
    const own=name==="Güleş"||name==="Geçitli";
    if(own)for(const e of MAPD.ev)if(e[3]===(name==="Güleş"?0:1))real(e[0],e[1],e[2],b,wb,R,false,e[4]);
    flush(b,wb);
  });
  // Ekran görüntülerindeki yapılar: kırmızı çatılı ahır, taş ocağı, kavşaktaki barakalar, seyir tepesi
  const R=rng(9),b=new Bag,wb=new Bag;
  const spot=(px,pz)=>{for(let r=0;r<90;r+=6)for(let a=0;a<6.28;a+=.5){const x=(px+MX)*S+Math.cos(a)*r,z=(pz+MZ)*S+Math.sin(a)*r;if(!(roadQ(x,z)&&Q.e<9.9)&&free(x,z,12))return[x,z]}return[(px+MX)*S,(pz+MZ)*S]};
  let[x,z]=spot(660,529);mk(b,wb,x,z,1.2,14,38,1,0xc8402c,0xe4ddcf,R);[x,z]=spot(650,524);mk(b,wb,x,z,1.2,7,12,1,0xd8dcdc,0xd9cdb8,R);
  for(const[u,v,q]of[[499,519,0],[494,512,1],[503,527,0],[490,505,1],[508,533,0]]){[x,z]=spot(u,v);mk(b,wb,x,z,.6+q*.1,7,18,1,0x7f93a8,0xb9bec0,R)}
  [x,z]=spot(720,572);
  for(let i=0;i<9;i++){
    const u=x+(R()-.5)*60,v=z+(R()-.5)*45,r=4+R()*5;if(roadQ(u,v)&&Q.e<9)continue;
    const g=new T3.ConeGeometry(r,r*.75,9,2);g.translate(u,groundH(u,v)+r*.2,v);b.add(g,[0xb5ad9c,0xa39b8b,0xc4bba6][i%3]);addCol({x:u,z:v,R:r*.8,r:r*.7});
  }
  [x,z]=spot(690,612);{
    const y=groundH(x,z);X.makeTranslation(x,y,z);for(const i of[-2,2])for(const j of[-2,2])b.box(.2,3.2,.2,i,1.5,j,0x6b4a30,X);
    const c=new T3.ConeGeometry(4,1.8,4);c.rotateY(Math.PI/4);c.translate(0,3.9,0);b.add(c,0xa8402e,X);b.box(5,.5,5,0,0,0,0x9b8a70,X);b.box(2.4,.1,.8,0,1,0,0x7c5a3b,X);b.box(.14,12,.14,6,6,0,0xdddddd,X);
    const ft=ctex(cv(192,128,g=>{g.fillStyle="#e30a17";g.fillRect(0,0,192,128);g.fillStyle="#fff";g.beginPath();g.arc(64,64,32,0,7);g.fill();g.fillStyle="#e30a17";g.beginPath();g.arc(72,64,25.6,0,7);g.fill();g.fillStyle="#fff";g.beginPath();for(let i=0;i<10;i++){const a=Math.PI+i*Math.PI/5,r=i%2?6.1:16;g.lineTo(103+Math.cos(a)*r,64+Math.sin(a)*r)}g.fill()}));
    const fl=new T3.Mesh(new T3.PlaneGeometry(3.6,2.4,8,1),new T3.MeshLambertMaterial({map:ft,side:T3.DoubleSide}));fl.position.set(x+7.9,y+10.6,z);fl.castShadow=true;scene.add(fl);W.flag=fl;W.flagP=fl.geometry.attributes.position.array.slice();
  }
  flush(b,wb);
  // Elektrik hattı: Güleş–Geçitli arası
  const at=n=>routeNear(place(n).x,place(n).z).s,pb=new Bag,wr=[];let pv=null;
  for(let s=at("Güleş")-900,e1=at("Geçitli")+400;s<e1;s+=46){
    const o=routeAt(s),cx=Math.cos(o.yaw),sx=Math.sin(o.yaw),px=o.x+cx*8.5,pz=o.z-sx*8.5;
    if(roadQ(px,pz)&&Q.e<2.5||!free(px,pz,1.5)){pv=null;continue}
    const y=groundH(px,pz),g=new T3.CylinderGeometry(.11,.17,9.5,7);X.makeRotationY(o.yaw).setPosition(px,y,pz);g.translate(0,4.2,0);pb.add(g,0x6e5a45,X);pb.box(2,.12,.12,0,8.3,0,0x5a4a3a,X);addCol({x:px,z:pz,R:.4,r:.25});
    const e=[-.9,.9].map(k=>[px+cx*k,y+8.4,pz-sx*k]);
    if(pv)e.forEach((q,i)=>{let l=pv[i];for(let t=1;t<=5;t++){const f=t/5,m=[lerp(pv[i][0],q[0],f),lerp(pv[i][1],q[1],f)-f*(1-f)*3.4,lerp(pv[i][2],q[2],f)];wr.push(...l,...m);l=m}});
    pv=e;
  }
  const pm=new T3.Mesh(pb.geo(),bldMat);pm.castShadow=true;scene.add(pm);
  const lg=new T3.BufferGeometry();lg.setAttribute("position",new T3.Float32BufferAttribute(wr,3));scene.add(new T3.LineSegments(lg,new T3.LineBasicMaterial({color:0x22262a})));
  // Tabelalar (her yönde yolun sağında)
  const sign=(s,dir,lines,w=3,h=1.5)=>{
    const o=routeAt(s),yaw=o.yaw+(dir>0?0:Math.PI),x=o.x-Math.cos(yaw)*6.6,z=o.z+Math.sin(yaw)*6.6,y=groundH(x,z);
    const t=ctex(cv(512,Math.round(512*h/w),(g,w2,h2)=>{
      g.fillStyle="#0a4da0";g.fillRect(0,0,w2,h2);g.strokeStyle="#fff";g.lineWidth=9;g.beginPath();g.roundRect(13,13,w2-26,h2-26,20);g.stroke();g.fillStyle="#fff";g.textBaseline="middle";
      lines.forEach(([a,r,f],i)=>{const yy=h2*(i+.5)/lines.length*.84+h2*.08;g.font=`800 ${f||56}px Overpass,Arial`;if(r){g.textAlign="left";g.fillText(a,42,yy);g.textAlign="right";g.fillText(r,w2-42,yy)}else{g.textAlign="center";g.fillText(a,w2/2,yy)}});
    }));
    const m=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshLambertMaterial({map:t}));m.position.set(x,y+2+h/2,z);m.rotation.y=yaw+Math.PI;scene.add(m);
    const pg=new Bag;X.makeRotationY(yaw+Math.PI).setPosition(x,y,z);for(const k of[-w*.36,w*.36])pg.box(.09,2.6+h,.09,k,(2+h)/2-.4,-.1,0x9aa0a4,X);pg.box(w,h,.04,0,2+h/2,-.04,0x8d949a,X);
    const q=new T3.Mesh(pg.geo(),bldMat);q.castShadow=true;scene.add(q);addCol({x,z,R:1.6,r:.5});
  };
  const km=m=>(m/1000).toLocaleString("tr",{maximumFractionDigits:1,minimumFractionDigits:1});
  const vs=MAPD.places.filter(p=>p[1]==="village"||p[1]==="town"||p[0]==="Hive Yaylası").map(p=>{const q=routeNear(p[2],p[3]);return[p[0],q.s,q.d]}).filter(q=>q[2]<(q[0]==="Hive Yaylası"||q[0]==="Ardanuç"||q[0]==="Bulanık"?900:330)).sort((a,b)=>a[1]-b[1]);W.villages=vs;
  for(const[n,s]of vs){const o=routeAt(s),al=Math.round(groundH(o.x,o.z)/5)*5;for(const d of[1,-1])sign(s-d*(n==="Ardanuç"?950:300),d,[[n,0,n.length>8?68:92],["Rakım "+al,0,44]])}
  for(let i=0;i<vs.length-1;i++)for(const d of[1,-1]){const st=vs[d>0?i:i+1][1]+d*420,ah=(d>0?vs.slice(i+1):vs.slice(0,i+1).reverse()).slice(0,3);sign(st,d,ah.map(v=>[v[0],km(Math.abs(v[1]-st))]),3.6,.7*ah.length+.3)}
}

/* ---------- bitki örtüsü ve hayvanlar ---------- */
const TC=192,treeCells=new Map(),GC=26,grassCells=new Map(),tg={};
let vegMat,grassMat,vegScene;
function initVeg(scene){
  vegScene=scene;vegMat=new T3.MeshLambertMaterial({vertexColors:true});grassMat=new T3.MeshLambertMaterial({vertexColors:true,side:T3.DoubleSide});
  grassMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace("#include <normal_fragment_begin>","vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;")};
  const cone=(b,r,h,y,n,c)=>{const g=new T3.ConeGeometry(r,h,n,1,true);g.translate(0,y+h/2,0);b.add(g,c)},trunk=(b,r,h)=>{const g=new T3.CylinderGeometry(r*.7,r,h,5,1,true);g.translate(0,h/2-.5,0);b.add(g,0x9a7858)};
  let b=new Bag;trunk(b,.3,3);cone(b,2.5,4.2,1.5,8,0x8d9a8d);cone(b,2,3.8,4.1,8,0xb0bcae);cone(b,1.45,3.4,6.7,7,0xd2dccd);cone(b,.85,3,9,6,0xf2f8ee);tg.pn=b.geo();
  b=new Bag;cone(b,2.4,7,1,5,0x98a598);cone(b,1.5,6.2,5.8,5,0xdde6d8);tg.pf=b.geo();
  const blob=(b,r,x,y,z,d,c)=>{const g=new T3.IcosahedronGeometry(r,d),a=g.attributes.position;for(let i=0;i<a.count;i++){const k=.82+.36*hash2(Math.round(a.getX(i)*50),Math.round(a.getY(i)*50+a.getZ(i)*90));a.setXYZ(i,a.getX(i)*k,a.getY(i)*k*.9,a.getZ(i)*k)}g.computeVertexNormals();g.translate(x,y,z);b.add(g,c)};
  b=new Bag;trunk(b,.28,4);blob(b,2.5,0,5.2,0,1,0xd8e2cc);blob(b,1.7,1.5,4.2,.7,1,0xa9b79e);blob(b,1.6,-1.3,4.5,-.9,1,0xb9c7ac);blob(b,1.4,.2,7,.2,1,0xf6fbe8);tg.dn=b.geo();
  b=new Bag;blob(b,2.9,0,5,0,0,0xd4dfc8);tg.df=b.geo();
  b=new Bag;b.add(new T3.DodecahedronGeometry(1,0),0xffffff);tg.rk=b.geo();
  b=new Bag;b.box(.75,.75,1.7,0,1.1,0,0xffffff);b.box(.4,.42,.6,0,1.4,1.15,0xd8c8b8);for(const i of[-.25,.25])for(const j of[-.65,.65])b.box(.15,.8,.15,i,.4,j,0xb9aa9a);b.box(.06,.6,.06,0,1,-.88,0x999080);tg.cow=b.geo();
  initYaprak();
  const p=[],c=[],n=[],R=rng(4);
  for(let i=0;i<16;i++){const a=R()*6.3,x=(R()-.5)*1.1,z=(R()-.5)*1.1,h=.1+R()*.17,dx=Math.cos(a)*.016,dz=Math.sin(a)*.016,lx=(R()-.5)*.2,lz=(R()-.5)*.2;p.push(x-dx,-.05,z-dz,x+dx,-.05,z+dz,x+lx,h,z+lz);n.push(0,1,0,0,1,0,0,1,0);c.push(.75,.75,.7,.75,.75,.7,1.15,1.15,1)}
  const g=tg.gr=new T3.BufferGeometry();g.setAttribute("position",new T3.Float32BufferAttribute(p,3));g.setAttribute("normal",new T3.Float32BufferAttribute(n,3));g.setAttribute("color",new T3.Float32BufferAttribute(c,3));
}
// Yakındaki ağaçlar: yaprak dokulu kartlardan oluşan taç (orta ve yüksek grafikte)
let leafMat;
function initYaprak(){
  const R=rng(17),t=ctex(cv(1024,512,d=>{
    for(let i=0;i<520;i++){const a=R()*6.283,r=Math.sqrt(R())*205*(.72+.28*Math.abs(Math.sin(a*2.5+1))),x=256+Math.cos(a)*r,y=256+Math.sin(a)*r,q=130+R()*125|0;d.fillStyle=`rgb(${q},${q},${q*.86|0})`;d.save();d.translate(x,y);d.rotate(R()*6.283);d.beginPath();d.ellipse(0,0,9+R()*13,5+R()*6,0,0,7);d.fill();d.fillStyle="rgba(0,0,0,.16)";d.fillRect(-12,-.8,24,1.6);d.restore()}
    d.lineCap="round";for(let i=0;i<330;i++){const s=R()<.5?-1:1,u=R(),x=528+u*452,h=(1-u*.72)*205*(.45+R()*.55),q=120+R()*135|0;d.strokeStyle=`rgb(${q},${q},${q*.9|0})`;d.lineWidth=4+R()*6;d.beginPath();d.moveTo(x,256);d.quadraticCurveTo(x+20,256+s*h*.5,x+46*(1-u*.6),256+s*h);d.stroke()}
    d.strokeStyle="#777";d.lineWidth=9;d.beginPath();d.moveTo(520,256);d.lineTo(970,256);d.stroke();d.fillStyle="#fff";d.fillRect(1000,488,24,24);
  }));
  leafMat=new T3.MeshLambertMaterial({map:t,vertexColors:true,side:T3.DoubleSide,alphaTest:.42});
  leafMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace("#include <normal_fragment_begin>","vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;")};
  const mk=()=>({p:[],n:[],c:[],u:[]}),W0=[.988,.024],son=b=>{const g=new T3.BufferGeometry,F=(a,n)=>new T3.Float32BufferAttribute(a,n);g.setAttribute("position",F(b.p,3));g.setAttribute("normal",F(b.n,3));g.setAttribute("color",F(b.c,3));g.setAttribute("uv",F(b.u,2));g.computeBoundingSphere();return g};
  const kat=(b,g,col)=>{g=g.index?g.toNonIndexed():g;const a=g.attributes,k=new T3.Color(col);for(let i=0;i<a.position.count;i++){b.p.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));b.n.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));b.c.push(k.r,k.g,k.b);b.u.push(...W0)}};
  const kart=(b,P,N,C,u0,u1)=>{const U=[[u0,0],[u1,0],[u1,1],[u0,1]];for(const i of[0,1,2,0,2,3]){b.p.push(...P[i]);b.n.push(...N);b.c.push(C[i>1?1:0],C[i>1?1:0],C[i>1?1:0]*.94);b.u.push(...U[i])}};
  const kok=(b,r,h)=>{const g=new T3.CylinderGeometry(r*.62,r,h,7,1,true);g.translate(0,h/2-.5,0);kat(b,g,new T3.Color(1.5,.62,1.05))};
  let b=mk();kok(b,.28,4.6);{const g=new T3.IcosahedronGeometry(1.75,1);g.scale(1,.95,1);g.translate(0,5.3,0);kat(b,g,0x5f6a58)}
  const X=new T3.Vector3,A=new T3.Vector3,B2=new T3.Vector3,V=new T3.Vector3;
  for(let i=0;i<64;i++){const th=i*2.39996,y=1-2*(i+.5)/64,r=Math.sqrt(1-y*y),k=.7+R()*.32;V.set(Math.cos(th)*r,y,Math.sin(th)*r);const lob=1+.16*Math.sin(th*3+y*4),cx=V.x*2.35*k*lob,cy=5.35+V.y*2.15*k,cz=V.z*2.35*k*lob,s=.95+R()*.45;
    X.set(V.x+(R()-.5)*1.2,V.y+(R()-.5)*1.2+.2,V.z+(R()-.5)*1.2).normalize();A.set(R()-.5,R()-.5,R()-.5).cross(X).normalize();B2.crossVectors(X,A);const L=.62+.42*(V.y*.5+.5),n=[V.x*.8,V.y*.8+.35,V.z*.8],l=Math.hypot(...n);
    kart(b,[[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>[cx+(A.x*p+B2.x*q)*s,cy+(A.y*p+B2.y*q)*s,cz+(A.z*p+B2.z*q)*s]),n.map(v=>v/l),[L,L*1.06],0,.5)}
  tg.dl=son(b);
  b=mk();kok(b,.3,3.4);{const g=new T3.ConeGeometry(.62,9.4,6,1,true);g.translate(0,6.1,0);kat(b,g,0x46524a)}
  const K=17;for(let j=0;j<K;j++){const f=j/K,y=1.4+f*9.7,r=2.7*(1-f)**.85+.42,n=f>.7?5:7,ro=(j%2?1:-1)*.62;for(let i=0;i<n;i++){const a=(i+j*.5)/n*6.283+R()*.35,s=Math.sin(a),c=Math.cos(a),h=r*.44,dr=r*(.28+R()*.16),L=.72+.42*f;
    kart(b,[[0,-1],[1,-1],[1,1],[0,1]].map(([p,q])=>[s*r*p+c*h*q,y+.5-dr*p+q*h*ro,c*r*p-s*h*q]),[s*.62,.75,c*.62],[L,L],.5,.97)}}
  {const s=.9;for(const a of[0,1.57]){const c=Math.cos(a)*s*.5,d=Math.sin(a)*s*.5;kart(b,[[-c,10.9,-d],[-c,12.9,-d],[c,12.9,d],[c,10.9,d]],[0,1,0],[1.2,1.2],.5,.97)}}
  tg.pl=son(b);
}
const IM=new T3.Matrix4(),IQ=new T3.Quaternion(),IE=new T3.Euler(),IP=new T3.Vector3(),IS=new T3.Vector3();
function inst(geo,mat,list,cx,cz,cy,sh){
  if(!list.length)return null;const m=new T3.InstancedMesh(geo,mat,list.length);
  list.forEach((t,i)=>{IE.set(t.tx||0,t.a,0);IM.compose(IP.set(t.x-cx,t.y-cy,t.z-cz),IQ.setFromEuler(IE),IS.set(t.s,t.sy||t.s,t.s));m.setMatrixAt(i,IM);m.setColorAt(i,t.c)});
  m.position.set(cx,cy,cz);m.castShadow=sh;m.receiveShadow=true;m.matrixAutoUpdate=false;m.updateMatrix();m.computeBoundingSphere();vegScene.add(m);return m;
}
const outside=(x,z)=>x<4||z<4||x>WW-4||z>WH-4;
const sehirAgac=new Map,agacEkle=(x,z,s=1)=>{const k=(z/TC|0)*4096+(x/TC|0);if(!sehirAgac.has(k))sehirAgac.set(k,[]);sehirAgac.get(k).push([x,z,s,groundH(x,z)])};
function buildTrees(ci,cj){
  const R=rng(ci*7919+cj*104729),x0=ci*TC,z0=cj*TC,cx=x0+TC/2,cz=z0+TC/2,P=[],D=[],K=[],C=[],cy=baseH(clamp(cx,0,WW),clamp(cz,0,WH)),st=8.2,n=TC/st|0,hs=houses.filter(h=>Math.abs(h.x-cx)<TC/2+25&&Math.abs(h.z-cz)<TC/2+25);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    let x=x0+(i+R())*st,z=z0+(j+R())*st;const r=R(),r2=R(),r3=R();if(outside(x,z))continue;
    const f=forestAt(x,z);
    if(lumPx){
      const u=x/WW*LW|0,v=z/WH*LH|0,av=lumAvg[(v>>4)*(LW>>4)+(u>>4)];let b=999,bu=u,bv=v;
      for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const L=lumPx[clamp(v+q,0,LH-1)*LW+clamp(u+p,0,LW-1)];if(L<b){b=L;bu=u+p;bv=v+q}}
      if(f>.5){if(r>.93||lumPx[v*LW+u]>Math.max(av*1.25,74))continue}
      else{if(b>av*.74||b>88||r>.8||baseH(x,z)>2300)continue;x=(bu+.2+r2*.6)/LW*WW;z=(bv+.2+r3*.6)/LH*WH;if(outside(x,z))continue}
    }else if(r>f*.92+(f<.5&&baseH(x,z)<2250?.018:0))continue;
    if(Math.abs(x-6857)<2400&&Math.abs(z-1395)<2400&&W.kanyon&&Math.abs(baseH(x+3,z)-baseH(x-3,z))+Math.abs(baseH(x,z+3)-baseH(x,z-3))>6.5)continue; // kanyon duvarında ağaç olmaz
    if(roadQ(x,z)&&Q.e<(Q.c>3?3.2:Q.c?2.6:5)||brS.length&&Math.abs(x-nx[sa[brS[0]]])<220&&deckQ(x,z,10)||hs.some(h=>Math.hypot(h.x-x,h.z-z)<h.r+2.5))continue;
    const y=groundH(x,z),con=r2<(lumPx&&f<.5?.1:.3)+sst(1250,1750,y)*(lumPx&&f<.5?.35:.6),s=(con?.8+r3*.75:.75+r3*.6)*(lumPx?(f<.5?.38+r*.3:.9):f<.3?.7:1);
    const c=new T3.Color().setHSL(con?.34+r*.05:.235+r3*.06,con?.34:.46,con?.13+r3*.07:.2+r*.09);(con?P:D).push({x,y:y-.2,z,a:R()*6.3,s,sy:s*(.9+r*.35),c});
  }
  for(let i=0;i<26;i++){const x=x0+R()*TC,z=z0+R()*TC,s=.25+R()**3*1.6;if(outside(x,z)||roadQ(x,z)&&Q.e<3)continue;K.push({x,y:groundH(x,z),z,a:R()*6,tx:R()*6,s,sy:s*.7,c:new T3.Color().setHSL(.1,.1,.32+R()*.2)})}
  if(R()<.4&&forestAt(cx,cz)<.35&&cy>1250){
    const mx=x0+40+R()*110,mz=z0+40+R()*110;
    for(let i=0;i<4+R()*7;i++){const x=mx+(R()-.5)*50,z=mz+(R()-.5)*50;if(outside(x,z)||roadQ(x,z)&&Q.e<3||hs.some(h=>Math.hypot(h.x-x,h.z-z)<h.r+1))continue;C.push({x,y:groundH(x,z),z,a:R()*6.3,s:.95+R()*.2,c:new T3.Color([0x7a4a2c,0x2a2422,0xd8d0c4,0x9a6a42][R()*4|0])})}
  }
  for(const t of sehirAgac.get(cj*4096+ci)||[]){const c=new T3.Color().setHSL(.25+R()*.04,.42,.2+R()*.07);D.push({x:t[0],z:t[1],y:t[3]-.15,a:R()*6.3,s:t[2],sy:t[2]*(.95+R()*.2),c})}
  return{x:cx,z:cz,P:inst(tg.pf,vegMat,P,cx,cz,cy,false),D:inst(tg.df,vegMat,D,cx,cz,cy,false),K:inst(tg.rk,vegMat,K,cx,cz,cy,true),C:inst(tg.cow,vegMat,C,cx,cz,cy,true),
    col:[...P.map(t=>[t.x,t.z,.38*t.s]),...D.map(t=>[t.x,t.z,.35*t.s]),...K.filter(t=>t.s>.8).map(t=>[t.x,t.z,t.s*.7]),...C.map(t=>[t.x,t.z,.7])]};
}
const grassC=new T3.Color(0x6f8a3c);
function buildGrass(ci,cj){
  const R=rng(ci*331+cj*7477),l=[],x0=ci*GC,z0=cj*GC,cy=groundH(clamp(x0,0,WW-1),clamp(z0,0,WH-1));
  const sh=inTown(x0,z0);for(let i=0;i<420;i++){
    const x=x0+R()*GC,z=z0+R()*GC;if(outside(x,z)||roadQ(x,z)&&Q.e<(Q.c===3?.4:1.3))continue;
    const c=satCol(x,z,new T3.Color()),cm=Math.max(c.r,c.g,c.b);if(sh&&c.g<c.r*1.12)continue;if(cm>.2)c.multiplyScalar(.2/cm);c.lerp(grassC,W.esri?.16:.45).multiplyScalar(W.esri?.85+R()*.55:.9+R()*.6);if(R()<.02)c.set([0xe0c440,0xe8e4e0,0xb070b0][R()*3|0]);l.push({x,y:groundH(x,z),z,a:R()*6.3,s:.8+R()*.9,c});
  }
  return inst(tg.gr,grassMat,l,x0+GC/2,z0+GC/2,cy,false);
}
const drop=m=>{if(m){vegScene.remove(m);m.dispose()}};
function updVeg(cam,ms){
  const rad=[600,1000,1500][W.quality],near=[170,230,310][W.quality],t0=performance.now(),r=Math.ceil(rad/TC),ci=cam.x/TC|0,cj=cam.z/TC|0,want=[];
  for(let j=cj-r;j<=cj+r;j++)for(let i=ci-r;i<=ci+r;i++){
    if(i<0||j<0||i*TC>WW||j*TC>WH)continue;const d=Math.hypot((i+.5)*TC-cam.x,(j+.5)*TC-cam.z),k=j*4096+i;if(d<=rad&&!treeCells.has(k))want.push([d,k,i,j]);
  }
  want.sort((a,b)=>a[0]-b[0]);let c=0;
  for(const[,k,i,j]of want){treeCells.set(k,buildTrees(i,j));c++;if(performance.now()-t0>ms)break}
  for(const[k,q]of treeCells){
    const d=Math.hypot(q.x-cam.x,q.z-cam.z);if(d>rad+260){drop(q.P);drop(q.D);drop(q.K);drop(q.C);treeCells.delete(k);continue}
    const nr=d<near;const lf=nr&&W.quality,mt=lf?leafMat:vegMat;if(q.P){q.P.geometry=lf?tg.pl:nr?tg.pn:tg.pf;q.P.material=mt;q.P.castShadow=nr}if(q.D){q.D.geometry=lf?tg.dl:nr?tg.dn:tg.df;q.D.material=mt;q.D.castShadow=nr}if(q.K)q.K.visible=d<420;if(q.C)q.C.visible=d<800;
  }
  const gr=[0,52,80][W.quality],gi=Math.floor(cam.x/GC),gj=Math.floor(cam.z/GC),g=Math.ceil(gr/GC);let gn=0;
  if(gr)for(let j=gj-g;j<=gj+g;j++)for(let i=gi-g;i<=gi+g;i++){if(gn>1||Math.hypot((i+.5)*GC-cam.x,(j+.5)*GC-cam.z)>gr)continue;const k=(j+9)*4096+i+9;if(!grassCells.has(k)){grassCells.set(k,{m:buildGrass(i,j),i,j});gn++}}
  for(const[k,q]of grassCells)if(Math.hypot((q.i+.5)*GC-cam.x,(q.j+.5)*GC-cam.z)>gr+GC*1.5){drop(q.m);grassCells.delete(k)}
  let rn=0;for(const p of pieces){const v=Math.hypot(p.x-cam.x,p.z-cam.z)-p.r<(W.quality?900:550);if(v&&!p.grp){if(rn++>2&&performance.now()-t0>ms*2)continue;p.grp=p.mk();p.v=undefined}if(p.grp&&p.v!==v){p.v=v;for(const m of p.grp)m.visible=v}}
  return want.length-c;
}

/* ---------- gökyüzü ve ışık ---------- */
const TIMES=[
  {n:"Sabah",el:16,az:100,sun:0xffd2a0,si:2.9,hs:0xbcd0ea,hg:0x6b6350,hi:1.25,top:0x4f86c4,hor:0xf1d3b4,fog:1.15,ng:0},
  {n:"Öğle",el:52,az:165,sun:0xfff3dc,si:3.3,hs:0xc2dcff,hg:0x6f6a4c,hi:1.5,top:0x2f74c8,hor:0xbcd6ea,fog:.75,ng:0},
  {n:"Gün batımı",el:9,az:262,sun:0xff9a55,si:3,hs:0xb4a6c8,hg:0x6c5a4a,hi:1.45,top:0x3d5796,hor:0xf5a66a,fog:1.1,ng:.35},
  {n:"Gece",el:40,az:210,sun:0x9db8ff,si:.5,hs:0x5a75b0,hg:0x2a3340,hi:.95,top:0x050a1c,hor:0x16233f,fog:1,ng:1}];
let sun,hemi,sky,skyU,scene0;const sunDir=new T3.Vector3();
function initSky(scene){
  scene0=scene;sun=new T3.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.set(W.tel?1024:2048,W.tel?1024:2048);
  const c=sun.shadow.camera;c.left=c.bottom=-85;c.right=c.top=85;c.near=1;c.far=700;sun.shadow.bias=-.0004;sun.shadow.normalBias=.25;scene.add(sun,sun.target);
  hemi=new T3.HemisphereLight(0xffffff,0x888888,1);scene.add(hemi);scene.fog=new T3.FogExp2(0xffffff,.0001);
  skyU={top:{value:new T3.Color},hor:{value:new T3.Color},sc:{value:new T3.Color},sd:{value:sunDir},ng:{value:0},tm:{value:0}};
  sky=new T3.Mesh(new T3.SphereGeometry(15000,32,20),new T3.ShaderMaterial({side:T3.BackSide,depthWrite:false,fog:false,uniforms:skyU,
    vertexShader:"varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`varying vec3 d;uniform vec3 top,hor,sc,sd;uniform float ng,tm;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.1+7.;a*=.5;}return s;}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.62,y),.6));float s=max(dot(v,sd),0.);
    c+=sc*(pow(s,900.)*8.*(1.-ng*.8)+pow(s,9.)*.22*(1.-ng*.7));
    if(v.y>.015){vec2 p=v.xz/(v.y+.11)*1.15+tm*.004;float k=smoothstep(.5,.78,fb(p))*smoothstep(.015,.2,v.y);
      c=mix(c,mix(hor*.75,vec3(1.)*.9*(1.-ng*.9)+sc*.18,.5+.5*fb(p*2.+3.)),k*.8);
      if(ng>.9){vec2 g=floor(v.xz/(v.y+.4)*170.);float st=step(.9965,h(g));c+=st*h(g+3.)*(1.-k)*.9;}}
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`}));
  sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);
}
function setTime(i){
  const t=TIMES[i],e=t.el*Math.PI/180,a=t.az*Math.PI/180;W.time=i;W.night=t.ng;
  sunDir.set(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e));sun.color.set(t.sun);sun.intensity=t.si;hemi.color.set(t.hs);hemi.groundColor.set(t.hg);hemi.intensity=t.hi;
  skyU.top.value.set(t.top);skyU.hor.value.set(t.hor);skyU.sc.value.set(t.sun);skyU.ng.value=t.ng;scene0.fog.color.set(t.hor).lerp(new T3.Color(t.top),.22);scene0.fog.density=.000085*t.fog;winMat.color.set(t.ng>.2?0xffc873:0x26323a);if(typeof cevreKur==="function")cevreKur();
}
function updSky(p,cam,t){suT.value=t%1e4;
  const q=v=>Math.round(v/.664)*.664;sun.target.position.set(q(p.x),q(p.y),q(p.z));sun.position.copy(sun.target.position).addScaledVector(sunDir,320);sky.position.copy(cam);skyU.tm.value=t;
  if(W.flag){const a=W.flag.geometry.attributes.position,o=W.flagP;for(let i=0;i<a.count;i++){const x=o[i*3]+1.8;a.array[i*3+2]=Math.sin(t*5-x*2.2)*.12*x}a.needsUpdate=true}
}
