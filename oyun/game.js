// Oyun: araçlar, sürüş fiziği, kamera, trafik, yarış, ses ve arayüz.
"use strict";
const $=s=>document.querySelector(s),store={get(k,d){try{return JSON.parse(localStorage.getItem("ardanuc."+k))??d}catch{return d}},set(k,v){try{localStorage.setItem("ardanuc."+k,JSON.stringify(v))}catch{}}};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

/* ---------- araçlar ---------- */
const CARS=[
  {id:"sedan",n:"Emektar sedan",d:"Arkadan itiş, asfaltta çevik",w:1.64,l:4.2,wb:2.5,tr:1.4,r:.3,pw:64,ma:5,vm:47,grip:1,off:.55,awd:0,hood:[.36,1.22,.7],tw:.18,jr:.62,js:"sac",delik:10,bij:4,pl:[[.46,2.133],[.71,-2.078]]},
  {id:"pikap",n:"4x4 pikap",d:"Toprak yolda ve yaylada rahat",w:1.82,l:4.9,wb:3,tr:1.55,r:.39,pw:72,ma:5.6,vm:44,grip:.95,off:.9,awd:1,hood:[.4,1.58,.95],tw:.25,jr:.6,js:"alti",jc:0xb9bdc0,dis:.035,pl:[[.6,2.53],[.82,-2.437]]},
  {id:"dolmus",n:"Köy minibüsü",d:"Ağır ve yüksek, viraja yavaş gir",w:1.86,l:4.8,wb:2.8,tr:1.6,r:.34,pw:46,ma:4,vm:37,grip:.86,off:.62,awd:0,hood:[.45,1.7,2.1],tw:.2,jr:.6,js:"sac",delik:9,pl:[[.5,2.49],[.74,-2.4]]},
  {id:"as250",n:"AS 250 kamyon",d:"Odun yüklü, ağır; inişte erken fren yap",w:2.3,l:7.2,wb:4.2,tr:1.95,r:.5,pw:40,ma:3.3,vm:27,grip:.8,off:.78,awd:0,hood:[.5,2.25,1.2],tw:.27,jr:.6,js:"sac",jc:0xe6e2d4,gk:0xa8201a,delik:8,bij:8,ice:.03,dis:.04,pl:[[.68,3.63],[.66,-3.66]]},
  {id:"cip",n:"Köşeli arazi cipi",d:"Güçlü 4x4, her yolda rahat ve hızlı",w:1.9,l:4.75,wb:2.86,tr:1.6,r:.405,pw:150,ma:7.2,vm:56,grip:1,off:.95,awd:1,hood:[.4,1.66,.5],tw:.26,jr:.66,js:"cift",jc:0x17181a,ju:0xb9bdc0,jk:0x202224,jd:.86,dis:.022,ti:0,tz:[1.42,-1.44],pl:[[.665,2.292],[.6,-2.345]]}];
const COLORS=[["Beyaz",0xe9e8e2],["Kırmızı",0xa81c1c],["Lacivert",0x1d3a6e],["Sarı",0xe0a818],["Yeşil",0x2c5a3c],["Gri",0x6d7276],["Siyah",0x08090b]];
let lampMat; // modeller araba.js içinde

/* ---------- durum ---------- */
let R3,scene,cam,car,rig,spot,mode="load",tNow=0,acc=0,auto=false,camMode=store.get("cam",0),lights=null,muted=store.get("mute",false);
const sel={car:store.get("car",0),col:store.get("col",0),start:store.get("start","Geçitli"),race:-1};
const TEL=matchMedia("(pointer:coarse)").matches;
W.quality=store.get("q",TEL?0:2);
// Telefon sayfayı ekrandayken kapattıysa (bellek bitti) iz kalır; sonraki açılış en tutumlu hâlde olur
const iz=v=>{try{v?sessionStorage.setItem("ardanuc.acik","1"):sessionStorage.removeItem("ardanuc.acik")}catch{}};
if(TEL){try{if(sessionStorage.getItem("ardanuc.acik")){if(W.quality>0){W.quality=0;store.set("q",0)}else store.set("hafif",true)}}catch{}iz(!document.hidden);addEventListener("pagehide",()=>iz(false));document.addEventListener("visibilitychange",()=>iz(!document.hidden))}
W.hafif=TEL&&store.get("hafif",false);if(W.hafif)W.quality=0;
let geri=null;try{geri=JSON.parse(sessionStorage.getItem("ardanuc.geri"));sessionStorage.removeItem("ardanuc.geri")}catch{}
const inp={st:0,th:0,br:0,hb:0},keys={},touch={l:0,r:0,g:0,b:0};
const newCar=()=>({x:0,y:0,z:0,yaw:0,vx:0,vz:0,vy:0,r:0,st:0,vf:0,vl:0,gy:0,air:0,pitch:0,roll:0,lp:0,lr:0,spin:0,surf:0,e:0,slip:0,gear:1,rpm:900,dist:0,hit:0,p:null,C:CARS[0]});
car=newCar();
function putCar(x,z,yaw){Object.assign(car,newCar(),{x,z,yaw,C:CARS[sel.car]});car.y=car.gy=physH(x,z,1e9);snapCam=true}
let snapCam=true;
function putOnRoute(s,dir=1){const o=routeAt(s),yaw=o.yaw+(dir>0?0:Math.PI);putCar(o.x-Math.cos(yaw)*o.l,o.z+Math.sin(yaw)*o.l,yaw)}
function toRoad(x,z,keepYaw){ // en yakın yola koy
  let b=-1,bd=1e12,bt=0;for(let i=0;i<sa.length;i++){const a=sa[i],ex=nx[sb[i]]-nx[a],ez=nz[sb[i]]-nz[a],t=clamp(((x-nx[a])*ex+(z-nz[a])*ez)/(ex*ex+ez*ez+1e-6),0,1),d=(nx[a]+ex*t-x)**2+(nz[a]+ez*t-z)**2;if(d<bd){bd=d;b=i;bt=t}}
  const a=sa[b],q=sb[b];let yaw=Math.atan2(nx[q]-nx[a],nz[q]-nz[a]);if(keepYaw!==undefined&&Math.abs(wrap(yaw-keepYaw))>Math.PI/2)yaw+=Math.PI;const o=sc[b]===0?2:sc[b]===5?lerp(2,5.2,sst(4.5,9,bh[a])):sc[b]===4?1.6:0;
  putCar(lerp(nx[a],nx[q],bt)-Math.cos(yaw)*o,lerp(nz[a],nz[q],bt)+Math.sin(yaw)*o,yaw);
}

