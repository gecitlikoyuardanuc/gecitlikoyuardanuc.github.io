// Ardanuç ilçe merkezi: gerçek bina izlerinden doku kaplı yapılar, kaldırımlar, dükkânlar, camiler, stadyum, kale.
// Yer ve boyutlar OpenStreetMap / Microsoft verisinden gelir; cephe, kat ve tabelalar temsilîdir.
"use strict";
const FH=2.95,SC=300,sCells=new Map,SM={};let sNight=-1,isikMat,havuzMat;
const KIRMIZI=[0xa85a44,0x9a4c38,0xb0634a,0x8e4636],GRI=[0xb4b8b8,0xa2a6a6,0xc6c8c6,0x9aa09e],pick1=(a,R)=>a[R()*a.length|0];

/* ---------- dokular ---------- */
function pencere(d,e,x,y,w,h,R,o={}){
  d.fillStyle="rgba(0,0,0,.28)";d.fillRect(x-5,y-5,w+10,h+10);d.fillStyle=o.kasa||"#f3f2ee";d.fillRect(x-2,y-2,w+4,h+4);
  const n=o.n||2,cw=w/n,lit=R()<.42;
  for(let i=0;i<n;i++){
    const X=x+i*cw+4,W2=cw-8,g=d.createLinearGradient(X,y,X+W2*.6,y+h);g.addColorStop(0,"#6f8797");g.addColorStop(.45,"#33424d");g.addColorStop(1,"#1d262d");d.fillStyle=g;d.fillRect(X,y+4,W2,h-8);
    if(o.perde!==0&&R()<.75){d.fillStyle=`rgba(${225+R()*25|0},${218+R()*25|0},${200+R()*30|0},${.35+R()*.4})`;const k=R();if(k<.4)d.fillRect(X,y+4,W2*(.3+R()*.4),h-8);else if(k<.7)d.fillRect(X,y+4,W2,(h-8)*(.25+R()*.5));else d.fillRect(X,y+4,W2,h-8)}
    d.fillStyle="rgba(255,255,255,.13)";d.beginPath();d.moveTo(X,y+4+h*.4);d.lineTo(X+W2*.7,y+4);d.lineTo(X+W2,y+4);d.lineTo(X,y+h*.75);d.fill();
    if(lit){e.fillStyle=["#ffcf87","#ffe0a8","#ffd9b0"][R()*3|0];e.fillRect(X,y+4,W2,h-8)}
  }
  if(o.deniz!==0){d.fillStyle="#d9d6cf";d.fillRect(x-9,y+h+2,w+18,8);d.fillStyle="rgba(0,0,0,.22)";d.fillRect(x-9,y+h+10,w+18,5)}
}
function cephe(ad,f,o={}){ // 4 x 4 bölmeli cephe dokusu; her bölme bir kat ve bir pencere aralığı
  const R=rng(ad.length*131+ad.charCodeAt(0)*7),sz=1024,kc=W.tel?.5:1,e=cv(sz*kc,sz*kc,g=>{g.scale(kc,kc);g.fillStyle="#000";g.fillRect(0,0,sz,sz)}),eg=e.getContext("2d");
  const m=cv(sz*kc,sz*kc,d=>{d.scale(kc,kc);
    d.fillStyle=o.z||"#f5f3ef";d.fillRect(0,0,sz,sz);
    for(let i=0;i<9000;i++){d.fillStyle=R()>.5?`rgba(255,255,255,${R()*.1})`:`rgba(60,50,40,${R()*.07})`;d.fillRect(R()*sz,R()*sz,1+R()*5,1+R()*4)}
    if(!o.temiz)for(let i=0;i<60;i++){const x=R()*sz,y=R()*sz,h=40+R()*160,g=d.createLinearGradient(0,y,0,y+h);g.addColorStop(0,`rgba(70,62,52,${R()*.16})`);g.addColorStop(1,"rgba(70,62,52,0)");d.fillStyle=g;d.fillRect(x,y,4+R()*18,h)}
    for(let j=0;j<4;j++)for(let i=0;i<4;i++)f(d,eg,i*256,j*256,R,i,j);
  });
  SM[ad]=new T3.MeshLambertMaterial({map:ctex(m,true),emissiveMap:ctex(e,true),emissive:0xffffff,emissiveIntensity:0,vertexColors:true});
}
function initSehirDoku(){
  cephe("ev",(d,e,x,y,R)=>pencere(d,e,x+74,y+62,108,120,R));
  cephe("apt",(d,e,x,y,R,i)=>{
    if(i%2)pencere(d,e,x+48,y+58,160,124,R,{n:3});else{pencere(d,e,x+30,y+58,96,124,R);pencere(d,e,x+152,y+58,74,186,R,{n:1,deniz:0})}
    if(R()<.2){d.fillStyle="#e9e9e6";d.fillRect(x+196,y+196,50,34);d.fillStyle="#8c9092";d.beginPath();d.arc(x+214,y+213,13,0,7);d.fill()}
  });
  cephe("ofis",(d,e,x,y,R)=>{pencere(d,e,x+22,y+54,212,132,R,{n:4,perde:R()<.5?1:0});d.fillStyle="rgba(0,0,0,.1)";d.fillRect(x,y+236,256,6)},{temiz:1});
  cephe("duz",(d,e,x,y,R)=>{if(R()<.22)pencere(d,e,x+98,y+74,56,66,R,{n:1})});
  cephe("dukkan",(d,e,x,y,R,i,j)=>{ // vitrin, kapı, kepenk
    d.fillStyle=["#4b4f52","#7d3a2c","#e8e6df","#2f4a5c"][j];d.fillRect(x,y,256,256);
    if((i+j*3)%7===5){for(let k=0;k<18;k++){d.fillStyle=k%2?"#9ba0a2":"#b7bbbd";d.fillRect(x+12,y+30+k*12.5,232,12.5)}return}
    const g=d.createLinearGradient(x,y+30,x+90,y+250);g.addColorStop(0,"#7d929f");g.addColorStop(.5,"#2c3840");g.addColorStop(1,"#161c20");d.fillStyle=g;d.fillRect(x+12,y+34,150,188);d.fillRect(x+174,y+34,70,216);
    const C=["#c8452f","#e0b43a","#3f8f58","#3b6fb0","#e8e2d2","#b8733c","#d98a9a"];
    for(let r=0;r<3;r++)for(let k=0;k<10;k++){if(R()<.2)continue;d.fillStyle=C[R()*7|0];const h=14+R()*26;d.globalAlpha=.5;d.fillRect(x+18+k*14,y+108+r*56-h,11,h);d.globalAlpha=1}
    d.fillStyle="rgba(220,215,200,.5)";for(let r=0;r<3;r++)d.fillRect(x+14,y+109+r*56,146,3);
    d.strokeStyle="#d9d9d6";d.lineWidth=5;d.strokeRect(x+12,y+34,150,188);d.strokeRect(x+174,y+34,70,216);d.fillStyle="#ddd";d.fillRect(x+184,y+140,6,34);
    d.fillStyle="rgba(255,255,255,.14)";d.beginPath();d.moveTo(x+12,y+150);d.lineTo(x+120,y+34);d.lineTo(x+160,y+34);d.lineTo(x+12,y+200);d.fill();
    e.fillStyle="#ffe2b0";if(R()<.7){e.fillRect(x+14,y+36,146,184);e.fillRect(x+176,y+36,66,212)}
  },{temiz:1});
  cephe("tas",(d,e,x,y,R,i,j)=>{
    for(let r=0;r<10;r++){let u=(r%2)*-18;while(u<256){const w=26+R()*34,q=150+R()*62|0,a=Math.max(0,u);d.fillStyle=`rgb(${q+14},${q+4},${q-16})`;d.fillRect(x+a+1,y+r*25.6+1,Math.min(u+w,256)-a-2,23.6);u+=w}}
    if((i+j)%2===0)pencere(d,e,x+88,y+80,80,104,R,{kasa:"#6b4a30"});
  },{z:"#8d8272"});
  cephe("ahsap",(d,e,x,y,R)=>{
    for(let r=0;r<14;r++){const q=90+R()*44|0;d.fillStyle=`rgb(${q+22},${q-6},${q-34})`;d.fillRect(x,y+r*18.3,256,17);d.fillStyle="rgba(0,0,0,.35)";d.fillRect(x,y+r*18.3+16,256,2.3)}
    for(let k=0;k<40;k++){d.fillStyle=`rgba(40,24,12,${R()*.3})`;d.fillRect(x+R()*200,y+R()*250,20+R()*36,1.5)}pencere(d,e,x+84,y+74,86,104,R,{kasa:"#e8e4da"});
  },{z:"#6b4a30"});
  const kc=W.tel?.5:1,ct=(w,h,f)=>ctex(cv(w*kc,h*kc,d=>{d.scale(kc,kc);f(d,w,h)}),true),R=rng(71),mt=(map,o={})=>new T3.MeshLambertMaterial({map,vertexColors:true,...o});
  SM.kiremit=mt(ct(512,512,(d,w,h)=>{
    d.fillStyle="#b9a9a0";d.fillRect(0,0,w,h);
    for(let j=0;j<16;j++)for(let i=0;i<20;i++){const q=200+R()*55|0,X=i*25.6,Y=j*32,g=d.createLinearGradient(X,0,X+25,0);g.addColorStop(0,`rgb(${q*.62|0},${q*.6|0},${q*.6|0})`);g.addColorStop(.45,`rgb(${q},${q},${q})`);g.addColorStop(1,`rgb(${q*.55|0},${q*.53|0},${q*.53|0})`);d.fillStyle=g;d.fillRect(X,Y,25,30);d.fillStyle="rgba(0,0,0,.4)";d.fillRect(X,Y+28,26,4)}
    for(let i=0;i<50;i++){d.fillStyle=`rgba(60,70,40,${R()*.14})`;d.beginPath();d.arc(R()*w,R()*h,R()*34,0,7);d.fill()}
  }),{side:T3.DoubleSide});
  SM.sac=mt(ct(512,512,(d,w,h)=>{
    d.fillStyle="#e4e4e2";d.fillRect(0,0,w,h);for(let i=0;i<32;i++){d.fillStyle="rgba(0,0,0,.2)";d.fillRect(i*16,0,3,h);d.fillStyle="rgba(255,255,255,.5)";d.fillRect(i*16+4,0,4,h)}
    for(let i=0;i<110;i++){d.fillStyle=`rgba(${120+R()*40|0},${64+R()*20|0},30,${R()*.2})`;d.fillRect(R()*w,R()*h,3+R()*16,20+R()*130)}d.fillStyle="rgba(0,0,0,.16)";d.fillRect(0,170,w,3);d.fillRect(0,420,w,3);
  }),{side:T3.DoubleSide});
  SM.kaldirim=mt(ct(256,256,(d,w,h)=>{d.fillStyle="#8f8c86";d.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const q=158+R()*34|0,k=(i+j)%5===0;d.fillStyle=k?`rgb(${q},${q-38},${q-48})`:`rgb(${q},${q-3},${q-9})`;d.fillRect(i*32+1,j*32+1,30,30)}}));
  SM.cim=mt(ct(256,256,(d,w,h)=>{d.fillStyle="#4d6b2c";d.fillRect(0,0,w,h);for(let i=0;i<6000;i++){const q=R()*60|0;d.fillStyle=`rgb(${58+q},${88+q},${30+q*.5|0})`;d.fillRect(R()*w,R()*h,2,3+R()*4)}}));
  SM.duzrenk=new T3.MeshLambertMaterial({vertexColors:true});
  SM.cam=new T3.MeshLambertMaterial({color:0x2b3a46,emissive:0xffd08a,emissiveIntensity:0});
  const Y=["MARKET","FIRIN","ECZANE","LOKANTA","KASAP","MANAV","BERBER","ÇAY EVİ","KIRTASİYE","GİYİM","PASTANE","NALBURİYE","ELEKTRİK","MOBİLYA","TERZİ","AYAKKABI","ZÜCCACİYE","YÖRESEL ÜRÜNLER","BAL VE PEYNİR","KUYUMCU","TELEFON","ÇİÇEKÇİ","OTO YEDEK PARÇA","KAHVEHANE"],CL=[["#c6281f","#fff"],["#0a4da0","#fff"],["#f2c230","#1d1d1d"],["#1c7a45","#fff"],["#fff","#b3201a"],["#262a2e","#f2c230"],["#7a2f5a","#fff"],["#fff","#134a8a"]];
  const sg=ctex(cv(1024*kc,1536*kc,d=>{d.scale(kc,kc);Y.forEach((t,i)=>{const[a,b]=t==="ECZANE"?["#fff","#d01818"]:CL[(i*5+3)%8];d.fillStyle=a;d.fillRect(0,i*64,1024,64);d.fillStyle=b;d.fillRect(0,i*64+58,1024,4);d.font="800 44px Overpass,Arial";d.textBaseline="middle";d.textAlign="center";for(const x of[256,768])d.fillText(t,x,i*64+32,470)})}));
  SM.tabela=new T3.MeshLambertMaterial({map:sg,emissiveMap:sg,emissive:0xffffff,emissiveIntensity:0,vertexColors:true});
  isikMat=new T3.MeshBasicMaterial({color:0xd8d8d0});
  havuzMat=new T3.MeshBasicMaterial({map:ctex(cv(128,128,g=>{const r=g.createRadialGradient(64,64,2,64,64,63);r.addColorStop(0,"rgba(255,196,120,.5)");r.addColorStop(.5,"rgba(255,180,100,.2)");r.addColorStop(1,"rgba(255,170,90,0)");g.fillStyle=r;g.fillRect(0,0,128,128)})),transparent:true,depthWrite:false,blending:T3.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-12});
}

