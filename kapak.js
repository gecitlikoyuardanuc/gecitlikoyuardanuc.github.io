{ // Geçitli'nin 3B arazisi: gerçek yükseklik, üç mevsimin gerçek uydu karesi, çatı ve ağaçlar uydudaki yerlerinde
const K=$('#ust'),bu=new Date().getMonth();
let mev=bu>10||bu<3?'kis':bu>7?'guz':'yaz',yer='koy',zum=1,el=0,egim=1,yakinKare=()=>{},secti=false,uyan=()=>{},doku=()=>{};
const isaret=()=>{K.dataset.m=mev;
$$('#mev button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==mev));
$$('#uc button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==yer));const b=/^y\d/.test(yer);$('#bil').setAttribute('aria-pressed',b);if(!b)bilAc(0)};
// bilinen yerler kutusu: 0 kapalı, 1 liste, 2 seçilen yer
const bilAc=n=>{$('#bilkutu').hidden=!n;$('#billis').hidden=n!=1;$('#bilyer').hidden=n!=2;$('#bil').setAttribute('aria-expanded',n==1)};isaret();
$('#mev').onclick=e=>{const b=e.target.closest('button');if(b){secti=true;mev=b.dataset.v;isaret();doku();uyan()}};
let ad=false,isaretli=false,hiz=2,tut=null,serbest=()=>{};const git=v=>{if(ad&&v!='sec'){serbest(v);v='sec'}yer=v;el=0;egim=1;zum=1;hizli=0;isaret();yakinKare();uyan()};
$('#uc').onclick=e=>{const b=e.target.closest('button');if(b)git(b.dataset.v)};
// sınırlar: telefonda arazinin kenarı görünecek kadar uzaklaşılmaz
let hizli=0,uzD=()=>31;const yak=k=>{const D=uzD();zum=Math.max(ad?.12:Math.min(.45,8/D),Math.min(ad?2.6:K.clientWidth<700?Math.min(2.2,46/D):2.2,zum*k));hiz=5;hizli=performance.now()+900;uyan()};$('#yakin').onclick=()=>{yak(1/1.4);yakinKare()};$('#uzak').onclick=()=>yak(1.4);
$('#gol3b').onclick=()=>{git('gol');K.scrollIntoView({behavior:SAKIN?'auto':'smooth'})};
try{
const A=window.ARAZI,T=window.THREE,TEL=innerWidth<700,r=new T.WebGLRenderer({antialias:true,alpha:true});
r.setPixelRatio(Math.min(devicePixelRatio,2));K.querySelector('.n').after(r.domElement);
const coz=s=>{const h=atob(s),b=new Uint8Array(h.length);for(let i=0;i<h.length;i++)b[i]=h.charCodeAt(i);return b.buffer};
const H=new Uint16Array(coz(A.h)),n=A.n,yk=m=>(m/4-1400)/A.birim*1.2;
const yuk=(x,z)=>{const f=v=>Math.max(0,Math.min(n-1.001,(v+50)/100*(n-1))),X=f(x),Z=f(z),i=X|0,j=Z|0,a=X-i,b=Z-j,g=(p,q)=>yk(H[q*n+p]);
return(g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b};
const geo=new T.PlaneGeometry(100,100,n-1,n-1);geo.rotateX(-Math.PI/2);
const p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,yk(H[i]));geo.computeVertexNormals();
const bos=new T.DataTexture(new Uint8Array([90,110,90,255]),1,1,T.RGBAFormat);bos.needsUpdate=true;
const U={m0:{value:bos},m1:{value:bos},k:{value:0},rise:{value:.02},sis:{value:new T.Color('#c3d3dc')},gr:{value:0},gol:{value:new T.Vector2(...A.gol)},su:{value:1},n0:{value:bos},n1:{value:bos},n2:{value:bos},r1:{value:new T.Vector3(0,0,1)},r2:{value:new T.Vector3(0,0,1)},na:{value:new T.Vector3()},mv:{value:mev=='yaz'?0:1},gc:{value:0},al:{value:0},bl:{value:0},za:{value:0},pus:{value:0},gok:{value:new T.Color('#5d9cc4')}};
const mat=new T.ShaderMaterial({uniforms:U,transparent:true,
vertexShader:`uniform float rise;varying vec2 u;varying vec3 N;varying vec3 W;varying float D;
void main(){u=uv;N=normal;vec3 q=position;q.y*=rise;W=q;vec4 v=modelViewMatrix*vec4(q,1.);D=-v.z;gl_Position=projectionMatrix*v;}`,
fragmentShader:`precision highp float;uniform sampler2D m0,m1;uniform sampler2D n0,n1,n2;uniform vec3 r1,r2,na;uniform float mv,bl,za,pus,gc,al;uniform float k,gr,su;uniform vec3 sis,gok;uniform vec2 gol;varying vec2 u;varying vec3 N;varying vec3 W;varying float D;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float g(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float kn(vec3 r){vec2 d=abs(W.xz-r.xy)/r.z;return 1.-smoothstep(.86,.99,max(d.x,d.y));}
vec2 ku(vec3 r){vec2 p=(W.xz-r.xy)/r.z*.5+.5;return vec2(p.x,1.-p.y);}
void main(){vec3 c=mix(texture2D(m0,u).rgb,texture2D(m1,u).rgb,k);
if(na.x>0.){vec3 s=texture2D(n0,u).rgb,b=texture2D(n0,u,3.).rgb;float a1=kn(r1)*na.y,a2=kn(r2)*na.z;
if(a1>0.)s=mix(s,texture2D(n1,ku(r1)).rgb,a1);if(a2>0.)s=mix(s,texture2D(n2,ku(r2)).rgb,a2);
vec3 e=c*clamp((dot(s,vec3(.333))+.04)/(dot(b,vec3(.333))+.04),.45,1.7);
s=pow(s,vec3(.9))*vec3(.97,1.01,1.14);c=mix(c,mix(s,e,mv),na.x);}
float yak=1.-smoothstep(10.,42.,D);float d=g(W.xz*7.)*.4+g(W.xz*19.)*.35+g(W.xz*47.)*.25-.5;c*=1.+d*.42*yak*(1.-na.x);
float isik=dot(normalize(N),normalize(vec3(.5,.75,.4)));c*=.8+.28*isik;
float l=dot(c,vec3(.33));float w=(1.-smoothstep(1.5,2.1,distance(W.xz,gol)))*(1.-smoothstep(.1,.22,l))*su;
c=mix(c,mix(vec3(.05,.17,.24),gok,.35)+.03*g(W.xz*vec2(9.,30.)),w*.9);
float go=g(W.xz*.11+vec2(za*.045,za*.02))*.7+g(W.xz*.27+vec2(za*.06,0.))*.3;c*=1.-bl*.4*smoothstep(.42,.68,go);
c*=mix(vec3(1.),vec3(1.16,.96,.74),al);c=mix(c,(c*.5+dot(c,vec3(.333))*.16)*vec3(.5,.7,1.08),gc);c=mix(c,sis,pus*smoothstep(8.,40.,D));c=mix(c,sis,smoothstep(mix(26.,48.,na.x),mix(92.,135.,na.x),D)*.7);gl_FragColor=vec4(c,(1.-smoothstep(41.,49.5,length(W.xz)))*gr);}`});
const sc=new T.Scene();sc.fog=new T.Fog('#c3d3dc',24,100);sc.add(new T.Mesh(geo,mat));
const cam=new T.PerspectiveCamera(42,1,.1,300);
const gok_=new T.HemisphereLight('#dcebf5','#4a4a38',.75);sc.add(gok_);const gun=new T.DirectionalLight('#fff1d8',.75);gun.position.set(5,7,4);sc.add(gun);
// ağaçlar ve evler
const dunya=new T.Group();sc.add(dunya);
const ag=new Int16Array(coz(A.agac)),an=Math.min(ag.length/2,TEL?5000:9000),ev=new Int16Array(coz(A.ev)),en=ev.length/3;
const rs=i=>{const s=Math.sin(i*127.1)*43758.5;return s-Math.floor(s)},O=new T.Object3D();
const agM=new T.MeshLambertMaterial({color:'#fff'}),agac=new T.InstancedMesh(new T.ConeGeometry(.075,.32,6),agM,an);
const duM=new T.MeshLambertMaterial({color:'#e9dfcc'}),duvar=new T.InstancedMesh(new T.BoxGeometry(.17,.1,.12),duM,en);
const cg=new T.CylinderGeometry(.085,.085,.19,3);cg.rotateZ(Math.PI/2);cg.rotateX(Math.PI/2*0);cg.scale(1,.72,1);
const caM=new T.MeshLambertMaterial({color:'#fff'}),cati=new T.InstancedMesh(cg,caM,en);
const C=new T.Color();
for(let i=0;i<an;i++){const x=ag[i*2]/600,z=ag[i*2+1]/600,s=.7+rs(i)*.65;O.position.set(x,yuk(x,z)+.14*s,z);O.rotation.set(0,rs(i+9)*6,0);O.scale.set(s,s,s);O.updateMatrix();agac.setMatrixAt(i,O.matrix);agac.setColorAt(i,C.setHSL(.36+rs(i+3)*.05,.38,.13+rs(i+5)*.08))}
const CATI=['#8d9499','#a9afb1','#6f6a63'];
for(let i=0;i<en;i++){const x=ev[i*3]/600,z=ev[i*3+1]/600,s=.8+rs(i)*.45,y=yuk(x,z),a=rs(i+7)*3.14;
O.rotation.set(0,a,0);O.scale.set(s,s,s);O.position.set(x,y+.05*s,z);O.updateMatrix();duvar.setMatrixAt(i,O.matrix);
O.position.y=y+.125*s;O.updateMatrix();cati.setMatrixAt(i,O.matrix);cati.setColorAt(i,C.set(ev[i*3+2]?'#b4452f':CATI[i%3]))}
for(const m of[agac,duvar,cati]){m.frustumCulled=false;dunya.add(m)}
// gece: köydeki güneşe göre kararır, evlerin ışıkları yanar
let elle=null,gece=0,altin=0;const hs=document.createElement('canvas');hs.width=hs.height=32;{const g=hs.getContext('2d'),q=g.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'#fff6d8');q.addColorStop(.25,'#ffd07a');q.addColorStop(1,'#ff9a2000');g.fillStyle=q;g.fillRect(0,0,32,32)}
const iz=[];for(let i=0;i<en;i++){const x=ev[i*3]/600,z=ev[i*3+1]/600;if(rs(i+400)<.75)iz.push(x,yuk(x,z)+.05,z)}
const ig=new T.BufferGeometry();ig.setAttribute('position',new T.BufferAttribute(new Float32Array(iz),3));
const im_=new T.PointsMaterial({map:new T.CanvasTexture(hs),size:.34,color:'#ffc872',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,fog:false}),isiklar=new T.Points(ig,im_);isiklar.frustumCulled=false;sc.add(isiklar);
const gunOku=()=>{const g=GUNES(Date.now()),s=elle===null?Math.max(0,Math.min(1,(1-g)/8)):+elle;gece=s;altin=elle===null&&g>-3&&g<9?1-Math.abs(g-3)/6:0;const b=s>.5;K.classList.toggle('gece',b);$('#gece').setAttribute('aria-pressed',b);$('#gece').textContent=b?'Gündüzü gör':'Geceyi gör';uyan()};
$('#gece').onclick=()=>{elle=gece<=.5;gunOku()};setInterval(gunOku,6e4);
// mevsim karesini gerektiğinde yükle
let bas=0,son='',hazir={},kg_=1;
const yukle=v=>hazir[v]||(hazir[v]=new Promise((ok,no)=>{const s=document.createElement('script');s.src='uydu-'+v+'.js';s.onerror=no;s.onload=()=>{const im=new Image();im.onerror=no;im.onload=()=>{const t=new T.Texture(im);t.anisotropy=r.capabilities.getMaxAnisotropy();t.needsUpdate=true;ok(t)};im.src=window.UYDU[v]};document.head.append(s)}));
doku=async()=>{const v=mev;try{const t=await yukle(v);if(v!=mev||v==son)return;son=v;U.m0.value=U.k.value>.5||!bas?U.m1.value:U.m0.value;U.m1.value=t;U.k.value=bas&&!SAKIN?0:1;if(!bas)bas=performance.now();uyan()}catch{if(!bas)K.classList.add('yok')}};doku();
// yağmur ve bulutlar: canlı hava verisine göre
const yn=700,yp=new Float32Array(yn*6),yy=new T.BufferGeometry();for(let i=0;i<yn;i++){const x=Math.random()*36-18,y=Math.random()*18,z=Math.random()*36-18;yp.set([x,y,z,x+.04,y+.55,z],i*6)}
yy.setAttribute('position',new T.BufferAttribute(yp,3));const ym=new T.LineBasicMaterial({color:'#dcebf2',transparent:true,opacity:0,depthWrite:false,fog:false}),yag=new T.LineSegments(yy,ym);yag.frustumCulled=false;sc.add(yag);
// üç ayrı bulut: altı düz ve gölgeli, üstü kabarık
const bts=[0,1,2].map(n=>{const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');
for(let i=0;i<70;i++){const u=rs(i+n*97+50)*2-1,R=(22+rs(i+n*97+130)*38)*(1-.55*Math.abs(u)),X=256+u*190,Y=176-R*.6-rs(i+n*97+90)*78*(1-u*u),q=g.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,'rgba(255,255,255,.34)');q.addColorStop(.55,'rgba(255,255,255,.17)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,512,256)}
g.globalCompositeOperation='source-atop';const q=g.createLinearGradient(0,60,0,196);q.addColorStop(0,'rgba(150,168,184,0)');q.addColorStop(1,'rgba(150,168,184,.75)');g.fillStyle=q;g.fillRect(0,0,512,256);return new T.CanvasTexture(c)});
const dar=innerWidth<700?.62:1,bulut=[...Array(12)].map((_,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:bts[i%3],transparent:true,opacity:0,depthWrite:false,fog:false}));const w=(9+rs(i+200)*8)*dar;s.scale.set(w,w*.5,1);s.position.set(rs(i+220)*70-25,12.5+rs(i+240)*4,rs(i+260)*70-35);s.taban=s.position.y;sc.add(s);return s});
// bulut dağa girip kesilmesin: altındaki arazinin üstünde kalır
const bulutY=b=>{const w=b.scale.x*.5,k=v=>Math.max(-49,Math.min(49,v));let m=0;for(const[x,z]of[[0,0],[w,0],[-w,0],[0,w],[0,-w]])m=Math.max(m,yuk(k(b.position.x+x),k(b.position.z+z)));return Math.max(b.taban,m+b.scale.y*.45)};
const hv={kar:null,yag:0,bulut:0,pus:0},havaOku=()=>{const c=window.HAVA;if(!c)return;const k=c.weather_code;hv.kar=(k>70&&k<78)||k==85||k==86?1:0;hv.yag=(k>50&&k<68)||(k>79&&k<83)||k>94?1:0;hv.bulut=c.cloud_cover/100;hv.pus=k==45||k==48?.75:0;uyan()};addEventListener('hava',havaOku);havaOku();
const YER={koy:{p:A.koy,d:31,y:11.5,a:-1.2},gol:{p:A.gol,d:12,y:4.6,a:-1.5},yayla:{p:A.yayla,d:14,y:5.5,a:-1.6}};
// yüksek çözünürlüklü görüntü: karolar Esri'den canlı gelir, hiçbir yere kaydedilmez
const hedef=new T.Vector3(),yerel=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const karo=(z,x,y)=>ESRI_ANAHTAR&&!yerel?`https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}?token=${encodeURIComponent(ESRI_ANAHTAR)}`:`https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
// x,z: merkez (dünya birimi), b: yarı genişlik, z: yakınlık düzeyi
const net=async(x,zz,b,z)=>{const f=2**(z-13),s=A.kutu[2]*f,X=(A.kutu[0]*f)+(x-b+50)/100*s,Y=(A.kutu[1]*f)+(zz-b+50)/100*s,B=Math.round(b/50*s);
const cv=document.createElement('canvas');cv.width=cv.height=B;const g=cv.getContext('2d'),L=[];
for(let i=Math.floor(X/256);i*256<X+B;i++)for(let j=Math.floor(Y/256);j*256<Y+B;j++)L.push([i,j]);
let yok=0;await Promise.all([...Array(12)].map(async()=>{for(let k;k=L.pop();){await new Promise(ok=>{let hak=3;const iste=()=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{g.drawImage(im,Math.round(k[0]*256-X),Math.round(k[1]*256-Y));ok()};im.onerror=()=>{if(--hak)setTimeout(iste,(3-hak)*900);else{yok++;ok()}};im.src=karo(z,...k)};iste()})}}));
if(yok>4)throw Error(yok+' karo gelmedi');
const t=new T.CanvasTexture(cv);t.anisotropy=r.capabilities.getMaxAnisotropy();t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;return t};
const yk2={};let netNo=0,netEski=null;let acik=false;
yakinKare=async()=>{if(!acik)return;const v=yer,q=YER[v].p.slice(),b=v=='koy'?14:11,uzakta=n=>Math.hypot(n[0]-U.r2.value.x,n[1]-U.r2.value.y)>U.r2.value.z*.5;
if(v=='sec'){if(hedef.z&&!uzakta(q))return;const no=++netNo;try{const t=await net(q[0],q[1],b,TEL?16:17);if(no!=netNo||yer!='sec'){t.dispose();return}if(netEski)netEski.dispose();netEski=U.n2.value=t;U.r2.value.set(q[0],q[1],b);hedef.z=1;uyan()}catch{}return}
hedef.z=0;try{const t=await(yk2[v]||(yk2[v]=net(q[0],q[1],b,TEL?16:17)));if(v!=yer)return;U.n2.value=t;U.r2.value.set(q[0],q[1],b);hedef.z=1;uyan()}catch(e){delete yk2[v]}};
if((ESRI_ANAHTAR||yerel)&&r.capabilities.isWebGL2)(async()=>{try{U.n0.value=await net(0,0,50,TEL?14:15);hedef.x=1;acik=true;if(!secti){mev='yaz';isaret();doku()}K.classList.add('net');
$('#kapaknot').textContent='Kapak, köyün yüksek çözünürlüklü uydu görüntüsünün gerçek yükseklik verisine giydirilmiş hâlidir. Görüntü Esri World Imagery’den canlı gelir, köy merkezinin karesi 3 Eylül 2017 tarihlidir. Sonbahar ve kış renkleri 16 Ekim 2020 ve 9 Mart 2025 tarihli Sentinel-2 karelerindendir. Sürükleyerek döndürün.';
uyan();await yakinKare();const c=[A.koy[0]-10,A.koy[1]+4];if(!TEL){U.n1.value=await net(c[0],c[1],25,16);U.r1.value.set(c[0],c[1],25);hedef.y=1;uyan()}}catch(e){console.warn('Yüksek çözünürlüklü görüntü gelmedi',e)}})();
// kar taneleri
const kn=1100,kp=new Float32Array(kn*3);for(let i=0;i<kn;i++){kp[i*3]=Math.random()*40-20;kp[i*3+1]=Math.random()*18;kp[i*3+2]=Math.random()*40-20}
const tu=document.createElement('canvas');tu.width=tu.height=32;const tc=tu.getContext('2d'),gd=tc.createRadialGradient(16,16,0,16,16,16);gd.addColorStop(0,'#fff');gd.addColorStop(1,'#fff0');tc.fillStyle=gd;tc.fillRect(0,0,32,32);
const kg=new T.BufferGeometry();kg.setAttribute('position',new T.BufferAttribute(kp,3));
const km=new T.PointsMaterial({color:'#fff',map:new T.CanvasTexture(tu),size:.27,transparent:true,opacity:0,depthWrite:false,fog:false}),kar=new T.Points(kg,km);km.onBeforeCompile=k=>{k.vertexShader=k.vertexShader.replace('#include <fog_vertex>','gl_PointSize=min(gl_PointSize,'+(8*r.getPixelRatio()).toFixed(1)+');\n#include <fog_vertex>')};kar.frustumCulled=false;sc.add(kar);
const dunyaK=(la,lo)=>{const W=256*2**13;return[((lo+180)/360*W-A.kutu[0])/A.kutu[2]*100-50,((1-Math.asinh(Math.tan(la*Math.PI/180))/Math.PI)/2*W-A.kutu[1])/A.kutu[2]*100-50]};
const pins=[['koy','Geçitli','ana'],['gol','Karagöl',''],['yayla','Geçitli Yaylası',''],['gecit','Bilbilan Geçidi','az'],['gules','Güleş köyü','az'],...YERLER.map((y,i)=>['y'+i,y[0],'',dunyaK(y[1],y[2])]),['sec','Burası','ana',[0,0]]].map(([k,t,c,kon])=>{if(kon)A[k]=kon;
const e=document.createElement('div');e.className='pin '+c;e.dataset.k=k;e.innerHTML='<b>'+t+'</b>';K.append(e);
return{e,k,v:new T.Vector3(A[k][0],yuk(...A[k])+.15,A[k][1])}});
uzD=()=>YER[yer].d;YERLER.forEach((y,i)=>YER['y'+i]={p:A['y'+i],d:10,y:4.6,a:-1.2});
const yerAc=i=>{git('y'+i);$('#bilyer h2').textContent=YERLER[i][0];$('#bilyer p').textContent=YERLER[i][3]||'';bilAc(2);scrollTo({top:0,behavior:'instant'})};
$$('[data-yer]').forEach(b=>b.onclick=()=>{const i=YERLER.findIndex(y=>y[0]==b.dataset.yer);if(i>=0)yerAc(i)});
YERLER.map((y,i)=>[y[0],i]).sort((m,n)=>m[0].localeCompare(n[0],'tr')).forEach(([t,i])=>{const l=document.createElement('li'),b=document.createElement('button');b.textContent=t;b.onclick=()=>{yerAc(i);$('#bilgeri').focus({preventScroll:true})};l.append(b);$('#billis ul').append(l)});
$('#bilg').hidden=!YERLER.length;const liste=()=>{bilAc(1);$('#billis button').focus({preventScroll:true})},bilKapat=()=>{bilAc(0);$('#bil').focus({preventScroll:true})};
$('#bil').onclick=()=>$('#billis').hidden||$('#bilkutu').hidden?liste():bilKapat();$('#bilgeri').onclick=liste;$('#bilkapat').onclick=bilKapat;$('#bilkutu').onkeydown=e=>{if(e.key=='Escape')bilKapat()};
const h=new T.Vector3(A.koy[0],yuk(...A.koy),A.koy[1]),q=new T.Vector3(),renk=new T.Color();
let a=YER.koy.a-.9,d=48,y=24,gw=0,gh=0,gor=true,ist=0,eski=0,kis=mev=='kis'?1:0,kO=0;
const SIS={yaz:'#b9d9e6',guz:'#efd9ae',kis:'#cfdde6'},GOK={yaz:'#5d9cc4',guz:'#c9a37c',kis:'#8fb0c4'};
const kare=t=>{ist=0;if(!gor||!gw)return;
const dt=Math.min(.25,Math.max(0,(t-eski)/1000));eski=t;const Z=YER[yer],o=SAKIN?1:1-Math.exp(-dt*1.5);
if(bas){const s=SAKIN?1:Math.max(0,Math.min(1,(t-bas)/2600));U.rise.value=Math.max(.02,1-Math.pow(1-s,3));U.gr.value=Math.min(1,s*3);U.k.value=Math.min(1,U.k.value+dt/1.4)}
dunya.scale.y=U.rise.value;dunya.visible=U.gr.value>.9&&U.na.value.x<.5;for(const[i,x]of[['x',hedef.x],['y',hedef.y],['z',hedef.z]])U.na.value[i]+=(x-U.na.value[i])*Math.min(1,dt*2.5);U.mv.value+=((mev=='yaz'?0:1)-U.mv.value)*o;
const w=SAKIN?1:ad||t<hizli?1-Math.exp(-dt*hiz):o;a+=(Z.a+(SAKIN||ad?0:Math.sin(t/14000)*.14)+el-a)*w;d+=(Z.d*zum-d)*w;y+=(Z.y*egim*Math.pow(zum,.9)-y)*w;
h.x+=(Z.p[0]-h.x)*w;h.z+=(Z.p[1]-h.z)*w;h.y+=(yuk(...Z.p)-h.y)*w;
const x=h.x+Math.sin(a)*d,z=h.z+Math.cos(a)*d;cam.position.set(x,Math.max(h.y+y,yuk(x,z)+(ad?.5:1.2)),z);cam.lookAt(h);if(tut)kaydir();
kis+=((mev=='kis'?1:0)-kis)*o;U.su.value=(1-kis)*(1-U.na.value.x);
U.gc.value+=(gece-U.gc.value)*o;U.al.value+=(altin-U.al.value)*o;const gz=U.gc.value;im_.opacity=gz*(U.rise.value>.98?1:0);gun.intensity=.75-gz*.6;gok_.intensity=.75-gz*.5;U.sis.value.lerp(renk.set(gece>.5?'#1a2838':SIS[mev]),o);sc.fog.color.copy(U.sis.value);U.gok.value.lerp(renk.set(GOK[mev]),o);
agM.emissive.setRGB(.2*kis,.23*kis,.26*kis);caM.emissive.setRGB(.5*kis,.53*kis,.57*kis);
const yv=SAKIN?1:o;kO+=((hv.kar??(mev=='kis'?1:0))-kO)*yv;ym.opacity+=(hv.yag*.5-ym.opacity)*yv;U.bl.value+=(hv.bulut-U.bl.value)*yv;U.pus.value+=(hv.pus-U.pus.value)*yv;if(!SAKIN)U.za.value=t/1000;km.opacity=ad?0:kO*.9;if(ad)ym.opacity=0;
bulut.forEach((b,i)=>{if(!SAKIN){b.position.x+=dt*(.25+rs(i)*.2);if(b.position.x>46)b.position.x=-40}b.position.y+=(bulutY(b)-b.position.y)*Math.min(1,dt*.8);b.material.color.setScalar(1-gz*.72);b.material.opacity=ad?0:U.gr.value*Math.max(0,Math.min(.62,U.bl.value*12-i))*Math.min(1,Math.max(0,(b.position.distanceTo(cam.position)-16)/14))*Math.min(1,(46-Math.abs(b.position.x))/8)});
yag.position.copy(kar.position);if(!SAKIN&&ym.opacity>.02){for(let i=0;i<yn;i++){let y=yp[i*6+1]-dt*15;if(y<0)y+=18;yp[i*6+1]=y;yp[i*6+4]=y+.55}yy.attributes.position.needsUpdate=true}
kar.position.set(cam.position.x,cam.position.y-9,cam.position.z);
if(!SAKIN&&km.opacity>.02){for(let i=0;i<kn;i++){kp[i*3+1]-=dt*1.1;kp[i*3]+=Math.sin(t/1400+i)*dt*.12;if(kp[i*3+1]<0)kp[i*3+1]=18}kg.attributes.position.needsUpdate=true}
r.render(sc,cam);
const dolu=[];
for(const P of pins.slice().sort((m,n)=>(n.k==yer)-(m.k==yer))){q.copy(P.v);q.y*=U.rise.value;const uz=q.distanceTo(cam.position);q.project(cam);const X=(q.x+1)/2*gw,Y=(1-q.y)/2*gh;
const sig=(P.k!='sec'||(ad&&isaretli))&&(ad||P.k==yer||!/^y\d/.test(P.k))&&U.gr.value>.9&&q.z<1&&uz<62&&X>70&&X<gw-90&&Y>70&&Y<gh*(ad?.95:.62)&&!dolu.some(([m,n])=>Math.abs(m-X)<130&&Math.abs(n-Y)<36);if(sig)dolu.push([X,Y]);
P.e.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`;P.e.style.opacity=sig?1:0}
if(!SAKIN)ist=requestAnimationFrame(kare)};
uyan=()=>{if(SAKIN)kare(performance.now());else if(!ist)ist=requestAnimationFrame(kare)};
const heroGoz=new IntersectionObserver(e=>{gor=e[0].isIntersecting;if(gor)uyan()});heroGoz.observe(K);
const heroBoy=new ResizeObserver(()=>{gw=K.clientWidth;gh=K.clientHeight;r.setSize(gw,gh,false);cam.aspect=gw/gh;cam.fov=gw<700?54:40;cam.setViewOffset(gw,gh,0,gh*.13,gw,gh);uyan()});heroBoy.observe(K);gunOku();
// yer adı ekleme: araziye dokununca ışın arazinin yüzeyini bulana kadar ilerletilir
const isin=new T.Vector3(),dokun=(X,Y)=>{const k=r.domElement.getBoundingClientRect();isin.set((X-k.left)/k.width*2-1,1-(Y-k.top)/k.height*2,.5).unproject(cam).sub(cam.position).normalize();
const n=cam.position.clone();for(let i=0;i<2400;i++){n.addScaledVector(isin,.05);if(Math.abs(n.x)>48||Math.abs(n.z)>48){if(i>1200)return null;continue}if(n.y<=yuk(n.x,n.z))return[n.x,n.z]}return null};
const adPin=pins.find(p=>p.k=='sec'),sinir=v=>Math.max(-44,Math.min(44,v)),adYaz=()=>$('#adyaz').textContent=isaretli?'Yanlış yer mi? Doğru yere yeniden dokunun.':'Haritayı kaydırın, yaklaşın, bildiğiniz yere dokunun.';
serbest=v=>{$('#tepe').setAttribute('aria-pressed',false);YER.sec={...YER[v],p:YER[v].p.slice()};hiz=2};
const adla=v=>{ad=v;isaretli=false;tut=null;K.classList.toggle('adlama',v);$('#adpanel').hidden=true;if(v){elle=false;mev='yaz';secti=true;doku();git('koy');scrollTo({top:0,behavior:'instant'});$('#adkapat').focus({preventScroll:true})}else{elle=null;git('koy');$('#harita').scrollIntoView({behavior:'instant'})}gunOku();adYaz()};
$('#adac').onclick=()=>adla(true);$('#adkapat').onclick=()=>adla(false);
$('#cevsol').onclick=()=>{hiz=4;el-=.5;uyan()};$('#cevsag').onclick=()=>{hiz=4;el+=.5;uyan()};$('#tepe').onclick=()=>{hiz=3;const u=egim<3;egim=u?4.5:1;zum*=u?.55:1/.55;$('#tepe').setAttribute('aria-pressed',u);uyan()};
$('#adpanel').append($('#yerf'));$('#y-ad').addEventListener('input',e=>adPin.e.firstChild.textContent=e.target.value.trim()||'Burası');
// dokunulan yer işaretlenir ve ekranın ortasına alınır, yakınlık değişmez
const adSec=(X,Y)=>{const n=dokun(X,Y);if(!n)return;isaretli=true;hiz=3;YER.sec.p=n.map(sinir);adPin.v.set(n[0],yuk(...n)+.03,n[1]);$('#adpanel').hidden=false;YERSEC((n[0]+50)/100,(n[1]+50)/100);adYaz();yakinKare();uyan()};
// gösterilen yere doğru yakınlaş: o nokta ekranda yerinde kalır
let zt=0;const yaklas=(X,Y,k,parmak)=>{if(!tut||(!parmak&&(!zt||Math.hypot(X-tut.X,Y-tut.Y)>4)))tutBas(X,Y);if(tut){tut.X=X;tut.Y=Y}yak(k);hiz=7;clearTimeout(zt);zt=setTimeout(()=>{zt=0;if(!pt.size)tut=null},900)};
// tutulan nokta parmağın altında kalacak biçimde kaydır
const tutBas=(X,Y)=>{const n=dokun(X,Y);tut=n&&{x:n[0],z:n[1],y:yuk(...n),X,Y}};
const kaydir=()=>{cam.updateMatrixWorld();const k=r.domElement.getBoundingClientRect();isin.set((tut.X-k.left)/k.width*2-1,1-(tut.Y-k.top)/k.height*2,.5).unproject(cam).sub(cam.position).normalize();if(isin.y>-.03)return;
const m=(tut.y-cam.position.y)/isin.y;if(m<0)return;let X=tut.x-cam.position.x-isin.x*m,Z=tut.z-cam.position.z-isin.z*m;const l=Math.hypot(X,Z),s=l>d*.4?d*.4/l:1,nx=sinir(h.x+X*s),nz=sinir(h.z+Z*s);
cam.position.x+=nx-h.x;cam.position.z+=nz-h.z;h.x=nx;h.z=nz;YER.sec.p=[nx,nz];cam.updateMatrixWorld()};
let bx=null,by=0,ix=0,iy=0,cev=false,iki_=null,ns=0;const pt=new Map(),c=r.domElement,netSor=()=>{clearTimeout(ns);ns=setTimeout(yakinKare,350)};
const cift=()=>{const[m,n]=[...pt.values()];return{u:Math.hypot(m[0]-n[0],m[1]-n[1]),a:Math.atan2(n[1]-m[1],n[0]-m[0]),X:(m[0]+n[0])/2,Y:(m[1]+n[1])/2}};
c.addEventListener('wheel',e=>{if(ad){e.preventDefault();yaklas(e.clientX,e.clientY,Math.exp(Math.max(-120,Math.min(120,e.deltaY))*.0018));netSor()}},{passive:false});
c.oncontextmenu=e=>{if(ad)e.preventDefault()};
c.onpointerdown=e=>{bx=ix=e.clientX;by=iy=e.clientY;pt.set(e.pointerId,[bx,by]);c.setPointerCapture(e.pointerId);if(!ad){if(pt.size==2)iki_=cift();return}cev=e.button==2||e.shiftKey;tut=null;clearTimeout(zt);zt=0;
if(pt.size==2){iki_=cift();ix=-1e4}else if(!cev)tutBas(bx,by)};
c.onpointermove=e=>{if(pt.has(e.pointerId))pt.set(e.pointerId,[e.clientX,e.clientY]);if(bx===null)return;
if(!ad&&pt.size>1){if(pt.size==2&&iki_){const n=cift();let q=n.a-iki_.a;if(q>3.14)q-=6.283;if(q<-3.14)q+=6.283;el+=q;if(n.u>10&&iki_.u>10)yak(iki_.u/n.u);iki_=n;hiz=12;uyan()}return}
if(ad&&pt.size==2&&iki_){const n=cift();let q=n.a-iki_.a;if(q>3.14)q-=6.283;if(q<-3.14)q+=6.283;el+=q;if(n.u>10)yaklas(n.X,n.Y,iki_.u/n.u,1);iki_=n;hiz=12;uyan();return}
if(ad&&!cev){if(tut&&Math.hypot(e.clientX-ix,e.clientY-iy)>8){tut.X=e.clientX;tut.Y=e.clientY;uyan()}return}
el-=(e.clientX-bx)*.006;bx=e.clientX;if(ad||e.pointerType=='mouse')egim=Math.max(.55,Math.min(ad?4.5:2.2,egim+(e.clientY-by)*.006));by=e.clientY;hiz=8;uyan()};
c.onpointerup=e=>{const t=ad&&!cev&&pt.size==1&&Math.hypot(e.clientX-ix,e.clientY-iy)<=8;const p2=iki_;pt.delete(e.pointerId);bx=null;tut=iki_=null;if(t)adSec(e.clientX,e.clientY);else if(ad||p2)netSor()};
// iki parmak haritanındır: sayfa kaymasın, büyümesin
for(const n of['touchstart','touchmove'])c.addEventListener(n,e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false});c.addEventListener('gesturestart',e=>e.preventDefault());
c.onpointercancel=e=>{pt.delete(e.pointerId);bx=tut=iki_=null};
}catch(h){console.warn('3B açılamadı',h);K.classList.add('yok');$('.ctl').hidden=true;$('#gol3b').hidden=true}
}
