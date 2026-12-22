(()=>{
'use strict';
const $=id=>document.getElementById(id),root=document.documentElement,
motion=matchMedia('(prefers-reduced-motion: reduce)'),
PI=Math.PI,T=2*PI,sin=Math.sin,cos=Math.cos,
clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),
ease=x=>{x=clamp(x);return x*x*(3-2*x)};
let seed=31;
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
function grad(g,colors){
colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
}
function line(k,x,y,X,Y,color,w=1){
k.beginPath();k.moveTo(x,y);k.lineTo(X,Y);k.strokeStyle=color;k.lineWidth=w;k.stroke()
}
function poly(k,points,fill,stroke,w=1){
k.beginPath();points.forEach(([x,y],i)=>i?k.lineTo(x,y):k.moveTo(x,y));k.closePath();
if(fill){k.fillStyle=fill;k.fill()}if(stroke){k.strokeStyle=stroke;k.lineWidth=w;k.stroke()}
}
function glow(k,x,y,r,color){
let g=k.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');
k.fillStyle=g;k.fillRect(x-r,y-r,r*2,r*2)
}
/* Intro: the main line first, then the three brand names, in order.
   No symbol to decode — the words themselves are the entrance. */
const seqEls=[...document.querySelectorAll('.seq')];
const seqAt=[.05,.18,.4,.6,.95,1.12,1.32,1.5,1.68,1.95,2.1,2.25]; /* eyebrow / 全ての人に / ICTを。 / tagline / description / Mifron / CREWMATE / TEXROOT / Minerva / Creative / Technologies */
let intro=root.classList.contains('opening')&&!motion.matches,start=performance.now(),raf=0;
function drawIntro(now){
const el=(now-start)/1000;
seqEls.forEach((elm,i)=>{
const p=ease((el-(seqAt[i]??1.95))/.55);
elm.style.opacity=p;
elm.style.transform=p>=1?'':'translateY('+((1-p)*22)+'px)';
});
if(el>=2.9){finish();return}
raf=requestAnimationFrame(drawIntro);
}
function finish(){
intro=false;cancelAnimationFrame(raf);raf=0;root.classList.remove('opening');
seqEls.forEach(elm=>{elm.style.removeProperty('opacity');elm.style.removeProperty('transform')});
}
function skip(e){
if(!intro)return;
if(e){e.preventDefault();e.stopPropagation()}
finish()
}
$('skip').addEventListener('click',skip);
window.addEventListener('keydown',e=>{if(intro)skip(e)},true);
$('replay').onclick=()=>{
if(motion.matches)return;
scrollTo({top:0,behavior:'instant'});
intro=true;start=performance.now();root.classList.add('opening');
cancelAnimationFrame(raf);raf=requestAnimationFrame(drawIntro);
};
motion.addEventListener('change',()=>{if(motion.matches)finish()});
if(intro)raf=requestAnimationFrame(drawIntro);else finish();


/* v8 background: a translucent 3D network — glass nodes and fine links
   on a slowly rotating sphere, pulses of light travelling the edges.
   Canvas 2D with manual perspective projection; no libraries, no footage.
   Fixed behind the whole page, so it keeps flowing while scrolling. */
(()=>{
const cv=$('bgcanvas');if(!cv)return;
const k=cv.getContext('2d');
let W=0,H=0,cx=0,cy=0,R=0,glowGrad=null;
let s2=987654321;const rnd=()=>{s2=(s2*16807)%2147483647;return s2/2147483647};
const N=innerWidth<740?86:128,nodes=[],edges=[],pulses=[],dust=[];
for(let i=0;i<N;i++){ /* fibonacci sphere, slight radius jitter */
const y=1-(i/(N-1))*2,r=Math.sqrt(Math.max(0,1-y*y)),th=i*2.399963,jr=.9+rnd()*.2;
nodes.push({x:cos(th)*r*jr,y:y*jr,z:sin(th)*r*jr,h:rnd()});
}
for(let i=0;i<Math.floor(N/6);i++){ /* inner nodes for depth */
const a=rnd()*T,b=Math.acos(2*rnd()-1),rr=.32+rnd()*.3;
nodes.push({x:rr*sin(b)*cos(a),y:rr*cos(b),z:rr*sin(b)*sin(a),h:rnd()});
}
const M=nodes.length,seen=new Set();
for(let i=0;i<M;i++){
const d=[];
for(let j=0;j<M;j++){if(j===i)continue;const a=nodes[i],b=nodes[j];
d.push([(a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2,j]);}
d.sort((p,q)=>p[0]-q[0]);
for(let q=0;q<3;q++){
const j=d[q][1],key=Math.min(i,j)*1000+Math.max(i,j);
if(d[q][0]<.45&&!seen.has(key)){seen.add(key);edges.push([i,j]);}
}
}
for(let i=0;i<26;i++)pulses.push({e:(rnd()*edges.length)|0,t:rnd(),sp:.22+rnd()*.5,dir:rnd()>.5?1:-1});
for(let i=0;i<80;i++)dust.push({x:rnd(),y:rnd(),s:.5+rnd()*1.3,tw:rnd()*T});
const proj=nodes.map(()=>({x:0,y:0,z:0,sx:0,sy:0,sc:1}));
const order=nodes.map((_,i)=>i);
/* v9 colours: the network's own violet->cyan is Technologies;
   roughly a third of the nodes carry a brand colour instead
   (Mifron purple / CREWMATE green / TEXROOT orange, by sector),
   so Creative runs through the structure as coloured light. */
const brandCols=[[139,124,255],[61,220,151],[255,154,61]];
for(const n of nodes){
const tech=[154+(108-154)*n.h,142+(228-142)*n.h,255];
const sector=((Math.floor((Math.atan2(n.y,n.x)+PI)/(T/3))%3)+3)%3;
n.brand=n.h<.38;
n.col=n.brand?brandCols[sector]:tech;
}
const rgba=(c,a)=>'rgba('+Math.round(c[0])+','+Math.round(c[1])+','+Math.round(c[2])+','+a+')';
const blend=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];
/* hovering a pillar lights its counterpart in the background */
let focusMode='',focusAmt=0;
document.querySelectorAll('.pillar[data-focus]').forEach(el=>{
const on=()=>{focusMode=el.dataset.focus;if(motion.matches){focusAmt=1;frame(performance.now(),0)}};
const off=()=>{if(focusMode===el.dataset.focus)focusMode='';if(motion.matches){focusAmt=0;frame(performance.now(),0)}};
el.addEventListener('pointerenter',on);
el.addEventListener('pointerleave',off);
el.addEventListener('focus',on);
el.addEventListener('blur',off);
});
function resize(){
const DPR=Math.min(devicePixelRatio||1,1.75);
W=innerWidth;H=innerHeight;
cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
k.setTransform(DPR,0,0,DPR,0,0);
const desk=W>950;
cx=desk?W*.7:W*.5;cy=desk?H*.46:H*.76;
R=desk?Math.min(W,H)*.6:Math.min(W,H)*.88;
glowGrad=k.createRadialGradient(cx,cy,0,cx,cy,R*1.55);
glowGrad.addColorStop(0,'rgba(124,104,255,.30)');
glowGrad.addColorStop(.55,'rgba(80,145,255,.12)');
glowGrad.addColorStop(1,'rgba(0,0,0,0)');
}
let yaw=.6,yawOff=0,pitchOff=0,tYaw=0,tPitch=0;
addEventListener('pointermove',e=>{
tYaw=(e.clientX/innerWidth-.5)*.7;
tPitch=(e.clientY/innerHeight-.5)*-.45;
},{passive:true});
let goldAmt=0; /* v11: gold light gathers at the centre
   only while the Minerva pillar is hovered/focused. */
function frame(now,dt){
focusAmt+=((focusMode?1:0)-focusAmt)*Math.min(1,dt*5||0);
const mul=(mode,hi,lo)=>1+(((focusMode===mode?hi:lo))-1)*focusAmt;
const edgeMul=mul('tech',2.1,.5),brandMul=mul('creative',1.9,.45);
const goldTarget=focusMode==='minerva'?1:0;
goldAmt=dt?goldAmt+(goldTarget-goldAmt)*Math.min(1,dt*4):goldTarget;
yaw+=dt*.07; /* one slow revolution, ~90s */
yawOff+=(tYaw-yawOff)*Math.min(1,dt*2.2);
pitchOff+=(tPitch-pitchOff)*Math.min(1,dt*2.2);
const ry=yaw+yawOff,rx=.34+sin(now*.00006)*.07+pitchOff;
const cyw=cos(ry),syw=sin(ry),cxw=cos(rx),sxw=sin(rx);
const cyEff=cy-Math.min(scrollY,1400)*.045; /* gentle scroll parallax */
k.clearRect(0,0,W,H);
k.fillStyle=glowGrad;k.fillRect(0,0,W,H);
for(const d of dust){
const a=.15+.30*(.5+.5*sin(now*.0004+d.tw));
k.fillStyle='rgba(190,200,255,'+a+')';
k.beginPath();k.arc(d.x*W-yawOff*14,d.y*H-pitchOff*10,d.s,0,T);k.fill();
}
for(let i=0;i<M;i++){
const n=nodes[i],p=proj[i];
const x1=n.x*cyw+n.z*syw,z1=-n.x*syw+n.z*cyw;
p.x=x1;p.y=n.y*cxw-z1*sxw;p.z=n.y*sxw+z1*cxw;
p.sc=4.2/(4.2-p.z);
p.sx=cx+p.x*R*p.sc;p.sy=cyEff+p.y*R*p.sc;
}
k.lineWidth=1;
for(const [i,j] of edges){
const a=proj[i],b=proj[j],depth=(a.z+b.z)/4+.5;
k.strokeStyle=rgba(blend(nodes[i].col,nodes[j].col),Math.min(1,(.08+.40*depth*depth)*edgeMul));
k.beginPath();k.moveTo(a.sx,a.sy);k.lineTo(b.sx,b.sy);k.stroke();
}
for(const pu of pulses){
pu.t+=pu.sp*pu.dir*dt;
if(pu.t>1||pu.t<0){pu.e=(rnd()*edges.length)|0;pu.t=pu.dir>0?0:1;pu.sp=.22+rnd()*.5;}
const [i,j]=edges[pu.e],a=proj[i],b=proj[j];
const x=a.x+(b.x-a.x)*pu.t,y=a.y+(b.y-a.y)*pu.t,z=a.z+(b.z-a.z)*pu.t;
const sc=4.2/(4.2-z),sx=cx+x*R*sc,sy=cyEff+y*R*sc,depth=z/2+.5;
k.fillStyle=rgba(nodes[i].col,Math.min(1,(.24*depth+.06)*(nodes[i].brand?brandMul:edgeMul)));
k.beginPath();k.arc(sx,sy,7*sc,0,T);k.fill();
k.fillStyle='rgba(240,248,255,'+(.35+.6*depth)+')';
k.beginPath();k.arc(sx,sy,1.9*sc,0,T);k.fill();
}
order.sort((a,b)=>proj[a].z-proj[b].z);
for(const i of order){
const p=proj[i],n=nodes[i],depth=p.z/2+.5;
const hub=n.h>.9;
const nm=n.brand?brandMul:edgeMul;
const r=(hub?4.6:2.1+2.6*depth)*p.sc*(n.brand?1.3+(brandMul-1)*.35:1);
k.fillStyle=rgba(n.col,Math.min(1,(.16+.44*depth)*nm)); /* translucent glass body */
k.beginPath();k.arc(p.sx,p.sy,r,0,T);k.fill();
k.strokeStyle=rgba(n.col,Math.min(1,(.26+.50*depth)*nm)); /* glass rim */
k.beginPath();k.arc(p.sx,p.sy,r,0,T);k.stroke();
k.fillStyle='rgba(245,248,255,'+(.38+.57*depth)+')'; /* bright core */
k.beginPath();k.arc(p.sx-r*.22,p.sy-r*.22,Math.max(.7,r*.34),0,T);k.fill();
}
drawGold(now,cyEff,goldAmt);
}
/* Minerva (v11): no figure at all — gold light simply gathers at
   the network's centre while its pillar is held: a soft radial glow
   plus motes that draw inward and orbit tighter as it strengthens. */
function drawGold(now,cyEff,amt){
if(amt<=.01)return;
const desk=W>950;
const gr=R*(desk?.62:.5);
const ox=cx+yawOff*R*.04,oy=cyEff+pitchOff*R*.04-R*.02;
const g=k.createRadialGradient(ox,oy,0,ox,oy,gr);
g.addColorStop(0,'rgba(255,222,150,'+(.34*amt)+')');
g.addColorStop(.45,'rgba(232,196,118,'+(.16*amt)+')');
g.addColorStop(1,'rgba(232,196,118,0)');
k.fillStyle=g;k.fillRect(ox-gr,oy-gr,gr*2,gr*2);
const cr=R*.07*(0.6+0.4*amt);
const cg=k.createRadialGradient(ox,oy,0,ox,oy,cr);
cg.addColorStop(0,'rgba(255,246,220,'+(.55*amt)+')');
cg.addColorStop(1,'rgba(255,230,170,0)');
k.fillStyle=cg;k.fillRect(ox-cr,oy-cr,cr*2,cr*2);
for(let i=0;i<26;i++){
const a=i*2.399963+(motion.matches?0:now*.00012*(1+i%3*.4));
const rr=R*(.52-.30*amt)*(.45+.55*((i*37%10)/10));
const x=ox+cos(a)*rr,y=oy+sin(a)*rr*.72;
const r=1.1+((i*13)%3)*.7;
k.fillStyle='rgba(255,228,160,'+(.5*amt)+')';
k.beginPath();k.arc(x,y,r,0,T);k.fill();
}
}
let raf=0,last=0,running=false;
function loop(now){
if(!running)return;
const dt=Math.min(.05,(now-last)/1000||0);last=now;
frame(now,dt);
raf=requestAnimationFrame(loop);
}
function sync(){
const should=!motion.matches&&!document.hidden;
if(should&&!running){running=true;last=performance.now();raf=requestAnimationFrame(loop);}
else if(!should&&running){running=false;cancelAnimationFrame(raf);}
if(motion.matches)frame(performance.now(),0); /* one still frame */
}
addEventListener('resize',()=>{resize();if(motion.matches)frame(performance.now(),0);});
document.addEventListener('visibilitychange',sync);
motion.addEventListener('change',sync);
resize();sync();
})();

const projects=[
['斬鞠','対戦ゲーム','Fighting game','蹴鞠ならぬ、斬鞠。斬撃を弾き返し合うオンライン対戦。','Mifron','mifron'],
['ピアノ動画','音楽','Piano film','ピアノの演奏と映像を組み合わせた作品群。','CREWMATE','crewmate'],
['RESUBA','AIモデル・技術実験','AI model','何でも否定する、それがRESUBAだ。煽りと否定に特化したローカルモデル。','Mifron','mifron'],
['Webパンチングマシーン','Webアプリ','Web application','スマホの内カメラで拳を追跡し、速さと接近からスコアを測る。無料・登録不要。','Mifron','mifron'],
['LINEスタンプ','スタンプ','Sticker collection','毎週新作を出すLINEスタンプシリーズ。','CREWMATE','crewmate'],
['Mifron SMP','Minecraftサーバー','Minecraft server','独自の世界観とレリック、現代技術アイテムで拡張し続けるMinecraftサーバー。','Mifron','mifron']
];
function poster(canvas,i){
const k=canvas.getContext('2d');
const bg=(...v)=>{k.fillStyle=grad(k.createLinearGradient(0,0,900,604),v);k.fillRect(0,0,900,604)};
const rect=(x,y,w,h,f)=>{k.fillStyle=f;k.fillRect(x,y,w,h)};
const circle=(x,y,r,f)=>{k.beginPath();k.arc(x,y,r,0,T);k.fillStyle=f;k.fill()};
const text=(s,x,y,size,col,font='Arial',weight='bold')=>{
k.fillStyle=col;k.font=`${weight} ${size}px ${font}`;k.textAlign='center';k.fillText(s,x,y)
};
const oval=(x,y,w,h,f)=>{k.beginPath();k.ellipse(x,y,w,h,0,0,T);k.fillStyle=f;k.fill()};
const box=(x,y,w,h,r,f)=>{k.beginPath();k.roundRect(x,y,w,h,r);k.fillStyle=f;k.fill()};
seed=92+i*233;
if(i===0){
bg('#220a2c','#58103f','#130c26');
glow(k,710,100,490,'#fe2459ac');glow(k,120,490,370,'#5839ff9c');
for(let j=0;j<110;j++){
let x=rand()*1200-100,y=rand()*650;
line(k,x,y,x-150,y+240,rand()>.5?'#ff6c883e':'#9170ff48',rand()*4)
}
for(let j=0;j<13;j++){
let x=rand()*1100,y=rand()*700;
poly(k,[[x,y],[x+70,y-164],[x+47,y-20]],j%2?'#e43a7c64':'#9065ff66','#ff93b58a',1)
}
k.save();k.translate(450,303);k.transform(1,0,-.19,1,0,0);
k.shadowColor='#ff205d';k.shadowBlur=42;
poly(k,[[-195,-194],[-32,-194],[-67,-42],[103,-42],[-140,210],[-69,29],[-211,29]],'#ff4268');
poly(k,[[20,-194],[205,-194],[23,39],[66,-95],[-30,-95]],'#ffb09a');
k.shadowBlur=0;
k.strokeStyle='#fff';k.lineWidth=3;k.font='italic 900 118px Arial';k.textAlign='center';k.strokeText('斬鞠',0,35);
text('斬鞠',0,34,118,'#fff7eb','sans-serif','900');
text('K I R I M A R I',0,92,37,'#fff6f3');
k.restore()
}else if(i===1){
bg('#47362f','#ac7959','#301e22');
glow(k,670,15,570,'#ffdb9ee0');
k.save();k.translate(440,345);k.rotate(-.58);
rect(-780,-190,1600,400,'#21191b');
for(let j=-11;j<12;j++){
let x=j*74;
rect(x,-153,71,332,grad(k.createLinearGradient(x,-160,x,170),['#907462','#e4c99b','#fff2d9']));
rect(x,180,71,14,'#a18671')
}
for(let j=-11;j<12;j++){
if([2,6].includes((j+14)%7))continue;
let x=j*74+51;
rect(x,-153,44,205,'#251e20');
rect(x+3,-153,36,191,grad(k.createLinearGradient(x,-150,x+34,40),['#251e1e','#131112','#58413b']))
}
k.restore();
glow(k,747,50,430,'#ffe0a6af');
for(let j=0;j<58;j++)circle(rand()*900,rand()*600,rand()*4,'#fff2c686');
rect(0,0,900,604,'#25192525');
k.save();k.shadowColor='#392118';k.shadowBlur=16;
text('Piano',448,327,97,'#fff9eb','Georgia','italic');
text('P I A N O   S E S S I O N',452,383,17,'#fff6e4','Arial','normal');k.restore()
}else if(i===2){
bg('#071d23','#103438','#06191c');
glow(k,450,270,330,'#259f934b');
for(let j=0;j<100;j++){
let x=rand()*900,y=rand()*604;circle(x,y,rand()*1.5,'#72fce6a8')
}
k.save();k.translate(450,285);k.rotate(-.32);
k.globalCompositeOperation='screen';
for(let j=0;j<95;j++){
let a=j/95*T;
k.beginPath();
for(let z=0;z<=180;z++){
let q=z/180*T;
let r=165+70*cos(3*q+a);
let x=r*cos(q),y=r*sin(q)*.75+85*sin(2*q+a);
if(z===0)k.moveTo(x,y);else k.lineTo(x,y)
}
k.strokeStyle=`hsla(${162+36*sin(a)},85%,${65+20*sin(a)}%,.44)`;k.lineWidth=1.2;k.stroke()
}
k.restore();
text('RESUBA',450,537,33,'#d9fff4','Courier New','normal');
line(k,80,524,274,524,'#9af9d251');line(k,626,524,820,524,'#9af9d251')
}else if(i===3){
bg('#6f77ff','#3d45df','#16259b');
for(let j=0;j<7;j++){
k.beginPath();k.ellipse(450,300,225+j*60,185+j*40,-.4,0,T);k.strokeStyle='#bbcaff43';k.lineWidth=2;k.stroke()
}
k.save();k.translate(450,300);k.rotate(-.09);
k.shadowColor='#07115b88';k.shadowBlur=42;k.shadowOffsetY=18;
box(-312,-200,624,400,21,'#f5f7ff');k.shadowBlur=0;k.shadowOffsetY=0;
box(-312,-200,133,400,20,'#e7eafa');
for(let j=0;j<5;j++)box(-285,-104+j*34,67+rand()*20,8,4,'#a2add5');
circle(-277,-161,12,'#5263ee');
text('PUNCH',-229,-153,21,'#25356c');
let pts=[[-91,-68],[116,-104],[212,29],[-84,103],[87,106],[25,-4]];
pts.forEach(([x,y],j)=>{
line(k,25,-4,x,y,'#a8b0d8',3);
box(x-46,y-25,92,50,10,['#b5ddff','#ffdc91','#b2f1d2','#ffbfcf','#d3c1ff','#5465ee'][j]);
box(x-29,y-4,58,8,4,j===5?'#e5ecff':'#29386755')
});
k.restore()
}else if(i===4){
bg('#f9c4a2','#ffdbb5','#ffa484');
for(let j=0;j<60;j++)circle(rand()*900,rand()*604,rand()*9,'#fff3ca77');
function cat(x,y,s,a,m){
k.save();k.translate(x,y);k.rotate(a);k.scale(s,s);
k.lineWidth=8;k.lineJoin='round';k.strokeStyle='#603e34';k.fillStyle='#fff9e8';
k.beginPath();k.moveTo(-119,-51);k.lineTo(-110,-144);k.quadraticCurveTo(-105,-164,-28,-113);k.quadraticCurveTo(0,-118,35,-112);k.quadraticCurveTo(109,-161,113,-137);k.lineTo(123,-45);k.bezierCurveTo(193,121,71,140,0,136);k.bezierCurveTo(-141,145,-170,59,-119,-51);k.closePath();k.fill();k.stroke();
oval(-87,23,22,12,'#ffae9a');oval(87,23,22,12,'#ffae9a');
if(m){
for(let p of [-1,1]){line(k,p*61,-22,p*38,-9,'#603e34',8);line(k,p*38,-9,p*61,2,'#603e34',8)}
}else{oval(-48,-13,8,14,'#603e34');oval(48,-13,8,14,'#603e34')}
k.beginPath();k.moveTo(-26,12);k.quadraticCurveTo(-22,34,0,15);k.quadraticCurveTo(23,34,27,12);k.stroke();
k.restore()
}
cat(82,379,1.25,-.25,1);cat(786,311,1.25,.26,0);cat(442,328,1.59,-.05,0);
for(let v of [[190,112],[670,488],[645,85]]){
let [x,y]=v;poly(k,[[x,y-24],[x+7,y-6],[x+23,y],[x+7,y+6],[x,y+24],[x-7,y+6],[x-23,y],[x-7,y-6]],'#fff9e8')
}
}else{
bg('#7bbcdf','#b7e8e6','#fbdbac');
for(let j=0;j<19;j++){
let x=rand()*900,y=rand()*260;
rect(x,y,40+rand()*120,13,'#ffffff7d');rect(x+25,y-11,47,12,'#ffffff7d')
}
const tile=(x,y,s,h,a,b,d)=>{
poly(k,[[x-s,y],[x,y+s*.5],[x,y+h+s*.5],[x-s,y+h]],b);
poly(k,[[x+s,y],[x,y+s*.5],[x,y+h+s*.5],[x+s,y+h]],d);
poly(k,[[x,y-s*.5],[x+s,y],[x,y+s*.5],[x-s,y]],a)
};
function island(x,y,s){
tile(x,y,s,s*.44,'#77a94f','#895740','#664537');
tile(x,y-10,s,s*.13,'#a8d966','#62964d','#457c46');
for(let j=0;j<28;j++){
let u=rand()-.5,v=rand()-.5;
if(Math.abs(u)+Math.abs(v)<.73)tile(x+u*s,y+v*s*.48-17,s*.085,s*.075,'#9dca61','#578b41','#447240')
}
for(let j=0;j<4;j++){
let X=x+(j-1.5)*s*.34,Y=y-s*.12+rand()*s*.19,z=s*(.09+rand()*.04);
tile(X,Y-z*3,z*.35,z*3,'#956e44','#785030','#533e29');
for(let n=0;n<3;n++)tile(X,Y-z*(3.1+n*.72),z*(1.8-n*.45),z*.8,'#5f9d4c','#347852','#285c46')
}
}
island(90,230,100);island(798,152,78);island(459,344,266);
text('MIFRON SMP',450,104,63,'#fffbe8','Courier New','900')
}
}
/* v5: per-brand preview carousels inside the site cards */
const carOrder={mifron:[0,2,3,5],crewmate:[1,4],texroot:[]};
document.querySelectorAll('[data-carousel]').forEach((rootEl,ci)=>{
const brand=rootEl.dataset.carousel,idxs=carOrder[brand]||[],n=idxs.length;
const stage=document.createElement('div');stage.className='car-stage';
const view=document.createElement('div');view.className='car-view';
const track=document.createElement('div');track.className='car-track';
if(n===0){
const slide=document.createElement('div');slide.className='car-slide';
slide.innerHTML='<div class="car-soon"><b>TEXROOT</b><span>作品プレビューは準備中</span></div>';
track.append(slide);
}else idxs.forEach(i=>{
const slide=document.createElement('div');slide.className='car-slide';
slide.setAttribute('aria-label',projects[i][0]);
const cv2=document.createElement('canvas');cv2.width=900;cv2.height=604;cv2.setAttribute('aria-hidden','true');
slide.append(cv2);track.append(slide);poster(cv2,i);
});
view.append(track);stage.append(view);
const cap=document.createElement('div');cap.className='car-cap';cap.setAttribute('aria-live','polite');
cap.innerHTML='<b></b><span></span>';
const dots=document.createElement('div');dots.className='car-dots';
let prev,next;
if(n>1){
prev=document.createElement('button');prev.className='car-btn car-prev';prev.setAttribute('aria-label','前の作品プレビュー');
prev.innerHTML='<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12 15 20"/></svg>';
next=document.createElement('button');next.className='car-btn car-next';next.setAttribute('aria-label','次の作品プレビュー');
next.innerHTML='<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4 17 12 9 20"/></svg>';
stage.append(prev,next);
idxs.forEach((pi,k)=>{
const d=document.createElement('button');d.className='car-dot';
d.setAttribute('aria-label',(k+1)+'件目「'+projects[pi][0]+'」を表示');
d.innerHTML='<i></i>';d.onclick=()=>go(k,true);dots.append(d);
});
}
rootEl.append(stage,cap);
if(n>1)rootEl.append(dots);
let cur=0,timer=0,paused=false,visible=false,holdUntil=0,suppressClick=false;
function render(){
track.style.transform='translateX('+(-cur*100)+'%)';
if(n===0){cap.querySelector('b').textContent='準備中';cap.querySelector('span').textContent='TEXROOT · 作品なし';return}
const p=projects[idxs[cur]];
cap.querySelector('b').textContent=p[0];
cap.querySelector('span').textContent=p[1]+' · '+(cur+1)+' / '+n;
[...dots.children].forEach((d,k)=>d.setAttribute('aria-current',String(k===cur)));
}
function go(k,user){
if(n<2)return;
cur=((k%n)+n)%n;render();
if(user)holdUntil=Date.now()+9000;
}
function schedule(){
clearTimeout(timer);
if(motion.matches||n<2)return;
timer=setTimeout(()=>{
if(!paused&&visible&&!document.hidden&&Date.now()>holdUntil)go(cur+1,false);
schedule();
},4600+ci*800);
}
render();schedule();
if(n<2)return;
prev.onclick=()=>go(cur-1,true);
next.onclick=()=>go(cur+1,true);
rootEl.addEventListener('keydown',e=>{
if(e.key==='ArrowLeft'){e.preventDefault();go(cur-1,true)}
if(e.key==='ArrowRight'){e.preventDefault();go(cur+1,true)}
});
rootEl.addEventListener('pointerenter',()=>paused=true);
rootEl.addEventListener('pointerleave',()=>paused=false);
rootEl.addEventListener('focusin',()=>paused=true);
rootEl.addEventListener('focusout',()=>paused=false);
if('IntersectionObserver' in window){
new IntersectionObserver(es=>es.forEach(e=>visible=e.isIntersecting),{threshold:.25}).observe(rootEl);
}else visible=true;
motion.addEventListener('change',schedule);
/* swipe / drag: follows the finger, snaps on release; never triggers the card link */
let dragX=null,dragDX=0;
view.addEventListener('pointerdown',e=>{
if(e.button!==undefined&&e.button!==0)return;
dragX=e.clientX;dragDX=0;view.classList.add('dragging');
try{view.setPointerCapture(e.pointerId)}catch(err){}
});
view.addEventListener('pointermove',e=>{
if(dragX===null)return;
dragDX=e.clientX-dragX;
track.style.transform='translateX(calc('+(-cur*100)+'% + '+dragDX+'px))';
});
function endDrag(){
if(dragX===null)return;
const dx=dragDX;dragX=null;dragDX=0;view.classList.remove('dragging');
if(Math.abs(dx)>42){suppressClick=true;go(cur+(dx<0?1:-1),true)}
else{render();holdUntil=Date.now()+9000}
}
view.addEventListener('pointerup',endDrag);
view.addEventListener('pointercancel',endDrag);
rootEl.addEventListener('click',e=>{
if(suppressClick){suppressClick=false;e.preventDefault();e.stopPropagation()}
},true);
});
document.querySelectorAll('[data-join]').forEach(b=>b.onclick=()=>$('contact').showModal());
document.querySelectorAll('dialog').forEach(d=>{
d.querySelector('.close').onclick=()=>d.close();
d.addEventListener('click',e=>{
if(e.target===d){
let r=d.getBoundingClientRect();
if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
}
})
});
const items=document.querySelectorAll('.reveal');
if('IntersectionObserver' in window){
let io=new IntersectionObserver(entries=>{
entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})
},{threshold:.08});
items.forEach(el=>io.observe(el))
}else items.forEach(el=>el.classList.add('in'));

/* v3: bento menu / scroll signifier */
(()=>{const btn=$('bento-btn'),panel=$('bento-panel');
const setBento=open=>{panel.hidden=!open;btn.setAttribute('aria-expanded',String(open))};
btn.addEventListener('click',e=>{e.stopPropagation();setBento(panel.hidden)});
document.addEventListener('click',e=>{if(!panel.hidden&&!panel.contains(e.target))setBento(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){setBento(false);btn.focus()}});
addEventListener('scroll',()=>document.body.classList.toggle('scrolled',scrollY>80),{passive:true});
})();
})();