/* ---------- geometri ---------- */
class Yapi{ // bir hücrenin malzeme başına birleşik yüzeyleri
  constructor(cx,cz){this.b={};this.cx=cx;this.cz=cz;this.col=new T3.Color}
  yer(x,y,z,yaw){this.t=[x-this.cx,y,z-this.cz,Math.cos(yaw),Math.sin(yaw)];return this}
  p(a){const[x,y,z,k,s]=this.t;return[x+a[0]*k+a[2]*s,y+a[1],z-a[0]*s+a[2]*k]}
  q(mat,a,b,c,d,uv,col){ // dışarıdan bakınca saat yönünün tersine dört köşe
    const B=this.b[mat]||(this.b[mat]={p:[],n:[],u:[],c:[]}),A=this.p(a),E=this.p(b),C=this.p(c),D=this.p(d);
    // köşegenlerin çarpımı, iki köşesi çakışık üçgenlerde de doğru yön verir
    const ux=C[0]-A[0],uy=C[1]-A[1],uz=C[2]-A[2],vx=D[0]-E[0],vy=D[1]-E[1],vz=D[2]-E[2];let X=uy*vz-uz*vy,Y=uz*vx-ux*vz,Z=ux*vy-uy*vx;const L=Math.hypot(X,Y,Z)||1;X/=L;Y/=L;Z/=L;
    this.col.set(col);const[u0,v0,u1,v1]=uv;for(const[P,u,v]of[[A,u0,v0],[E,u1,v0],[C,u1,v1],[A,u0,v0],[C,u1,v1],[D,u0,v1]]){B.p.push(P[0],P[1],P[2]);B.n.push(X,Y,Z);B.u.push(u,v);B.c.push(this.col.r,this.col.g,this.col.b)}
  }
  kutu(w,h,d,x,y,z,col,mat="duzrenk"){
    const a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,f=z-d/2,g=z+d/2,U=[0,0,w/6,h/6],V=[0,0,d/6,h/6],T=[0,0,w/6,d/6];
    this.q(mat,[a,c,g],[b,c,g],[b,e,g],[a,e,g],U,col);this.q(mat,[b,c,f],[a,c,f],[a,e,f],[b,e,f],U,col);this.q(mat,[b,c,g],[b,c,f],[b,e,f],[b,e,g],V,col);this.q(mat,[a,c,f],[a,c,g],[a,e,g],[a,e,f],V,col);this.q(mat,[a,e,g],[b,e,g],[b,e,f],[a,e,f],T,col);this.q(mat,[a,c,f],[b,c,f],[b,c,g],[a,c,g],T,col);
  }
  silindir(r0,r1,h,x,y,z,col,n=14,mat="duzrenk"){for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,P=(r,t,Y)=>[x+Math.sin(t)*r,Y,z+Math.cos(t)*r];this.q(mat,P(r0,a,y),P(r0,b,y),P(r1,b,y+h),P(r1,a,y+h),[i/4,0,(i+1)/4,h/3],col)}}
  kubbe(r,x,y,z,col,n=20,m=7,k=1){for(let j=0;j<m;j++){const a=j/m*1.5708,b=(j+1)/m*1.5708;this.silindir(r*Math.cos(a),Math.max(.001,r*Math.cos(b)),r*k*(Math.sin(b)-Math.sin(a)),x,y+r*k*Math.sin(a),z,col,n)}}
  duvar(mat,s,hw,hl,y0,y1,uv,col,o=0){const w=hw+o,l=hl+o,P=[[[-w,l],[w,l]],[[w,-l],[-w,-l]],[[w,l],[w,-l]],[[-w,-l],[-w,l]]][s];this.q(mat,[P[0][0],y0,P[0][1]],[P[1][0],y0,P[1][1]],[P[1][0],y1,P[1][1]],[P[0][0],y1,P[0][1]],uv,col)}
  kirma(mat,hw,hl,y,o,eg,col){ // kırma çatı
    const w=hw+o,l=hl+o,m=Math.min(w,l),r=m*eg,z=Math.max(0,l-m),x=Math.max(0,w-m),sl=Math.hypot(m,r)/3.2,A=[-w,y,-l],B=[w,y,-l],C=[w,y,l],D=[-w,y,l],u=l/1.6,k=w/1.6,E=[-x,y+r,-z],F=[x,y+r,-z],G=[x,y+r,z],H=[-x,y+r,z];
    this.q(mat,C,B,F,G,[0,0,u,sl],col);this.q(mat,A,D,H,E,[0,0,u,sl],col);this.q(mat,D,C,G,H,[0,0,k,sl],col);this.q(mat,B,A,E,F,[0,0,k,sl],col);
    this.q("duzrenk",A,B,C,D,[0,0,1,1],0x8c8072);for(const[a,b]of[[D,C],[B,A],[C,B],[A,D]])this.q("duzrenk",[a[0],y-.22,a[2]],[b[0],y-.22,b[2]],b,a,[0,0,1,1],0xe9e6de);return r;
  }
  besik(mat,hw,hl,y,o,eg,col,wcol){
    const w=hw+o,l=hl+o,r=w*eg,sl=Math.hypot(w,r)/3.2,g=r-.04;this.q(mat,[w,y,l],[w,y,-l],[0,y+r,-l],[0,y+r,l],[0,0,l/1.6,sl],col);this.q(mat,[-w,y,-l],[-w,y,l],[0,y+r,l],[0,y+r,-l],[0,0,l/1.6,sl],col);
    for(const s of[1,-1])this.q("duzrenk",[-hw*s,y,hl*s],[hw*s,y,hl*s],[0,y+g,hl*s],[0,y+g,hl*s],[0,0,1,1],wcol);return r;
  }
  bitir(scene){
    const L=[],F=(a,n)=>new T3.Float32BufferAttribute(a,n);
    for(const k in this.b){const B=this.b[k],g=new T3.BufferGeometry,is=k==="isik"||k==="havuz";g.setAttribute("position",F(B.p,3));g.setAttribute("normal",F(B.n,3));g.setAttribute("uv",F(B.u,2));g.setAttribute("color",F(B.c,3));g.computeBoundingSphere();tekKopya(g);
      const m=new T3.Mesh(g,k==="isik"?isikMat:k==="havuz"?havuzMat:SM[k]);m.position.set(this.cx,0,this.cz);m.castShadow=m.receiveShadow=!is;m.matrixAutoUpdate=false;m.updateMatrix();if(k==="havuz"){m.visible=W.night>.5;m.userData.gece=1}if(scene)scene.add(m);L.push(m)}
    return L;
  }
}