/* ---------- sürüş fiziği ---------- */
const G=9.81,SUR={k:1.9,e:.05,rd:7,ru:3.6,g:1.25,sf:8,sr:9,d:.5};
function step(c,dt){
  const C=c.C,s=Math.sin(c.yaw),k=Math.cos(c.yaw);let vf=c.vx*s+c.vz*k,vl=c.vx*k-c.vz*s;
  const dk=brS.length&&deckQ(c.x,c.z)&&c.y>DK.h-1.8,on=roadQ(c.x,c.z),e=dk?-1:on?Q.e:99;c.e=e;c.surf=dk?0:e<.6?[0,1,2,3,0,0,1][Q.c]:e<KAL&&Q.c>3?2:4;c.cad=on&&e<6?sn[Q.seg]:0;c.ysn=on?Q.c:0;
  const mu=.98*C.grip*(c.surf===4?lerp(.5,.8,C.off):[1,.95,.88,lerp(.66,.86,C.off)][c.surf]);
  const hb=C.wb/2,ht=C.tr/2,H=(f,l)=>physH(c.x+s*f*hb+k*l*ht,c.z+k*f*hb-s*l*ht,c.y),fl=H(1,1),fr=H(1,-1),rl=H(-1,1),rr=H(-1,-1);
  const gy=(fl+fr+rl+rr)/4,sl=(fl+fr-rl-rr)/2/C.wb,sr=(fl+rl-fr-rr)/2/C.tr;
  const maxSt=Math.min(.62,Math.atan(C.wb*mu*G*SUR.k/Math.max(vf*vf,1))+SUR.e),tg=inp.st*maxSt,rate=(Math.abs(tg)<Math.abs(c.st)||tg*c.st<0?SUR.rd:SUR.ru)*dt;c.st+=clamp(tg-c.st,-rate,rate);
  let ax=0,al=0;c.slip=0;
  if(c.y<=gy+.1){
    const cs=1/Math.hypot(1,sl,sr);let drive=0,brk=0;
    if(inp.th>0){if(vf<-.5)brk=inp.th*8.5;else drive=inp.th*Math.min(C.ma,C.pw/Math.max(vf,4))}
    if(inp.br>0){if(vf>.6)brk=inp.br*9;else if(vf>-7)drive=-inp.br*3.2}
    const tr=mu*G*cs*(C.awd?1:.62);if(Math.abs(drive)>tr){c.slip=Math.abs(drive)-tr;drive=Math.sign(drive)*tr}
    brk=Math.min(brk+(inp.hb?4:0),mu*G*cs);
    const drag=(C.pw/C.vm**3)*vf*Math.abs(vf)+clamp(vf,-1,1)*(c.surf===4?lerp(2.4,1.1,C.off)+Math.abs(vf)*.07:c.surf===3?.45:.16)+(drive?0:clamp(vf/5,-1,1)*.45);
    ax=drive-drag-G*sl*cs;al=-G*sr*cs;
    const stop=brk*dt;if(Math.abs(vf)<=stop+.02&&brk){c.vx-=s*vf;c.vz-=k*vf;vf=0;if(brk>Math.abs(G*sl))ax=0}else ax-=Math.sign(vf)*brk;
    if(!inp.th&&!inp.br&&Math.abs(vf)<.5&&Math.abs(sl)<.5){ax=0;c.vx-=s*vf*.2;c.vz-=k*vf*.2}
    const kd=vf<0?0:clamp((vf-2.5)/4,0,1),a=C.wb*.49,b=C.wb*.51,av=Math.max(Math.abs(vf),2.5);
    const sf=Math.atan2(vl+a*c.r,av)-c.st,sb2=Math.atan2(vl-b*c.r,av),gr=(inp.hb?.42:1.08)*(C.awd?1:1-.12*clamp(inp.th*(1-vf/30),0,1));
    const Ff=-mu*G*cs*.5*SUR.g*Math.tanh(SUR.sf*sf),Fr=-mu*G*cs*.5*SUR.g*gr*Math.tanh(SUR.sr*sb2);
    al=lerp(al*.2,Ff+Fr+al*.6,kd);c.r+=((a*Ff*Math.cos(c.st)-b*Fr)/(C.wb*C.wb*.27))*dt*kd;c.r-=c.r*dt*SUR.d*kd;
    c.r+=(vf*Math.tan(c.st)/C.wb-c.r)*(1-kd)*Math.min(1,dt*14);const kl=vl*(1-kd)*Math.min(1,dt*12);c.vx-=k*kl;c.vz+=s*kl;
    c.slip=Math.max(c.slip*.5,(Math.abs(sb2)-.13)*8*kd);
    const vgy=clamp((gy-c.gy)/dt,-14,14);if(c.air>.25){c.hit=Math.max(c.hit,clamp(-(c.vy-vgy)/9,0,1));}
    c.air=0;c.y=gy;c.vy+=(vgy-c.vy)*Math.min(1,dt*18);
  }else{c.air+=dt;c.vy-=G*dt;c.y=Math.max(gy,c.y+c.vy*dt)}
  if(c.air===0){c.y+=0}
  c.gy=gy;c.vx+=(s*ax+k*al)*dt;c.vz+=(k*ax-s*al)*dt;c.yaw+=c.r*dt;c.x+=c.vx*dt;c.z+=c.vz*dt;c.vf=vf;c.vl=vl;c.dist+=Math.abs(vf)*dt;c.spin+=vf/C.r*dt;
  const f=Math.min(1,dt*(c.air?1:11));c.pitch+=(-Math.atan(sl)-c.pitch)*f;c.roll+=(Math.atan(sr)-c.roll)*f;
  c.lp+=(clamp(-ax*.006,-.05,.05)-c.lp)*Math.min(1,dt*6);c.lr+=(clamp(vf*c.r*.0085,-.09,.09)-c.lr)*Math.min(1,dt*6);
  collide(c);
  const m=14,X0=IL?IL.I0*ILS:0,Z0=IL?IL.J0*ILS:0,X1=IL?IL.I1*ILS:WW,Z1=IL?IL.J1*ILS:WH;if(c.x<X0+m||c.z<Z0+m||c.x>X1-m||c.z>Z1-m){c.x=clamp(c.x,X0+m,X1-m);c.z=clamp(c.z,Z0+m,Z1-m);c.vx*=.2;c.vz*=.2;toast("Haritanın sonu. Geri dönmek için aracı çevir.")}
}
function bounce(c,nxx,nzz,pen,rest){c.x+=nxx*pen;c.z+=nzz*pen;const vn=c.vx*nxx+c.vz*nzz;if(vn<0){c.vx-=nxx*vn*(1+rest);c.vz-=nzz*vn*(1+rest);const f=1-clamp(-vn*.02,0,.3);c.vx*=f;c.vz*=f;c.hit=Math.max(c.hit,clamp(-vn/14,0,1));return-vn}return 0}
function collide(c){
  const C=c.C,r=C.w/2,o=C.l/2-r,s=Math.sin(c.yaw),k=Math.cos(c.yaw);
  for(const f of[1,-1]){
    const px=()=>c.x+s*o*f,pz=()=>c.z+k*o*f,x0=px(),z0=pz(),turn=(nX,nZ,v)=>{if(v>.5)c.r+=clamp((nX*k-nZ*s)*f*v*.22,-1.2,1.2)};
    const t=treeCells.get((z0/TC|0)*4096+(x0/TC|0));
    if(t)for(const[tx,tz,tr]of t.col){const dx=px()-tx,dz=pz()-tz;if(dx>3||dx<-3||dz>3||dz<-3)continue;const d=Math.hypot(dx,dz)||.01;if(d<tr+r)turn(dx/d,dz/d,bounce(c,dx/d,dz/d,tr+r-d,.25))}
    const l=colH.get((z0/CC|0)*4096+(x0/CC|0));
    if(l)for(const h of l){
      if(h.top&&c.y>h.top)continue;const dx=px()-h.x,dz=pz()-h.z;
      if(h.w){const lx=dx*h.c-dz*h.s,lz=dx*h.s+dz*h.c;if(Math.abs(lx)>h.w+r||Math.abs(lz)>h.d+r)continue;
        let qx=lx-clamp(lx,-h.w,h.w),qz=lz-clamp(lz,-h.d,h.d),d=Math.hypot(qx,qz),pen=r-d;
        if(d<1e-4){if(h.w-Math.abs(lx)<h.d-Math.abs(lz)){qx=Math.sign(lx)||1;qz=0;pen=h.w-Math.abs(lx)+r}else{qz=Math.sign(lz)||1;qx=0;pen=h.d-Math.abs(lz)+r}d=1}
        if(pen>0){const a=qx/d,b=qz/d,X=a*h.c+b*h.s,Z=-a*h.s+b*h.c;turn(X,Z,bounce(c,X,Z,pen,.2))}
      }else{const d=Math.hypot(dx,dz)||.01;if(d<h.r+r)turn(dx/d,dz/d,bounce(c,dx/d,dz/d,h.r+r-d,.25))}
    }
    const X=px(),Z=pz();
    if(brS.length&&deckQ(X,Z,HWID[0]+2.2)&&c.y>DK.h-1.8&&DK.seg!==brS[0]&&DK.seg!==brS[brS.length-1]){const k2=DK.seg,ex=nx[sb[k2]]-nx[sa[k2]],ez=nz[sb[k2]]-nz[sa[k2]],L=Math.hypot(ex,ez),sg=Math.sign(DK.lat),lim=HWID[0]+.75-r;if(Math.abs(DK.lat)>lim)turn(-sg*ez/L,sg*ex/L,bounce(c,-sg*ez/L,sg*ex/L,Math.abs(DK.lat)-lim,.15))}
    if(roadQ(X,Z)&&Q.c===0){const a=sa[Q.seg],b=sb[Q.seg],ex=nx[b]-nx[a],ez=nz[b]-nz[a],L=Math.hypot(ex,ez),lx=ez/L,lz=-ex/L,lat=(X-nx[a])*lx+(Z-nz[a])*lz,sg=Math.sign(lat),lim=HWID[0]+.95-r;
      if(Math.abs(lat)>lim&&Math.abs(lat)<lim+1.5&&(sg>0?railL:railR)[Q.seg])turn(-sg*lx,-sg*lz,bounce(c,-sg*lx,-sg*lz,Math.abs(lat)-lim,.15))}
    for(const q of traffic)for(const g of[1,-1]){const O=q.C.l/2-q.C.w/2,dx=px()-q.x-Math.sin(q.yaw)*O*g,dz=pz()-q.z-Math.cos(q.yaw)*O*g,d=Math.hypot(dx,dz)||.01,m=r+q.C.w/2;if(d<m){const v=bounce(c,dx/d,dz/d,m-d,.1);turn(dx/d,dz/d,v);if(v>1){q.stun=3;q.v*=.3}}}
  }
}

