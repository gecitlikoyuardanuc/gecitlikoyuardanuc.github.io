"use strict";
/* ---------- Bütün Artvin ili: ayrıntılı bölgenin dışı ----------
   İl ~7,4 km'lik karolara bölünür; yalnızca arabanın çevresindeki karolar yüklenir, uzaklaşınca bellekten atılır.
   Arazi: Copernicus GLO-30. Uydu: yakında Esri (canlı), altta ve uzakta Sentinel-2 cloudless 2016 (EOX, CC BY 4.0). */
const IL=window.IL||null;
const ILS=IL?IL.TP*S:1,ICM=IL?IL.ST*S:1,INC=IL?IL.NV-1:1;
const inRect=(x,z)=>x>=0&&z>=0&&x<=WW&&z<=WH;
const ilT=new Map;let ilGrp,ilOvMask,ilOvT,ilOv,ilOvW=0,ilOvH=0,ilOvImg=null,ilRM,ilTunM,ilLampM,ilBetM,ilSuM,ilNB=0,ilT0=0;
const ilKey=(I,J)=>I*1000+J,ilTile=(x,z)=>ilT.get(ilKey(Math.floor(x/ILS),Math.floor(z/ILS)));
const ilMax=()=>W.tel?4:5; // en ince dörtlü ağaç düzeyi (telefonda ~14 m, bilgisayarda ~7 m ızgara)
function ilOvAt(x,z){
  if(!ilOv)return 900;const s=IL.ov.s*S,u=clamp((x-IL.I0*ILS)/s,0,ilOvW-1.001),v=clamp((z-IL.J0*ILS)/s,0,ilOvH-1.001),i=u|0,j=v|0,a=u-i,b=v-j,w=ilOvW;
  return lerp(lerp(ilOv[j*w+i],ilOv[j*w+i+1],a),lerp(ilOv[j*w+w+i],ilOv[j*w+w+i+1],a),b);
}
function ilHt(t,x,z){
  const u=clamp((x-t.x0)/ICM,0,INC-.0001),v=clamp((z-t.z0)/ICM,0,INC-.0001),i=u|0,j=v|0,a=u-i,b=v-j,w=INC+1,H=t.H,k=j*w+i;
  return lerp(lerp(H[k],H[k+1],a),lerp(H[k+w],H[k+w+1],a),b);
}
function ilH(x,z){const t=ilTile(x,z);return t&&t.H?ilHt(t,x,z):ilOvAt(x,z)}

/* ---------- yollar: sorgu ---------- */
const IRQ={t:0,h:0,e:99,c:0,n:0,seg:-1,lx:0,lz:0};const IHC=32,IHN=Math.ceil(7400/IHC)+1;
function ilRoad(x,z,y){ // en yakın yol; y verilirse tünel ve köprü yalnız o yükseklikteyse sayılır
  const t=ilTile(x,z);if(!t||!t.hash)return false;const L=t.hash[(((z-t.z0)/IHC)|0)*IHN+(((x-t.x0)/IHC)|0)];if(!L)return false;
  const g=t.g;let best=1e9,sw=0,sh=0;
  for(let q=0;q<L.length;q++){
    const o=L[q]*8,ax=g[o],az=g[o+1],bx=g[o+2]-ax,bz=g[o+3]-az,ty=g[o+7];
    const k=clamp(((x-ax)*bx+(z-az)*bz)/(bx*bx+bz*bz+1e-6),0,1),d=Math.hypot(x-ax-bx*k,z-az-bz*k),hw=HWID[g[o+6]],e=d-hw,h=g[o+4]+(g[o+5]-g[o+4])*k;
    if(e>10)continue;
    if(y!==undefined&&ty&&(ty===1?(y>h+4.5||y<h-3):y<h-3))continue;
    if(e<best){best=e;IRQ.t=ty;IRQ.c=g[o+6];IRQ.n=t.n[L[q]];IRQ.seg=L[q];IRQ.d=d;const l=Math.hypot(bx,bz)||1;IRQ.lx=bx/l;IRQ.lz=bz/l;IRQ.h0=h}
    const w=1/(((e>0?e:0)+.06+.25*d/hw)**2);sw+=w;sh+=w*h;
  }
  if(best>10)return false;IRQ.e=best;IRQ.h=IRQ.t?IRQ.h0:sh/sw;return true;
}
function ilCut(x,z,gr){ // yakındaki bütün yollara göre araziyi yalnızca indir (yarmadaki yol gömülmesin)
  const t=ilTile(x,z);if(!t||!t.hash)return gr;const hk=(((z-t.z0)/IHC)|0)*IHN+(((x-t.x0)/IHC)|0);let r=gr;
  const D=t.dh&&t.dh[hk];if(D)for(const o of D){const g=t.dg,ax=g[o],az=g[o+1],bx=g[o+2]-ax,bz=g[o+3]-az,k=clamp(((x-ax)*bx+(z-az)*bz)/(bx*bx+bz*bz+1e-6),0,1),e=Math.hypot(x-ax-bx*k,z-az-bz*k)-g[o+6];if(e>22)continue;
    const c=lerp(g[o+4]+(g[o+5]-g[o+4])*k-.9,gr,sst(-1,22,e));if(c<r)r=c}
  const L=t.hash[hk];if(!L)return r;const g=t.g;
  for(let q=0;q<L.length;q++){
    const o=L[q]*8,ty=g[o+7];if(ty===1)continue;const ax=g[o],az=g[o+1],bx=g[o+2]-ax,bz=g[o+3]-az;
    const k=clamp(((x-ax)*bx+(z-az)*bz)/(bx*bx+bz*bz+1e-6),0,1),e=Math.hypot(x-ax-bx*k,z-az-bz*k)-HWID[g[o+6]];if(e>9)continue;
    const h=g[o+4]+(g[o+5]-g[o+4])*k,c=ty===2?(e<2?h-3:r):lerp(h-.35,gr,sst(.5,9,e));if(c<r)r=c;
  }
  return r;
}
function ilPhys(x,z,y){
  const gr=ilCut(x,z,ilH(x,z));if(!ilRoad(x,z,y))return gr;
  if(IRQ.t===1)return IRQ.h; // tünel içi
  if(IRQ.t===2)return IRQ.e<1.4?IRQ.h:gr; // köprü tabliyesi
  return lerp(IRQ.h,Math.min(gr,IRQ.h),sst(.6,3.4,IRQ.e));
}
function ilRoadQ(x,z){if(!ilRoad(x,z,car&&Math.abs(car.x-x)<20?car.y:undefined))return false;Q.e=IRQ.e;Q.c=IRQ.c;Q.d=IRQ.d;Q.h=IRQ.h;Q.t=0;Q.seg=ilNB+IRQ.n;return true}