/* ---------- kaldırım, refüj (yol parçasıyla birlikte kurulur) ---------- */
function sokak(row,c,ox,oy,oz,grp){
  if(c!==5&&!inTown(nx[row[0].n],nz[row[0].n]))return;
  const Y=new Yapi(0,0),P=[];Y.t=[0,0,0,1,0];
  for(let i=0;i<row.length;i++){const r=row[i],b={x:nx[r.n],z:nz[r.n],lx:r.lx,lz:r.lz,h:c===5?bh[r.n]:HWID[c],v:r.v*10,m:md[r.n]};if(i){const a=P[P.length-1];P.push({x:(a.x+b.x)/2,z:(a.z+b.z)/2,lx:(a.lx+b.lx)/2,lz:(a.lz+b.lz)/2,h:(a.h+b.h)/2,v:(a.v+b.v)/2,m:a.m&&b.m})}P.push(b)}
  const gy=(x,z)=>groundH(clamp(x,0,WW-1),clamp(z,0,WH-1)),pt=(q,dy)=>[q[0]-ox,q[2]+dy-oy,q[1]-oz],U=[0,0,1,1];
  for(const s of[1,-1]){
    const A=P.map(p=>{const x=p.x+p.lx*s*(p.h+.9),z=p.z+p.lz*s*(p.h+.9),y=gy(x,z)+.015,ok=roadQ(x,z)&&Q.c>3&&Q.e>.62;return{ok,a:[p.x+p.lx*s*p.h,p.z+p.lz*s*p.h,y],b:[p.x+p.lx*s*(p.h+KAL),p.z+p.lz*s*(p.h+KAL),y],v:p.v}});
    for(let i=1;i<A.length;i++){let a=A[i-1],b=A[i];if(!a.ok||!b.ok)continue;if(s<0)[a,b]=[b,a];
      Y.q("kaldirim",pt(a.a,0),pt(a.b,0),pt(b.b,0),pt(b.a,0),[a.v/2.4,0,a.v/2.4+.75,(b.v-a.v)/2.4],0xffffff);Y.q("duzrenk",pt(b.a,-.24),pt(a.a,-.24),pt(a.a,0),pt(b.a,0),U,0xc9c6be);Y.q("duzrenk",pt(a.b,-.9),pt(b.b,-.9),pt(b.b,0),pt(a.b,0),U,0xa9a49a)}
  }
  if(c===5)for(let i=1;i<P.length;i++){
    const a=P[i-1],b=P[i];if(!a.m||!b.m)continue;const g=(p,o)=>[p.x+p.lx*o,p.z+p.lz*o,gy(p.x,p.z)+.02],a1=g(a,1.6),a2=g(a,-1.6),b1=g(b,1.6),b2=g(b,-1.6);
    Y.q("cim",pt(a2,0),pt(a1,0),pt(b1,0),pt(b2,0),[0,0,1,(b.v-a.v)/3],0xd8dcc8);Y.q("duzrenk",pt(a1,-.24),pt(b1,-.24),pt(b1,0),pt(a1,0),U,0xd2cfc6);Y.q("duzrenk",pt(b2,-.24),pt(a2,-.24),pt(a2,0),pt(b2,0),U,0xd2cfc6);
  }
  for(const m of Y.bitir(null)){m.position.set(ox,oy,oz);m.castShadow=false;grp.push(m)}
}

