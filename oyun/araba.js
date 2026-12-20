// Araç modelleri: eğrisel gövde, gerçek çamurluk boşlukları, cam ve iç döşeme, dişli lastik, yansımalı boya.
// z ileri, y yukarı, x yan. Gövde yarım çizilir, öbür yarısı aynalanır.
"use strict";
const BOYA=0xffffff; // tam beyaz köşeler aracın rengine boyanır
const M={boya:[.34,.12,1],plastik:[.62,0,0],krom:[.16,1,0],mat:[.9,0,0],lastik:[.86,0,0],jant:[.3,.85,.3],cam:[.05,.1,1],parlak:[.25,0,1],ahsap:[.85,0,0]};
const C_SY=0x141517,C_KR=0xd9dcde,C_GR=0x2a2c2f,C_IC=0x24221f;

class Kasa{
  constructor(q){this.q=q;this.t={}}
  b(ad){return this.t[ad]||(this.t[ad]={p:[],c:[],m:[]})}
  uc(ad,a,b,c,col,m,ayna){ // üçgen
    const B=this.b(ad);_rk.set(col);if(col===BOYA)_rk.setRGB(1,1,1);B.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);for(let i=0;i<3;i++){B.c.push(_rk.r,_rk.g,_rk.b);B.m.push(m[0],m[1],m[2])}
    if(ayna)this.uc(ad,[-a[0],a[1],a[2]],[-c[0],c[1],c[2]],[-b[0],b[1],b[2]],col,m,false);
  }
  dort(ad,a,b,c,d,col,m,ayna){this.uc(ad,a,b,c,col,m,ayna);this.uc(ad,a,c,d,col,m,ayna)}
  geo(g,col,m=M.plastik,ayna=false,ad="ana"){ // hazır geometri
    if(g.index)g=g.toNonIndexed();const a=g.attributes.position.array;for(let i=0;i<a.length;i+=9)this.uc(ad,[a[i],a[i+1],a[i+2]],[a[i+3],a[i+4],a[i+5]],[a[i+6],a[i+7],a[i+8]],col,m,ayna);
  }
  kutu(w,h,d,x,y,z,col,m=M.plastik,r=.02,ayna=false,ad="ana",rot=null){ // kenarları yuvarlatılmış kutu
    if(!this.q&&ad==="ana"&&Math.max(w*h,w*d,h*d)<.03)return; // uzak modelde küçük parçalar çizilmez
    r=Math.min(r,w/2.01,h/2.01,d/2.01);const n=this.q>1&&r>.004?3:1,g=new T3.BoxGeometry(w,h,d,n,n,n),a=g.attributes.position,H=[w/2,h/2,d/2];
    if(n===3)for(let i=0;i<a.count;i++){const p=[a.getX(i),a.getY(i),a.getZ(i)],e=[0,0,0];let L=0;for(let k=0;k<3;k++){const s=Math.sign(p[k]),dis=Math.abs(p[k])>H[k]*.9;p[k]=s*(H[k]-r);if(dis){e[k]=s;L++}}L=Math.sqrt(L)||1;a.setXYZ(i,p[0]+e[0]*r/L,p[1]+e[1]*r/L,p[2]+e[2]*r/L)}
    if(rot)g.rotateX(rot[0]),g.rotateY(rot[1]),g.rotateZ(rot[2]);g.translate(x,y,z);this.geo(g,col,m,ayna,ad);
  }
  boru(r0,r1,h,eks,x,y,z,col,m=M.plastik,ayna=false,n=20,ad="ana",acik=false){if(!this.q&&ad==="ana"&&Math.max(r0,r1)<.09)return;const g=new T3.CylinderGeometry(r1,r0,h,this.q>1?n:this.q?Math.max(8,n>>1):6,1,acik);if(eks==="x")g.rotateZ(-Math.PI/2);if(eks==="z")g.rotateX(Math.PI/2);g.translate(x,y,z);this.geo(g,col,m,ayna,ad)}
  halka(r,k,eks,x,y,z,col,m=M.krom,ayna=false){if(!this.q)return;const g=new T3.TorusGeometry(r,k,6,this.q>1?28:12);if(eks==="x")g.rotateY(Math.PI/2);if(eks==="y")g.rotateX(Math.PI/2);g.translate(x,y,z);this.geo(g,col,m,ayna)}
  yuzey(ad,S,f,ayna=true){ // kesitler arkadan öne, noktalar alttan üste ve ortaya
    for(let i=0;i+1<S.length;i++)for(let j=0;j+1<S[i].length;j++){const o=f(i,j);if(!o)continue;this.dort(ad,S[i][j],S[i][j+1],S[i+1][j+1],S[i+1][j],o[0],o[1],ayna)}
  }
  bitir(){ // yumuşatılmış normaller: 50 dereceden keskin kenarlar keskin kalır
    const R={};for(const ad in this.t){
      const{p,c,m}=this.t[ad],n=p.length/9,fa=new Float32Array(n*3),fu=new Float32Array(n*3),H=new Map,N=new Float32Array(p.length),key=i=>Math.round(p[i]*2e3)+"_"+Math.round(p[i+1]*2e3)+"_"+Math.round(p[i+2]*2e3),ks=[];
      for(let t=0;t<n;t++){const q=t*9,ux=p[q+3]-p[q],uy=p[q+4]-p[q+1],uz=p[q+5]-p[q+2],vx=p[q+6]-p[q],vy=p[q+7]-p[q+1],vz=p[q+8]-p[q+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,L=Math.hypot(x,y,z)||1e-9;fa.set([x,y,z],t*3);fu.set([x/L,y/L,z/L],t*3);for(let k=0;k<3;k++){const h=key(q+k*3);ks.push(h);let l=H.get(h);if(!l)H.set(h,l=[]);l.push(t)}}
      for(let t=0;t<n;t++)for(let k=0;k<3;k++){let x=0,y=0,z=0;const ax=fu[t*3],ay=fu[t*3+1],az=fu[t*3+2];for(const o of H.get(ks[t*3+k]))if(fu[o*3]*ax+fu[o*3+1]*ay+fu[o*3+2]*az>.64){x+=fa[o*3];y+=fa[o*3+1];z+=fa[o*3+2]}const L=Math.hypot(x,y,z)||1;N.set([x/L,y/L,z/L],t*9+k*3)}
      const g=new T3.BufferGeometry,F=(a,s)=>new T3.Float32BufferAttribute(a,s);g.setAttribute("position",F(p,3));g.setAttribute("normal",F(N,3));g.setAttribute("color",F(c,3));g.setAttribute("mr",new T3.Uint8BufferAttribute(m.map(v=>v*255|0),3,true));g.computeBoundingSphere();R[ad]=g;
    }return R;
  }
}
const _rk=new T3.Color;
const ara=(T,x)=>{if(x<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(x<=T[i][0])return lerp(T[i-1][1],T[i][1],(x-T[i-1][0])/(T[i][0]-T[i-1][0]||1));return T[T.length-1][1]};
function yuvarlak(P,r){ // köşeleri yuvarlatılmış çokgen
  const s=new T3.Shape,n=P.length;for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],la=Math.hypot(a[0]-b[0],a[1]-b[1]),lc=Math.hypot(c[0]-b[0],c[1]-b[1]),q=Math.min(r,la*.45,lc*.45),p0=[b[0]+(a[0]-b[0])/la*q,b[1]+(a[1]-b[1])/la*q],p1=[b[0]+(c[0]-b[0])/lc*q,b[1]+(c[1]-b[1])/lc*q];i?s.lineTo(p0[0],p0[1]):s.moveTo(p0[0],p0[1]);s.quadraticCurveTo(b[0],b[1],p1[0],p1[1])}s.closePath();return s;
}
const daralt=(P,d)=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[a,b]of P){x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b)}const cx=(x0+x1)/2,cy=(y0+y1)/2,kx=1-2*d/(x1-x0),ky=1-2*d/(y1-y0);return P.map(([a,b])=>[cx+(a-cx)*kx,cy+(b-cy)*ky])};