/* ---------- otomatik sürüş ---------- */
let rp={s:0,d:0};const ro={};
function trackRoute(c,force){ // ana yol üzerindeki konum
  if(force||rp.d>60||rp.i===undefined){Object.assign(rp,routeNear(c.x,c.z));rp.i=rIdx(rp.s)}
  let b=rp.i,bd=1e12;for(let i=Math.max(0,rp.i-12);i<Math.min(RT.length,rp.i+13);i++){const d=(nx[RT[i]]-c.x)**2+(nz[RT[i]]-c.z)**2;if(d<bd){bd=d;b=i}}rp.i=b;rp.s=rs[b];rp.d=Math.sqrt(bd);
}
function autopilot(c){
  trackRoute(c);const o=routeAt(rp.s,ro),dir=Math.cos(o.yaw-c.yaw)>=0?1:-1,look=5+Math.abs(c.vf)*.5,t=routeAt(rp.s+dir*look,ro),yaw=t.yaw+(dir>0?0:Math.PI),tx=t.x-Math.cos(yaw)*t.l,tz=t.z+Math.sin(yaw)*t.l;
  inp.st=clamp(wrap(Math.atan2(tx-c.x,tz-c.z)-c.yaw)*2.4,-1,1);let v=c.C.grip*routeAt(rp.s,ro).v;for(let d=6;d<110;d+=8)v=Math.min(v,Math.sqrt(routeAt(rp.s+dir*d,ro).v**2+2*2*d)*c.C.grip);
  for(const q of traffic){const a=(q.s-rp.s)*dir;if(q.dir===dir&&a>0&&a<30)v=Math.min(v,Math.max(0,q.v*(a-7)/12))}
  const e=v-c.vf;inp.th=clamp(e*.5,0,1);inp.br=e<-.4&&c.vf>1?clamp(-e*.45,0,1):0;inp.hb=0;
}

/* ---------- trafik ---------- */
const traffic=[];
function updTraffic(dt){
  const want=mode==="play"&&rp.d<700?[4,7,9][W.quality]:0;
  if(traffic.length<want&&Math.random()<dt*2.5){const s=rp.s+(Math.random()<.5?-1:1)*(260+Math.random()*800),dir=Math.random()<.5?1:-1;if(s>60&&s<RLEN-60&&traffic.every(q=>Math.abs(q.s-s)>40)){const t=[0,0,0,1,1,2,2,3,4][Math.random()*9|0],m=buildCar(t,COLORS[Math.random()*COLORS.length|0][1],"08 "+["AB","AC","AD","AF"][Math.random()*4|0]+" "+(100+Math.random()*899|0),W.tel?1:2);scene.add(m.g);traffic.push({s,dir,t,m,C:CARS[t],v:8,k:.62+Math.random()*.25,stun:0,x:0,z:0,yaw:0,y:0,spin:0,ilk:1})}}
  for(let i=traffic.length-1;i>=0;i--){
    const q=traffic[i];if(!want&&mode!=="pause"||Math.abs(q.s-rp.s)>1300||q.s<20||q.s>RLEN-20){scene.remove(q.m.g);q.m.at();traffic.splice(i,1);continue}
    let v=99;for(let d=0;d<40;d+=8)v=Math.min(v,Math.sqrt(routeAt(q.s+q.dir*d,ro).v**2+6*d));v=Math.min(v*q.k,19);
    const dx=car.x-q.x,dz=car.z-q.z,s=Math.sin(q.yaw),k=Math.cos(q.yaw),ah=dx*s+dz*k,lat=dx*k-dz*s;
    if(ah>0&&ah<11+q.v*1.3&&Math.abs(lat)<2.1){v=Math.min(v,Math.max(0,(ah-6.5)*.8));if(v<2&&!q.hk){q.hk=1;horn(.25,Math.hypot(dx,dz))}}else if(ah<-10)q.hk=0;
    for(const p of traffic)if(p!==q&&p.dir===q.dir){const a=(p.s-q.s)*q.dir;if(a>0&&a<24)v=Math.min(v,Math.max(0,(a-8)*.8))}
    if(q.stun>0){q.stun-=dt;v=0}q.v+=clamp(v-q.v,-7*dt,2.2*dt);q.s+=q.dir*q.v*dt;
    const yer=s=>{const o=routeAt(s,ro),y=o.yaw+(q.dir>0?0:Math.PI);return[o.x-Math.cos(y)*o.l,o.z+Math.sin(y)*o.l]},A=yer(q.s-q.dir*3),B=yer(q.s+q.dir*3),hy=Math.atan2(B[0]-A[0],B[1]-A[1]);q.yaw=q.ilk?hy:q.yaw+wrap(hy-q.yaw)*Math.min(1,dt*8);q.ilk=0;q.x=(A[0]+B[0])/2;q.z=(A[1]+B[1])/2;const hb=q.C.wb/2,a=physH(q.x+Math.sin(q.yaw)*hb,q.z+Math.cos(q.yaw)*hb,1e9),b=physH(q.x-Math.sin(q.yaw)*hb,q.z-Math.cos(q.yaw)*hb,1e9);
    const yy=(a+b)/2+.035;q.y=q.y&&Math.abs(q.y-yy)<2?lerp(q.y,yy,Math.min(1,dt*14)):yy;q.m.g.position.set(q.x,q.y,q.z);q.m.g.rotation.set(-Math.atan((a-b)/q.C.wb),q.yaw,0,"YXZ");q.spin+=q.v/q.C.r*dt;for(const w of q.m.wh)w.m.rotation.x=q.spin;q.m.tail.color.set(v<q.v-.5?0xff2a1a:W.night>.2?0xb01810:0x8a1010);
  }
}