/* ---------- malzemeler ---------- */
function ilMat(tex,rx,rz,rs,t){
  const m=new T3.MeshLambertMaterial({map:t&&t.tex||tex}),P=t?t.p:[];m.customProgramCacheKey=()=>"il"; // dokunun kendisi hr'de: map bütün karoda aynı
  m.onBeforeCompile=s=>{
    const pa=[],pb=[];for(let i=0;i<16;i++){const p=P[i];pa.push(p?new T3.Vector4(p[0]+t.x0,p[1]+t.z0,p[2],p[3]):new T3.Vector4(1e9,1e9,1,0));pb.push(p?new T3.Vector4(p[4],p[5],p[6],0):new T3.Vector4(0,0,0,0))}
    Object.assign(s.uniforms,{dt:{value:detailTex},hr:{value:tex},ho:{value:new T3.Vector4(rx,rz,rs,0)},ir:{value:new T3.Vector4(0,WW,0,WH)},PA:{value:pa},PB:{value:pb},es:{value:tex&&tex.esri?1:0}});
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vWP;varying vec3 vWN;").replace("#include <begin_vertex>","#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;vWN=normal;");
    s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nuniform sampler2D dt,hr;uniform vec4 ho;uniform vec4 ir;uniform vec4 PA[16];uniform vec4 PB[16];uniform float es;varying vec3 vWP;varying vec3 vWN;")
      .replace("#include <map_fragment>",`
      if(vWP.x>ir.x&&vWP.x<ir.y&&vWP.z>ir.z&&vWP.z<ir.w)discard;
      for(int i=0;i<16;i++){vec2 d=vWP.xz-PA[i].xy;float al=dot(d,PA[i].zw),lt=abs(d.x*PA[i].w-d.y*PA[i].z);if(al>-2.&&al<PB[i].y&&lt<PB[i].x-.3&&vWP.y>PB[i].z+.8&&vWP.y<PB[i].z+9.)discard;}
      vec2 hu=clamp((vWP.xz-ho.xy)/ho.z,.0005,.9995);vec3 m=pow(texture2D(hr,vec2(hu.x,1.-hu.y)).rgb,vec3(2.2)); // doku ham (sRGB) gelir, burada doğrusala çevrilir
      float ds=distance(cameraPosition,vWP),nr=1.-smoothstep(30.,380.,ds),a=texture2D(dt,vWP.xz/6.).r,b=texture2D(dt,vWP.zx/47.).g;
      if(es<.5){m=pow(m,vec3(1.08))*vec3(1.05,1.03,.97);m*=mix(1.,.45+1.1*a,nr*.8)*(.8+.4*b);}else{m=pow(m,vec3(1.15))*.8;m*=mix(1.,.5+a,nr*.6);}
      float stp=smoothstep(.62,.42,normalize(vWN).y);if(stp>0.){float k1=texture2D(dt,vec2(vWP.x+vWP.z*.8,vWP.y)/vec2(95.,17.)).g;m=mix(m,mix(vec3(.25,.21,.16),vec3(.55,.47,.37),k1)*(.7+.5*a),stp*.6);}
      diffuseColor.rgb*=m;`);
  };
  return m;
}
const ilImg=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error(u));i.src=u});
function ilTexOf(im,n){ // telefonda bellek için küçült
  let t;if(W.tel||W.hafif){const s=W.hafif?256:512;t=ctex(cv(s,s,g=>{g.imageSmoothingQuality="high";g.drawImage(im,0,0,s,s)}))}
  else{t=new T3.Texture(im);t.anisotropy=4;t.needsUpdate=true}t.colorSpace=T3.NoColorSpace;return t;
}

/* ---------- karo yükleme ---------- */
async function ilLoad(t){
  t.s=1;
  try{
    if(t.ic){const rj=await(await fetch(`il/y/${t.I}_${t.J}.json`)).json();if(t.s!==1)return;t.p=[];ilRoads(t,rj.r||[]);t.root=ilNode(t,t.x0,t.z0,ILS,0,null);t.root.mesh=false;t.s=2;ilKenar(t);return}
    const [hb,rj,im]=await Promise.all([
      fetch(`il/h/${t.I}_${t.J}.bin`).then(r=>{if(!r.ok)throw Error("h");return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()}),
      fetch(`il/y/${t.I}_${t.J}.json`).then(r=>r.json()),ilImg(`il/s/${t.I}_${t.J}.jpg`)]);
    const [bj,fb,dj]=await Promise.all([fetch(`il/b/${t.I}_${t.J}.json`).then(r=>r.json()).catch(()=>null),ilGz(`il/f/${t.I}_${t.J}.bin`).catch(()=>null),fetch(`il/d/${t.I}_${t.J}.json`).then(r=>r.json()).catch(()=>null)]);
    if(t.s!==1)return;t.F=fb?new Uint8Array(fb):null;ilDereKur(t,dj?dj.d:[]);
    const d=new Uint16Array(hb),w=INC+1,H=new Float32Array(w*w);for(let j=0;j<w;j++){let a=0;for(let i=0;i<w;i++){a=(a+d[j*w+i])&65535;H[j*w+i]=a/10-100}}
    t.H=H;t.p=rj.p||[];t.tex=ilTexOf(im);t.mat=ilMat(t.tex,t.x0,t.z0,ILS,t);ilRoads(t,rj.r||[]);
    t.root=ilNode(t,t.x0,t.z0,ILS,0,null);t.root.mat=t.mat;ilBuild(t.root);t.s=2;ilMask(t,255);if(bj)ilBinalar(t,bj.b);
    ilKenar(t);
  }catch(e){console.warn("il karosu gelmedi",t.I,t.J,e);t.s=3;setTimeout(()=>{if(t.s===3)t.s=0},20000)}
}
function ilKenar(t){ // iç haritanın kenarındaki arazi, il yoluna göre yeniden düzlenir
    for(const n of[...terrLive])if(n.mesh&&(n.x<130||n.z<130||n.x+n.s>WW-130||n.z+n.s>WH-130)&&n.x<t.x0+ILS+130&&n.x+n.s>t.x0-130&&n.z<t.z0+ILS+130&&n.z+n.s>t.z0-130){const m=n.mesh,v=m.visible;terrGroup.remove(m);m.geometry.dispose();buildNode(n);n.mesh.material=m.material;n.mesh.visible=v}
}
function ilFree(t){
  const f=n=>{if(!n)return;if(n.mesh){ilGrp.remove(n.mesh);n.mesh.geometry.dispose()}if(n.own){n.mat.dispose();n.tex.dispose();ilHrLive.delete(n)}if(n.ch)n.ch.forEach(f)};f(t.root);
  for(const m of t.meshes||[]){ilGrp.remove(m);m.geometry.dispose()}if(t.dm){ilGrp.remove(t.dm);t.dm.geometry.dispose()}for(const c of t.sub||[])for(const m of c.m)if(m){ilGrp.remove(m);m.geometry.dispose()}
  if(t.mat){t.mat.dispose();t.tex.dispose()}ilMask(t,0);ilT.delete(ilKey(t.I,t.J));t.s=9;
}
function ilMask(t,v){const i=t.I-IL.I0,j=t.J-IL.J0;if(i<0||j<0||i>=IL.I1-IL.I0||j>=IL.J1-IL.J0)return;ilOvMask.image.data[j*(IL.I1-IL.I0)+i]=v;ilOvMask.needsUpdate=true}