/* ---------- alt gövde ---------- */
function govde(K,o){
  const q=K.q,{zr,zf,hw,et,ust,yan,tek,ra,yc,rc=.12,rs=.06,rt=.05,ka=.02,ci=.03,ic=[9,9],bed}=o,ns=[2,4,9][q],nsh=[1,2,3][q],nt=[1,2,4][q],nc=[1,2,5][q],na=[3,5,11][q];
  const Z=[];for(let i=0;i<=nc;i++){const t=i/nc*Math.PI/2;Z.push(zr+rc*(1-Math.cos(t)),zf-rc*(1-Math.cos(t)))}
  for(const c of tek){for(let i=0;i<=na;i++){const t=i/na*Math.PI/2;Z.push(c-ra*Math.cos(t),c+ra*Math.cos(t))}Z.push(c-ra-.004,c+ra+.004,c-ra-.07,c+ra+.07)}
  for(let z=zr+rc;z<zf-rc;z+=[2,.4,.11][q])Z.push(z);for(const[z]of ust)if(z>zr+rc&&z<zf-rc)Z.push(z);if(bed)Z.push(bed[0],bed[0]-.004,bed[1],bed[1]+.004);Z.push(ic[0],ic[1]);
  const L=Z.filter(z=>z>=zr&&z<=zf).sort((a,b)=>a-b).filter((z,i,A)=>!i||z-A[i-1]>.0025);
  const uc=z=>{const d=Math.min(z-zr,zf-z);return d>=rc?0:1-Math.sqrt(Math.max(0,1-(1-d/rc)**2))};
  const X=(z,y)=>{let x=hw-uc(z)*rc-ara(yan,y);for(const c of tek){const d=Math.hypot(z-c,y-yc)-ra;if(d<.09&&y>yc-.12)x+=ci*(1-sst(.045,.09,d))}return x};
  const yt=z=>ara(ust,z)-uc(z)*rt,alt=z=>{let y=et;for(const c of tek){const d=Math.abs(z-c);if(d<ra)y=Math.max(y,yc+Math.sqrt(ra*ra-d*d))}return y};
  const egim=(z,y)=>{if(!o.egim)return z;const f=sst(zf-.35,zf,z),r=sst(zr+.35,zr,z);return z+f*ara(o.egim[0],y)-r*ara(o.egim[1],y)};
  const S=L.map(z=>{
    const y0=alt(z),y1=yt(z)-rs,P=[],xs=X(z,y1);for(let j=0;j<=ns;j++){const y=lerp(y0,Math.max(y0,y1),j/ns);P.push([X(z,y),y,egim(z,y)])}
    for(let j=1;j<=nsh;j++){const t=j/nsh*Math.PI/2;P.push([xs-rs*(1-Math.cos(t)),y1+rs*Math.sin(t),egim(z,y1)])}
    const B=bed&&z>=bed[0]&&z<=bed[1],xe=xs-rs;for(let j=0;j<=nt;j++){const u=1-j/nt,x=B?(j?(xe-.04)*(1-(j-1)/nt*1):xe-.035):xe*u;P.push([j===nt?0:x,B&&j?bed[2]:yt(z)+(B?0:ka*(1-u*u)),egim(z,y1)])}return P;
  });
  const nk=ns+nsh,kb=o.kaplama||0;
  K.yuzey("ana",S,(i,j)=>{const z=(L[i]+L[i+1])/2;if(bed&&z>bed[0]&&z<bed[1]&&j>=nk+1)return[0x1b1c1e,M.mat];if(j>=nk&&z>ic[0]&&z<ic[1])return[C_IC,M.mat];if(kb&&(S[i][j][1]+S[i][j+1][1])/2<kb)return[C_SY,M.plastik];return[BOYA,M.boya]});
  for(const[s,d]of[[S[0],0],[S[S.length-1],1]])for(let j=0;j+1<s.length;j++){const a=s[j],b=s[j+1],a0=[0,a[1],a[2]],b0=[0,b[1],b[2]],k=kb&&a[1]<kb?[C_SY,M.plastik]:[BOYA,M.boya];d?K.dort("ana",a,b,b0,a0,...k,true):K.dort("ana",a0,b0,b,a,...k,true)}
  // çamurluk içi ve taban
  const xi=hw-.46;for(let i=0;i+1<L.length;i++){const a=S[i][0],b=S[i+1][0],m=(L[i]+L[i+1])/2,W2=tek.some(c=>Math.abs(m-c)<ra);
    if(W2){K.dort("ana",a,b,[b[0]-.02,b[1],b[2]],[a[0]-.02,a[1],a[2]],BOYA,M.boya,true);K.dort("ana",[a[0]-.02,a[1],a[2]],[b[0]-.02,b[1],b[2]],[xi,b[1],b[2]],[xi,a[1],a[2]],0x08090a,M.mat,true);K.dort("ana",[xi,et,a[2]],[xi,a[1],a[2]],[xi,b[1],b[2]],[xi,et,b[2]],0x08090a,M.mat,true);K.dort("ana",[xi,et,b[2]],[0,et,b[2]],[0,et,a[2]],[xi,et,a[2]],0x08090a,M.mat,true)}
    else K.dort("ana",a,b,[0,b[1],b[2]],[0,a[1],a[2]],0x0b0c0d,M.mat,true)}
  return{X,yt,egim};
}
// gövde yanında derz, çıta ve kol
function cizgi(K,X,P,w,col,m=M.mat,e=.004){
  if(K.q<1)return;const Q=[];for(let i=0;i+1<P.length;i++){const[a,b]=P[i],[c,d]=P[i+1],n=K.q>1?Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/.12)):1;for(let k=0;k<n;k++)Q.push([lerp(a,c,k/n),lerp(b,d,k/n)])}Q.push(P[P.length-1]);
  const N=Q.map((_,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/L*w/2,(b[0]-a[0])/L*w/2]}),V=(i,k)=>{const z=Q[i][0]+N[i][0]*k,y=Q[i][1]+N[i][1]*k;return[X(z,y)+e,y,z]};
  for(let i=0;i+1<Q.length;i++){const A=V(i,-1),B=V(i+1,-1),C=V(i+1,1),D=V(i,1);(B[2]-A[2])*(D[1]-A[1])-(B[1]-A[1])*(D[2]-A[2])>0?K.dort("ana",A,D,C,B,col,m,true):K.dort("ana",A,B,C,D,col,m,true)}
}