/* ---------- toz ve parçacık ---------- */
const puffs=[];let puffI=0;
function initPuffs(){const t=ctex(cv(64,64,g=>{const r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,"rgba(255,255,255,.8)");r.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=r;g.fillRect(0,0,64,64)}));for(let i=0;i<70;i++){const m=new T3.Sprite(new T3.SpriteMaterial({map:t,transparent:true,depthWrite:false,opacity:0}));m.visible=false;scene.add(m);puffs.push({m,l:0})}}
function puff(x,y,z,c,s){const p=puffs[puffI++%puffs.length];p.l=p.L=1+Math.random()*.6;p.s=s;p.vy=.5+Math.random()*.7;p.m.position.set(x,y,z);p.m.material.color.set(c);p.m.visible=true}
function updPuffs(dt){for(const p of puffs)if(p.l>0){p.l-=dt;const q=1-p.l/p.L;p.m.position.y+=p.vy*dt;p.m.scale.setScalar(p.s*(.6+q*3));p.m.material.opacity=.34*(1-q)*Math.min(1,q*8)*(W.night>.9?.3:1);if(p.l<=0)p.m.visible=false}}

/* ---------- ses ---------- */
let AC,snd;
function initAudio(){
  if(AC){AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)}catch{return}
  const m=AC.createGain();m.gain.value=muted?0:.5;m.connect(AC.destination);const f=AC.createBiquadFilter();f.type="lowpass";f.frequency.value=500;f.Q.value=2;const eg=AC.createGain();eg.gain.value=0;f.connect(eg).connect(m);
  const o=[1,.5,2.01].map((k,i)=>{const q=AC.createOscillator(),g=AC.createGain();q.type=i===1?"square":"sawtooth";g.gain.value=[.5,.35,.14][i];q.connect(g).connect(f);q.start();return[q,k]});
  const nb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const nz2=(type,fr,q)=>{const s=AC.createBufferSource();s.buffer=nb;s.loop=true;const b=AC.createBiquadFilter();b.type=type;b.frequency.value=fr;b.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(b).connect(g).connect(m);s.start();return{g,b}};
  snd={m,f,eg,o,road:nz2("lowpass",420,.5),skid:nz2("bandpass",1500,5),nb};
}
function updAudio(){if(!AC)return;const t=AC.currentTime,on=mode==="play"||mode==="count",c=car,S2=(p,v,k=.06)=>p.setTargetAtTime(v,t,k),f=c.rpm/60*2;for(const[o,k]of snd.o)S2(o.frequency,f*k,.03);S2(snd.f.frequency,260+c.rpm*.16+inp.th*700);S2(snd.eg.gain,on?.1+inp.th*.13:0);const v=Math.abs(c.vf);S2(snd.road.g.gain,on&&!c.air?clamp(v/40,0,1)*(c.surf>2?.55:.25):0);S2(snd.road.b.frequency,c.surf>2?700:350+v*12);S2(snd.skid.g.gain,on&&c.surf<3&&c.slip>.25?clamp(c.slip*.12,0,.22):0)}
function horn(v=.3,dist=0){if(!AC)return;const g=AC.createGain(),t=AC.currentTime;g.gain.value=v/(1+dist/15);g.gain.setValueAtTime(g.gain.value,t+.35);g.gain.linearRampToValueAtTime(0,t+.42);g.connect(snd.m);for(const f of[392,494]){const o=AC.createOscillator();o.type="square";o.frequency.value=f;o.connect(g);o.start();o.stop(t+.45)}}
function thud(v){if(!AC)return;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime;s.buffer=snd.nb;f.type="lowpass";f.frequency.value=300+v*900;g.gain.setValueAtTime(v*.9,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);s.connect(f).connect(g).connect(snd.m);s.start(t,Math.random());s.stop(t+.32)}
function beep(f,l=.14){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.frequency.value=f;g.gain.setValueAtTime(.3,t);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(g).connect(snd.m);o.start();o.stop(t+l)}

/* ---------- yarış ---------- */
const fmt=t=>`${Math.floor(t/60)}:${(t%60).toFixed(1).padStart(4,"0").replace(".",",")}`;
let RACES=[],race=null;
function initRaces(){
  const v=Object.fromEntries(W.villages),mk=(id,n,a,b)=>{let T=0;for(let i=rIdx(a);i<rIdx(b);i++)T+=(rs[i+1]-rs[i])/rv[i];const g=Math.max(1,Math.round((b-a)/650));return{id,n,a,b,km:(b-a)/1000,gates:Array.from({length:g},(_,i)=>a+(b-a)*(i+1)/g),med:[T*.86,T*1.02,T*1.3].map(Math.round)}};
  RACES=[mk("ag","Ardanuç → Geçitli",v["Ardanuç"],v["Geçitli"]),mk("gg","Güleş → Geçitli",v["Güleş"],v["Geçitli"]),mk("gh","Geçitli → Hive Yaylası",v["Geçitli"],v["Hive Yaylası"]),mk("tum2","Bütün yol",150,RLEN-120)];
}
const medal=(r,t)=>t<=r.med[0]?"Altın":t<=r.med[1]?"Gümüş":t<=r.med[2]?"Bronz":"Tamamlandı";
function gate(s,txt){const o=routeAt(s),g=new T3.Group(),b=new Bag;for(const x of[-5.6,5.6])b.box(.22,6.4,.22,x,2.6,0,0xd8dcde);b.box(11.4,1.3,.14,0,5.4,0,0x0a4da0);g.add(new T3.Mesh(b.geo(),bldMat));const t=ctex(cv(1024,112,(c)=>{c.fillStyle="#0a4da0";c.fillRect(0,0,1024,112);c.strokeStyle="#fff";c.lineWidth=7;c.strokeRect(9,9,1006,94);c.fillStyle="#fff";c.font="800 66px Overpass,Arial";c.textAlign="center";c.textBaseline="middle";c.fillText(txt,512,60)}));
  for(const d of[1,-1]){const m=new T3.Mesh(new T3.PlaneGeometry(11.2,1.22),new T3.MeshBasicMaterial({map:t}));m.position.set(0,5.4,d*.09);m.rotation.y=d>0?0:Math.PI;g.add(m)}g.position.set(o.x,groundH(o.x,o.z),o.z);g.rotation.y=o.yaw;scene.add(g);return g}
function startRace(i){endRace();const r=RACES[i];putOnRoute(r.a,1);race={r,i:0,t:0,cd:3.6,g:null};nextGate();mode="count";auto=false}
function nextGate(){if(race.g)scene.remove(race.g);const{r,i}=race;race.g=gate(r.gates[i],i===r.gates.length-1?"VARIŞ":`${i+1} / ${r.gates.length}`)}
function endRace(){if(race?.g)scene.remove(race.g);race=null;$("#race").hidden=true}
function updRace(dt){
  if(!race)return;const r=race.r;
  if(mode==="count"){const a=Math.ceil(race.cd);race.cd-=dt;const b=Math.ceil(race.cd);if(b!==a&&b>0&&b<4){big(String(b));beep(440)}if(race.cd<=0){mode="play";big("Haydi!");beep(880,.4)}}
  else if(mode==="play"){race.t+=dt;const gs=r.gates[race.i],o=routeAt(gs,ro),dx=car.x-o.x,dz=car.z-o.z,f=dx*Math.sin(o.yaw)+dz*Math.cos(o.yaw);
    if(f>-1&&f<14&&Math.hypot(dx,dz)<15){race.i++;beep(990,.2);if(race.i>=r.gates.length){const t=race.t,best=store.get("best."+r.id,null),rec=best===null||t<best;if(rec)store.set("best."+r.id,t);const md=medal(r,t);endRace();showEnd(r,t,md,rec,best)}else nextGate()}}
  if(race){$("#race").hidden=false;$("#rt").textContent=fmt(race.t);$("#rg").textContent=`Kapı ${race.i} / ${r.gates.length}`;$("#rn").textContent=r.n}
}