/* ---------- plan: her yapının yeri, katı, çatısı ---------- */
const hucre=(x,z)=>{const i=x/SC|0,j=z/SC|0,k=j*1000+i;let c=sCells.get(k);if(!c)sCells.set(k,c={x:(i+.5)*SC,z:(j+.5)*SC,y:[],f:[],arac:[],m:null});return c};
const CADDE=new Set(["Atatürk Caddesi","Hükümet Caddesi","7 Mart Caddesi"]);
function planSehir(){
  const mx=1141*S,mz=372*S;
  // makine verisinde birleşik çizilmiş, başka yapıları da içine alan bloklar atlanır
  const T4=MAPD.ev.filter(e=>e[3]===4),icte=e=>{const s=Math.sin(e[4]),k=Math.cos(e[4]);return T4.some(o=>{if(o===e)return false;const a=o[0]-e[0],b=o[1]-e[1];return Math.abs(a*s+b*k)<e[5]/2-2&&Math.abs(a*k-b*s)<e[6]/2-2})};
  for(const e of T4){
    if(!e[8]&&e[5]*e[6]>700&&icte(e)){W.atla=(W.atla||0)+1;continue}let[x,z,cat,,yaw,l0,w0,bol,ad]=e;const l=clamp(l0,4,90),w=clamp(w0,3.6,45),s=Math.sin(yaw),k=Math.cos(yaw),r=rng((x*7+z*13)|0);let kal=true;
    for(let t=0;;t++){let m=9,ax=0,az=0;const ni=Math.max(2,Math.ceil(l/4)),nj=Math.max(2,Math.ceil(w/4));for(let p=0;p<=ni;p++)for(let q=0;q<=nj;q++){const i=p/ni*2-1,j=q/nj*2-1,u=x+s*l/2*i+k*w/2*j,v=z+k*l/2*i-s*w/2*j;if(roadQ(u,v)&&Q.e<m){m=Q.e;const a=sa[Q.seg],b=sb[Q.seg];ax=x-lerp(nx[a],nx[b],Q.t);az=z-lerp(nz[a],nz[b],Q.t)}}
      if(m>.75)break;if(t>7){kal=!!ad;break}const L=Math.hypot(ax,az)||1;x+=ax/L*.8;z+=az/L*.8}
    if(!kal)continue;
    let on=0,best=99,cad=0,cl=-1; // ön cephe: yola en yakın yüz
    for(let f=0;f<4;f++){const a0=[0,0,1,-1][f],b0=[1,-1,0,0][f],h=f<2?l/2:w/2;for(const o of[1.5,5,10,16]){const a=a0*(h+o),b=b0*(h+o),u=x+a*k+b*s,v=z-a*s+b*k;if(roadQ(u,v)){const d=o+Math.max(0,Q.e);if(d<best){best=d;on=f;cad=sn[Q.seg];cl=Q.c}break}}}
    const A=l*w,dm=Math.hypot(x-mx,z-mz),ana=CADDE.has(cad?MAPD.names[cad-1]:""),b={x,z,yaw,l,w,ad,cat,on,bol,seed:(x*31+z*17)|0,kat:2,duk:0};
    if(bol===1){
      b.kat=A<42?1:A<75?2:ana&&best<16?3+(r()*2.2|0):A>170?3+(r()*2.4|0):2+(r()*1.7|0);if(/Blok|Apt/.test(ad))b.kat=6;
      b.duk=A>55&&best<14&&(ana&&dm<1100||/İşhanı|Pasajı/.test(ad)||cl===4&&r()<.22)?1:0;if(/İşhanı|Pasajı/.test(ad))b.kat=3;
    }else b.kat=A<38?1:r()<.61?2:1;
    if(A>420&&!ad&&!ana)b.kat=Math.min(b.kat,3);
    houses.push({x,z,r:l>26?w/2+6:Math.hypot(w,l)/2});addCol({x,z,R:Math.hypot(w,l)/2+1,w:w/2,d:l/2,c:k,s});hucre(x,z).y.push(b);
  }
}
const KN=[[0,1],[0,-1],[1,0],[-1,0]],KT=[[1,0],[-1,0],[0,-1],[0,1]]; // yüzün dışa bakan yönü ve soldan sağa yönü
function yapiKur(Y,b){
  const R=rng(b.seed),{x,z,w,l,yaw}=b,hw=w/2,hl=l/2,s=Math.sin(yaw),k=Math.cos(yaw),gh=(a,c)=>groundH(x+a*k+c*s,z-a*s+c*k);
  const C=[gh(-hw,-hl),gh(hw,-hl),gh(-hw,hl),gh(hw,hl)],lo=Math.min(...C),hi=Math.max(...C),fr=[[2,3],[0,1],[1,3],[0,2]][b.on],y=(b.duk?(C[fr[0]]+C[fr[1]])/2:lerp(lo,hi,.6))+.12;Y.yer(x,y,z,yaw);
  const oz=OZEL.find(q=>q[0].test(b.ad));if(oz&&oz[1]){oz[1](Y,b,R,lo-y);return}const o=oz?oz[2]:{},sehir=b.bol===1,U=[0,0,1,1];
  const WL=sehir?[0xf3ecdd,0xe8d9b8,0xf0c9a4,0xe9b7a0,0xdfe3df,0xf5f2ea,0xd8c8a6,0xcfd8dc,0xf2dfa0,0xe6c8b8]:[0xece4d2,0xdccfb6,0xe4ddd0,0xcdbfa4,0xf0ebe0];
  const duk=o.mat?0:b.duk,kat=o.kat||b.kat,wc=o.wc||pick1(WL,R),ih=duk?3.4:0,H=ih+(kat-duk)*FH,mat=o.mat||(sehir?(kat>2?"apt":"ev"):b.bol===2&&R()<.45?"tas":R()<.28?"ahsap":"ev"),tm=mat==="tas"||mat==="ahsap"?0xffffff:wc;
  if(y-lo>.05)for(let f=0;f<4;f++)Y.duvar("duzrenk",f,hw,hl,lo-y-1.2,0,U,0x8f887b,.04);
  for(let f=0;f<4;f++){
    const W2=f<2?w:l,n=Math.max(1,Math.round(W2/(mat==="ofis"?3.4:3.1))),u0=(R()*4|0)/4,v0=(R()*4|0)/4,yan=sehir&&b.on!==f&&b.on!==(f^1)&&kat>2&&R()<.45&&!o.mat;
    Y.duvar(yan?"duz":mat,f,hw,hl,ih,H,[u0,v0,u0+n/4,v0+(kat-duk)/4],tm);
    if(duk){if(f===b.on){const m=Math.max(1,Math.round(W2/4));Y.duvar("dukkan",f,hw,hl,0,ih,[u0,v0,u0+m/4,v0+.25],0xffffff)}else Y.duvar("duz",f,hw,hl,0,ih,[.1,.01,.12,.03],wc)}
  }
  const ac=new T3.Color(wc).multiplyScalar(R()<.5?.72:1.1).getHex();
  if(sehir&&kat>2&&R()<.6)for(let i=0;i<kat;i++){const yy=ih+i*FH;if(yy>H-1||yy<.1)continue;for(let f=0;f<4;f++)Y.duvar("duzrenk",f,hw,hl,yy-.16,yy+.16,U,ac,.05)}
  const F=b.on,W2=F<2?w:l,D=F<2?hl:hw,N=KN[F],T=KT[F],P=(t,y2,n)=>[T[0]*t+N[0]*(D+n),y2,T[1]*t+N[1]*(D+n)]; // ön yüz: t soldan sağa, n dışarı
  const bx=(t,y2,n,a,h,d,col,m)=>{const p=P(t,y2,n);F<2?Y.kutu(a,h,d,p[0],p[1],p[2],col,m):Y.kutu(d,h,a,p[0],p[1],p[2],col,m)};
  if(sehir&&kat>2&&!o.mat){ // balkonlar
    const n=Math.max(1,Math.floor(W2/7)),rc=pick1([0xf2f2f0,0x9aa4a8,0x6b7880,0xd8c9a8],R);
    for(let i=duk?0:1;i<kat-duk;i++)for(let j=0;j<n;j++){
      const t=((j+.5)/n-.5)*W2,yy=ih+i*FH,bw=Math.min(3.6,W2/n-1);bx(t,yy+.02,.62,bw,.16,1.24,0xe4e1d9);bx(t,yy+.55,1.2,bw,.8,.06,rc);bx(t-bw/2+.03,yy+.55,.62,.06,.8,1.2,rc);bx(t+bw/2-.03,yy+.55,.62,.06,.8,1.2,rc);
      if(R()<.3)for(let q=0;q<4;q++)bx(t-bw/2+.5+q*.6,yy+1.35,1.15,.42,.62,.02,pick1([0xffffff,0xb94a48,0x4a78b0,0xe0c060,0x80a070],R));
    }
  }else if(!duk){const t=(R()-.5)*W2*.4;bx(t,1.02,.02,1,2.05,.08,pick1([0x5a3d28,0x7a7f82,0x8a2f24],R));bx(t,2.4,.5,1.7,.1,1,0x9a958a)}
  if(duk){ // tabela, tente, tezgâh
    const m=Math.max(1,Math.round(W2/4.2)),cw=W2/m;
    for(let i=0;i<m;i++){
      const t=(i+.5)*cw-W2/2,h=1-(R()*24|0)/24,a=P(t-cw/2+.12,2.72,.14),e=P(t+cw/2-.12,2.72,.14);Y.q("tabela",a,e,[e[0],3.38,e[2]],[a[0],3.38,a[2]],[0,h-1/24,.5,h],0xffffff);bx(t,3.05,.06,cw-.2,.7,.12,0x55585a);
      if(R()<.55){const c=pick1([0xa8322a,0x2c5a94,0x2f6b45,0xd8d2c0,0xc08a2a],R),q=P(t-cw/2+.1,2.7,.15),g=P(t+cw/2-.1,2.7,.15),u=P(t+cw/2-.1,2.25,1.55),v=P(t-cw/2+.1,2.25,1.55);Y.q("duzrenk",v,u,g,q,U,c);Y.q("duzrenk",q,g,u,v,U,c);Y.q("duzrenk",[v[0],2.02,v[2]],[u[0],2.02,u[2]],u,v,U,c)}
      if(R()<.16)for(let j=0;j<3;j++)bx(t-cw*.3+j*.55,.45,.6,.46,.3,.4,pick1([0xc0392b,0xe08a2a,0x5a8f3a,0xd8c040],R));
    }
  }
  // çatı: rengi uydu görüntüsünden gelir
  const kr=b.cat===1||b.cat===0&&!sehir&&R()<.25||b.cat===6&&R()<.5,rc=o.rc||(b.cat===1?pick1(KIRMIZI,R):b.cat===2?0x5b8fc4:b.cat===3?0x8fb5a0:b.cat===5?pick1([0xd6d8d6,0xc6cac8],R):b.cat===6?pick1([0x7a4636,0x6a5a50,0x6b6f70],R):pick1(GRI,R)),cm=kr?"kiremit":"sac";
  if(b.cat===2&&w*l>500&&sehir){ // spor salonu: mavi tonoz çatı
    const n=10,r=hw*.34;for(let i=0;i<n;i++){const a=i/n*Math.PI,c=(i+1)/n*Math.PI,x0=Math.cos(a)*(hw+.5),x1=Math.cos(c)*(hw+.5),y0=H+Math.sin(a)*r,y1=H+Math.sin(c)*r;Y.q("sac",[x0,y0,hl+.4],[x0,y0,-hl-.4],[x1,y1,-hl-.4],[x1,y1,hl+.4],[0,0,l/3,.4],0x4f9ad6);Y.q("duzrenk",[x1,H,hl],[x0,H,hl],[x0,y0,hl],[x1,y1,hl],U,0xe8e6e0);Y.q("duzrenk",[x0,H,-hl],[x1,H,-hl],[x1,y1,-hl],[x0,y0,-hl],U,0xe8e6e0)}return;
  }
  let ry=0;
  if(sehir&&(o.duz||!o.mat&&kat>2&&b.cat!==1&&R()<.2)){Y.q("duzrenk",[-hw,H,hl],[hw,H,hl],[hw,H,-hl],[-hw,H,-hl],U,0x9c9a94);for(const q of[1,-1]){Y.kutu(w+.2,1,.18,0,H+.36,q*hl,ac);Y.kutu(.18,1,l+.2,q*hw,H+.36,0,ac)}Y.kutu(3,2.4,3.4,hw*.2,H+1.2,0,wc)}
  else if(sehir||R()<.35)ry=Y.kirma(cm,hw,hl,H,sehir?.75:.6,b.cat===1?.46:.34,rc);else ry=Y.besik(cm,hw,hl,H,.7,.5,rc,wc);
  if(!o.sade)for(let i=0;i<(sehir?1+(R()*2|0):1);i++)Y.kutu(.65,1.7,.65,hw*(R()-.5)*.7,H+ry*.55+.5,hl*(R()-.5)*.9,0xb59a86);
  if(sehir&&R()<.4){const q=hw*.45,h=H+ry*.5;Y.kutu(1,.06,1.9,q,h+.75,hl*.3,0x1c2a44);Y.kutu(.55,.55,1.7,q-.5,h+1.15,hl*.3,0xeceeee);Y.kutu(.06,1.1,.06,q,h+.2,hl*.3,0x888888)}
  if(R()<.5){const h=H+ry*.35;Y.silindir(.05,.42,.18,-hw*.55,h+1,hl*.35,0xdadcdc,8);Y.kutu(.05,1.2,.05,-hw*.55,h+.4,hl*.35,0x777777)}
  if(o.yazi){const g=Math.min(W2*.84,13),h=g/10.7,a=P(-g/2,H-.2-h,.16),e=P(g/2,H-.2-h,.16),m=yaziMat(b.ad,o.ybg,o.yfg);SM[m.ad]=m.m;Y.q(m.ad,a,e,[e[0],a[1]+h,e[2]],[a[0],a[1]+h,a[2]],U,0xffffff)}
  if(o.bayrak){const p=P(W2*.35,0,3),q0=-.8,a=[p[0],7,p[2]],e=[p[0]+T[0]*2.7,7,p[2]+T[1]*2.7],t=q=>[q[0],8.8,q[2]];Y.silindir(.07,.05,10,p[0],q0,p[2],0xe0e0e0,6);Y.q("duzrenk",a,e,t(e),t(a),U,0xe30a17);Y.q("duzrenk",e,a,t(a),t(e),U,0xe30a17)}
}
const yaziC={};function yaziMat(t,bg="#f4f4f2",fg="#b3121a"){if(yaziC[t])return yaziC[t];const m=ctex(cv(1024,96,d=>{d.fillStyle=bg;d.fillRect(0,0,1024,96);d.fillStyle=fg;d.font="800 58px Overpass,Arial";d.textAlign="center";d.textBaseline="middle";d.fillText(t.toLocaleUpperCase("tr"),512,52,980)}));return yaziC[t]={ad:"yazi:"+t,m:new T3.MeshLambertMaterial({map:m,vertexColors:true})}}