/* ---------- kabin: direkler, camlar, tavan, iç döşeme ---------- */
function kabin(K,o){
  const q=K.q,{yb,yr,zf0,zf1,zr0,zr1,wb,wr,cam,bo=.05,ba=.03,rh=.05,rr=.14,tv=BOYA,pr=.05}=o,xs=y=>lerp(wb,wr,(y-yb)/(yr-yb)),cb=q>1?"cam":"ana",cm=q>1?[0x0a1014,M.cam]:[0x10181d,M.cam],seg=q>1?5:q?2:1;
  const ser=(sh,dx,col,m,ad="ana")=>{let g=new T3.ShapeGeometry(sh,seg);g=g.index?g.toNonIndexed():g;const a=g.attributes.position.array;for(let i=0;i<a.length;i+=9){const V=k=>[xs(a[i+k*3+1])+dx,a[i+k*3+1],a[i+k*3]];K.uc(ad,V(0),V(2),V(1),col,m,true)}};
  const D=yuvarlak([[zr0,yb],[zf0,yb],[zf1,yr],[zr1,yr]],.001);for(const c of cam)D.holes.push(yuvarlak(c,pr));ser(D,0,BOYA,M.boya);
  for(const c of cam){if(q>0){const h=yuvarlak(c,pr);h.holes.push(yuvarlak(daralt(c,.02),pr*.8));ser(h,-.003,C_SY,M.plastik)}ser(yuvarlak(q?daralt(c,.02):c,pr*.8),-.01,...cm,cb)}
  const on=(z0,z1,b,yon,gl=BOYA)=>{const U=[0,.2,.45,.68,.86,.895,.93,1],V=[0,.05,.085,.35,.65,.9,.935,1],P=V.map(v=>U.map(u=>{const w=lerp(wb,wr,v);return[w*u,lerp(yb,yr,v),lerp(z0,z1,v)+yon*b*(1-u*u)]}));
    for(let j=0;j<7;j++)for(let i=0;i<7;i++){const ce=i<5&&j>1&&j<5,si=i<6&&j>0&&j<6,a=P[j][i],b2=P[j][i+1],c=P[j+1][i+1],d=P[j+1][i],k=ce?cm:si?[0x0c0d0e,M.parlak]:[gl,M.boya],ad=ce?cb:"ana";yon>0?K.dort(ad,a,b2,c,d,...k,true):K.dort(ad,b2,a,d,c,...k,true)}};
  on(zf0,zf1,bo,1);on(zr0,zr1,ba,-1);
  // tavan
  const n=q>1?14:q?7:4,kn=(t)=>.5-.5*Math.cos(t*Math.PI),S=[];for(let i=0;i<=n;i++){const t=kn(i/n),z=lerp(zr1,zf1,t),P=[];for(let j=0;j<=n/2+1;j++){const u=Math.cos(j/(n/2+1)*Math.PI/2),x=wr*u,e=Math.min(1,(wr-x)/rr),f=Math.min(1,(zf1-z)/rr),r=Math.min(1,(z-zr1)/rr),h=v=>Math.sqrt(Math.max(0,1-(1-v)**2));P.push([x,yr+rh*h(e)*Math.min(h(f),h(r))+.015*(1-u*u)*Math.min(f,r),z+(bo*(1-u*u)*sst(.5,1,t))-(ba*(1-u*u)*sst(.5,0,t))])}S.push(P)}
  K.yuzey("ana",S,()=>[tv,M.boya]);
  // tavan astarı, koltuk, torpido, direksiyon
  if(q>1){
    for(const s of K.b("ana")&&[1])for(let i=0;i<n;i++)for(let j=0;j+1<S[0].length;j++){const v=p=>[p[0]*.97,p[1]-.03,p[2]];K.dort("ana",v(S[i][j]),v(S[i+1][j]),v(S[i+1][j+1]),v(S[i][j+1]),0x3a3835,M.mat,true)}
    const kd=Math.min(0,yr-yb-.665),kz=o.koltuk||[];for(const[z,w]of kz){K.kutu(w,.5,.13,o.kx||.36,yb+.14+kd,z,0x34302c,M.mat,.05,true,"ana",[-.2,0,0]);if(z>zr1+.35)K.kutu(w*.5,.15,.09,o.kx||.36,yb+.47+kd,z-.07,0x34302c,M.mat,.04,true)}
    K.kutu(wb*1.8,.14,.34,0,yb+.0,zf0-.24,0x1d1c1b,M.mat,.04);
    {const g=new T3.TorusGeometry(.17,.014,6,22);g.rotateX(-.5);g.translate(o.kx||.36,yb+.12+kd*.5,zf0-.5);K.geo(g,C_SY,M.plastik)}
    if(o.surucu){const x=o.kx||.36,z=o.surucu;K.kutu(.4,.46,.22,x,yb+.1+kd,z,0x39506b,M.mat,.09,false,"surucu");const g=new T3.SphereGeometry(.105,14,10);g.scale(.9,1.15,1);g.translate(x,yb+.48+kd,z+.04);K.geo(g,0xb98a6c,M.mat,false,"surucu");const h=new T3.SphereGeometry(.115,14,8,0,6.3,0,1.6);h.translate(x,yb+.505+kd,z+.015);K.geo(h,0x231a14,M.mat,false,"surucu");for(const s of[-1,1])K.kutu(.09,.09,.42,x+s*.19,yb+.12+kd*.8,z+.24,0x39506b,M.mat,.04,false,"surucu",[.1,s*.1,0])}
  }
  // silecekler
  if(q>1)for(const x of[-.12,.38])K.kutu(.5,.014,.016,x,yb+.07,zf0+bo-.02,C_SY,M.plastik,.004,false,"ana",[-.4,0,.07]);
  return{xs};
}
const ayna=(K,x,y,z,w=.16,h=.12,col=BOYA)=>{if(K.q<1)return;K.kutu(w,h,.1,x+w/2+.05,y,z,col,col===BOYA?M.boya:M.plastik,.035,true);K.kutu(w*.84,h*.8,.012,x+w/2+.05,y,z-.052,0x8fa0aa,M.krom,.004,true);K.kutu(.09,.035,.05,x+.03,y-.04,z,C_SY,M.plastik,.01,true)};
const kol=(K,X,z,y,col=C_KR,m=M.krom)=>{if(K.q<1)return;const x=X(z,y);K.kutu(.03,.026,.16,x+.022,y,z,col,m,.01,true);K.kutu(.006,.05,.12,x+.003,y-.004,z,0x0c0d0e,M.mat,.002,true)};
const ampul=(K,x,y,z,r)=>{K.boru(r*1.5,r*1.6,.012,"z",x,y,z-.004,0x6f787e,M.krom,true,20);K.boru(r,r,.014,"z",x,y,z+.003,0xffffff,M.parlak,true,16,"far")};
const far=(K,x,y,z,r)=>{ // yuvarlak far: krom çerçeve, parlak çukur, ampul
  K.boru(r*1.02,r*1.12,.05,"z",x,y,z-.005,C_KR,M.krom,true,28);K.boru(r*.96,r*.96,.012,"z",x,y,z+.024,0x9aa4aa,M.krom,true,28);K.boru(r*.36,r*.36,.012,"z",x,y,z+.032,0xffffff,M.parlak,true,20,"far");if(K.q>1)K.halka(r*.8,.007,"z",x,y,z+.032,0xf4f6f8,M.krom,true)};

/* ---------- tekerlek ---------- */
const TEK={}; // [tür][ayrıntı] → sağ ve sol
function tekerGeo(t,q,arka){
  const ad=t+"/"+q+(arka?"a":"");if(TEK[ad])return TEK[ad];const C=CARS[t],r=C.r,tw=C.tw,K=new Kasa(q),n=[10,22,72][q],rj=r*C.jr,o=tw/2;
  // lastik: yanak, omuz, dişli sırt
  const pr=[[-o*.82,rj],[-o*.98,rj+(r-rj)*.35],[-o,rj+(r-rj)*.62],[-o*.9,r*.975],[-o*.74,r*.995],[-o*.3,r],[-o*.26,r*.972],[o*.26,r*.972],[o*.3,r],[o*.74,r*.995],[o*.9,r*.975],[o,rj+(r-rj)*.62],[o*.98,rj+(r-rj)*.35],[o*.82,rj]],PR=q>1?pr:[pr[0],pr[2],pr[4],pr[9],pr[11],pr[13]],dis=(C.dis||.018)*.45;
  const N=(i,j)=>{const[x,R]=PR[j],a=i/n*6.28319,k=q>1&&j>2&&j<11?(i%3===(j>6?1:0)?dis*(j===3||j===10?1.5:1):0):0;return[x,Math.cos(a)*(R-r*k),Math.sin(a)*(R-r*k)]};
  for(let i=0;i<n;i++)for(let j=0;j+1<PR.length;j++)K.dort("ana",N(i,j),N(i+1,j),N(i+1,j+1),N(i,j+1),q>1&&(j===5||j===6||j===7||j>2&&j<10&&i%3===(j>6?1:0))?0x09090a:0x1d1e1f,M.lastik);
  // jant kasnağı
  const R2=(x,R,x2,S,col,m,k=n)=>{for(let i=0;i<k;i++){const a=i/k*6.28319,b=(i+1)/k*6.28319,P=(X2,r2,t2)=>[X2,Math.cos(t2)*r2,Math.sin(t2)*r2];K.dort("ana",P(x2,S,a),P(x2,S,b),P(x,R,b),P(x,R,a),col,m)}},jc=C.jc||0xc4c8ca,xo=o*.8;
  R2(xo*.9,rj*.93,xo*1.02,rj*1.02,C.jk||jc,M.jant);R2(xo*.1,rj*.9,xo*.9,rj*.93,0x77797b,M.jant);
  const s=C.js,dx=xo*(C.jd??.78);
  if(s==="cift"||s==="alti"){ // döküm jant
    R2(xo*.1,.001,xo*.1,rj*.9,0x101112,M.mat);if(q>1){R2(xo*.16,rj*.3,xo*.16,rj*.74,0x8c8f91,M.krom)}
    const T=(a,b,c,d,e,f2)=>K.dort("ana",d,c,b,a,e,f2),ns=s==="cift"?10:6,w0=s==="cift"?.036:.085,w1=s==="cift"?.03:.11;
    for(let i=0;i<ns;i++)for(const k of s==="cift"?[-.085,.085]:[0]){const a=i/ns*6.28319,f=(R,u,x)=>{const b=a+k*(R/rj)+u/R*r;return[x,Math.cos(b)*R,Math.sin(b)*R]},r0=rj*.2,r1=rj*.95,xa=dx*.82,xb=dx*1.04,h=.035;
      const A=f(r0,-w0/2,xa),B=f(r0,w0/2,xa),D=f(r1,w1/2,xb),E=f(r1,-w1/2,xb),dn=p=>[p[0]-h,p[1],p[2]];
      if(s==="cift"){const F=f(rj*.66,-w1/2,lerp(xa,xb,.6)),G=f(rj*.66,w1/2,lerp(xa,xb,.6));T(A,B,G,F,jc,M.jant);T(F,G,D,E,C.ju||jc,M.krom)}else T(A,B,D,E,jc,M.jant);
      T(B,dn(B),dn(D),D,jc,M.jant);T(dn(A),A,E,dn(E),jc,M.jant)}
    K.boru(rj*.24,rj*.2,.05,"x",dx*.8,0,0,jc,M.jant,false,20);K.boru(rj*.12,rj*.11,.02,"x",dx*.8+.03,0,0,C_KR,M.krom,false,16);
  }else{ // sac jant: çanak, delikler, göbek
    const g=(x,R,x2,S,c=jc,m=M.jant)=>R2(x,R,x2,S,c,m);const d=C.ice||0;
    g(xo*.55-d,rj*.62,xo*.9,rj*.93);g(xo*.78-d,rj*.5,xo*.55-d,rj*.62);g(xo*.78-d,rj*.24,xo*.78-d,rj*.5);
    if(q>0)for(let i=0;i<(C.delik||8);i++){const a=i/(C.delik||8)*6.28319,G2=new T3.CylinderGeometry(rj*.085,rj*.085,.012,q>1?12:6);G2.rotateZ(-Math.PI/2);G2.rotateY(0);G2.translate(xo*.74-d,Math.cos(a)*rj*.72,Math.sin(a)*rj*.72);G2.translate(.012,0,0);K.geo(G2,0x070808,M.mat)}
    K.boru(rj*.25,rj*.2,.03+d*.6,"x",xo*.78-d+.015+d*.3,0,0,C.gk||C_KR,C.gk?M.parlak:M.krom,false,18);
    if(q>1)for(let i=0;i<(C.bij||5);i++){const a=(i+.5)/(C.bij||5)*6.28319;K.boru(.012,.011,.022,"x",xo*.78-d+.01,Math.cos(a)*rj*.37,Math.sin(a)*rj*.37,0x9a9ea0,M.krom,false,6)}
    R2(xo*.1-d,.001,xo*.1-d,rj*.9,0x101112,M.mat);
  }
  const g=K.bitir().ana,m=g.clone();for(const k of["position","normal"]){const a=m.attributes[k].array;for(let i=0;i<a.length;i+=3)a[i]*=-1}
  for(const k of["position","normal","color","mr"]){const a=m.attributes[k].array;for(let i=0;i<a.length;i+=9)for(let j=0;j<3;j++){const v=a[i+3+j];a[i+3+j]=a[i+6+j];a[i+6+j]=v}}
  return TEK[ad]=[g,m];
}