/* ---------- dörtlü ağaç arazi ---------- */
const ilQueue=[],ilHrLive=new Set,ilHrWant=new Map;let ilHrBusy=0;
const ilNode=(t,x,z,s,l,p)=>({t,x,z,s,l,p,ch:null,mesh:null,used:0,mat:null,own:false,hs:0,hu:0,skip:x>=0&&z>=0&&x+s<=WW&&z+s<=WH});
function ilBuild(n){
  if(n.skip){n.mesh=false;return}
  const c=n.s/CQ,w=CV+2;let mn=1e9,mx=-1e9;
  for(let j=0;j<w;j++)for(let i=0;i<w;i++){const X=n.x+(i-1)*c,Z=n.z+(j-1)*c,h=c<40?ilCut(X,Z,ilH(X,Z)):ilH(X,Z);HG[j*w+i]=h;if(h<mn)mn=h;if(h>mx)mx=h}
  const tot=CV*CV+4*CV,p=new Float32Array(tot*3),nn=new Float32Array(tot*3);n.y=(mn+mx)/2;
  const put=(k,i,j,drop)=>{const q=(j+1)*w+i+1,h=HG[q],dx=HG[q-1]-HG[q+1],dz=HG[q-w]-HG[q+w],L=Math.hypot(dx,2*c,dz);p[k*3]=i*c;p[k*3+1]=h-n.y-drop;p[k*3+2]=j*c;nn[k*3]=dx/L;nn[k*3+1]=2*c/L;nn[k*3+2]=dz/L};
  for(let j=0;j<CV;j++)for(let i=0;i<CV;i++)put(j*CV+i,i,j,0);
  for(let i=0;i<CV;i++){const o=CV*CV,d=c*1.5+.5;put(o+i,i,0,d);put(o+CV+i,i,CQ,d);put(o+2*CV+i,0,i,d);put(o+3*CV+i,CQ,i,d)}
  const g=new T3.BufferGeometry();g.setAttribute("position",new T3.BufferAttribute(p,3));g.setAttribute("normal",new T3.BufferAttribute(nn,3));g.setIndex(terrIdx);tekKopya(g);
  g.boundingSphere=new T3.Sphere(new T3.Vector3(n.s/2,0,n.s/2),Math.hypot(n.s*.71,(mx-mn)/2+5));
  n.mesh=new T3.Mesh(g,n.t.mat);n.mesh.position.set(n.x,n.y,n.z);n.mesh.receiveShadow=true;n.mesh.visible=false;n.mesh.matrixAutoUpdate=false;n.mesh.updateMatrix();ilGrp.add(n.mesh);
}
function ilPick(n,d){
  if(!W.esri||W.hafif)return n.t.mat;let t=n;while(t.l>ilMax())t=t.p;if(W.tel&&t.l===4&&d>650)t=t.p;if(W.tel&&t.l===3&&d>2600)t=t.p;
  if(t.l>=3&&!t.mat&&t.hs===0){const o=ilHrWant.get(t);if(o===undefined||d<o)ilHrWant.set(t,d)}
  while(!t.mat)t=t.p;t.hu=ilT0;return t.mat;
}
async function ilHr(n){
  n.hs=1;ilHrBusy++;
  try{
    const z=13+n.l,f=2**(z-14),ix=Math.round((TX*256+n.x/S)*f/256),iy=Math.round((TY*256+n.z/S)*f/256),im=await Promise.all([0,1,2,3].map(i=>tileImg(z,ix+(i&1),iy+(i>>1))));
    if(n.t.s!==2){n.hs=0;ilHrBusy--;return}
    n.tex=ctex(cv(512,512,g=>im.forEach((q,i)=>g.drawImage(q,(i&1)*256,(i>>1)*256))));n.tex.colorSpace=T3.NoColorSpace;n.tex.esri=1;n.mat=ilMat(n.tex,n.x,n.z,n.s,n.t);n.own=true;n.hu=ilT0;n.hs=2;ilHrLive.add(n);
  }catch{n.hs=3;setTimeout(()=>{if(n.hs===3)n.hs=0},15000)}
  ilHrBusy--;
}
function ilHrPump(){
  if(W.esri&&!W.hafif&&ilHrBusy<6&&ilHrWant.size&&(!ESRI_KEY||W.karo<KARO_SINIR&&karoHata<24)){for(const[n]of[...ilHrWant].sort((a,b)=>a[1]+a[0].l*25-b[1]-b[0].l*25)){if(ilHrBusy>=6)break;ilHr(n)}}
  const cap=W.tel?30:140,yas=W.tel?45:240;
  if(ilT0%(W.tel?30:90)===0&&ilHrLive.size>cap)for(const n of[...ilHrLive].filter(n=>ilT0-n.hu>yas).sort((a,b)=>a.hu-b.hu).slice(0,ilHrLive.size-cap)){n.mat.dispose();n.tex.dispose();n.mat=n.tex=null;n.own=false;n.hs=0;ilHrLive.delete(n)}
}