/* ---------- arayüz ---------- */
let toastT=0,bigT=0,vil=null;
function toast(t){$("#toast").textContent=t;$("#toast").classList.add("on");toastT=3}
function big(t){$("#big").textContent=t;$("#big").classList.add("on");bigT=.8}
const show=(id,v)=>{$(id).hidden=!v};
function setMode(m){mode=m;if(m==="end"||m==="menu")$("#big").classList.remove("on");show("#menu",m==="menu");show("#hud",m!=="menu"&&m!=="load");show("#pause",m==="pause");show("#end",m==="end");show("#mapv",m==="map");document.body.classList.toggle("drv",m==="play"||m==="count")}
function showEnd(r,t,md,rec,best){setMode("end");$("#em").textContent=md;$("#et").textContent=fmt(t);$("#en").textContent=r.n;$("#eb").textContent=rec?(best?`Yeni rekor! Önceki: ${fmt(best)}`:"İlk derecen kaydedildi."):`Rekorun: ${fmt(best)}`;$("#eg").textContent=`Altın ${fmt(r.med[0])}, gümüş ${fmt(r.med[1])}, bronz ${fmt(r.med[2])}`;sel.race=RACES.indexOf(r)}
function refreshRig(){if(rig){scene.remove(rig.g);rig.at()}rig=buildCar(sel.car,COLORS[sel.col][1]);rig.g.add(spot,spot.target);spot.position.set(0,2.4,rig.C.l/2-.4);spot.target.position.set(0,-.4,24);scene.add(rig.g);car.C=CARS[sel.car]}
const STARTS=["Ardanuç","Bulanık","Güleş","Geçitli","Hive Yaylası",...(window.IL?["Artvin","Şavşat","Borçka","Hopa","Arhavi","Kemalpaşa","Murgul","Yusufeli"]:[])];
function menuStart(){const iy=ilYer(sel.start);if(iy){putCar(iy[4],iy[5],iy[6]);car.y=car.gy=iy[7];car.ilBekle=1;trackRoute(car,true);return}putOnRoute(Object.fromEntries(W.villages)[sel.start]-({"Güleş":330,"Ardanuç":-40}[sel.start]??120),1);trackRoute(car,true)}
function drawMenu(){
  const chip=(k,i,l,on,x="")=>`<button data-${k}="${i}" aria-pressed="${on}" ${x}>${l}</button>`;
  $("#mc").innerHTML=CARS.map((c,i)=>chip("car",i,`<b>${c.n}</b><span>${c.d}</span>`,i===sel.car)).join("");
  $("#mk").innerHTML=COLORS.map((c,i)=>chip("col",i,"",i===sel.col,`aria-label="${c[0]}" title="${c[0]}" style="--c:#${c[1].toString(16).padStart(6,"0")}"`)).join("");
  $("#ms").innerHTML=STARTS.map(s=>chip("start",s,s,s===sel.start&&sel.race<0)).join("");
  $("#mr").innerHTML=RACES.map((r,i)=>{const b=store.get("best."+r.id,null);return chip("race",i,`<b>${r.n}</b><span>${r.km.toLocaleString("tr",{maximumFractionDigits:1})} km, ${b?`rekor ${fmt(b)} (${medal(r,b)})`:`altın ${fmt(r.med[0])}`}</span>`,i===sel.race)}).join("");
  $("#mt").innerHTML=TIMES.map((t,i)=>chip("time",i,t.n,i===W.time)).join("");$("#mq").innerHTML=["Düşük","Orta","Yüksek"].map((t,i)=>chip("q",i,t,i===W.quality)).join("");
  $("#go").textContent=sel.race<0?`${sel.start} köyünden yola çık`.replace("Hive Yaylası köyünden","Hive Yaylası'ndan").replace("Ardanuç köyünden","Ardanuç'tan"):"Yarışa başla";
}
function applyQ(){R3.setPixelRatio(Math.min(devicePixelRatio,(TEL?[1.1,1.4,1.8]:[.8,1.15,1.6])[W.quality]));sun.castShadow=W.quality>0;R3.shadowMap.enabled=W.quality>0;scene.traverse(o=>{if(o.material)o.material.needsUpdate=true});resize()}
let wl=null;
async function uyanik(){try{if(TEL&&!wl&&navigator.wakeLock){wl=await navigator.wakeLock.request("screen");wl.addEventListener("release",()=>wl=null)}}catch{wl=null}} // ekran sürerken kararmasın
// telefonda yola çıkınca tam ekran ve yatay kilit (dik tutulan telefonda telefon.html zaten yatay çizer)
async function tamEkran(){if(!TEL)return;const d=(parent||window).document;try{if(!d.fullscreenElement)await d.documentElement.requestFullscreen?.({navigationUI:"hide"});await parent.screen.orientation?.lock?.("landscape")}catch(e){}}
function go(){tamEkran();uyanik();initAudio();store.set("car",sel.car);store.set("col",sel.col);store.set("start",sel.start);if(sel.race>=0){startRace(sel.race);setMode("count")}else{endRace();menuStart();setMode("play");toast(matchMedia("(pointer:coarse)").matches?"İyi yolculuklar!":"W A S D veya ok tuşlarıyla sür. O: otomatik sürüş, M: harita")}trackRoute(car,true);$("#go").blur()}
function bindUI(){
  $("#menu").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;if(d.car){if(+d.car===4&&sel.car!==4)sel.col=6;sel.car=+d.car;refreshRig()}if(d.col){sel.col=+d.col;refreshRig()}if(d.start){sel.start=d.start;sel.race=-1;menuStart()}if(d.race){sel.race=+d.race;putOnRoute(RACES[sel.race].a,1);trackRoute(car,true)}if(d.time){setTime(+d.time);store.set("time",+d.time)}if(d.q){W.quality=+d.q;store.set("q",W.quality);store.set("hafif",false);applyQ()}if(b.id==="go")return go();drawMenu()});
  $("#pr").onclick=()=>{uyanik();tamEkran();setMode(race&&race.cd>0?"count":"play")};$("#pm").onclick=$("#ex").onclick=()=>{endRace();auto=false;setMode("menu");if(sel.race<0)menuStart();else{putOnRoute(RACES[sel.race].a,1);trackRoute(car,true)}drawMenu()};$("#pa").onclick=$("#ea").onclick=()=>{if(sel.race>=0){startRace(sel.race);setMode("count")}else{menuStart();setMode("play")}};
  $("#bm").onclick=openMap;$("#mil").onclick=()=>{mapIl=!mapIl;openMap()};$("#bp").onclick=()=>setMode("pause");$("#bc").onclick=()=>key("KeyC");$("#br").onclick=()=>key("KeyR");$("#bo").onclick=()=>key("KeyO");$("#mx").onclick=()=>setMode("play");
  $("#mapc").addEventListener("click",e=>{const r=e.target.getBoundingClientRect(),T=mapT,x=T?T.x0+(e.clientX-r.left)/r.width*T.w:(e.clientX-r.left)/r.width*WW,z=T?T.z0+(e.clientY-r.top)/r.height*T.h:(e.clientY-r.top)/r.height*WH;if(race){toast("Yarış sırasında ışınlanamazsın.");return}toRoad(x,z);trackRoute(car,true);setMode("play");toast("En yakın yola konuldun.")});
  for(const[id,k]of[["#tl","l"],["#tr","r"],["#tg","g"],["#tb","b"]]){const b=$(id),f=v=>e=>{e.preventDefault();touch[k]=v;b.classList.toggle("dn",!!v)};b.addEventListener("pointerdown",e=>{f(1)(e);try{b.releasePointerCapture(e.pointerId)}catch{}});b.addEventListener("pointerenter",e=>{if(e.pointerType==="touch")f(1)(e)});for(const q of["pointerup","pointercancel","pointerleave"])b.addEventListener(q,f(0));b.addEventListener("touchstart",e=>e.preventDefault(),{passive:false})}
  addEventListener("contextmenu",e=>{if(TEL)e.preventDefault()});for(const q of["gesturestart","dblclick"])document.addEventListener(q,e=>e.preventDefault());
  if(/\/oyun\//.test(location.pathname))show("#geri",true);
  // Telefon grafik belleğini geri alırsa (başka uygulamaya geçince de olur) oyun aynı yerden kendiliğinden açılır
  $("#c").addEventListener("webglcontextlost",e=>{
    e.preventDefault();setMode("load");show("#load",true);$("#lt").textContent="Oyun kaldığı yerden yeniden açılıyor";
    const n=geri&&Date.now()-geri.t<240000?geri.n+1:1,acik=!document.hidden;
    if(acik&&TEL){if(W.quality>0)store.set("q",0);else store.set("hafif",true)}
    try{sessionStorage.setItem("ardanuc.geri",JSON.stringify({x:car.x,z:car.z,yaw:car.yaw,s:race?0:1,t:Date.now(),n}))}catch{}
    if(n>3){$("#lt").innerHTML='Telefonun belleği yetmedi. Açık diğer uygulamaları ve sekmeleri kapatıp yeniden dene. <button class="pri" onclick="location.reload()">Yeniden aç</button>';return}
    const yenile=()=>setTimeout(()=>location.reload(),400);if(acik)yenile();else document.addEventListener("visibilitychange",()=>{if(!document.hidden)yenile()});
  });
  addEventListener("keydown",e=>{if(mode==="load")return;if(/^(Arrow|Space)/.test(e.code)&&mode!=="menu")e.preventDefault();if(!e.repeat)key(e.code);keys[e.code]=1});addEventListener("keyup",e=>{keys[e.code]=0});
  addEventListener("blur",()=>{for(const k in keys)keys[k]=0});addEventListener("orientationchange",()=>setTimeout(resize,300));document.addEventListener("visibilitychange",()=>{if(document.hidden)for(const k in touch)touch[k]=0;else if(mode!=="load"&&AC?.state==="suspended")AC.resume();if(document.hidden&&mode==="play"&&!window.__noPause)setMode("pause")});addEventListener("resize",resize);
}
function key(c){
  if(c==="KeyN"){muted=!muted;store.set("mute",muted);if(snd)snd.m.gain.value=muted?0:.5;toast(muted?"Ses kapalı":"Ses açık")}
  if(c==="KeyT"){setTime((W.time+1)%4);store.set("time",W.time);toast(TIMES[W.time].n);if(mode==="menu")drawMenu()}
  if(mode==="menu"){if(c==="Enter"&&document.activeElement?.tagName!=="BUTTON")go();return}
  if(c==="Escape"||c==="KeyP"){if(mode==="play"||mode==="count")setMode("pause");else if(mode==="pause")$("#pr").onclick();else if(mode==="map")setMode("play")}
  if(c==="KeyM"){if(mode==="play")openMap();else if(mode==="map")setMode("play")}
  if(mode!=="play")return;
  if(c==="KeyC"){camMode=(camMode+1)%4;store.set("cam",camMode);snapCam=true;toast(["Takip kamerası","Uzak kamera","Kaput kamerası","Drone"][camMode])}
  if(c==="KeyR"){toRoad(car.x,car.z,car.yaw);trackRoute(car,true)}
  if(c==="KeyL"){lights=lights===null?!(W.night>0):!lights;toast(lights?"Farlar açık":"Farlar kapalı")}
  if(c==="KeyH")horn();
  if(c==="KeyO"){if(race){toast("Yarışta otomatik sürüş kapalı.");return}auto=!auto;if(auto){trackRoute(car,true);if(rp.d>7){const y=car.yaw;putOnRoute(rp.s,Math.cos(routeAt(rp.s).yaw-y)>=0?1:-1)}}toast(auto?"Otomatik sürüş açık, manzaranın tadını çıkar":"Direksiyon sende")}
}
function readInput(){
  const k=(...a)=>a.some(q=>keys[q])?1:0;let st=k("KeyA","ArrowLeft")+touch.l-k("KeyD","ArrowRight")-touch.r,th=k("KeyW","ArrowUp")||touch.g,br=k("KeyS","ArrowDown")||touch.b,hb=k("Space");
  const p=navigator.getGamepads?.().find?.(q=>q&&q.mapping==="standard");if(p){if(Math.abs(p.axes[0])>.12)st=-p.axes[0];th=Math.max(th,p.buttons[7].value);br=Math.max(br,p.buttons[6].value);hb=hb||p.buttons[0].pressed}
  if(auto&&(st||br||th)){auto=false;toast("Direksiyon sende")}
  if(auto)return autopilot(car);inp.st=clamp(st,-1,1);inp.th=th;inp.br=br;inp.hb=hb;
  if(mode==="count"){inp.th=0;inp.br=0;inp.hb=1;inp.st=0}
}
let mg,mctx;
function drawMini(){
  const c=mctx,w=mg.width,h=mg.height,z=.62*w/300,k=macro.width/WW;c.save();c.fillStyle="#243";c.fillRect(0,0,w,h);c.translate(w/2,h*.62);c.rotate(-Math.PI/2-Math.atan2(Math.cos(car.yaw),Math.sin(car.yaw)));c.scale(z,z);c.translate(-car.x,-car.z);
  const R=w/z,sx=clamp((car.x-R)*k,0,macro.width),sy=clamp((car.z-R)*k,0,macro.height),sw=Math.min(2*R*k,macro.width-sx),sh=Math.min(2*R*k,macro.height-sy);ilMini(c,R);if(sw>0&&sh>0)c.drawImage(macro,sx,sy,sw,sh,sx/k,sy/k,sw/k,sh/k);
  c.fillStyle="rgba(10,30,50,.3)";c.fillRect(car.x-R,car.z-R,2*R,2*R);c.lineCap=c.lineJoin="round";
  for(const[cl,col,wd]of[[3,"#e2bf8a",4],[2,"#e8e4da",5],[6,"#e8e4da",5],[1,"#e8e4da",6],[4,"#f4f1e8",6.5],[0,"#fff",9],[5,"#fff",15]]){c.strokeStyle=col;c.lineWidth=wd;c.beginPath();for(const p of pieces)if(p.c===cl&&Math.hypot(p.x-car.x,p.z-car.z)<R+p.r){c.moveTo(nx[p.l[0]],nz[p.l[0]]);for(const n of p.l)c.lineTo(nx[n],nz[n])}c.stroke()}
  ilMiniRoads(c,R);c.fillStyle="#ffd23e";for(const q of traffic){c.beginPath();c.arc(q.x,q.z,6,0,7);c.fill()}
  if(race){const o=routeAt(race.r.gates[race.i],ro);let dx=o.x-car.x,dz=o.z-car.z;const d=Math.hypot(dx,dz),m=w*.42/z;if(d>m){dx*=m/d;dz*=m/d}c.fillStyle="#e23b2e";c.strokeStyle="#fff";c.lineWidth=3;c.beginPath();c.arc(car.x+dx,car.z+dz,11,0,7);c.fill();c.stroke()}
  c.restore();c.save();c.translate(w/2,h*.62);c.fillStyle="#e23b2e";c.strokeStyle="#fff";c.lineWidth=w/110;const a=w/22;c.beginPath();c.moveTo(0,-a*1.2);c.lineTo(a*.8,a);c.lineTo(0,a*.5);c.lineTo(-a*.8,a);c.closePath();c.fill();c.stroke();c.restore();
}
let mapT=null,mapIl=true;
function openMap(){
  setMode("map");const m=$("#mapc");$("#mil").hidden=!IL;
  if(IL&&mapIl){mapT=ilHarita(m);$("#mil").textContent="Ardanuç";return}
  mapT=null;if(IL)$("#mil").textContent="Bütün Artvin";m.width=1800;m.height=900;m.style.width="";const c=m.getContext("2d"),k=m.width/WW;c.drawImage(macro,0,0,m.width,m.height);c.lineCap=c.lineJoin="round";
  for(const[cl,col,wd]of[[3,"#e2bf8a",1],[2,"#f2efe6",1.3],[6,"#f2efe6",1.3],[1,"#f2efe6",2],[4,"#f2efe6",2],[0,"#fff",4.5],[5,"#fff",5]]){c.strokeStyle=col;c.lineWidth=wd;c.beginPath();for(const[q,l]of MAPD.roads)if(q===cl){c.moveTo(nx[l[0]]*k,nz[l[0]]*k);for(const n of l)c.lineTo(nx[n]*k,nz[n]*k)}c.stroke()}
  c.textAlign="center";c.textBaseline="middle";const dolu=[],on={"Ardanuç":0,"Geçitli":1,"Güleş":1,"Hive Yaylası":1,"Bulanık":1};for(const[n,t,x,z]of[...MAPD.places].sort((a,b)=>(on[a[0]]??(a[1]==="village"?2:3))-(on[b[0]]??(b[1]==="village"?2:3)))){const f=t==="town"?38:n in on?28:20,nm=n==="yayla"?"Yayla":n;c.font=`800 ${f}px Overpass,Arial`;const w=c.measureText(nm).width+18,X=clamp(x*k,w/2+6,m.width-w/2-6),Y=clamp(z*k-28,22,m.height-20);if(dolu.some(q=>Math.abs(q[0]-X)<(q[2]+w)/2+3&&Math.abs(q[1]-Y)<(q[3]+f)*.72+2))continue;dolu.push([X,Y,w,f]);c.fillStyle=t==="town"?"#e23b2e":"#0a4da0";c.beginPath();c.roundRect(X-w/2,Y-f*.7,w,f*1.4,6);c.fill();c.fillStyle="#fff";c.fillText(nm,X,Y+2)}
  c.fillStyle="#e23b2e";c.strokeStyle="#fff";c.lineWidth=5;c.beginPath();c.arc(car.x*k,car.z*k,13,0,7);c.fill();c.stroke();
}
let hudN=0;
function updHud(dt){
  if(toastT>0&&(toastT-=dt)<=0)$("#toast").classList.remove("on");if(bigT>0&&(bigT-=dt)<=0)$("#big").classList.remove("on");
  if(mode==="menu"||hudN++%3)return;const v=Math.abs(car.vf)*3.6;$("#spd").textContent=Math.round(v);$("#arc").style.strokeDashoffset=240*(1-clamp(v/180,0,1));$("#gear").textContent=car.vf<-.5?"R":car.gear;
  $("#alt").textContent=Math.round(car.y).toLocaleString("tr")+" m";$("#rd").textContent=car.cad?MAPD.names[car.cad-1]:["Ardahan–Ardanuç yolu","Köy yolu","Köy içi","Toprak yol","Arazi"][car.surf];drawMini();
  let b=null;for(const p of IL?MAPD.places.concat(IL.places):MAPD.places){const d=Math.hypot(p[2]-car.x,p[3]-car.z);if(d<(p[1]==="town"?800:420)&&(!b||d<b[0]))b=[d,p[0]]}const n=b&&b[1]!=="yayla"?b[1]:null;if(n!==vil){vil=n;if(n&&mode==="play"){$("#vs").textContent=n;$("#va").textContent="Rakım "+Math.round(car.y/5)*5;$("#vil").classList.add("on");setTimeout(()=>$("#vil").classList.remove("on"),3800)}}
}