/* ---------- modeller ---------- */
const MODEL=[
  function sedan(K){
    const G=govde(K,{zr:-2.04,zf:2.02,hw:.815,et:.24,ust:[[-2.04,.885],[-1.98,.9],[-1.4,.925],[.9,.925],[1.6,.885],[1.95,.835],[2.02,.82]],yan:[[.24,.07],[.4,.02],[.6,0],[.72,.012],[.95,.05]],tek:[1.25,-1.25],ra:.365,yc:.31,rc:.09,rs:.045,rt:.035,ci:.012,ic:[-1.3,.78],egim:[[[.3,-.03],[.6,.02],[.82,-.03]],[[.3,-.04],[.6,.01],[.9,-.02]]]}),X=G.X;
    kabin(K,{yb:.915,yr:1.345,zf0:.93,zf1:.3,zr0:-1.52,zr1:-1.02,wb:.765,wr:.615,bo:.06,ba:.04,rh:.05,koltuk:[[-.25,.46],[-1.05,.6]],surucu:-.12,cam:[[[-.24,.965],[.75,.965],[.245,1.31],[-.24,1.31]],[[-1.16,.965],[-.32,.965],[-.32,1.31],[-.96,1.31]],[[-1.36,.965],[-1.22,.965],[-1.03,1.29],[-1.06,1.29]]]});
    for(const l of[[[.8,.3],[.84,.6],[.83,.9]],[[-.28,.26],[-.28,.9]],[[-.86,.5],[-1.0,.72],[-1.18,.9]],[[.8,.27],[-.82,.27]]])cizgi(K,X,l,.007,0x050505);
    cizgi(K,X,[[1.88,.6],[-1.9,.6]],.045,C_SY,M.plastik,.012);cizgi(K,X,[[1.88,.6],[-1.9,.6]],.01,C_KR,M.krom,.016);
    kol(K,X,-.12,.79);kol(K,X,-.95,.79);ayna(K,.72,1.0,.66,.15,.11,C_SY);
    // ön yüz
    K.kutu(1.46,.2,.05,0,.69,2.02,0x0e0f10,M.plastik,.015);for(let i=0;i<4;i++)K.kutu(.84,.012,.02,0,.622+i*.045,2.05,i%3?0x3a3d40:C_KR,M.krom,.004);
    for(const x of[.57]){K.kutu(.31,.165,.04,x,.69,2.035,C_KR,M.krom,.02,true);K.kutu(.285,.14,.02,x,.69,2.052,0xaab4ba,M.krom,.015,true);ampul(K,x-.02,.69,2.062,.038);for(let i=0;i<5&&K.q>1;i++)K.kutu(.004,.13,.006,x-.1+i*.05,.69,2.066,0xe8eef2,M.krom,.001,true)}
    K.kutu(.07,.14,.1,.765,.69,1.985,0xe8791a,M.parlak,.02,true);K.kutu(.07,.07,.016,0,.71,2.062,C_KR,M.krom,.02);
    K.kutu(1.68,.15,.17,0,.46,2.04,C_SY,M.plastik,.045);K.kutu(.14,.14,.5,.79,.46,1.78,C_SY,M.plastik,.04,true);K.kutu(1.5,.02,.02,0,.5,2.128,C_KR,M.krom,.006);K.kutu(1.3,.12,.06,0,.31,1.98,0x0b0c0d,M.mat,.02);
    // arka
    K.kutu(1.68,.15,.17,0,.48,-2.06,C_SY,M.plastik,.045);K.kutu(.14,.14,.42,.79,.48,-1.84,C_SY,M.plastik,.04,true);
    K.kutu(.4,.18,.04,.56,.72,-2.055,C_SY,M.plastik,.015,true);K.kutu(.2,.15,.03,.64,.72,-2.07,0xffffff,M.parlak,.012,true,"stop");K.kutu(.08,.15,.03,.49,.72,-2.07,0xe8791a,M.parlak,.01,true);K.kutu(.06,.15,.03,.41,.72,-2.07,0xe6e8e8,M.parlak,.01,true);
    K.kutu(.62,.15,.03,0,.71,-2.052,0x1a1b1d,M.plastik,.01);K.kutu(.1,.03,.03,0,.83,-2.06,C_KR,M.krom,.01);K.boru(.022,.022,.16,"z",-.5,.27,-2.1,0x8a8d90,M.krom,false,12);
    if(K.q>1){K.dort("ana",[.7,.934,.86],[0,.944,.9],[0,.944,.894],[.7,.934,.854],0x050505,M.mat,true);for(const z of[-.92,-.35,.16])K.kutu(1.16,.02,.03,0,1.475,z,0x8f9496,M.krom,.008);for(const x of[-.52,.52])K.kutu(.03,.03,1.3,x,1.47,-.38,0x8f9496,M.krom,.01);for(const z of[-.9,.12])K.kutu(.03,.09,.05,.55,1.42,z,C_SY,M.plastik,.008,true);K.boru(.004,.002,.5,"y",-.6,1.6,.2,C_SY)}
    else if(K.q)K.kutu(1.1,.02,1.2,0,1.47,-.38,0x55585a);
  },
  function pikap(K){
    const G=govde(K,{zr:-2.42,zf:2.4,hw:.905,et:.44,ust:[[-2.42,1.13],[.98,1.14],[1.5,1.12],[2.2,1.05],[2.4,1.0]],yan:[[.44,.06],[.6,.01],[.85,0],[1.0,.01],[1.16,.035]],tek:[1.5,-1.5],ra:.475,yc:.41,rc:.13,rs:.06,rt:.06,ci:.045,kaplama:.5,ic:[-.78,.88],bed:[-2.34,-.98,.74],egim:[[[.5,-.04],[.8,.02],[1.05,-.05]],[[.5,0],[1.1,0]]]}),X=G.X;
    kabin(K,{yb:1.125,yr:1.63,zf0:1.08,zf1:.44,zr0:-.93,zr1:-.82,wb:.84,wr:.69,bo:.07,ba:.02,rh:.06,koltuk:[[-.02,.5],[-.66,.6]],kx:.39,surucu:.1,cam:[[[.0,1.185],[.88,1.185],[.38,1.585],[.0,1.585]],[[-.78,1.185],[-.1,1.185],[-.1,1.585],[-.72,1.585]]]});
    for(const l of[[[1.0,.6],[1.0,1.1]],[[-.05,.46],[-.05,1.1]],[[-.9,.5],[-.95,1.1]],[[-.95,1.1],[-.95,.48]]])cizgi(K,X,l,.008,0x050505);
    cizgi(K,X,[[1.0,.8],[-.98,.8]],.06,C_SY,M.plastik,.014);kol(K,X,.12,.98);kol(K,X,-.75,.98);ayna(K,.8,1.24,.82,.19,.17,C_SY);
    // çamurluk kaplamaları
    for(const c of[1.5,-1.5]){const P=[];for(let i=0;i<=(K.q>1?16:6);i++){const a=-.12+i/(K.q>1?16:6)*(Math.PI+.24);P.push([c+Math.cos(a)*.505,.41+Math.sin(a)*.505])}cizgi(K,X,P,.065,C_SY,M.plastik,.022)}
    K.kutu(1.1,.26,.06,0,.9,2.4,0x0d0e0f,M.plastik,.03);for(let i=0;i<3;i++)K.kutu(1.04,.028,.03,0,.82+i*.08,2.435,C_KR,M.krom,.01);K.kutu(.12,.09,.03,0,.9,2.455,C_KR,M.krom,.03);
    K.kutu(.3,.22,.07,.7,.91,2.365,C_KR,M.krom,.04,true);K.kutu(.26,.18,.03,.7,.91,2.402,0xaab4ba,M.krom,.03,true);ampul(K,.7,.91,2.417,.046);K.kutu(.05,.18,.12,.86,.9,2.3,0xe8791a,M.parlak,.02,true);
    K.kutu(1.86,.24,.22,0,.61,2.4,C_SY,M.plastik,.06);K.kutu(.9,.1,.03,0,.6,2.51,0x060707,M.mat,.01);K.boru(.055,.055,.02,"z",.66,.61,2.515,0xdfe6ea,M.krom,true,16);K.kutu(1.2,.05,.3,0,.48,2.32,0x8e9294,M.jant,.02,false,"ana",[.3,0,0]);
    K.kutu(1.8,.16,.2,0,.62,-2.46,0x8b8f92,M.krom,.04);K.kutu(.13,.36,.06,.8,.94,-2.4,0xffffff,M.parlak,.02,true,"stop");K.kutu(.13,.09,.065,.8,.8,-2.4,0xe6e8e8,M.parlak,.02,true);K.kutu(.2,.05,.03,0,1.02,-2.43,C_SY,M.plastik,.01);
    cizgi(K,X,[[-2.36,1.06],[-1.0,1.06]],.02,C_SY,M.plastik);K.kutu(.14,.045,1.9,.93,.45,.02,0x8e9294,M.jant,.02,true);
    for(const x of[.66])K.boru(.034,.034,.62,"y",x,1.42,-1.04,0x1a1b1d,M.parlak,true,12);K.boru(.034,.034,1.34,"x",0,1.72,-1.04,0x1a1b1d,M.parlak,false,12);if(K.q){K.kutu(.42,.2,.6,.34,.86,-1.75,0x9c8658,M.mat,.08);K.kutu(.5,.18,.4,-.36,.84,-1.5,0x7b7f5a,M.mat,.08,false,"ana",[0,.3,0]);K.kutu(.34,.26,.34,-.4,.88,-2.05,0x8a5a34,M.ahsap,.01)}
    for(const z of[1.02,-2.0])K.kutu(.2,.26,.015,.82,.4,z,0x0c0d0e,M.mat,.004,true);
  },
  function dolmus(K){
    const G=govde(K,{zr:-2.38,zf:2.38,hw:.925,et:.3,ust:[[-2.38,1.24],[1.86,1.24],[2.1,1.12],[2.38,.96]],yan:[[.3,.05],[.5,.01],[.8,0],[1.24,.02]],tek:[1.4,-1.4],ra:.41,yc:.35,rc:.17,rs:.02,rt:.02,ci:.018,ic:[-2.2,1.78],egim:[[[.4,-.02],[.7,.02],[1.2,-.1]],[[.3,0],[1.2,0]]]}),X=G.X;
    kabin(K,{yb:1.235,yr:2.02,zf0:1.96,zf1:1.3,zr0:-2.36,zr1:-2.26,wb:.9,wr:.8,bo:.1,ba:.04,rh:.11,rr:.22,pr:.06,kx:.42,koltuk:[[.75,.5],[-.1,.7],[-.9,.7],[-1.7,.7]],surucu:.9,cam:[[[.92,1.3],[1.76,1.3],[1.3,1.86],[.92,1.86]],[[-.04,1.3],[.8,1.3],[.8,1.86],[-.04,1.86]],[[-1.02,1.3],[-.14,1.3],[-.14,1.86],[-1.02,1.86]],[[-2.06,1.3],[-1.12,1.3],[-1.12,1.86],[-2.02,1.86]]]});
    for(const l of[[[.86,.34],[.86,1.22]],[[1.82,.8],[1.84,1.2]],[[-.09,.34],[-.09,1.22]],[[.8,1.16],[-2.0,1.16]]])cizgi(K,X,l,.008,0x050505);
    cizgi(K,X,[[2.1,.9],[-2.2,.9]],.1,0xa8341f,M.boya,.005);cizgi(K,X,[[1.9,.82],[-2.2,.82]],.025,0x1d3a6e,M.boya,.005);cizgi(K,X,[[.95,.56],[-.95,.56]],.07,C_SY,M.plastik,.014);
    kol(K,X,1.0,1.06,C_SY,M.plastik);kol(K,X,.06,1.06,C_SY,M.plastik);ayna(K,.9,1.5,1.72,.16,.26,C_SY);
    K.kutu(1.2,.15,.05,0,.84,2.38,0x0e0f10,M.plastik,.02);for(let i=0;i<3;i++)K.kutu(1.1,.014,.02,0,.8+i*.04,2.41,0x55585a,M.krom,.004);K.boru(.06,.06,.02,"z",0,.98,2.39,C_KR,M.krom,false,20);
    K.kutu(.27,.21,.1,.71,.86,2.33,C_KR,M.krom,.04,true);K.kutu(.24,.17,.02,.71,.86,2.385,0xaab4ba,M.krom,.02,true);ampul(K,.71,.86,2.396,.046);K.kutu(.06,.17,.12,.87,.86,2.28,0xe8791a,M.parlak,.02,true);
    K.kutu(1.86,.24,.2,0,.5,2.36,C_SY,M.plastik,.06);K.kutu(.9,.08,.03,0,.5,2.465,0x060707,M.mat,.01);K.kutu(1.84,.2,.18,0,.48,-2.4,C_SY,M.plastik,.05);
    K.kutu(.12,.5,.05,.85,.95,-2.385,0xffffff,M.parlak,.02,true,"stop");K.kutu(.12,.1,.055,.85,1.26,-2.385,0xe8791a,M.parlak,.02,true);K.kutu(.01,1.5,.01,0,1.2,-2.405,0x050505,M.mat,.001);K.kutu(.16,.04,.03,.12,1.06,-2.41,C_SY,M.plastik,.01);
    if(K.q){for(const z of[-1.7,-.9,-.1,.7])K.kutu(1.44,.03,.04,0,2.22,z,0x8f9496,M.krom,.01);for(const x of[-.7,.7]){K.kutu(.035,.035,2.9,x,2.26,-.5,0x8f9496,M.krom,.012);K.kutu(.03,.14,2.9,x,2.2,-.5,0x8f9496,M.krom,.01)}K.kutu(.8,.26,.9,-.1,2.38,-1.2,0x6e4a2e,M.mat,.07);K.kutu(.62,.3,.6,.2,2.4,-.25,0x35507a,M.mat,.1);K.kutu(.4,.22,.5,-.4,2.36,-.2,0x8c2f28,M.mat,.07)}
  },
  function as250(K){
    const R=rng(4),dk=0x7c7d7e,AM=0xff9a1c,q=K.q;
    K.kutu(.9,.22,6.9,0,.74,-.1,C_SY,M.mat,.02);
    // burun ve kaput
    const G=govde(K,{zr:1.5,zf:3.42,hw:.83,et:.95,ust:[[1.5,1.86],[2.4,1.78],[3.2,1.68],[3.42,1.6]],yan:[[.95,.03],[1.3,0],[1.6,.02],[1.9,.06]],tek:[],ra:.1,yc:.5,rc:.16,rs:.16,rt:.1,ka:.05,ci:0,egim:[[[.9,0],[1.3,.04],[1.7,-.06]],[[0,0],[1,0]]]});
    cizgi(K,G.X,[[3.2,1.5],[1.6,1.6]],.012,0x050505);for(let i=0;i<5;i++)cizgi(K,G.X,[[2.1+i*.16,1.18],[2.1+i*.16,1.42]],.03,0x0c0d0e);
    // ön çamurluklar: tekerleğin üstünü saran sac
    {const n=q>1?18:q?8:5,S=[],r0=.64,w=[.0,.06,.2,.36,.42],h=[-.09,-.02,.02,.02,-.02];for(let i=0;i<=n;i++){const a=lerp(Math.PI*1.04,-.12,i/n),P=[];for(let j=4;j>=0;j--){const r=r0+h[j];P.push([.72+w[j],.52+Math.sin(a)*r,2.1+Math.cos(a)*r])}P.reverse();S.push(P)}
      for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=S[i][j],b=S[i][j+1],c=S[i+1][j+1],d=S[i+1][j],v=p=>[p[0],p[1]-.015,p[2]];K.dort("ana",a,d,c,b,BOYA,M.boya,true);K.dort("ana",v(a),v(b),v(c),v(d),0x0b0c0d,M.mat,true)}}
    K.kutu(.36,.1,.7,.96,.6,3.0,BOYA,M.boya,.04,true);K.kutu(.42,.06,.9,.97,.6,.95,0x8e9294,M.jant,.02,true);
    // kabin
    K.kutu(2.1,1.06,1.46,0,1.36,.82,BOYA,M.boya,.09);
    kabin(K,{yb:1.87,yr:2.5,zf0:1.52,zf1:1.26,zr0:.1,zr1:.14,wb:1.03,wr:.95,bo:.05,ba:.01,rh:.12,rr:.2,pr:.07,kx:.48,koltuk:[[.35,.7]],surucu:.5,cam:[[[.3,1.94],[1.36,1.94],[1.14,2.43],[.3,2.43]]]});
    K.kutu(2.02,.03,.22,0,2.5,1.42,BOYA,M.boya,.01,false,"ana",[.12,0,0]);
    if(q){for(const z of[.2,1.42])for(const y of[1.0,1.4,1.8])K.kutu(.006,.36,.008,1.052,y,z,0x050505,M.mat,.001,true);K.kutu(.03,.03,.17,1.07,1.66,.42,C_KR,M.krom,.01,true);K.kutu(.22,.34,.05,1.22,2.1,1.5,C_SY,M.plastik,.03,true);K.kutu(.2,.02,.02,1.1,2.2,1.46,C_SY,M.plastik,.005,true)}
    // ızgara, farlar, tampon
    K.kutu(1.1,.52,.06,0,1.3,3.43,0x0b0c0d,M.plastik,.04);for(let i=0;i<5;i++)K.kutu(1.04,.035,.04,0,1.12+i*.09,3.47,C_KR,M.krom,.012);K.kutu(.2,.1,.03,0,1.3,3.5,0xa8201a,M.parlak,.02);
    far(K,.86,1.16,3.2,.13);if(q)K.boru(.15,.1,.26,"z",.86,1.16,3.06,BOYA,M.boya,true,22);K.kutu(.14,.08,.05,.95,1.36,3.1,AM,M.parlak,.02,true);
    K.kutu(2.3,.28,.2,0,.68,3.52,BOYA,M.boya,.05);K.kutu(.06,.2,.2,.45,.68,3.64,0x1a1b1d,M.plastik,.02,true);for(const x of[.82,.62])K.kutu(.11,.06,.07,x,2.63,1.24,AM,M.parlak,.02,true);K.kutu(.98,.19,.03,0,2.72,1.2,BOYA,M.boya,.015);
    // kasa
    K.kutu(2.3,.12,4.3,0,1.13,-1.45,0x5a4632,M.ahsap,.01);for(let z=-3.3;z<.6;z+=.65)K.kutu(2.1,.1,.08,0,1.02,z,C_SY,M.mat,.01);
    for(const y of[1.32,1.56,1.8])K.kutu(.06,.215,4.3,1.11,y,-1.45,BOYA,M.boya,.012,true);for(let i=0;i<6;i++)K.kutu(.06,.88,.09,1.17,1.55,-3.5+i*.82,dk,M.jant,.012,true);
    for(const z of[-3.6,.68])for(const y of[1.32,1.56,1.8])K.kutu(2.28,.215,.06,0,y,z,BOYA,M.boya,.012);K.kutu(2.2,.05,.05,0,2.44,.68,BOYA,M.boya,.015);for(const x of[.35,1.05])K.kutu(.05,.6,.05,x,2.16,.68,BOYA,M.boya,.015,true);
    const nk=[18,50,120][q];for(let i=0;i<nk;i++){const h=R(),r=.04+R()*.045,L=2+R()*1.5,g=new T3.CylinderGeometry(r*.85,r,L,q>1?9:5,1,true),cx=(R()-.5)*1.9*(1-h*.55),cy=1.26+h*1.35,cz=-1.45+(R()-.5)*1.1,rx=Math.PI/2+(R()-.5)*.2,ry=(R()-.5)*.28,mt=new T3.Matrix4().makeRotationFromEuler(new T3.Euler(rx,ry,0,"YXZ")).setPosition(cx,cy,cz);g.applyMatrix4(mt);K.geo(g,[0x5d4835,0x6f5840,0x4c3a2b,0x7d664b][i&3],M.ahsap);if(q)for(const s of[1,-1]){const e=new T3.CircleGeometry(r*(s>0?.85:1),q>1?9:5);e.rotateX(s>0?-Math.PI/2:Math.PI/2);e.translate(0,s*L/2,0);e.applyMatrix4(mt);K.geo(e,[0xc9a878,0xb8935f,0xd3b88c][i%3],M.ahsap)}}
    for(const z of[-3,-1.6,-.2])K.boru(.04,.035,1.4,"y",1.03,2.2,z,0x7d6346,M.ahsap,true,8);
    K.kutu(.5,.45,.95,-.95,.77,-.5,0x9a9ea0,M.jant,.07);if(q>1)for(const z of[-.75,-.25])K.kutu(.52,.47,.03,-.95,.77,z,C_SY,M.plastik,.07);K.boru(.16,.16,.8,"z",.95,.78,-.5,C_SY,M.parlak,false,18);
    K.kutu(2.2,.16,.12,0,.66,-3.58,C_SY,M.plastik,.02);K.kutu(.2,.13,.05,.92,.84,-3.63,0xffffff,M.parlak,.02,true,"stop");K.kutu(.1,.13,.05,.76,.84,-3.63,AM,M.parlak,.02,true);for(const z of[-2.75])K.kutu(.5,.5,.02,.88,.55,z,0x0b0c0d,M.mat,.004,true);
    K.boru(.17,.17,1.7,"x",0,.5,-2.1,0x17181a,M.mat,false,12);const g=new T3.SphereGeometry(.26,14,10);g.translate(0,.5,-2.1);K.geo(g,0x17181a,M.mat);
  },
  function cip(K){ // fotoğraftaki köşeli siyah arazi aracı
    const q=K.q,G=govde(K,{zr:-2.2,zf:2.12,hw:.885,et:.5,ust:[[-2.2,1.25],[1.02,1.25],[1.1,1.235],[2.06,1.19],[2.12,1.17]],yan:[[.5,.03],[.62,.004],[.9,0],[1.25,.012]],tek:[1.42,-1.44],ra:.485,yc:.42,rc:.07,rs:.035,rt:.03,ka:.012,ci:.0,ic:[-2.08,.95]}),X=G.X;
    kabin(K,{yb:1.245,yr:1.865,zf0:1.06,zf1:.76,zr0:-2.18,zr1:-2.13,wb:.865,wr:.785,bo:.045,ba:.012,rh:.05,rr:.1,pr:.055,kx:.4,koltuk:[[.1,.52],[-.85,.6]],surucu:.22,cam:[[[.1,1.3],[.9,1.3],[.68,1.8],[.1,1.8]],[[-.86,1.3],[-.04,1.3],[-.04,1.8],[-.86,1.8]],[[-1.98,1.3],[-1.06,1.3],[-1.06,1.8],[-1.95,1.8]]]});
    // kaput: ortası hafif yüksek, yanlarda derz
    if(q){const S=[];for(const[z,y]of[[1.06,1.262],[1.3,1.262],[1.75,1.243],[2.0,1.226],[2.08,1.205]])S.push([[.69,y-.02,z],[.665,y,z],[.6,y+.016,z],[.3,y+.026,z],[0,y+.03,z]]);K.yuzey("ana",S,()=>[BOYA,M.boya]);K.dort("ana",[.708,1.256,1.08],[.69,1.256,1.08],[.69,1.196,2.07],[.708,1.196,2.07],0x050505,M.mat,true);const e=S[4];for(let j=0;j<4;j++)K.dort("ana",e[j],e[j+1],[e[j+1][0],1.15,2.11],[e[j][0],1.15,2.11],BOYA,M.boya,true)}
    // geniş çamurluklar
    for(const c of[1.42,-1.44]){const n=q>1?20:q?9:5,S=[];for(let i=0;i<=n;i++){const a=lerp(Math.PI+.1,-.1,i/n),f=(r,x)=>[x,.42+Math.sin(a)*r,c+Math.cos(a)*r];S.push([f(.45,.86),f(.452,.955),f(.47,.968),f(.54,.95),f(.575,.882)])}for(let i=0;i<n;i++)for(let j=0;j<4;j++)K.dort("ana",S[i][j+1],S[i+1][j+1],S[i+1][j],S[i][j],BOYA,M.boya,true)}
    // derzler, menteşeler, yan çıta
    for(const l of[[[.98,.56],[1.0,1.23]],[[.03,.56],[.03,1.23]],[[-.84,.8],[-.96,1.23]],[[-.96,.9],[-.96,1.23]],[[.9,.55],[-.8,.55]]])cizgi(K,X,l,.01,0x030303);
    cizgi(K,X,[[1.98,1.06],[1.06,1.06]],.065,C_SY,M.plastik,.016);cizgi(K,X,[[.93,1.06],[.07,1.06]],.065,C_SY,M.plastik,.016);cizgi(K,X,[[-.02,1.06],[-.9,1.06]],.065,C_SY,M.plastik,.016);cizgi(K,X,[[-1.0,1.06],[-2.1,1.06]],.065,C_SY,M.plastik,.016);for(const[a,b]of[[1.98,1.06],[.93,.07],[-.02,-.9],[-1,-2.1]])cizgi(K,X,[[a,1.098],[b,1.098]],.01,0x7e8284,M.krom,.018);
    cizgi(K,X,[[.9,.78],[-.78,.78]],.014,0x33363a,M.krom,.006);
    if(q)for(const z of[.99,.04])for(const y of[.72,1.16])K.boru(.016,.016,.1,"y",.892,y,z,C_SY,M.parlak,true,10);
    for(const z of[.17,-.76]){if(!q)break;K.kutu(.045,.04,.17,.915,1.06,z,C_SY,M.parlak,.015,true);K.boru(.028,.028,.06,"x",.905,1.06,z+.06,C_SY,M.parlak,true,14)}
    ayna(K,.86,1.36,.84,.2,.17);
    // tavan olukları ve tepe
    K.kutu(.03,.022,2.9,.798,1.868,-.68,C_SY,M.plastik,.008,true);if(q>1){K.kutu(1.5,.03,.12,0,1.87,-2.16,BOYA,M.boya,.012);K.kutu(.5,.025,.02,0,1.86,-2.225,0xffffff,M.parlak,.008,false,"stop");for(const z of[-1.6,-1.1,-.6,-.1])for(const x of[.28])K.kutu(.02,.012,.4,x,1.932,z,BOYA,M.boya,.005,true)}
    // ön yüz
    K.kutu(1.06,.4,.05,0,.965,2.115,BOYA,M.boya,.03);K.kutu(.98,.33,.04,0,.965,2.13,0x050606,M.plastik,.03);for(let i=0;i<4;i++){K.kutu(.95,.034,.035,0,.855+i*.075,2.152,0x1a1c1e,M.parlak,.012);if(q>1)K.kutu(.95,.005,.01,0,.871+i*.075,2.172,0x8d9194,M.krom,.002)}
    K.halka(.1,.012,"z",0,.965,2.185,C_KR,M.krom);K.boru(.088,.088,.012,"z",0,.965,2.18,0x0c0d0e,M.parlak,false,26);
    far(K,.68,.965,2.12,.118);if(q>1){K.halka(.1,.008,"z",.68,.965,2.158,0xffffff,M.parlak,true);K.kutu(.19,.012,.008,.68,.965,2.16,0xd8dcde,M.krom,.003,true)}
    // çamurluk üstü sinyaller
    K.kutu(.15,.05,.2,.745,1.225,1.92,0x1a1b1d,M.plastik,.02,true);K.kutu(.12,.045,.13,.745,1.25,1.95,0xe9edef,M.parlak,.02,true);K.kutu(.07,.028,.05,.745,1.25,1.985,0xf0a040,M.parlak,.01,true);
    // tampon
    K.kutu(1.84,.27,.26,0,.65,2.14,BOYA,M.boya,.06);K.kutu(.2,.22,.5,.83,.65,1.98,BOYA,M.boya,.05,true);K.kutu(1.0,.14,.03,0,.64,2.268,0x060707,M.plastik,.02);K.kutu(.27,.17,.03,.72,.64,2.268,0x060707,M.plastik,.05,true);
    if(q>1){for(let i=0;i<4;i++)for(let j=0;j<3;j++)K.kutu(.04,.03,.01,.63+i*.06,.585+j*.052,2.284,0x202326,M.parlak,.004,true);for(let j=0;j<3;j++)K.kutu(.96,.008,.01,0,.6+j*.035,2.284,0x24272a,M.parlak,.002)}
    K.kutu(.95,.05,.22,0,.49,2.17,0x9da1a4,M.jant,.02,false,"ana",[-.45,0,0]);for(const x of[.13,.36])if(q)K.kutu(.09,.02,.03,x,.505,2.262,0xe8ebec,M.krom,.005,true);
    // basamak, yan egzoz, paçalık
    K.kutu(.13,.05,1.75,.87,.5,.0,C_SY,M.plastik,.02,true);if(q)K.boru(.04,.04,.14,"x",.86,.44,-.78,C_KR,M.krom,true,16);for(const z of[.84,-2.02])K.kutu(.22,.3,.014,.82,.42,z,0x0b0c0d,M.mat,.004,true);
    // arka kapı, yedek lastik kılıfı, stoplar
    K.kutu(1.8,.2,.2,0,.6,-2.24,BOYA,M.boya,.05);K.kutu(.13,.18,.06,.8,.83,-2.21,0xffffff,M.parlak,.02,true,"stop");K.kutu(.13,.05,.065,.8,.71,-2.21,0xe8ebec,M.parlak,.01,true);
    K.boru(.385,.37,.2,"z",0,1.08,-2.32,BOYA,M.boya,false,36);{const e=new T3.TorusGeometry(.35,.03,8,q>1?36:14);e.translate(0,1.08,-2.42);K.geo(e,BOYA,M.boya)}K.boru(.2,.2,.02,"z",0,1.08,-2.43,0x17181a,M.parlak,false,28);K.halka(.2,.008,"z",0,1.08,-2.44,C_KR,M.krom);
    cizgi(K,X,[[-2.1,.6],[-2.1,1.2]],.008,0x030303);
  }
];