/* ---------- yollar, tüneller, köprüler: ağ ---------- */
function ilRoads(t,R){
  let ns=0;for(const r of R)ns+=r[2].length/4-1;
  const g=new Float32Array(ns*8),nm=new Int32Array(ns),hash=new Array(IHN*IHN);let k=0;t.sub=[];
  const SB=4,ss=ILS/SB;for(let i=0;i<SB*SB;i++)t.sub.push({x:t.x0+(i%SB+.5)*ss,z:t.z0+((i/SB|0)+.5)*ss,p:[[],[],[],[]],m:[null,null,null,null]});
  const tun=[],kop=[];
  for(const[c,ni,q]of R){
    const n=q.length/4,P=[];for(let i=0;i<n;i++)P.push([q[i*4]/10+t.x0,q[i*4+1]/10,q[i*4+2]/10+t.z0,q[i*4+3]]);
    let sb=-1,run=null;
    for(let i=0;i<n-1;i++){
      const a=P[i],b=P[i+1],ty=Math.max(a[3],b[3]),o=k*8;g.set([a[0],a[2],b[0],b[2],a[1],b[1],c,ty],o);nm[k]=ni;
      const G=HWID[c]+12,x0=Math.max(0,(Math.min(a[0],b[0])-G-t.x0)/IHC|0),x1=Math.min(IHN-1,(Math.max(a[0],b[0])+G-t.x0)/IHC|0),z0=Math.max(0,(Math.min(a[2],b[2])-G-t.z0)/IHC|0),z1=Math.min(IHN-1,(Math.max(a[2],b[2])+G-t.z0)/IHC|0);
      for(let j=z0;j<=z1;j++)for(let u=x0;u<=x1;u++)(hash[j*IHN+u]||(hash[j*IHN+u]=[])).push(k);
      k++;
      const s=clamp(((a[0]+b[0])/2-t.x0)/ss|0,0,SB-1)+clamp(((a[2]+b[2])/2-t.z0)/ss|0,0,SB-1)*SB;
      if(s!==sb||!run){run=[a];t.sub[s].p[c].push(run);sb=s}run.push(b);
      if(ty===1)tun.push([a,b,c]);else if(ty===2)kop.push([a,b,c]);
    }
  }
  t.g=g;t.n=nm;t.hash=hash;t.meshes=[];
  if(tun.length)t.meshes.push(...ilTunnels(t,tun));if(kop.length)t.meshes.push(ilBridges(t,kop));
}
function ilRibbon(t,runs,c){
  const p=[],uv=[],nm=[],id=[],hw=HWID[c],off=[-hw-1.2,-hw,0,hw,hw+1.2],U=[0,.6/(hw+1.2),.5,1-.6/(hw+1.2),1];let base=0;
  for(const l of runs){
    let v=0;
    for(let i=0;i<l.length;i++){
      const a=l[Math.max(0,i-1)],b=l[Math.min(l.length-1,i+1)],dx=b[0]-a[0],dz=b[2]-a[2],L=Math.hypot(dx,dz)||1,lx=dz/L,lz=-dx/L,r=l[i];
      if(i)v+=Math.hypot(r[0]-l[i-1][0],r[2]-l[i-1][2]);const flat=r[3]||(i&&l[i-1][3])||(i<l.length-1&&l[i+1][3]);
      off.forEach((o,k)=>{p.push(r[0]+lx*o-t.x0,r[1]+(k===0||k===4?(flat?.03:-.22):.05),r[2]+lz*o-t.z0);uv.push(U[k],v/10);nm.push(0,1,0)});
      if(i<l.length-1)for(let k=0;k<4;k++){const u=base+i*5+k;id.push(u,u+5,u+1,u+1,u+5,u+6)}
    }
    base+=l.length*5;
  }
  const g=new T3.BufferGeometry();g.setAttribute("position",new T3.Float32BufferAttribute(p,3));g.setAttribute("normal",new T3.Float32BufferAttribute(nm,3));g.setAttribute("uv",new T3.Float32BufferAttribute(uv,2));g.setIndex(id);g.computeBoundingSphere();tekKopya(g);
  const m=new T3.Mesh(g,ilRM[c]);m.position.set(t.x0,0,t.z0);m.receiveShadow=true;m.renderOrder=4-c;return m;
}
function ilTunnels(t,S2){
  // kemerli beton tüp; tavanda lambalar
  const pr=[[-1,0],[-1,.6],[-.72,.9],[0,1.04],[.72,.9],[1,.6],[1,0]],p=[],id=[],lp=[],li=[];
  for(const[a,b,c]of S2){
    const R=HWID[c]+1.6,dx=b[0]-a[0],dz=b[2]-a[2],L=Math.hypot(dx,dz)||1,lx=dz/L,lz=-dx/L,o=p.length/3;
    for(const q of[a,b])for(const[u,v]of pr)p.push(q[0]+lx*u*R-t.x0,q[1]+v*6.6,q[2]+lz*u*R-t.z0);
    for(let k=0;k<pr.length-1;k++)id.push(o+k,o+k+1,o+7+k,o+k+1,o+8+k,o+7+k);
    if(L>2){const m=lp.length/3,cx=(a[0]+b[0])/2,cz=(a[2]+b[2])/2,cy=(a[1]+b[1])/2+6.75,hx=dx/L*1.4,hz=dz/L*1.4;
      for(const s of[-1,1])lp.push(cx-hx+lx*s*.35-t.x0,cy,cz-hz+lz*s*.35-t.z0,cx+hx+lx*s*.35-t.x0,cy,cz+hz+lz*s*.35-t.z0);li.push(m,m+1,m+2,m+1,m+3,m+2)}
  }
  const mk=(P,I,M)=>{const g=new T3.BufferGeometry();g.setAttribute("position",new T3.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();const m=new T3.Mesh(g,M);m.position.set(t.x0,0,t.z0);return m};
  const out=[mk(p,id,ilTunM),mk(lp,li,ilLampM)];
  // ağız çerçevesi
  const fp=[],fi=[];
  for(const q of t.p){
    const x=q[0]+t.x0,z=q[1]+t.z0,dx=q[2],dz=q[3],R=q[4],h=q[6],L=Math.max(0,q[5]-3),cx=x+dx*L,cz=z+dz*L,lx=dz,lz=-dx,o=fp.length/3,W2=R+3.2;
    const ring=pr.map(([u,v])=>[u*R,v*6.6]),outer=[[-W2,-.5],[-W2,9.6],[W2,9.6],[W2,-.5]];
    for(const[u,v]of ring)fp.push(cx+lx*u-t.x0,h+v,cz+lz*u-t.z0);for(const[u,v]of outer)fp.push(cx+lx*u-t.x0,h+v,cz+lz*u-t.z0);
    const r=k=>o+k,O=k=>o+7+k;fi.push(O(0),O(1),r(0),r(0),O(1),r(1),r(1),O(1),r(2),r(2),O(1),r(3),r(3),O(1),O(2),r(3),O(2),r(4),r(4),O(2),r(5),r(5),O(2),r(6),r(6),O(2),O(3));
  }
  if(fp.length){const m=mk(fp,fi,ilBetM);out.push(m)}
  for(const m of out)ilGrp.add(m);return out;
}
function ilBridges(t,S2){
  const p=[],id=[],q=(a,b,c,d)=>{const o=p.length/3;p.push(...a,...b,...c,...d);id.push(o,o+1,o+2,o+2,o+1,o+3)};let acc=0;
  for(const[a,b,c]of S2){
    const R=HWID[c]+1.3,dx=b[0]-a[0],dz=b[2]-a[2],L=Math.hypot(dx,dz)||1,lx=dz/L,lz=-dx/L,P=(r,u,y)=>[r[0]+lx*u-t.x0,r[1]+y,r[2]+lz*u-t.z0];
    for(const s of[-1,1]){q(P(a,s*R,0),P(b,s*R,0),P(a,s*R,1.05),P(b,s*R,1.05));q(P(a,s*R,-1.5),P(b,s*R,-1.5),P(a,s*R,0),P(b,s*R,0))}
    q(P(a,-R,-1.5),P(b,-R,-1.5),P(a,R,-1.5),P(b,R,-1.5));
    acc+=L;if(acc>38){acc=0;const g=ilH(b[0],b[2]);if(b[1]-g>4){const w=1.4;for(const[u,v]of[[-w,-w],[w,-w],[w,w],[-w,w],[-w,-w]].map((e,i,A)=>i<4?[e,A[i+1]]:null).filter(Boolean)){
      const X=(e)=>[b[0]+lx*e[0]+dx/L*e[1]-t.x0,0,b[2]+lz*e[0]+dz/L*e[1]-t.z0],A=X(u),B=X(v);q([A[0],g-2,A[2]],[B[0],g-2,B[2]],[A[0],b[1]-1.5,A[2]],[B[0],b[1]-1.5,B[2]])}}}
  }
  const g=new T3.BufferGeometry();g.setAttribute("position",new T3.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();g.computeBoundingSphere();
  const m=new T3.Mesh(g,ilBetM);m.position.set(t.x0,0,t.z0);m.castShadow=m.receiveShadow=true;ilGrp.add(m);return m;
}

/* ---------- su: baraj gölleri ve Karadeniz; rüzgârla kıpırdayan dalgacıklar, gökyüzü yansıması, güneş parıltısı ---------- */
let ilDenizM;
function ilSu(deniz,derin,sig){
  const m=new T3.MeshStandardMaterial({color:derin,roughness:deniz?.12:.09,metalness:0,envMapIntensity:.8});if(window.A_MAT)A_MAT.push(m);
  m.customProgramCacheKey=()=>"ilsu"+deniz;
  m.onBeforeCompile=sh=>{sh.uniforms.suT=suT;sh.uniforms.sig={value:new T3.Color(sig)};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vWP;").replace("#include <begin_vertex>","#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vWP;uniform float suT;uniform vec3 sig;
float wh1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float wn1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh1(i),wh1(i+vec2(1,0)),f.x),mix(wh1(i+vec2(0,1)),wh1(i+vec2(1,1)),f.x),f.y);}
float dlg(vec2 p){float t=suT;p/=${deniz?"2.2":"1."};
  return wn1(p/9.+vec2(t*.31,t*.17))*.42+wn1(p/3.7+vec2(-t*.52,t*.38))*.28+wn1(p/1.6+vec2(t*.8,-t*.61))*.14+wn1(p/27.+vec2(t*.09,-t*.12))*.16;}`)
      .replace("#include <color_fragment>",`#include <color_fragment>
float wd=distance(cameraPosition,vWP),wk=1./(1.+wd/${deniz?"900.":"450."}),h0=dlg(vWP.xz);
float hx=dlg(vWP.xz+vec2(.35,0.))-h0,hz=dlg(vWP.xz+vec2(0.,.35))-h0;
diffuseColor.rgb=mix(diffuseColor.rgb,sig,smoothstep(.35,.85,h0)*.55);`)
      .replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
{float a=${deniz?"5.":"3.2"}*wk;vec3 nw=normalize(vec3(-hx*a/.35*.35*3.,1.,-hz*a/.35*.35*3.));normal=normalize((viewMatrix*vec4(nw,0.)).xyz);}`)
      .replace("#include <opaque_fragment>",`{vec3 V=normalize(vViewPosition);float fr=pow(1.-clamp(dot(normal,V),0.,1.),4.);vec3 sk=vec3(.62,.74,.86);
#ifdef USE_FOG
sk=fogColor;
#endif
outgoingLight=mix(outgoingLight,sk*.85,fr*.6);${deniz?"outgoingLight+=vec3(.9,.95,1.)*smoothstep(.86,.97,h0)*.12*wk;":""}}
#include <opaque_fragment>`)};
  return m;
}