/* ---------- camiler ---------- */
function minare(Y,x,z,h,col,n=1,r=1.25){
  Y.kutu(r*2.9,8,r*2.9,x,2,z,col);Y.silindir(r*1.45,r,1.6,x,6,z,col,12);const g=h-7.6;Y.silindir(r,r*.86,g,x,7.6,z,col,14);
  for(let i=0;i<n;i++){const y=7.6+g*(n===1?.72:.5+i*.28);Y.silindir(r,r*1.7,1,x,y,z,col,14);Y.silindir(r*1.72,r*1.72,1.05,x,y+1,z,0xe8e2d4,14);Y.silindir(r*1.72,r*.8,.02,x,y+1.02,z,0xb8b2a4,14)}
  Y.silindir(r*1.05,.04,6,x,h,z,0x5e6b72,14);Y.silindir(.09,.09,1.1,x,h+5.9,z,0xd9b84a,6);
}
function cami(Y,b,R,dip,o){
  const{w,l}=b,hw=w/2,hl=l/2,H=o.h||8.5,c=o.c||0xe9e1cf,U=[0,0,1,1],kc=o.kc||0x4e5c62;
  for(let f=0;f<4;f++){
    const L=f<2?w:l,D=f<2?hl:hw,n=Math.max(2,Math.round(L/4.2)),N=KN[f],T=KT[f],P=(u,y,e)=>[T[0]*u+N[0]*(D+e),y,T[1]*u+N[1]*(D+e)];Y.duvar("duzrenk",f,hw,hl,dip-1,.1,U,0x9a9284,.05);
    Y.duvar(o.tas?"tasduz":"duzrenk",f,hw,hl,0,H,[0,0,L/6,H/6],c);
    for(let i=0;i<n;i++){const t=((i+.5)/n-.5)*L;for(const[y0,h,a]of[[1.4,2.3,.62],[5,1.7,.5]]){Y.q("duzrenk",P(t-a-.14,y0-.14,.03),P(t+a+.14,y0-.14,.03),P(t+a+.14,y0+h+.5,.03),P(t-a-.14,y0+h+.5,.03),U,0xfaf6ea);Y.q("cam",P(t-a,y0,.05),P(t+a,y0,.05),P(t+a,y0+h,.05),P(t-a,y0+h,.05),U,0xffffff);Y.q("cam",P(t-a,y0+h,.05),P(t+a,y0+h,.05),P(t+a*.1,y0+h+.42,.05),P(t-a*.1,y0+h+.42,.05),U,0xffffff)}}
  }
  if(o.kubbe){
    Y.kutu(w+.7,.5,l+.7,0,H,0,0xd8cfba);const r=Math.min(w,l)*.36;Y.silindir(r*1.12,r*1.12,2.4,0,H+.2,0,c,16);for(let i=0;i<12;i++){const a=i/12*6.283;Y.kutu(.55,1.1,.55,Math.sin(a)*r*1.12,H+1.4,Math.cos(a)*r*1.12,0x2c3a44)}
    Y.kubbe(r*1.06,0,H+2.6,0,kc,28,9,.92);Y.silindir(.1,.1,1.6,0,H+2.5+r*.97,0,0xd9b84a,6);for(const i of[1,-1])for(const j of[1,-1]){Y.silindir(r*.36,r*.36,.8,i*hw*.72,H+.2,j*hl*.72,c,12);Y.kubbe(r*.36,i*hw*.72,H+1,j*hl*.72,kc,12,4)}
    const N=KN[b.on],n=5,L=b.on<2?w:l,D=b.on<2?hl:hw;for(let i=0;i<n;i++){const t=((i+.5)/n-.5)*L,p=b.on<2?[t,N[1]*(D+2)]:[N[0]*(D+2),t];Y.silindir(.22,.2,4.2,p[0],-.6,p[1],0xf2eee2,8);Y.kubbe(L/n*.42,p[0],4.3,p[1],kc,12,4)}const p=b.on<2?[0,N[1]*(D+1.6)]:[N[0]*(D+1.6),0];b.on<2?Y.kutu(L,.7,3.4,p[0],4,p[1],c):Y.kutu(3.4,.7,L,p[0],4,p[1],c);
  }else Y.kirma("sac",hw,hl,H,1.1,.42,o.rc||0x4a4644);
  const q=o.min||[1,1];minare(Y,q[0]*(hw+1.2),q[1]*(hl-1.5),o.mh||30,o.mc||0xeee8da,o.se||1);if(o.iki)minare(Y,-q[0]*(hw+1.2),q[1]*(hl-1.5),o.mh||30,o.mc||0xeee8da,o.se||1);
}
const ofis={mat:"ofis",yazi:1,bayrak:1,sade:1,wc:0xf1ead8},okul={...ofis,wc:0xf0d79a,kat:3},cm1=o=>(Y,b,R,d)=>cami(Y,b,R,d,o);
const OZEL=[[/Merkez Camii/,cm1({kubbe:1,h:8,mh:33,se:2})],[/Ramazanoğlu Camii/,cm1({kubbe:1,h:9.5,mh:38,se:2,iki:1,kc:0x6f8288,c:0xf1ece0})],[/İskenderpaşa Camii/,cm1({tas:1,c:0xfff6e4,h:8.4,mh:25,mc:0xd8ccb0,min:[-1,-1]})],[/Camii/,cm1({h:7.6,mh:22,rc:0x9aa0a0})],
  [/Kaymakamlığı/,0,{...ofis,kat:4}],[/Belediyesi/,0,{...ofis,kat:4,wc:0xe9dcc4}],[/^PTT/,0,{...ofis,kat:2,bayrak:0,ybg:"#f7c600",yfg:"#14213d",wc:0xf4e7b8}],[/Hastane/,0,{...ofis,kat:4,wc:0xf4f2ee,duz:1,ybg:"#fff",yfg:"#c01818"}],[/okulu|Lisesi|Öğretmenevi|Yurdu/i,0,okul],[/Müdürlüğü|Şefliği/,0,{...ofis,kat:3}]];

