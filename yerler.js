{ // yer adları: dokunulan yerin adı WhatsApp'la gönderilir
const A=window.ARAZI,c=$('#hc'),g=c.getContext('2d'),n=A.n,s=atob(A.h),B=c.width;
const H=new Float32Array(n*n);for(let i=0;i<H.length;i++)H[i]=(s.charCodeAt(i*2)|s.charCodeAt(i*2+1)<<8)/4;
const yuk=(u,v)=>{const X=Math.min(n-1.001,Math.max(0,u*(n-1))),Y=Math.min(n-1.001,Math.max(0,v*(n-1))),i=X|0,j=Y|0,a=X-i,b=Y-j,k=j*n+i;return(H[k]*(1-a)+H[k+1]*a)*(1-b)+(H[k+n]*(1-a)+H[k+n+1]*a)*b};
const R=[[900,[126,158,112]],[1500,[168,186,124]],[2000,[214,203,146]],[2500,[222,214,190]],[3000,[246,246,240]]];
const renk=h=>{let i=0;while(i<R.length-2&&h>R[i+1][0])i++;const t=Math.max(0,Math.min(1,(h-R[i][0])/(R[i+1][0]-R[i][0])));return R[i][1].map((x,k)=>x+(R[i+1][1][k]-x)*t)};
const ciz=()=>{const im=g.createImageData(B,B),E=new Float32Array((B+1)*(B+1));for(let y=0;y<=B;y++)for(let x=0;x<=B;x++)E[y*(B+1)+x]=yuk(x/B,y/B);
const boy=A.birim*100/B;
for(let y=0;y<B;y++)for(let x=0;x<B;x++){const k=y*(B+1)+x,h=E[k],dx=(E[k+1]-h)/boy,dy=(E[k+B+1]-h)/boy,l=(dx*.6+dy*.6+.75)/Math.hypot(dx,dy,1);
const f=v=>Math.floor(v/50),e=f(h)!=f(E[k+1])||f(h)!=f(E[k+B+1]),q=Math.floor(h/250)!=Math.floor(E[k+1]/250)||Math.floor(h/250)!=Math.floor(E[k+B+1]/250);
const p=renk(h),m=(.5+.62*Math.max(0,l))*(q?.66:e?.86:1),o=(y*B+x)*4;im.data[o]=p[0]*m;im.data[o+1]=p[1]*m;im.data[o+2]=p[2]*m;im.data[o+3]=255}
g.putImageData(im,0,0);
};
// 3B açılmazsa kabartma harita yedek olarak görünür
if($('#ust').classList.contains('yok')){$('#hrt').hidden=false;$('#adac').hidden=true;ciz()}
// konum: 13. düzey web karo pikselleri
const W=256*2**13,enlem=v=>Math.atan(Math.sinh(Math.PI*(1-2*(A.kutu[1]+v*A.kutu[2])/W)))*180/Math.PI,boylam=u=>(A.kutu[0]+u*A.kutu[2])/W*360-180;
const uv=(la,lo)=>[((lo+180)/360*W-A.kutu[0])/A.kutu[2],((1-Math.asinh(Math.tan(la*Math.PI/180))/Math.PI)/2*W-A.kutu[1])/A.kutu[2]];
const D=$('#hi-yer'),koy=A.koy.map(x=>(x+50)/100);
for(const[ad,u,v,a]of[['Geçitli',...koy],['Karagöl',...A.gol.map(x=>(x+50)/100)],['Geçitli Yaylası',...A.yayla.map(x=>(x+50)/100)],['Bilbilan Geçidi',...A.gecit.map(x=>(x+50)/100)],['Güleş',...A.gules.map(x=>(x+50)/100)],...YERLER.map(y=>[y[0],...uv(y[1],y[2]),y[3]])]){
const b=document.createElement('b'),i=document.createElement('i');if(ad=="Geçitli Yaylası")b.className="alt";b.textContent=ad;if(a)b.title=a;for(const e of[i,b]){e.style.left=u*100+'%';e.style.top=v*100+'%';D.append(e)}}
let P=koy,kon='';
const sec=(u,v)=>{P=[Math.max(0,Math.min(1,u)),Math.max(0,Math.min(1,v))];const I=$('#im');I.style.left=P[0]*100+'%';I.style.top=P[1]*100+'%';
const h=Math.round(yuk(...P)/5)*5,dx=(P[0]-koy[0])*A.birim*100,dy=(P[1]-koy[1])*A.birim*100,m=Math.hypot(dx,dy),fark=h-Math.round(yuk(...koy)/5)*5;
const yon=['doğusunda','güneydoğusunda','güneyinde','güneybatısında','batısında','kuzeybatısında','kuzeyinde','kuzeydoğusunda'][(Math.round(Math.atan2(dy,dx)/Math.PI*4)+8)%8];
kon=enlem(P[1]).toFixed(5)+', '+boylam(P[0]).toFixed(5);
$('#y-yuk').textContent=h.toLocaleString('tr')+' m';
$('#y-uz').textContent=m<120?'Köyün merkezi.':`Köyün ${m<1000?Math.round(m/50)*50+' metre':(m/1000).toFixed(1).replace('.',',')+' km'} ${yon}${fark?`, köyden ${Math.abs(fark)} metre ${fark>0?'yüksekte':'alçakta'}`:''}.`;
$('#y-kon').textContent='Konum: '+kon};
c.onclick=e=>{const r=c.getBoundingClientRect();sec((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)};
c.onkeydown=e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(d){e.preventDefault();sec(P[0]+d[0]*.01,P[1]+d[1]*.01)}};
$('#yerf').onsubmit=e=>{e.preventDefault();const n=$('#y-not').value.trim();
open(WA(document.documentElement.lang=='en'?`Place name for the Geçitli village map\nName: ${$('#y-ad').value.trim()}\n${n?'Story: '+n+'\n':''}Location: ${kon}\nhttps://www.google.com/maps?q=${kon.replace(' ','')}`:`Geçitli köyü haritası için yer adı\nAd: ${$('#y-ad').value.trim()}\n${n?'Hikâyesi: '+n+'\n':''}Konum: ${kon}\nhttps://www.google.com/maps?q=${kon.replace(' ','')}`),'_blank','noopener')};
window.YERSEC=sec;sec(...koy);
}