/* ---------- kurulum ---------- */
async function initIl(scene){
  if(!IL)return;ilGrp=new T3.Group;scene.add(ilGrp);ilNB=sn.length;sn.push(...IL.names.map(s=>s||0));
  ilRM=[0,1,2,3].map(c=>{const o=[3,2,1,0][c];return new T3.MeshLambertMaterial({map:roadTex(c),transparent:true,polygonOffset:true,polygonOffsetFactor:-2-o,polygonOffsetUnits:-4-o*2})});
  ilTunM=new T3.MeshLambertMaterial({color:0x8f8b84,side:T3.DoubleSide});ilLampM=new T3.MeshBasicMaterial({color:0xffe6a6,side:T3.DoubleSide});ilBetM=new T3.MeshLambertMaterial({color:0x9c968c,side:T3.DoubleSide});
  ilSuM=ilSu(0,0x1d5a5c,0x3f8f80);ilDenizM=ilSu(1,0x153a52,0x2f6f86);
  // genel görünüm (uzak dağlar)
  const r=await gunz(IL.ov.d);ilOvW=IL.ov.w;ilOvH=IL.ov.h;const u=new Uint16Array(r.buffer.slice(r.byteOffset,r.byteOffset+ilOvW*ilOvH*2));ilOv=new Float32Array(u.length);for(let i=0;i<u.length;i++)ilOv[i]=u[i]-100;
  const MW=IL.I1-IL.I0,MH=IL.J1-IL.J0;ilOvMask=new T3.DataTexture(new Uint8Array(MW*MH),MW,MH,T3.RedFormat);ilOvMask.unpackAlignment=1;ilOvMask.needsUpdate=true;
  try{ilOvImg=await ilImg("il/ov.jpg")}catch{}
  const st=W.tel?2:1,w=Math.ceil(ilOvW/st),h=Math.ceil(ilOvH/st),s=IL.ov.s*S*st,p=new Float32Array(w*h*3),id=[];
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*3,x=IL.I0*ILS+i*s,z=IL.J0*ILS+j*s;p[k]=x-IL.I0*ILS;p[k+1]=ilOvAt(x,z)-12;p[k+2]=z-IL.J0*ILS}
  for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i;id.push(a,a+w,a+1,a+1,a+w,a+w+1)}
  const g=new T3.BufferGeometry();g.setAttribute("position",new T3.BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();
  const om=new T3.MeshLambertMaterial({color:ilOvImg?0xffffff:0x4d6040});
  if(ilOvImg){ilOvT=ilTexOf(ilOvImg);om.map=ilOvT}
  om.onBeforeCompile=s2=>{Object.assign(s2.uniforms,{mk:{value:ilOvMask},o0:{value:new T3.Vector4(IL.I0*ILS,IL.J0*ILS,MW*ILS,MH*ILS)},ir:{value:new T3.Vector4(0,WW,0,WH)}});
    s2.vertexShader=s2.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vWP;").replace("#include <begin_vertex>","#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;");
    s2.fragmentShader=s2.fragmentShader.replace("#include <common>","#include <common>\nuniform sampler2D mk;uniform vec4 o0,ir;varying vec3 vWP;").replace("#include <map_fragment>",`
      vec2 q=(vWP.xz-o0.xy)/o0.zw;if(texture2D(mk,q).r>.5||vWP.x>ir.x&&vWP.x<ir.y&&vWP.z>ir.z&&vWP.z<ir.w)discard;
      #ifdef USE_MAP
      diffuseColor.rgb*=pow(texture2D(map,vec2(q.x,1.-q.y)).rgb,vec3(2.3));
      #endif`)};
  const om2=new T3.Mesh(g,om);om2.position.set(IL.I0*ILS,0,IL.J0*ILS);om2.frustumCulled=false;scene.add(om2);
  // Karadeniz ve göller
  const sea=new T3.Mesh(new T3.PlaneGeometry(1,1),ilDenizM);sea.rotation.x=-Math.PI/2;sea.scale.set(MW*ILS+120000,MH*ILS+120000,1);sea.position.set(IL.I0*ILS+MW*ILS/2-50000,0,IL.J0*ILS+MH*ILS/2-50000);scene.add(sea);
  for(const L of IL.lakes){
    const pt=[];for(let i=0;i<L.p.length;i+=2)pt.push(new T3.Vector2(L.p[i],L.p[i+1]));if(pt.length>2&&pt[0].distanceTo(pt[pt.length-1])<1)pt.pop();
    const tr=T3.ShapeUtils.triangulateShape(pt,[]);if(!tr.length)continue;const cx=pt[0].x,cz=pt[0].y,P=[];for(const v of pt)P.push(v.x-cx,0,v.y-cz);
    const gg=new T3.BufferGeometry();gg.setAttribute("position",new T3.Float32BufferAttribute(P,3));gg.setIndex(tr.flat());gg.computeVertexNormals();
    if(gg.attributes.normal.getY(0)<0)gg.setIndex(tr.map(a=>[a[0],a[2],a[1]]).flat()),gg.computeVertexNormals();
    const m=new T3.Mesh(gg,ilSuM);m.position.set(cx,L.l,cz);scene.add(m);
  }
  // ayrıntılı bölgeden çıkınca: yükseklik, yol yüzeyi, en yakın yola koyma
  const ph0=physH;physH=(x,z,y)=>inRect(x,z)?ph0(x,z,y):ilPhys(x,z,y);
  const gh0=groundH;groundH=(x,z)=>inRect(x,z)?gh0(x,z):ilPhys(x,z);
  try{ilAd=await(await fetch("il/b/adlar.json")).json()}catch{}
  const rq0=roadQ;roadQ=(x,z,m)=>inRect(x,z)?rq0(x,z,m)||Math.min(x,z,WW-x,WH-z)<115&&ilRoadQ(x,z):ilRoadQ(x,z);
  if(typeof toRoad==="function"){const tr0=toRoad;toRoad=(x,z,k)=>{if(inRect(x,z))return tr0(x,z,k);const b=ilNear(x,z);if(!b)return tr0(clamp(x,0,WW),clamp(z,0,WH),k);putCar(b.x,b.z,k!==undefined&&Math.cos(k-b.yaw)<0?b.yaw+Math.PI:b.yaw)}}
}
function ilNear(x,z){ // yüklü karolarda en yakın yol noktası
  let b=null,bd=1e12;for(const t of ilT.values()){if(t.s!==2)continue;const g=t.g;for(let o=0;o<g.length;o+=8){if(g[o+7])continue;const d=(g[o]-x)**2+(g[o+1]-z)**2;if(d<bd&&!inRect(g[o],g[o+1])){bd=d;b={x:(g[o]+g[o+2])/2,z:(g[o+1]+g[o+3])/2,yaw:Math.atan2(g[o+2]-g[o],g[o+3]-g[o+1])}}}}return b;
}
const ilYer=n=>IL&&IL.places.find(p=>p[0]===n&&(p[1]==="town"||p[1]==="city"));