/* ---------- kamera ve döngü ---------- */
const cp=new T3.Vector3,ct=new T3.Vector3;let cy=0,fov=60;
function updCam(dt){
  const c=car,v=Math.hypot(c.vx,c.vz);let tx,ty,tz,px,py,pz,hard=false,F=58+clamp(v/45,0,1)*18;
  if(mode==="menu"){const a=tNow*.09+c.yaw+2.5,w=innerWidth,wide=w>innerHeight,r=wide?8:9.5;px=c.x+Math.sin(a)*r;pz=c.z+Math.cos(a)*r;py=c.y+2.3;tx=c.x;ty=c.y+.9;tz=c.z;hard=true;F=48;cam.setViewOffset(w,innerHeight,wide?-Math.min(230,w*.26):0,wide?0:innerHeight*.27,w,innerHeight)}
  else{cam.clearViewOffset();const va=v>3&&c.vf>0?Math.atan2(c.vx,c.vz):c.yaw,tg=c.yaw+wrap(va-c.yaw)*.45;if(snapCam)cy=tg;cy+=wrap(tg-cy)*Math.min(1,dt*4.5);const s=Math.sin(cy),k=Math.cos(cy);
    if(camMode<2){const D=(camMode?10.5:6.1)+c.C.l*.15,H=(camMode?4.2:2.1)+(c.C.id==="dolmus"?.7:0);px=c.x-s*D;pz=c.z-k*D;py=c.y+H-c.pitch*-D*.55;tx=c.x+s*3;tz=c.z+k*3;ty=c.y+1.15-Math.sin(c.pitch)*3}
    else if(camMode===2){const S3=Math.sin(c.yaw),K=Math.cos(c.yaw),[hx,hy,hz]=c.C.hood;px=c.x+S3*hz+K*hx*.0;pz=c.z+K*hz;py=c.y+hy+.12;tx=px+S3*10;tz=pz+K*10;ty=py-Math.sin(c.pitch)*10-.5;hard=true;F=70}
    else{px=c.x-s*26;pz=c.z-k*26;py=c.y+17;tx=c.x+s*8;tz=c.z+k*8;ty=c.y}}
  const X=IL?px:clamp(px,6,WW-6),Z=IL?pz:clamp(pz,6,WH-6);py=Math.max(py,physH(X,Z,car.y+1)+(camMode===2&&mode!=="menu"?.2:.9));
  if(hard||snapCam){cp.set(px,py,pz);ct.set(tx,ty,tz)}else{cp.x=px;cp.z=pz;cp.y+=(py-cp.y)*Math.min(1,dt*9);cp.y=Math.max(cp.y,physH(X,Z,car.y+1)+.7);ct.set(tx,lerp(ct.y,ty,Math.min(1,dt*12)),tz)}
  snapCam=false;cam.position.copy(cp);if(c.hit>0){cam.position.y+=Math.sin(tNow*70)*c.hit*.12;}cam.lookAt(ct);if(camMode===2&&mode!=="menu")cam.rotateZ(c.roll*-.6);fov+=(F-fov)*Math.min(1,dt*5);cam.fov=fov;cam.updateProjectionMatrix();
}
function updRig(dt){
  const c=car,g=rig.g,yy=c.y+(c.surf<4?.035:0);g.position.set(c.x,lerp(g.position.y,yy,Math.abs(g.position.y-yy)>3?1:Math.min(1,dt*22)),c.z);g.rotation.set(c.pitch,c.yaw,c.roll,"YXZ");rig.body.rotation.set(c.lp,0,-c.lr);
  for(const w of rig.wh){w.m.rotation.x=c.spin;if(w.z>0)w.h.rotation.y=c.st}
  const on=lights===null?W.night>0:lights;spot.intensity=on?(W.night>.9?4200:380):0;lampMat.color.set(on?0xffffff:0xd8d6cc);rig.tail.color.set(inp.br>0&&c.vf>0||inp.hb?0xff2a1a:on?0xb01810:0x7a1010);
  const v=Math.abs(c.vf),gs=[.17,.32,.5,.73,1.02];let gi=gs.findIndex(q=>v<q*c.C.vm);if(gi<0)gi=4;if(c.gear-1>gi&&v>gs[gi]*c.C.vm*.86)gi=c.gear-1;c.gear=gi+1;const tr=c.vf<-.5?1200+v*500:900+4700*clamp(v/(gs[gi]*c.C.vm),0,1)+(v<2?inp.th*1400:0);c.rpm+=(tr-c.rpm)*Math.min(1,dt*9);
  if(c.hit>.08&&!c.th0){thud(c.hit);c.th0=1}c.hit=Math.max(0,c.hit-dt*2.5);if(c.hit<.05)c.th0=0;
  if(mode==="play"&&!c.air){const d=c.surf>=3,sk=c.slip>.4;if((d&&v>4||sk)&&Math.random()<dt*(d?v*2.2:40)){const s=Math.sin(c.yaw),k=Math.cos(c.yaw),q=Math.random()<.5?1:-1,h=-c.C.wb/2-.3;puff(c.x+s*h+k*q*.7,c.y+.25,c.z+k*h-s*q*.7,d?(c.surf===3?0xb99a72:0x9a8a62):0xc9c9c9,d?.9:.7)}}
}
function resize(){const w=innerWidth,h=innerHeight;if(w<2||h<2)return; // tam ekrana geçerken bir an sıfır olabilir
  R3.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();const r=mg.getBoundingClientRect(),q=Math.min(2,devicePixelRatio);if(r.width){mg.width=r.width*q;mg.height=r.height*q}}