/* ---------- sokak eşyaları ve özel yerler ---------- */
function donat(){
  // sürüş hattı boş kalsın: park etmiş araç ve direk konmaz
  const seritG=new Map,bosSerit=(x,z,m)=>{for(const i of[-1,0,1])for(const j of[-1,0,1])for(const q of seritG.get(((z>>3)+j)*8192+(x>>3)+i)||[])if(Math.hypot(q[0]-x,q[1]-z)<m)return false;return true};
  {const o={};for(let s=0;s<RLEN;s+=1.5){routeAt(s,o);if(Math.hypot(o.x-8260,o.z-2760)>3000)continue;for(const d of[1,-1]){const x=o.x-Math.cos(o.yaw)*o.l*d,z=o.z+Math.sin(o.yaw)*o.l*d,k=(z>>3)*8192+(x>>3);let L=seritG.get(k);if(!L)seritG.set(k,L=[]);L.push([x,z])}}}
  const R=rng(5),A0=[],yakin=(p,d,k=1)=>houses.some(q=>Math.abs(q.x-p[0])<40&&Math.abs(q.z-p[1])<40&&Math.hypot(q.x-p[0],q.z-p[1])<d+(k?0:q.r));
  for(const[c,l,ad]of MAPD.roads){
    if(c<4||!inTown(nx[l[0]],nz[l[0]]))continue;const nm=ad?MAPD.names[ad-1]:"",agacli=CADDE.has(nm);let s=0,la=0,lt=4,lp=8,lm=0;
    for(let i=1;i<l.length;i++){
      const a=l[i-1],b=l[i],dx=nx[b]-nx[a],dz=nz[b]-nz[a],L=Math.hypot(dx,dz);if(L<.1)continue;const lx=dz/L,lz=-dx/L,yaw=Math.atan2(dx,dz);
      for(let q=0;q<L;q++,s++){
        const t=q/L,x=nx[a]+dx*t,z=nz[a]+dz*t,h=c===5?lerp(bh[a],bh[b],t):HWID[c],bos=(o,m)=>{const p=[x+lx*o,z+lz*o];return roadQ(p[0],p[1])&&Q.e>m&&Q.e<KAL&&bosSerit(p[0],p[1],2.3)?p:null},rf=c===5&&md[a]&&md[b];
        if(s-la>(c===5?34:30)){la=s;if(rf)hucre(x,z).f.push(["lamba2",x,z,yaw]);else if(c!==5){const sd=R()<.5?1:-1,p=bos(sd*(h+.45),.3);if(p)hucre(x,z).f.push(["lamba",p[0],p[1],yaw+(sd>0?-Math.PI/2:Math.PI/2)])}}
        if(agacli&&s-lt>12){lt=s;for(const sd of[1,-1]){const p=bos(sd*(h+1.1),.8);if(p&&R()<.82&&!yakin(p,3))agacEkle(p[0],p[1],.62+R()*.35)}}
        if(rf&&s-lm>9){lm=s;agacEkle(x,z,.34+R()*.14)}
        if(s-lp>6.2){lp=s;for(const sd of c===5?[1,-1]:[1]){
          if(R()>(agacli?.5:.22))continue;const o=c===5?h-1.05:h-.25,p=[x+lx*o*sd,z+lz*o*sd];if(!bosSerit(p[0],p[1],2.75)||!roadQ(p[0],p[1])||Math.abs(Q.e-(o-h))>.3||yakin(p,4.5)||A0.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<5.8))continue;
          A0.push(p);const y2=yaw+(sd>0?Math.PI:0),ti=R()<.62?0:R()<.6?1:2;hucre(p[0],p[1]).arac.push([p[0],p[1],y2,ti,pick1([0xe9e8e2,0xe9e8e2,0xd2d4d4,0x8e9497,0x2b2e33,0xa02420,0x24406e,0x6b1f1f],R)]);addCol({x:p[0],z:p[1],R:2.8,w:CARS[ti].w/2,d:CARS[ti].l/2,c:Math.cos(y2),s:Math.sin(y2)})}}
      }
    }
  }
  {const x=1136.7*S,z=360*S;hucre(x,z).f.push(["park",x,z]);for(let i=0;i<16;i++){const a=i/16*6.28,p=[x+Math.cos(a)*27,z+Math.sin(a)*23];if(!(roadQ(p[0],p[1])&&Q.e<2)&&!yakin(p,2,0))agacEkle(p[0],p[1],.6+R()*.4)}}
  {const x=1160.8*S,z=428*S;hucre(x,z).f.push(["stat",x,z]);houses.push({x,z:z-30,r:42},{x,z:z+30,r:42})}
  for(const[la,lo]of[[41.1233153,42.0650256],[41.123553,42.0633855]]){ // akaryakıt istasyonları
    const r=la*Math.PI/180,x=((lo+180)/360*16384-MAPD.TX)*256*S,z=((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*16384-MAPD.TY)*256*S;let b=null;
    for(let d=0;d<40&&!b;d+=3)for(let a=0;a<6.28&&!b;a+=.4){const p=[x+Math.cos(a)*d,z+Math.sin(a)*d];if([-8,0,8].every(i=>[-5,0,5].every(j=>!(roadQ(p[0]+i,p[1]+j)&&Q.e<2.2)))&&!yakin(p,5,0))b=p}
    if(b){hucre(...b).f.push(["petrol",b[0],b[1]]);houses.push({x:b[0],z:b[1],r:8});for(const i of[-4.2,4.2])addCol({x:b[0]+i,z:b[1],R:1.2,r:.6})}
  }
  hucre(MAPD.rock[1][0]*S,MAPD.rock[1][1]*S).f.push(["kale"]);
  for(const q of streams)if(q.w)for(let i=1;i<q.length;i++){ // derenin yollarla kesiştiği yerlere köprü
    const a=q[i-1],b=q[i],l=rhash[(((a[1]+b[1])/2/HC)|0)*HX+(((a[0]+b[0])/2/HC)|0)];if(!l)continue;
    for(const k of l){const c=sa[k],d=sb[k],ax=nx[c],az=nz[c],ex=nx[d]-ax,ez=nz[d]-az,fx=b[0]-a[0],fz=b[1]-a[1],D=ex*fz-ez*fx;if(Math.abs(D)<1e-6)continue;const t=((a[0]-ax)*fz-(a[1]-az)*fx)/D,u=((a[0]-ax)*ez-(a[1]-az)*ex)/D;if(t<0||t>1||u<0||u>1)continue;
      const x=ax+ex*t,z=az+ez*t;hucre(x,z).f.push(["kopru",x,z,Math.atan2(ex,ez),(sc[k]===5?lerp(bh[c],bh[d],t):HWID[sc[k]])+(sc[k]>3?KAL:.6),lerp(ny[c],ny[d],t),a[2],1/Math.max(.45,Math.abs(D)/Math.hypot(ex,ez)/Math.hypot(fx,fz))])}
  }
}
const ESYA={
  lamba(Y,f){Y.yer(f[1],groundH(f[1],f[2]),f[2],f[3]);Y.silindir(.09,.06,6.6,0,0,0,0x5d6468,6);Y.kutu(.07,.07,1.5,0,6.6,.7,0x5d6468);Y.kutu(.24,.1,.62,0,6.55,1.5,0xbfc3c4);Y.kutu(.2,.03,.55,0,6.49,1.5,0xffffff,"isik");Y.q("havuz",[-7,.12,9],[7,.12,9],[7,.12,-5],[-7,.12,-5],[0,0,1,1],0xffffff)},
  lamba2(Y,f){Y.yer(f[1],groundH(f[1],f[2]),f[2],f[3]);Y.silindir(.13,.08,8.4,0,0,0,0x5d6468,8);Y.kutu(4.2,.08,.08,0,8.3,0,0x5d6468);for(const i of[2.1,-2.1]){Y.kutu(.75,.12,.28,i,8.28,0,0xbfc3c4);Y.kutu(.65,.03,.24,i,8.2,0,0xffffff,"isik")}Y.q("havuz",[-11,.14,11],[11,.14,11],[11,.14,-11],[-11,.14,-11],[0,0,1,1],0xffffff)},
  park(Y,f){ // havuz, banklar, anıt
    Y.yer(f[1],groundH(f[1],f[2]),f[2],.5);Y.silindir(4.2,4.2,.95,0,-.4,0,0xcfc8b8,24);Y.silindir(4.2,3.6,.02,0,.55,0,0xe0dacb,24);Y.silindir(3.6,.01,.02,0,.42,0,0x6fa9b8,24);Y.silindir(.5,.35,1.5,0,.3,0,0xd9d2c2,10);Y.silindir(.3,1.2,.3,0,1.7,0,0xd9d2c2,12);
    for(let i=0;i<8;i++){const a=i/8*6.283,x=Math.sin(a)*9,z=Math.cos(a)*9;Y.kutu(.5+Math.abs(Math.cos(a))*1.2,.1,.5+Math.abs(Math.sin(a))*1.2,x,.5,z,0x8a5a34);Y.kutu(.3,.8,.3,x,.1,z,0x55585a)}Y.kutu(1.6,3,1.6,0,.7,-15,0xdedad0);Y.kutu(.62,.8,.5,0,2.6,-15,0x5a4a34);Y.kubbe(.27,0,3.1,-15,0x5a4a34,10,4,1.3);
  },
  stat(Y,f){ // Atatürk Stadı
    const x0=f[1],z0=f[2],hw=31,hl=53,g=[-1,0,1].flatMap(i=>[-1,0,1].map(j=>groundH(x0+i*hw,z0+j*hl))),y=Math.max(...g)+.12,U=[0,0,1,1];Y.yer(x0,y,z0,0);Y.kutu(hw*2+9,4,hl*2+9,0,-2.03,0,0xa8452f);Y.q("cim",[-hw,.02,hl],[hw,.02,hl],[hw,.02,-hl],[-hw,.02,-hl],[0,0,20,34],0xb8e08c);
    const c=(w,l,x,z)=>Y.q("duzrenk",[x-w/2,.04,z+l/2],[x+w/2,.04,z+l/2],[x+w/2,.04,z-l/2],[x-w/2,.04,z-l/2],U,0xf4f4f0),a=28,b=49;
    for(const s of[1,-1]){c(.14,b*2,s*a,0);c(a*2,.14,0,s*b);c(34,.14,0,s*(b-16));c(.14,16,17,s*(b-8));c(.14,16,-17,s*(b-8));c(16,.14,0,s*(b-5.5));c(.14,5.5,8,s*(b-2.7));c(.14,5.5,-8,s*(b-2.7));for(const i of[3.66,-3.66])Y.kutu(.12,2.44,.12,i,1.22,s*b,0xffffff);Y.kutu(7.4,.12,.12,0,2.44,s*b,0xffffff)}c(a*2,.14,0,0);
    for(let i=0;i<40;i++){const t=i/40*6.283;c(.16+Math.abs(Math.cos(t))*1.3,.16+Math.abs(Math.sin(t))*1.3,Math.sin(t)*9.1,Math.cos(t)*9.1)}
    for(let r=0;r<6;r++){Y.kutu(.9,.45+r*.42,92,-hw-6.2-r*.9,(.45+r*.42)/2,0,0xbdb8ac);Y.kutu(.5,.36,90,-hw-6.3-r*.9,.62+r*.42,0,0xb8242a)}for(let i=-4;i<=4;i++)Y.kutu(.2,6.4,.2,-hw-11.6,3.2,i*11,0x8a9094);Y.q("sac",[-hw-4.4,6.9,47],[-hw-4.4,6.9,-47],[-hw-12.2,6.3,-47],[-hw-12.2,6.3,47],[0,0,30,3],0xd4d8d8);
    for(const i of[1,-1])for(const j of[1,-1]){Y.silindir(.25,.15,18,i*(hw+3),0,j*(hl-6),0x9aa0a4,8);Y.kutu(2.6,1.4,.3,i*(hw+3),18,j*(hl-6),0xdfe3e4)}for(let i=-9;i<=9;i++)Y.kutu(.08,2.4,.08,hw+4,1.2,i*6,0x3d7a50);for(const q of[.8,1.6,2.3])Y.kutu(.05,.06,hl*2+6,hw+4,q,0,0x3d7a50);
  },
  petrol(Y,f){Y.yer(f[1],groundH(f[1],f[2])+.1,f[2],0);Y.kutu(16,1,11,0,-.45,0,0x9a9892);for(const i of[-4.2,4.2]){Y.kutu(1.1,.2,4,i,.12,0,0xd8d4c8);Y.kutu(.35,4.8,.35,i,2.4,0,0xe8e8e6);for(const j of[-1.1,1.1]){Y.kutu(.6,1.7,.9,i,1.05,j,0xc9281f);Y.kutu(.62,.5,.7,i,1.35,j,0x1b2226)}}Y.kutu(14.5,.9,9.5,0,5.2,0,0xf0f0ee);Y.kutu(14.6,.4,9.6,0,5.2,0,0x1d5aa8);Y.kutu(12,.04,7,0,4.74,0,0xffffff,"isik");Y.kutu(1.6,5,.35,9.5,2.5,4,0x1d5aa8)},
  kopru(Y,f){const[,x,z,yaw,hw,y,su,k]=f,u=13*k;Y.yer(x,y,z,yaw);const al=Math.min(-2.6,su-y-2.8);for(const s of[1,-1]){Y.kutu(.45,-al+.1,u+5,s*(hw+.35),al/2,0,0xb9b2a2);Y.kutu(.5,-al-1.2,u-3,s*(hw+.36),al/2-.6,0,0x12171a);Y.kutu(.3,.95,u+5,s*(hw+.35),.45,0,0xc9c4b6);Y.kutu(.1,.08,u+5,s*(hw+.35),1.25,0,0x4f6a88);for(let i=-5;i<=5;i++)Y.kutu(.08,.4,.08,s*(hw+.35),1.08,i*(u+4)/10,0x4f6a88)}},
  kale(Y){ // Gevhernik: kaya kenarındaki sur kalıntıları, güney ucunda burç
    const K=MAPD.rock,R=rng(33),ST=[0xc8b898,0xb8a888,0xd2c2a0,0xada08a],U=[0,0,1,1];
    for(const s of[1,-1])for(let i=0;i+1<K.length;i++){const a=K[i],b=K[i+1],dx=(b[0]-a[0])*S,dz=(b[1]-a[1])*S,l=Math.hypot(dx,dz);for(let t=0;t<1;t+=3.4/l){if(R()<.22)continue;const hw=lerp(a[2],b[2],t)-7,x=a[0]*S+dx*t+dz/l*hw*s,z=a[1]*S+dz*t-dx/l*hw*s,h=1.4+R()*R()*6;Y.yer(x,baseH(x,z),z,Math.atan2(dx,dz));Y.kutu(1.3,h+2,3.7,0,h/2-1,0,pick1(ST,R),"tasduz")}}
    const p=K[0];for(const[a,b,w,h]of[[0,-4,9,13],[-9,-17,6,8],[8,-22,7,7],[2,-64,8,5]]){const x=p[0]*S+a,z=p[1]*S+b;Y.yer(x,baseH(x,z),z,.3);for(const[u,v,m,n]of[[0,w/2,w,1.2],[0,-w/2,w,1.2],[w/2,0,1.2,w],[-w/2,0,1.2,w]]){const q=h*(.55+R()*.5);Y.kutu(m,q+2,n,u,q/2-1,v,pick1(ST,R),"tasduz")}}
    const fx=p[0]*S,fz=p[1]*S-14;Y.yer(fx,baseH(fx,fz),fz,0);Y.silindir(.08,.05,11,0,0,0,0xe8e8e8,6);Y.q("duzrenk",[0,8.6,0],[4,8.6,0],[4,11,0],[0,11,0],U,0xe30a17);Y.q("duzrenk",[4,8.6,0],[0,8.6,0],[0,11,0],[4,11,0],U,0xe30a17);
  }
};
let aracGeo=null,aracMat; // gövde (tam beyaz köşeler) boyanır; cam, lastik, far ve plaka kendi renginde kalır // park etmiş araçlar: oyundaki araçların tek parça hâli
function aracSablon(){
  aracMat=new T3.MeshLambertMaterial({vertexColors:true});aracMat.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace("#include <color_vertex>","vColor=color;\n#ifdef USE_INSTANCING_COLOR\nif(min(color.r,min(color.g,color.b))>.97)vColor=instanceColor;\n#endif")};
  aracGeo=[0,1,2].map(t=>{
    const c=buildCar(t,0xffffff),P=[],N2=[],C=[],v=new T3.Vector3,nm=new T3.Matrix3,g=new T3.BufferGeometry,F=a=>new T3.Float32BufferAttribute(a,3);c.g.updateMatrixWorld(true);
    c.g.traverse(o=>{if(!o.isMesh)return;const a=(o.geometry.index?o.geometry.toNonIndexed():o.geometry).attributes,k=o.material.map?new T3.Color(.9,.9,.9):o.material.color.clone().multiplyScalar(o.material.vertexColors?1:.94),q=o.material.vertexColors?a.color:null;nm.getNormalMatrix(o.matrixWorld);for(let i=0;i<a.position.count;i++){v.fromBufferAttribute(a.position,i).applyMatrix4(o.matrixWorld);P.push(v.x,v.y,v.z);v.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize();N2.push(v.x,v.y,v.z);C.push(k.r*(q?q.getX(i):1),k.g*(q?q.getY(i):1),k.b*(q?q.getZ(i):1))}});
    g.setAttribute("position",F(P));g.setAttribute("normal",F(N2));g.setAttribute("color",F(C));return g;
  });
}
function hucreKur(c){
  const Y=new Yapi(c.x,c.z);for(const b of c.y)yapiKur(Y,b);for(const f of c.f)ESYA[f[0]](Y,f);c.m=Y.bitir(scene0);
  for(const t of[0,1,2]){const L=c.arac.filter(a=>a[3]===t);if(L.length)c.m.push(inst(aracGeo[t],aracMat,L.map(a=>{const s=Math.sin(a[2])*1.2,k=Math.cos(a[2])*1.2,f=groundH(a[0]+s,a[1]+k),r=groundH(a[0]-s,a[1]-k);return{x:a[0],z:a[1],y:(f+r)/2,a:a[2],tx:-Math.atan((f-r)/2.4),s:1,c:new T3.Color(a[4])}}),c.x,c.z,groundH(c.x,c.z),true))}
}
function initSehir(){initSehirDoku();
  {const R=rng(8);SM.tasduz=new T3.MeshLambertMaterial({vertexColors:true,map:ctex(cv(512,512,(d,w,h)=>{d.fillStyle="#857b6a";d.fillRect(0,0,w,h);for(let r=0;r<16;r++){let u=0;while(u<w){const b=Math.min(w-u,34+R()*50),q=182+R()*60|0;d.fillStyle=`rgb(${q},${q-8},${q-22})`;d.fillRect(u+1,r*32+1,b-2,30);u+=b}}}),true)})}
  aracSablon();planSehir();donat()}
function updSehir(cam,ms){
  const r=W.hafif?500:W.tel?[700,1000,1400][W.quality]:[900,1700,2600][W.quality],t0=performance.now(),want=[];
  if(sNight!==W.night){sNight=W.night;const e=W.night>.2?lerp(.45,.95,W.night):0;for(const k in SM)if(SM[k].emissiveMap||k==="cam")SM[k].emissiveIntensity=k==="tabela"?e*.5:e;isikMat.color.set(W.night>.2?0xffe2b0:0xd8d8d0);for(const c of sCells.values())if(c.m)for(const m of c.m)if(m.userData.gece)m.visible=W.night>.5}
  for(const c of sCells.values()){const d=Math.hypot(c.x-cam.x,c.z-cam.z);if(d<r&&!c.m)want.push([d,c]);else if(c.m&&d>r+(W.tel?200:500)){for(const m of c.m){scene0.remove(m);m.isInstancedMesh?m.dispose():m.geometry.dispose()}c.m=null}}
  want.sort((a,b)=>a[0]-b[0]);let n=0;for(const[,c]of want){hucreKur(c);n++;if(performance.now()-t0>ms)break}return want.length-n;
}