/* ---------- her kare ---------- */
/* ---------- il binaları, ağaçları, dereleri ---------- */
let ilAd=[];const ilBYuk=new Set,ilVC=new Map,ILTC=192;
const ilGz=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u);return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()});
function ilBinalar(t,L){ // bina planı sehir.js hücrelerine eklenir; çizimi updSehir yapar
  const k=ilKey(t.I,t.J),ilk=!ilBYuk.has(k),boz=new Set;t.bg=new Set;
  for(const q of L){
    const x=q[0]/10+t.x0,z=q[1]/10+t.z0,yaw=q[2]/1000,l=q[3]/10,w=q[4]/10,r=Math.hypot(l,w)/2;
    for(let j=Math.floor((z-r)/16);j<=Math.floor((z+r)/16);j++)for(let i=Math.floor((x-r)/16);i<=Math.floor((x+r)/16);i++)t.bg.add(j*65536+i);
    if(!ilk)continue;
    const s=Math.sin(yaw),c=Math.cos(yaw),Rn=rng((x*31+z*17)|0);let on=0,best=99;
    for(let f=0;f<4;f++){const a0=[0,0,1,-1][f],b0=[1,-1,0,0][f],h=f<2?l/2:w/2;for(const o of[2,6,12]){const a=a0*(h+o),b=b0*(h+o);if(roadQ(x+a*c+b*s,z-a*s+b*c)){if(o<best){best=o;on=f}break}}}
    const bol=q[7],kat=q[5],hc=hucre(x,z);
    hc.y.push({x,z,yaw,l,w,ad:q[8]?ilAd[q[8]-1]||"":"",cat:q[6],on,bol,seed:(x*31+z*17)|0,kat,duk:bol===1&&kat>=3&&best<7&&l*w>60&&Rn()<.6?1:0});
    addCol({x,z,R:r+1,w:w/2,d:l/2,c,s});if(hc.m)boz.add(hc);
  }
  for(const hc of boz){for(const m of hc.m){scene0.remove(m);m.isInstancedMesh?m.dispose():m.geometry.dispose()}hc.m=null}
  ilBYuk.add(k);
}
function ilDereKur(t,L){ // akan dere şeritleri (iç haritadaki derelerle aynı su)
  let ns=0;for(const[,q]of L)ns+=q.length/3-1;t.dg=new Float32Array(ns*7);t.dh=new Array(IHN*IHN);if(!ns||!W.suMat)return;
  const p=[],id=[],fl=[],fd=[];let k=0,base=0;
  for(const[hw10,q]of L){
    const n=q.length/3,P=[];for(let i=0;i<n;i++)P.push([q[i*3]/10+t.x0,q[i*3+1]/10,q[i*3+2]/10+t.z0]);const hw=hw10/10;let v=0;
    for(let i=0;i<n;i++){
      const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],dx=b[0]-a[0],dz=b[2]-a[2],L2=Math.hypot(dx,dz)||1,r=P[i],w=hw*(.85+.3*vnoise(r[0]/40,r[2]/40));if(i)v+=Math.hypot(r[0]-P[i-1][0],r[2]-P[i-1][2]);
      for(const s of[1,-1]){p.push(r[0]+dz/L2*w*s-t.x0,r[1],r[2]-dx/L2*w*s-t.z0);fl.push(s*w,v,s);fd.push(dx/L2,dz/L2)}
      if(i){id.push(base+i*2-2,base+i*2-1,base+i*2,base+i*2-1,base+i*2+1,base+i*2);
        const A=P[i-1],o=k*7;t.dg.set([A[0],A[2],r[0],r[2],A[1],r[1],hw],o);
        const G=hw+24,x0=Math.max(0,(Math.min(A[0],r[0])-G-t.x0)/IHC|0),x1=Math.min(IHN-1,(Math.max(A[0],r[0])+G-t.x0)/IHC|0),z0=Math.max(0,(Math.min(A[2],r[2])-G-t.z0)/IHC|0),z1=Math.min(IHN-1,(Math.max(A[2],r[2])+G-t.z0)/IHC|0);
        for(let j=z0;j<=z1;j++)for(let u=x0;u<=x1;u++)(t.dh[j*IHN+u]||(t.dh[j*IHN+u]=[])).push(o);k++}
    }
    base+=n*2;
  }
  const g=new T3.BufferGeometry(),F=(a,n)=>new T3.Float32BufferAttribute(a,n);g.setAttribute("position",F(p,3));g.setAttribute("fl",F(fl,3));g.setAttribute("fd",F(fd,2));g.setIndex(id);g.computeVertexNormals();g.computeBoundingSphere();
  const m=new T3.Mesh(g,W.suMat);m.position.set(t.x0,0,t.z0);m.receiveShadow=true;m.renderOrder=2;ilGrp.add(m);t.dm=m;
}
function ilDereMi(t,x,z){ // derenin içinde mi (ağaç dikilmesin)
  const D=t.dh&&t.dh[(((z-t.z0)/IHC)|0)*IHN+(((x-t.x0)/IHC)|0)];if(!D)return false;const g=t.dg;
  for(const o of D){const ax=g[o],az=g[o+1],bx=g[o+2]-ax,bz=g[o+3]-az,k=clamp(((x-ax)*bx+(z-az)*bz)/(bx*bx+bz*bz+1e-6),0,1);if(Math.hypot(x-ax-bx*k,z-az-bz*k)<g[o+6]+2.5)return true}return false;
}
function ilAgac(ci,cj){
  const R=rng(ci*7919+cj*104729+7),x0=ci*ILTC,z0=cj*ILTC,cx=x0+ILTC/2,cz=z0+ILTC/2,P=[],D=[],K=[],st=8.2,n=ILTC/st|0,cy=ilH(cx,cz);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=x0+(i+R())*st,z=z0+(j+R())*st,r=R(),r2=R(),r3=R();
    if(inRect(x,z))continue;const t=ilTile(x,z);if(!t||!t.F)continue;
    const u=clamp((x-t.x0)/ICM|0,0,255),v=clamp((z-t.z0)/ICM|0,0,255),q=t.F[v*256+u],f=(q&127)/127;
    if(r>f*.97||t.bg&&t.bg.has(Math.floor(z/16)*65536+Math.floor(x/16))||ilRoad(x,z)&&IRQ.e<(IRQ.c>=2?2.6:4.5)||ilDereMi(t,x,z))continue;
    const y=ilPhys(x,z),con=q&128?r2<.85:r2<.12,s=(con?.8+r3*.75:.75+r3*.6)*(.72+f*.38);
    (con?P:D).push({x,y:y-.2,z,a:R()*6.3,s,sy:s*(.9+r*.35),c:new T3.Color().setHSL(con?.34+r*.05:.235+r3*.06,con?.34:.46,con?.13+r3*.07:.2+r*.09)});
  }
  for(let i=0;i<10;i++){const x=x0+R()*ILTC,z=z0+R()*ILTC,s=.25+R()**3*1.6,t=ilTile(x,z);if(inRect(x,z)||!t||!t.H||ilRoad(x,z)&&IRQ.e<3)continue;K.push({x,y:ilPhys(x,z),z,a:R()*6,tx:R()*6,s,sy:s*.7,c:new T3.Color().setHSL(.1,.1,.32+R()*.2)})}
  return{x:cx,z:cz,P:inst(tg.pf,vegMat,P,cx,cz,cy,false),D:inst(tg.df,vegMat,D,cx,cz,cy,false),K:inst(tg.rk,vegMat,K,cx,cz,cy,true)};
}
function updIlVeg(cam,ms){
  if(!IL)return 0;const rad=W.hafif?500:[600,1000,1500][W.quality],near=[170,230,310][W.quality],t0=performance.now(),r=Math.ceil(rad/ILTC),ci=Math.floor(cam.x/ILTC),cj=Math.floor(cam.z/ILTC),want=[];
  for(let j=cj-r;j<=cj+r;j++)for(let i=ci-r;i<=ci+r;i++){
    const x0=i*ILTC,z0=j*ILTC;if(x0>=0&&z0>=0&&x0+ILTC<=WW&&z0+ILTC<=WH)continue;
    const d=Math.hypot(x0+ILTC/2-cam.x,z0+ILTC/2-cam.z),k=(j+4096)*8192+i+4096;if(d>rad||ilVC.has(k))continue;
    let ok=true;for(const[a,b]of[[x0,z0],[x0+ILTC,z0],[x0,z0+ILTC],[x0+ILTC,z0+ILTC]]){if(inRect(a,b))continue;const t=ilTile(a,b);if(!t||t.s!==2&&!t.ic){ok=false;break}}if(ok)want.push([d,k,i,j]);
  }
  want.sort((a,b)=>a[0]-b[0]);let c=0;
  for(const[,k,i,j]of want){ilVC.set(k,ilAgac(i,j));c++;if(performance.now()-t0>ms)break}
  for(const[k,q]of ilVC){
    const d=Math.hypot(q.x-cam.x,q.z-cam.z);if(d>rad+260){drop(q.P);drop(q.D);drop(q.K);ilVC.delete(k);continue}
    const nr=d<near,lf=nr&&W.quality,mt=lf?leafMat:vegMat;if(q.P){q.P.geometry=lf?tg.pl:nr?tg.pn:tg.pf;q.P.material=mt;q.P.castShadow=nr}if(q.D){q.D.geometry=lf?tg.dl:nr?tg.dn:tg.df;q.D.material=mt;q.D.castShadow=nr}if(q.K)q.K.visible=d<420;
  }
  return want.length-c;
}
function ilHarita(m){ // büyük harita: bütün il, uydu genel görünümü, ana yollar, ilçe ve köy adları
  const x0=IL.I0*ILS,z0=IL.J0*ILS,w=(IL.I1-IL.I0)*ILS,h=(IL.J1-IL.J0)*ILS;m.width=1500;m.height=Math.round(1500*h/w);m.style.width=`min(100%,calc((100dvh - 124px)*${(w/h).toFixed(3)}))`;
  const c=m.getContext("2d"),k=m.width/w,X=x=>(x-x0)*k,Z=z=>(z-z0)*k;c.fillStyle="#1d4f7a";c.fillRect(0,0,m.width,m.height);
  if(ilOvImg)c.drawImage(ilOvImg,0,0,m.width,m.height);if(typeof macro!=="undefined"&&macro)c.drawImage(macro,X(0),Z(0),WW*k,WH*k);
  c.strokeStyle="rgba(255,255,255,.55)";c.lineWidth=1.5;c.setLineDash([6,5]);c.strokeRect(X(0),Z(0),WW*k,WH*k);c.setLineDash([]);
  c.lineCap=c.lineJoin="round";for(const[cl,col,wd]of[[1,"rgba(255,248,230,.85)",1.6],[0,"#fff",2.8]]){c.strokeStyle=col;c.lineWidth=wd;c.beginPath();for(const[q,p]of IL.mini)if(q===cl){c.moveTo(X(p[0]),Z(p[1]));for(let i=2;i<p.length;i+=2)c.lineTo(X(p[i]),Z(p[i+1]))}c.stroke()}
  c.strokeStyle="#fff";c.lineWidth=2.2;c.beginPath();for(const[q,l]of MAPD.roads)if(q===0||q===5){c.moveTo(X(nx[l[0]]),Z(nz[l[0]]));for(const n of l)c.lineTo(X(nx[n]),Z(nz[n]))}c.stroke();
  c.textAlign="center";c.textBaseline="middle";const dolu=[],L=[...IL.places,...MAPD.places].filter(p=>p[1]!=="neighbourhood"&&p[1]!=="suburb"),ilce=new Set(STARTS.slice(5).concat(["Ardanuç"]));
  L.sort((a,b)=>(ilce.has(b[0])?2:b[1]==="village"?1:0)-(ilce.has(a[0])?2:a[1]==="village"?1:0));
  for(const p of L){const il=ilce.has(p[0]),f=il?26:13,x=X(p[2]),y=Z(p[3]);c.font=`800 ${f}px Overpass,Arial`;const tw=c.measureText(p[0]).width+(il?16:8);
    if(dolu.some(q=>Math.abs(q[0]-x)<(q[2]+tw)/2+2&&Math.abs(q[1]-y)<(q[3]+f)*.62))continue;dolu.push([x,y,tw,f]);
    if(il){c.fillStyle="#e23b2e";c.beginPath();c.roundRect(x-tw/2,y-f*.68,tw,f*1.36,6);c.fill();c.fillStyle="#fff"}else{c.fillStyle="rgba(10,40,70,.72)";c.beginPath();c.roundRect(x-tw/2,y-f*.62,tw,f*1.24,4);c.fill();c.fillStyle="#fff"}c.fillText(p[0],x,y+1)}
  c.fillStyle="#e23b2e";c.strokeStyle="#fff";c.lineWidth=4;c.beginPath();c.arc(X(car.x),Z(car.z),10,0,7);c.fill();c.stroke();
  return{x0,z0,w,h};
}
function updIl(cam,ms){
  if(!IL)return 0;ilT0++;const R=W.tel?6500:9500,I0=Math.floor((cam.x-R)/ILS),I1=Math.floor((cam.x+R)/ILS),J0=Math.floor((cam.z-R)/ILS),J1=Math.floor((cam.z+R)/ILS);
  let busy=0,loading=0;for(const t of ilT.values())if(t.s===1)loading++;
  const want=[];
  for(let J=Math.max(J0,IL.J0);J<=Math.min(J1,IL.J1-1);J++)for(let I=Math.max(I0,IL.I0);I<=Math.min(I1,IL.I1-1);I++){
    const x0=I*ILS,z0=J*ILS,ic=x0>=0&&z0>=0&&x0+ILS<=WW&&z0+ILS<=WH; // ic: iç haritada kalan karo, yalnız kenar yolları için
    const d=Math.hypot(Math.max(x0-cam.x,0,cam.x-x0-ILS),Math.max(z0-cam.z,0,cam.z-z0-ILS));if(d>R)continue;
    let t=ilT.get(ilKey(I,J));if(!t){t={I,J,x0,z0,ic,s:0,used:0};ilT.set(ilKey(I,J),t)}t.used=ilT0;if(t.s===0)want.push([d,t]);if(t.s<2)busy++;
  }
  want.sort((a,b)=>a[0]-b[0]);for(const[,t]of want){if(loading>=2)break;ilLoad(t);loading++}
  if(ilT0%60===0)for(const t of[...ilT.values()])if(ilT0-t.used>(W.tel?240:600)&&t.s!==1)ilFree(t);
  // arazi
  ilQueue.length=0;ilHrWant.clear();const alt=Math.max(0,cam.y-ilH(cam.x,cam.z)),mx=ilMax();
  const go=n=>{
    n.used=ilT0;if(n.skip)return;const d=Math.hypot(Math.max(n.x-cam.x,0,cam.x-n.x-n.s),Math.max(n.z-cam.z,0,cam.z-n.z-n.s),alt);
    if(n.l<mx&&d<n.s*1.35){
      if(!n.ch){const h=n.s/2;n.ch=[ilNode(n.t,n.x,n.z,h,n.l+1,n),ilNode(n.t,n.x+h,n.z,h,n.l+1,n),ilNode(n.t,n.x,n.z+h,h,n.l+1,n),ilNode(n.t,n.x+h,n.z+h,h,n.l+1,n)]}
      let ok=true;for(const c of n.ch){c.used=ilT0;if(c.mesh===null){ok=false;ilQueue.push([d+n.l,c])}}
      if(ok){n.ch.forEach(go);return}
    }
    if(n.mesh){n.mesh.visible=true;const m=ilPick(n,d);if(n.mesh.material!==m)n.mesh.material=m}
  };
  for(const t of ilT.values())if(t.s===2){(function hide(n){if(n.mesh)n.mesh.visible=false;if(n.ch)n.ch.forEach(hide)})(t.root);go(t.root)}
  ilHrPump();ilQueue.sort((a,b)=>a[0]-b[0]);const t0=performance.now();let c=0;
  for(const[,n]of ilQueue){ilBuild(n);c++;if(performance.now()-t0>ms)break}
  if(ilT0%120===0)for(const t of ilT.values())if(t.s===2)(function prune(n){if(!n.ch)return;if(ilT0-n.ch[0].used>600&&!n.ch.some(c=>c.ch||c.own||c.hs===1)){for(const c of n.ch)if(c.mesh){ilGrp.remove(c.mesh);c.mesh.geometry.dispose()}n.ch=null}else n.ch.forEach(prune)})(t.root);
  // yollar: ana yollar bütün karoda, ara yollar yakında
  for(const t of ilT.values())if(t.s===2)for(const s of t.sub){const d=Math.hypot(s.x-cam.x,s.z-cam.z);for(let k=0;k<4;k++){
    const want2=s.p[k].length&&d<(k<2?ILS*1.4:k===2?(W.tel?2200:3500):(W.tel?1600:2600));
    if(want2&&!s.m[k]&&performance.now()-t0<ms+4){s.m[k]=ilRibbon(t,s.p[k],k);ilGrp.add(s.m[k])}
    if(s.m[k])s.m[k].visible=!!want2;
  }}
  return busy+ilQueue.length-c;
}
function ilMini(c,R){
  if(!IL)return;
  if(ilOvImg){const x0=IL.I0*ILS,z0=IL.J0*ILS,w=(IL.I1-IL.I0)*ILS,h=(IL.J1-IL.J0)*ILS,k=ilOvImg.width/w,sx=clamp((car.x-R-x0)*k,0,ilOvImg.width),sy=clamp((car.z-R-z0)*k,0,ilOvImg.height),sw=Math.min(2*R*k,ilOvImg.width-sx),sh=Math.min(2*R*k,ilOvImg.height-sy);if(sw>0&&sh>0)c.drawImage(ilOvImg,sx,sy,sw,sh,x0+sx/k,z0+sy/k,sw/k,sh/k)}
}
function ilMiniRoads(c,R){
  if(!IL)return;c.lineCap=c.lineJoin="round";
  for(const t of ilT.values())if(t.s===2&&Math.abs(t.x0+ILS/2-car.x)<R+ILS&&Math.abs(t.z0+ILS/2-car.z)<R+ILS)for(const s of t.sub)for(const[k,col,wd]of[[3,"#e2bf8a",4],[2,"#e8e4da",5],[1,"#e8e4da",6],[0,"#fff",9]]){
    if(!s.p[k].length)continue;c.strokeStyle=col;c.lineWidth=wd;c.beginPath();for(const l of s.p[k]){c.moveTo(l[0][0],l[0][2]);for(const q of l)c.lineTo(q[0],q[2])}c.stroke()}
  c.strokeStyle="#fff";c.lineWidth=9;c.beginPath();for(const[k,l]of IL.mini){if(k)continue;let near=false;for(let i=0;i<l.length;i+=8)if(Math.abs(l[i]-car.x)<R&&Math.abs(l[i+1]-car.z)<R){near=true;break}if(!near)continue;c.moveTo(l[0],l[1]);for(let i=2;i<l.length;i+=2)c.lineTo(l[i],l[i+1])}c.stroke();
}
function ilBekle(){ // il karosu gelince araba gerçek yüksekliğe oturur
  if(!car||!car.ilBekle)return;const t=ilTile(car.x,car.z);
  if(inRect(car.x,car.z)||t&&t.s===2){car.y=car.gy=physH(car.x,car.z,1e9);car.vx=car.vz=0;car.ilBekle=0;snapCam=true}
}