/* ---------- malzemeler ve yansıma ---------- */
const A_MAT=[],BOYALAR=new Map;let cevreT=null,camMat2,stopMat0,golgeMat,golgeGeo,plakaGeo;
// telefonda vernik katmanı ve yansıma yok: orta düzey ekran kartları zorlanıyor
function aracMalzeme(renk,coklu){ // tek malzeme: pürüz, metal ve vernik köşelerden okunur
  const m=W.tel?new T3.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:0}):new T3.MeshPhysicalMaterial({vertexColors:true,clearcoat:1,clearcoatRoughness:.04,roughness:.5,metalness:0}),u={value:new T3.Color(renk||0xffffff)};m.envMapIntensity=.62;
  m.onBeforeCompile=s=>{s.uniforms.uBoya=u;
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nattribute vec3 mr;varying vec3 vMR;uniform vec3 uBoya;").replace("#include <color_vertex>",`vMR=mr;vColor=color;if(min(color.r,min(color.g,color.b))>.985&&mr.x>.3&&mr.x<.4){
      #ifdef USE_INSTANCING_COLOR
      vColor=instanceColor;
      #else
      vColor=uBoya;
      #endif
      }`);
    s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vMR;").replace("#include <roughnessmap_fragment>","float roughnessFactor=vMR.x;").replace("#include <metalnessmap_fragment>","float metalnessFactor=vMR.y;").replace("#include <lights_physical_fragment>",T3.ShaderChunk.lights_physical_fragment.replace("material.clearcoat = clearcoat;","material.clearcoat = vMR.z;"))};
  m.customProgramCacheKey=()=>"arac";m.envMap=cevreT;A_MAT.push(m);return m;
}
function cevreKur(){ // gökyüzü, ufuk ve yer renginden yansıma haritası; günün saatiyle değişir
  if(!R3||!skyU||W.tel)return; // telefonda yansıma haritası hesaplanmaz
  const s=new T3.Scene,m=new T3.ShaderMaterial({side:T3.BackSide,depthWrite:false,uniforms:{top:skyU.top,hor:skyU.hor,sc:skyU.sc,sd:skyU.sd,ng:skyU.ng},vertexShader:"varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`varying vec3 d;uniform vec3 top,hor,sc,sd;uniform float ng;float h(float x){return fract(sin(x*12.98)*43758.5);}float n(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.),f*f*(3.-2.*f));}
    void main(){vec3 v=normalize(d);float a=atan(v.x,v.z),dag=.05+.13*n(a*2.5+9.)+.05*n(a*9.);vec3 c=mix(hor*1.15,top,pow(clamp(v.y,0.,1.),.55));float b=smoothstep(.45,.75,n(a*3.+v.y*6.)*.6+n(v.y*14.+a*2.)*.4)*smoothstep(.1,.4,v.y);c=mix(c,vec3(1.25)*(1.-ng*.92),b*.55);
    c+=sc*pow(max(dot(v,sd),0.),220.)*9.*(1.-ng*.9);c=mix(hor*vec3(.2,.24,.17),c,smoothstep(dag-.02,dag+.02,v.y));vec3 yer=hor*vec3(.2,.19,.175);c=mix(yer,c,smoothstep(-.03,.01,v.y));gl_FragColor=vec4(c,1.);}`}),k=new T3.Mesh(new T3.SphereGeometry(50,48,32),m);s.add(k);
  const p=new T3.PMREMGenerator(R3),e=cevreT,r=p.fromScene(s,0,.1,100);cevreT=r.texture;for(const q of A_MAT){q.envMap=cevreT;q.needsUpdate=!e}p.dispose();if(e)cevreHedef.dispose();cevreHedef=r;k.geometry.dispose();m.dispose();
}
let cevreHedef=null;
const AGEO={};
function aracGeoAl(t,q){const k=t+"/"+q;if(AGEO[k])return AGEO[k];const K=new Kasa(q);MODEL[t](K);const g=K.bitir();return AGEO[k]=g}
function buildCar(t,col,plate="08 AR 053",q=2){
  if(!camMat2){
    lampMat=new T3.MeshBasicMaterial({color:0xfff4d6});camMat2=new (W.tel?T3.MeshStandardMaterial:T3.MeshPhysicalMaterial)({color:0x10181c,transparent:true,opacity:.5,roughness:.03,metalness:0,specularIntensity:1,envMapIntensity:1.5,depthWrite:false,side:T3.DoubleSide});camMat2.envMap=cevreT;A_MAT.push(camMat2);
    golgeMat=new T3.MeshBasicMaterial({map:ctex(cv(128,256,(d,w,h)=>{const I=d.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=Math.max(0,Math.abs(x/w-.5)*2-.55)/.45,v=Math.max(0,Math.abs(y/h-.5)*2-.72)/.28;I.data[(y*w+x)*4+3]=215*Math.max(0,1-Math.hypot(u,v))**1.4}d.putImageData(I,0,0)})),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-16});
    golgeGeo=new T3.PlaneGeometry(1,1);golgeGeo.rotateX(-Math.PI/2);plakaGeo=new T3.PlaneGeometry(.52,.114);
  }
  const C=CARS[t],G=aracGeoAl(t,q),g=new T3.Group,body=new T3.Group;let bm=BOYALAR.get(col);if(!bm)BOYALAR.set(col,bm=aracMalzeme(col));
  const me=(geo,m,s)=>{const o=new T3.Mesh(geo,m);o.castShadow=!!s;body.add(o);return o};me(G.ana,bm,true);if(G.surucu)me(G.surucu,bm);if(G.far)me(G.far,lampMat);if(G.cam){const c=me(G.cam,camMat2);c.renderOrder=2}
  const tm=new T3.MeshStandardMaterial({color:0x9a0f0c,roughness:.2,emissive:0xff1a0a,emissiveIntensity:.05});if(G.stop)me(G.stop,tm);
  const pt=ctex(cv(256,56,c=>{c.fillStyle="#fff";c.fillRect(0,0,256,56);c.strokeStyle="#222";c.lineWidth=3;c.strokeRect(1.5,1.5,253,53);c.fillStyle="#0a4da0";c.fillRect(2,2,26,52);c.fillStyle="#fff";c.font="700 13px Overpass,Arial";c.textAlign="center";c.fillText("TR",15,48);c.fillStyle="#111";c.font="800 44px Overpass,Arial";c.textBaseline="middle";c.fillText(plate,142,31)})),pm=new T3.MeshLambertMaterial({map:pt});
  for(const[i,s]of[[0,1],[1,-1]]){const[y,z]=C.pl[i],p=new T3.Mesh(plakaGeo,pm);p.position.set(0,y,z);p.rotation.y=s>0?0:Math.PI;body.add(p)}
  if(t===3)for(const[s,w,h,x,y,z,ry]of[["Ardanuç",.9,.2,0,2.715,1.219,0],["AS 250",.7,.17,.835,1.5,2.75,Math.PI/2],["AS 250",.7,.17,-.835,1.5,2.75,-Math.PI/2]]){const m=new T3.Mesh(new T3.PlaneGeometry(w,h),yaziBoya(s));m.position.set(x,y,z);m.rotation.y=ry;body.add(m)}
  g.add(body);const wh=[],W3=tekerGeo(t,q);for(const z of[1,-1])for(const x of[1,-1]){const h=new T3.Group,m=new T3.Mesh(W3[x>0?0:1],tekMat||(tekMat=aracMalzeme(0)));m.castShadow=true;h.add(m);h.position.set(x*(C.w/2-C.tw/2-(C.ti||.02)),C.r,C.tz?C.tz[z>0?0:1]:z*C.wb/2);g.add(h);wh.push({h,m,x,z})}
  const go=new T3.Mesh(golgeGeo,golgeMat);go.scale.set(C.w*1.5,1,C.l*1.22);go.position.y=.035;go.renderOrder=1;g.add(go);
  const ay={color:{set(h){tm.emissiveIntensity=h>0xf00000?1.7:(h&0xffff00)===0xb01800?.7:.04}}};
  return{g,body,wh,tail:ay,C,at(){pt.dispose();pm.dispose();tm.dispose()}};
}
let tekMat=null;const yaziM={},yaziBoya=t=>yaziM[t]||(yaziM[t]=new T3.MeshLambertMaterial({transparent:true,map:ctex(cv(256,64,c=>{c.fillStyle="#f4f1e6";c.font="italic 800 46px Overpass,Arial";c.textAlign="center";c.textBaseline="middle";c.fillText(t,128,34)}))}));
// park etmiş araçlar için tek parça geometri (gövde, tekerlek, plaka)
function aracTek(t,q){
  const c=buildCar(t,0xffffff,"08 AB 248",q),P=[],N=[],K=[],R=[],v=new T3.Vector3,nm=new T3.Matrix3,g=new T3.BufferGeometry,F=(a,n=3)=>new T3.Float32BufferAttribute(a,n);c.g.updateMatrixWorld(true);
  c.g.traverse(o=>{if(!o.isMesh||o.material===golgeMat||q===0&&o.geometry===plakaGeo)return;const a=(o.geometry.index?o.geometry.toNonIndexed():o.geometry).attributes,k=o.material===lampMat?[.85,.87,.88]:o.geometry===plakaGeo?[.8,.8,.8]:a.mr&&o.material.vertexColors?null:[.42,.02,.02];nm.getNormalMatrix(o.matrixWorld);for(let i=0;i<a.position.count;i++){v.fromBufferAttribute(a.position,i).applyMatrix4(o.matrixWorld);P.push(v.x,v.y,v.z);v.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);k?K.push(...k):K.push(a.color.getX(i),a.color.getY(i),a.color.getZ(i));a.mr?R.push(a.mr.getX(i)*255,a.mr.getY(i)*255,a.mr.getZ(i)*255):R.push(130,0,0)}});
  c.at();g.setAttribute("position",F(P));g.setAttribute("normal",F(N));g.setAttribute("color",F(K));g.setAttribute("mr",new T3.Uint8BufferAttribute(R,3,true));return g;
}