let slowT=0,last=0,kare=0;
addEventListener("error",e=>{try{toast("Hata: "+(e.message||e.error))}catch{}});addEventListener("unhandledrejection",e=>{try{toast("Hata: "+(e.reason&&e.reason.message||e.reason))}catch{}});
function frame(now){
  requestAnimationFrame(frame);if((++kare&63)===0&&mode!=="load"&&R3.getContext().isContextLost())$("#c").dispatchEvent(new Event("webglcontextlost")); // çizim sessizce durduysa yeniden aç
  const raw=(now-last)/1000;last=now;const dt=clamp(raw,.001,.06);tick1(dt);
  if(mode==="play"&&raw<.5){slowT=raw>(TEL?1/32:1/25)?slowT+raw:Math.max(0,slowT-raw*2);if(slowT>(TEL?2:5)){slowT=0;const p=R3.getPixelRatio();if(p>.7){R3.setPixelRatio(p*.8)}else if(W.quality>0){W.quality--;applyQ();toast("Akıcılık için grafik düşürüldü")}}}
}
function tick1(dt){
  tNow+=dt;
  if(mode==="play"||mode==="count"){readInput();acc+=dt;while(acc>=1/120){const c=car;c.p={x:c.x,y:c.y,z:c.z,yaw:c.yaw,pitch:c.pitch,roll:c.roll};step(car,1/120);acc-=1/120}trackRoute(car);updTraffic(dt);updRace(dt)}else if(mode==="menu"){updTraffic(dt)}
  // ekran fizik adımlarının arasını gösterir: 90-120 Hz ekranlarda titreme olmaz
  let sv=null;const p=car.p;if(p&&(mode==="play"||mode==="count")&&Math.hypot(p.x-car.x,p.z-car.z)<5){const a=clamp(acc*120,0,1),c=car;sv={x:c.x,y:c.y,z:c.z,yaw:c.yaw,pitch:c.pitch,roll:c.roll};c.x=lerp(p.x,c.x,a);c.y=lerp(p.y,c.y,a);c.z=lerp(p.z,c.z,a);c.yaw=p.yaw+wrap(sv.yaw-p.yaw)*a;c.pitch=lerp(p.pitch,c.pitch,a);c.roll=lerp(p.roll,c.roll,a)}
  updRig(dt);updCam(dt);updTerrain(cam.position,mode==="menu"?12:5);updIl(cam.position,mode==="menu"?12:5);ilBekle();updSehir(cam.position,mode==="menu"?12:5);updVeg(cam.position,mode==="menu"?12:4);if(IL)updIlVeg(cam.position,mode==="menu"?8:3);updSky(car,cam.position,tNow);updPuffs(dt);updAudio();updHud(dt);R3.render(scene,cam);if(sv)Object.assign(car,sv);
}
async function main(){
  const bar=async(p,t)=>{$("#lb").style.width=p+"%";$("#lt").textContent=t;await tick();await tick()};
  if(typeof DecompressionStream==="undefined")throw Error("Tarayıcın çok eski. Güncel Chrome, Edge, Firefox veya Safari ile aç.");
  await bar(8,"Arazi yükseklikleri okunuyor");R3=new T3.WebGLRenderer({canvas:$("#c"),antialias:true,powerPreference:"high-performance"});R3.toneMapping=T3.ACESFilmicToneMapping;R3.toneMappingExposure=1.02;R3.shadowMap.enabled=true;R3.shadowMap.type=T3.PCFSoftShadowMap;
  scene=new T3.Scene;cam=new T3.PerspectiveCamera(58,1,.4,24000);mg=$("#mini");mctx=mg.getContext("2d");
  try{await Promise.race([document.fonts.load("800 40px Overpass"),new Promise(r=>setTimeout(r,2500))])}catch{}
  await initHeights();await bar(35,"Uydu dokusu hazırlanıyor");await initTextures(R3.capabilities.maxTextureSize,p=>{$("#lb").style.width=35+p*16+"%"});show("#esri",!!W.esri);await bar(52,"Dağlar kuruluyor");initSky(scene);initTerrain(scene);if(IL)await initIl(scene);else initFar(scene);
  await bar(62,"Yollar döşeniyor");initRoads(scene);await bar(76,"Köyler kuruluyor");initVillages(scene);initVeg(scene);initSehir(scene);initPuffs();initRaces();
  spot=new T3.SpotLight(0xfff0d0,0,150,.52,.55,1.6);setTime(store.get("time",1));refreshRig();menuStart();applyQ();
  await bar(86,"Ağaçlar dikiliyor");updCam(.1);for(let i=0;i<400;i++){const a=updTerrain(cam.position,30)+updIl(cam.position,30)+(W.esri&&i<160?hrBusy+hrWant.size:0),b=updVeg(cam.position,30)+(IL?updIlVeg(cam.position,30):0);if(a+b+updSehir(cam.position,30)<=0&&i>8)break;if(i%4===0)await bar(86+Math.min(13,i/6),"Ağaçlar dikiliyor")}
  bindUI();drawMenu();show("#load",false);setMode("menu");if(geri&&geri.s&&Number.isFinite(geri.x+geri.z+geri.yaw)){putCar(geri.x,geri.z,geri.yaw);trackRoute(car,true);setMode("pause")}last=performance.now();requestAnimationFrame(frame);
}
main().catch(e=>{console.error(e);$("#lt").textContent="Oyun açılamadı: "+e.message});
