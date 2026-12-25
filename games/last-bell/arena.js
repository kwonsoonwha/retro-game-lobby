// 라스트 벨 - 경기장(링, 관중석, 조명, 전광판). gl.js 다음에 불러온다.
'use strict';
// 색은 화면 색(sRGB) #rrggbb. ropes 는 아래줄 -> 윗줄 순서.
const THEMES=[
 {id:'gym',name:'철산 권투관',place:'훈련장',kind:'room',floorY:-.35,half:[9.5,10.5],top:4.9,
  canvas:'#8d9aa0',canvas2:'#39505e',logo:'#22343f',apron:'#26333b',apron2:'#c9a24a',ropes:['#c8c2b4','#b03a2e','#c8c2b4','#b03a2e'],edge:'#39505e',
  floor:'#4c4640',floorE:.16,keyC:[2.7,2.6,2.35],sky:[.34,.36,.38],gnd:[.2,.17,.14],c0:[.7,.5,.32],c1:[.4,.55,.8],fog:[.1,.105,.105],fogD:.012,
  crowd:0,ads:['철산 권투관','오늘도 한 라운드 더','땀은 배신하지 않는다']},
 {id:'hall',name:'달빛 마을회관',place:'동네 회관',kind:'room',floorY:-1.05,half:[11,12],top:5.2,
  canvas:'#a89f86',canvas2:'#4d6b4a',logo:'#5a3a22',apron:'#2f5a3a',apron2:'#f0dfae',ropes:['#e8e2d0','#e8e2d0','#3f8a55','#e8e2d0'],edge:'#7a4a28',
  floor:'#7a5636',floorE:.1,keyC:[3.0,2.75,2.3],sky:[.26,.23,.18],gnd:[.14,.1,.07],c0:[1.0,.42,.2],c1:[.3,.5,.85],fog:[.06,.045,.03],fogD:.014,
  crowd:.7,rows:3,a0:6.7,tread:.95,rise:.17,step:.64,seat:'#6b4a30',seatE:.09,ads:['달빛마을 청년회','할매 손두부','대왕 떡방앗간','새벽 이발소']},
 {id:'market',name:'은하 야시장 특설링',place:'시장 야외 특설링',kind:'open',floorY:-1.05,wallA:19,wallH:11,
  canvas:'#b07c58',canvas2:'#8a2f2a',logo:'#5e1c1c',apron:'#8a2320',apron2:'#ffd36b',ropes:['#f2b233','#d8402f','#f2b233','#d8402f'],edge:'#d99a2b',
  floor:'#3a3638',floorE:.06,keyC:[3.3,2.7,1.95],sky:[.12,.1,.2],gnd:[.16,.08,.05],c0:[1.5,.5,.18],c1:[.4,.35,1.2],fog:[.022,.016,.045],fogD:.016,
  crowd:.86,rows:4,a0:6.5,tread:.78,rise:0,step:.6,ads:['은하 야시장','불꽃 떡볶이','삼대 어묵','왕호떡 하나 더','달님 국밥']},
 {id:'city',name:'한빛 시립체육관',place:'시립 체육관',kind:'bowl',floorY:-1.05,wallA:15.6,wallH:8,
  canvas:'#909ca6',canvas2:'#1f56a0',logo:'#17407c',apron:'#174a94',apron2:'#ffffff',ropes:['#f2f2f2','#2f6fd0','#f2f2f2','#d23a3a'],edge:'#2a66b8',
  floor:'#87592f',floorE:.05,keyC:[3.1,3.05,2.95],sky:[.2,.24,.3],gnd:[.12,.1,.08],c0:[1.1,.32,.3],c1:[.3,.55,1.3],fog:[.03,.04,.058],fogD:.02,
  crowd:.86,rows:7,a0:7.8,tread:.85,rise:.42,step:.62,seat:'#3f6fae',seatE:.07,ads:['한빛시 체육회','바른 우유','튼튼 정형외과','한빛 버스','푸른 은행']},
 {id:'harbor',name:'청해 항구 돔',place:'항구 돔',kind:'bowl',floorY:-1.05,wallA:17.6,wallH:10,
  canvas:'#769797',canvas2:'#0d3f4a',logo:'#08323c',apron:'#06333d',apron2:'#ff9a3d',ropes:['#ff8a2a','#e9f3f2','#ff8a2a','#e9f3f2'],edge:'#0f5f69',
  floor:'#22383d',floorE:.05,keyC:[2.9,3.15,3.0],sky:[.08,.17,.19],gnd:[.05,.09,.1],c0:[1.5,.5,.16],c1:[.12,.9,1.2],fog:[.008,.036,.044],fogD:.024,
  crowd:.93,rows:9,a0:7.6,tread:.85,rise:.45,step:.61,seat:'#1c5a63',seatE:.06,ads:['청해 해운','등대 참치','파도 소주잔','돌고래 조선','항구 돔']},
 {id:'world',name:'월드 그랜드 스타디움',place:'월드 스타디움',kind:'bowl',floorY:-1.05,wallA:18.8,wallH:12,
  canvas:'#99969f',canvas2:'#1a1622',logo:'#a3182c',apron:'#0d0b13',apron2:'#f3c14b',ropes:['#d9b04a','#f5f5f5','#d9b04a','#c4182f'],edge:'#8f1226',
  floor:'#17141f',floorE:.05,keyC:[3.4,3.2,3.05],sky:[.1,.09,.17],gnd:[.07,.05,.09],c0:[1.6,.2,.26],c1:[.24,.4,1.6],fog:[.016,.012,.034],fogD:.022,
  crowd:.97,rows:12,a0:7.5,tread:.85,rise:.43,step:.6,seat:'#4a2540',seatE:.05,ads:['LAST BELL','WORLD TITLE','제왕 스포츠','오로라 항공','골든 글러브','번개 음료']}
];
const Arena=(()=>{
const TAU=Math.PI*2,T8=Math.tan(Math.PI/8),FONT='"Malgun Gothic","Apple SD Gothic Neo",sans-serif',ROPE_Y=[.44,.75,1.06,1.36],RL=3.0,RN=2.925;
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const EXPO=.56; // gl.js 셰이더 노출(c*=.56)과 같은 값
const DIM={gym:.74,hall:.72,market:.74,city:.52,harbor:.52,world:.5}; // 벽 그림은 셰이더 노출을 안 받으므로 여기서 어둡게
const tm=x=>Math.pow(clamp((x*=EXPO)*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0,1),.4545);
// 배경색(안개)과 똑같이 보이는 텍스처 색: 벽 그림 윗부분이 하늘/천장과 이어지게
const fogCss=(f,k=1)=>'rgb('+f.map(x=>Math.round(Math.pow(tm(x)/1.15,1/1.1)*255/k)).join(',')+')';
const rgba=(h,a)=>{const n=parseInt(h.slice(1),16);return`rgba(${n>>16&255},${n>>8&255},${n&255},${a})`};
const text=(g,s,x,y,px,col,maxW,w=900)=>{g.font=`${w} ${px}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(s,x,y,maxW)};
// 원하는 방향(want)을 보도록 감는 순서를 맞춘 사각형
const face=(g,a,b,c,d,want,col,e=0)=>dot(cross(sub(b,a),sub(d,a)),want)<0?g.quad(a,d,c,b,col,e):g.quad(a,b,c,d,col,e);
// 그림 붙은 사각형(mode 4: C.rg = uv). r,u 는 보는 사람 기준 오른쪽/위
const sign=(g,c,r,u,w,h,uv)=>{const n=cross(r,u),i=g.P.length/3,p=(x,y)=>mad(mad(c,r,x*w/2),u,y*h/2);
  g.v(p(-1,-1),n,[uv[0],uv[3],0]);g.v(p(1,-1),n,[uv[2],uv[3],0]);g.v(p(1,1),n,[uv[2],uv[1],0]);g.v(p(-1,1),n,[uv[0],uv[1],0]);g.I.push(i,i+1,i+2,i,i+2,i+3)};
// 단면(점 목록 xz, 반시계)을 위로 뽑은 기둥
const prism=(g,pts,y0,y1,col,e=0)=>{const n=pts.length,c=pts.reduce((a,p)=>[a[0]+p[0]/n,a[1]+p[1]/n],[0,0]);
  for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],m=[(a[0]+b[0])/2-c[0],0,(a[1]+b[1])/2-c[1]];face(g,[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],m,col,e);
    const s=g.P.length/3;g.v([c[0],y1,c[1]],[0,1,0],col,e);g.v([a[0],y1,a[1]],[0,1,0],col,e);g.v([b[0],y1,b[1]],[0,1,0],col,e);const cr=(a[1]-c[1])*(b[0]-c[0])-(a[0]-c[0])*(b[1]-c[1]);cr>0?g.I.push(s,s+1,s+2):g.I.push(s,s+2,s+1)}};
const bulb=(g,c,r,col,e)=>{const o=[[r,0,0],[0,0,-r],[-r,0,0],[0,0,r]];for(let i=0;i<4;i++)for(const y of[r,-r]){const a=add(c,o[i]),b=add(c,o[(i+1)%4]),t=[c[0],c[1]+y,c[2]],s=g.P.length/3,n=norm(add(add(o[i],o[(i+1)%4]),[0,y,0]));g.v(a,n,col,e);g.v(b,n,col,e);g.v(t,n,col,e);y>0?g.I.push(s,s+1,s+2):g.I.push(s,s+2,s+1)}};
// 관중 한 사람(발 y=0, 키 1.72, 정면 +z). 정점색: r 피부, g 들리는 팔, b 머리카락/바지
function person(){
  const g=new Geo(),S=[1,0,0],H=[0,0,1],W=[0,0,0],n=6;
  const loft=rings=>{const s=g.P.length/3;for(const[y,rx,rz,z,cf,ny=.12]of rings)for(let i=0;i<n;i++){const a=(i+.5)/n*TAU,x=Math.sin(a),c=Math.cos(a);g.v([x*rx,y,z+c*rz],norm([x,ny,c]),typeof cf==='function'?cf(c):cf)}
    for(let k=0;k<rings.length-1;k++)for(let i=0;i<n;i++){const a=s+k*n+i,b=s+k*n+(i+1)%n;g.I.push(a,b,b+n,a,b+n,a+n)}return s+(rings.length-1)*n};
  loft([[0,.13,.09,0,H],[.9,.17,.12,0,H]]);
  loft([[.85,.18,.135,0,W],[1.27,.205,.135,0,W],[1.415,.175,.1,-.005,W,.9],[1.49,.065,.06,0,W,1.6]]);
  const back=c=>c<-.2?H:S,top=loft([[1.44,.05,.05,.01,S],[1.54,.07,.085,.025,back],[1.655,.085,.1,.015,back],[1.735,.06,.07,0,H]]);
  const a=g.v([0,1.765,-.005],[0,1,0],H);for(let i=0;i<n;i++)g.I.push(top+i,top+(i+1)%n,a);
  for(const s of[-1,1]){ // 눈: 가까운 줄에서 얼굴로 보이게
    const i=g.P.length/3,z=.118;g.v([s*.034-.014,1.603,z],[0,0,1],H);g.v([s*.034+.014,1.603,z],[0,0,1],H);g.v([s*.034,1.622,z],[0,0,1],H);g.I.push(i,i+1,i+2);
    // 팔: 어깨는 고정, 팔꿈치와 손은 환호할 때 올라간다
    const R=[[[s*.178,1.365,-.005],.066,W],[[s*.245,1.13,.06],.05,[0,1,0]],[[s*.15,1.2,.3],.04,[1,1,0]]],q=g.P.length/3;
    R.forEach(([p,r,c],k)=>{for(let j=0;j<3;j++){const t=j/3*TAU,o=k<2?[Math.cos(t),0,Math.sin(t)]:[Math.cos(t),Math.sin(t)*-1,0];g.v(mad(p,o,r),norm(add(o,[0,.25,.15])),c)}});
    for(let k=0;k<2;k++)for(let j=0;j<3;j++){const A=q+k*3+j,B=q+k*3+(j+1)%3;g.I.push(A,B,B+3,A,B+3,A+3)}}
  return g}
// ---------- 그림 ----------
function paintCanvas(T,R){
  const c=cvs(1024,1024),g=c.getContext('2d'),S=1024/6.8,base=mixHex(T.canvas,'#000000',.2),band=mixHex(T.canvas2,'#000000',.18),LG=mixHex(T.logo,'#000000',.25);g.fillStyle=base;g.fillRect(0,0,1024,1024);
  // 가장자리 띠와 코너
  g.fillStyle=band;const e=.46*S;g.fillRect(0,0,1024,e);g.fillRect(0,1024-e,1024,e);g.fillRect(0,0,e,1024);g.fillRect(1024-e,0,e,1024);
  for(const[x,y,col]of[[0,1,'#7c1a1f'],[1,0,'#193a7c'],[0,0,'#8e8e8a'],[1,1,'#8e8e8a']]){g.save();g.translate(x*1024,y*1024);g.scale(x?-1:1,y?-1:1);g.fillStyle=col;g.beginPath();g.moveTo(e,e);g.lineTo(e+S*.62,e);g.lineTo(e,e+S*.62);g.fill();g.restore()}
  for(let k=0;k<4;k++){g.save();g.translate(512,512);g.rotate(k*Math.PI/2);text(g,T.ads[k%T.ads.length],-215,-S*3.4+e*.54,34,'rgba(235,235,235,.7)',330);text(g,T.ads[(k+1)%T.ads.length],215,-S*3.4+e*.54,34,'rgba(235,235,235,.7)',330);g.restore()}
  // 중앙 로고
  g.save();g.translate(512,512);g.strokeStyle=rgba(LG,.85);g.lineWidth=9;g.beginPath();g.arc(0,0,206,0,TAU);g.stroke();g.lineWidth=3;g.beginPath();g.arc(0,0,190,0,TAU);g.stroke();
  g.fillStyle=rgba(LG,.16);g.beginPath();g.arc(0,0,188,0,TAU);g.fill();
  g.fillStyle=rgba(LG,.9);g.beginPath();g.moveTo(-46,-72);g.quadraticCurveTo(-40,-150,0,-154);g.quadraticCurveTo(40,-150,46,-72);g.lineTo(60,-60);g.lineTo(-60,-60);g.fill();g.beginPath();g.arc(0,-52,11,0,TAU);g.fill();
  text(g,'LAST BELL',0,14,94,rgba(LG,.95),350);text(g,T.name,0,80,33,rgba(LG,.9),280);text(g,'★ ★ ★',0,128,24,rgba(LG,.8));g.restore();
  // 얼룩, 신발 자국, 이음매
  for(let i=0;i<46;i++){const x=R()*1024,y=R()*1024,r=20+R()*110,q=g.createRadialGradient(x,y,0,x,y,r),d=R()<.6;q.addColorStop(0,d?'rgba(40,30,22,.09)':'rgba(255,255,255,.07)');q.addColorStop(1,'rgba(40,30,22,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
  g.lineCap='round';for(let i=0;i<150;i++){const x=512+(R()+R()-1)*430,y=512+(R()+R()-1)*430,a=R()*TAU,l=6+R()*26;g.strokeStyle=`rgba(25,20,20,${.04+R()*.1})`;g.lineWidth=1+R()*4;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l,y+Math.sin(a)*l,x+Math.cos(a+.6)*l*1.6,y+Math.sin(a+.6)*l*1.6);g.stroke()}
  for(let i=0;i<14;i++){g.fillStyle=`rgba(110,18,14,${.1+R()*.18})`;const x=512+(R()-.5)*640,y=512+(R()-.5)*640;for(let k=0;k<5;k++){g.beginPath();g.arc(x+(R()-.5)*22,y+(R()-.5)*22,1+R()*3.2,0,TAU);g.fill()}}
  g.fillStyle='rgba(0,0,0,.13)';g.fillRect(340,0,2,1024);g.fillRect(682,0,2,1024);
  // 천 결
  const im=g.getImageData(0,0,1024,1024),d=im.data;for(let y=0,i=0;y<1024;y++)for(let x=0;x<1024;x++,i+=4){const n=(R()-.5)*15+((x^y)&1?3:-3)+((y&3)===0?-4:0)+((x&3)===0?-3:0);d[i]+=n;d[i+1]+=n;d[i+2]+=n}g.putImageData(im,0,0);return c}
// 1024 그림 모음: 0-160 에이프런 앞뒤, 160-320 옆, 320-400/400-480 광고판, 480-736 현수막 4칸, 736-1024 간판 8칸
function paintAtlas(T,R){
  const c=cvs(1024,1024),g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,1024);
  for(let k=0;k<2;k++){const y=k*160;g.save();g.beginPath();g.rect(0,y,1024,160);g.clip();g.fillStyle=T.apron;g.fillRect(0,y,1024,160);
    g.fillStyle=rgba(T.apron2,.9);g.fillRect(0,y+13,1024,4);g.fillRect(0,y+143,1024,3);
    if(k){text(g,T.ads[0],512,y+80,76,T.apron2,560);text(g,'★',150,y+80,70,rgba(T.apron2,.8));text(g,'★',874,y+80,70,rgba(T.apron2,.8))}
    else{text(g,'LAST BELL',512,y+80,96,T.apron2,560);text(g,T.name,130,y+80,34,rgba(T.apron2,.85),210,700);text(g,T.name,894,y+80,34,rgba(T.apron2,.85),210,700)}
    for(let x=0;x<1024;){const w=12+R()*34,q=g.createLinearGradient(x,0,x+w,0);q.addColorStop(0,'rgba(0,0,0,.3)');q.addColorStop(.45,'rgba(255,255,255,.07)');q.addColorStop(1,'rgba(0,0,0,.2)');g.fillStyle=q;g.fillRect(x,y,w,160);x+=w}
    const q=g.createLinearGradient(0,y,0,y+160);q.addColorStop(0,'rgba(0,0,0,.12)');q.addColorStop(1,'rgba(0,0,0,.68)');g.fillStyle=q;g.fillRect(0,y,1024,160);g.restore()}
  for(let k=0;k<2;k++){const y=320+k*80,led=T.kind==='bowl';g.fillStyle=led?'#07080c':mixHex(T.apron,'#000000',.25);g.fillRect(0,y,1024,80);
    for(let i=0;i<3;i++){const s=T.ads[(k*3+i)%T.ads.length],x=i*341.3;const a=led?(i%2?T.edge:T.apron):(i%2?T.apron2:T.apron);g.fillStyle=a;g.fillRect(x+3,y+4,335,72);text(g,s,x+170,y+42,42,led||!(i%2)?(luma(a)>.5?'#111':'#fff'):'#3a1410',310)}
    if(led){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,y,1024,80);for(let j=0;j<80;j+=4)g.fillRect(0,y+j,1024,1)}else{const q=g.createLinearGradient(0,y,0,y+80);q.addColorStop(0,'rgba(0,0,0,.25)');q.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=q;g.fillRect(0,y,1024,80)}}
  const BN=T.id==='gym'?['끝까지 서 있는 자','기본이 전부다','원 투, 그리고 원 투','종이 울릴 때까지']:['환영합니다','오늘의 메인 이벤트','힘내라 도전자','챔피언의 밤'];
  for(let k=0;k<4;k++){const x=k*256,col=[T.apron,T.edge,T.canvas2,'#7c1c22'][k],q=g.createLinearGradient(x,480,x+256,736);q.addColorStop(0,col);q.addColorStop(1,mixHex(col,'#000000',.45));g.fillStyle=q;g.fillRect(x,480,256,256);g.strokeStyle=T.apron2;g.lineWidth=5;g.strokeRect(x+9,489,238,238);
    fighter(g,x+128,622,.95,rgba('#000000',.55));text(g,k%2?'LAST BELL':T.name,x+128,524,30,T.apron2,216);text(g,BN[k],x+128,702,29,'#fff',220)}
  const SG=['떡볶이','삼대어묵','왕호떡','달님국밥','꼬치구이','군만두','식혜','뽑기'],SC=['#c22a20','#d5741c','#a97a18','#1f6a58','#b0302a','#c78a1a','#93591f','#7a3390'];
  for(let k=0;k<8;k++){const x=(k%4)*256,y=736+(k>>2)*144;g.fillStyle=SC[k];g.fillRect(x+2,y+2,252,140);g.strokeStyle='#ffe9a8';g.lineWidth=6;g.strokeRect(x+10,y+10,236,124);text(g,SG[k],x+128,y+74,66,'#fff3cf',214)}
  g.fillStyle='rgba(0,0,0,.2)';g.fillRect(0,0,1024,736);
  return c}
function mixHex(a,b,t){const p=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]},A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
function luma(h){const c=hex(h);return Math.pow(c[0]*.3+c[1]*.59+c[2]*.11,.4545)}
function fighter(g,x,y,s,col){ // 권투 선수 실루엣(포스터)
  g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=g.strokeStyle=col;g.lineCap='round';g.lineJoin='round';g.beginPath();g.arc(4,-62,15,0,TAU);g.fill();g.beginPath();g.moveTo(-26,-42);g.lineTo(28,-44);g.lineTo(20,16);g.lineTo(-18,16);g.fill();
  g.lineWidth=14;g.beginPath();g.moveTo(24,-36);g.lineTo(44,-14);g.lineTo(38,-48);g.stroke();g.beginPath();g.moveTo(-22,-34);g.lineTo(-36,-8);g.lineTo(-14,-40);g.stroke();g.beginPath();g.arc(38,-54,13,0,TAU);g.arc(-10,-46,12,0,TAU);g.fill();g.lineWidth=17;g.beginPath();g.moveTo(-8,14);g.lineTo(-22,58);g.stroke();g.beginPath();g.moveTo(10,14);g.lineTo(26,58);g.stroke();g.restore()}
const glow=(g,x,y,r,col,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,rgba(col,a));q.addColorStop(1,rgba(col,0));g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)};
// 벽 그림 2048x1024: 위 절반 = 앞뒤 벽, 아래 절반 = 양옆 벽
function paintWall(T,R){
  const c=cvs(2048,1024),g=c.getContext('2d');
  for(let k=0;k<2;k++){g.save();g.translate(0,k*512);g.beginPath();g.rect(0,0,2048,512);g.clip();PW[T.id](g,k,T,R);g.restore()}
  g.fillStyle=`rgba(0,0,0,${1-DIM[T.id]})`;g.fillRect(0,0,2048,1024);
  return c}
const shade=(g,a,b)=>{const q=g.createLinearGradient(0,0,0,512);q.addColorStop(0,`rgba(0,0,0,${a})`);q.addColorStop(.4,'rgba(0,0,0,0)');q.addColorStop(1,`rgba(0,0,0,${b})`);g.fillStyle=q;g.fillRect(0,0,2048,512)};
const tier=(g,T,R,y0,y1,dy,k)=>{for(let y=y0,r=0;y<y1;y+=dy,r++){g.fillStyle=`rgba(0,0,0,.35)`;g.fillRect(0,y+dy*.55,2048,dy*.45);for(let x=(r%2)*5;x<2048;x+=11){if(R()<.1||(x%512)<16)continue;const j=(R()-.5)*3,v=k*(.55+R()*.7)*(1-.35*(1-(y-y0)/(y1-y0))),h=R()*360,s=R()<.45?6:34;g.fillStyle=`hsl(${h},${s}%,${28*v}%)`;g.fillRect(x+j-4,y+3,9,dy*.8);g.fillStyle=`hsl(22,38%,${(24+R()*22)*v}%)`;g.beginPath();g.arc(x+j+.5,y,3.4,0,TAU);g.fill()}}};
const PW={
 gym(g,k,T,R){
  g.fillStyle='#5b4a41';g.fillRect(0,0,2048,512);
  for(let y=0,r=0;y<360;y+=9,r++)for(let x=-(r%2)*11;x<2048;x+=22){const v=R();g.fillStyle=`rgb(${122+v*34|0},${70+v*22|0},${54+v*18|0})`;g.fillRect(x+1,y+1,20,7)}
  g.fillStyle='#39464b';g.fillRect(0,360,2048,152);g.fillStyle='#b9a36b';g.fillRect(0,357,2048,6);for(let i=0;i<60;i++){g.fillStyle=`rgba(0,0,0,${R()*.13})`;g.fillRect(R()*2048,365+R()*120,20+R()*90,3+R()*16)}
  if(!k){for(let i=0;i<4;i++){const x=180+i*500;g.fillStyle='#26211d';g.fillRect(x-12,40,264,176);const q=g.createLinearGradient(0,50,0,206);q.addColorStop(0,'#fffaf0');q.addColorStop(1,'#e9d9b4');g.fillStyle=q;g.fillRect(x,50,240,156);g.fillStyle='#3a332c';for(let j=1;j<4;j++)g.fillRect(x+j*60-3,50,6,156);g.fillRect(x,125,240,6);glow(g,x+120,130,250,'#ffe7b0',.26)}
   for(let i=0;i<9;i++){const x=70+i*225+R()*30,w=84,h=118,y=238+R()*8;g.save();g.translate(x+w/2,y+h/2);g.rotate((R()-.5)*.05);g.fillStyle=['#d8c9a0','#a8322a','#26476b','#d8b24a'][i%4];g.fillRect(-w/2,-h/2,w,h);fighter(g,0,8,.62,'rgba(20,16,16,.8)');text(g,['철권의 밤','타이틀전','신인왕전','라이벌'][i%4],0,-h/2+14,17,i%4===1||i%4===2?'#fff':'#5a1c14',78);g.restore()}
   text(g,'땀은 거짓말하지 않는다',1024,432,62,'#e6dcc0',760)}
  else{for(let i=0;i<3;i++){const x=150+i*640,w=470;g.fillStyle='#2a241f';g.fillRect(x-9,128,w+18,346);const q=g.createLinearGradient(x,130,x+w,470);q.addColorStop(0,'#8ea3a8');q.addColorStop(.5,'#5d6d70');q.addColorStop(1,'#77898c');g.fillStyle=q;g.fillRect(x,137,w,328);
    g.fillStyle='rgba(120,78,60,.45)';g.fillRect(x,137,w,130);g.fillStyle='rgba(255,246,220,.75)';g.fillRect(x+60,160,90,52);g.fillRect(x+300,160,90,52);g.fillStyle='rgba(40,48,50,.7)';g.fillRect(x,372,w,93);g.fillStyle='rgba(150,165,170,.8)';g.fillRect(x+70,352,w-140,34);g.strokeStyle='rgba(180,60,48,.85)';g.lineWidth=3;for(let j=0;j<4;j++){g.beginPath();g.moveTo(x+80,286+j*17);g.lineTo(x+w-80,286+j*17);g.stroke()}
    g.fillStyle='rgba(255,255,255,.09)';g.beginPath();g.moveTo(x+90,137);g.lineTo(x+190,137);g.lineTo(x+60,465);g.lineTo(x-0,465);g.lineTo(x,380);g.fill();for(let j=1;j<3;j++){g.fillStyle='#2a241f';g.fillRect(x+j*w/3-2,137,4,328)}}
   for(let i=0;i<3;i++){text(g,['잽 백 번','줄넘기 3분','가드 올려'][i],385+i*640,82,46,'#efe3c4',320)}}
  shade(g,.42,.3)},
 hall(g,k,T,R){
  g.fillStyle='#b9a57c';g.fillRect(0,0,2048,512);for(let i=0;i<120;i++){g.fillStyle=`rgba(80,55,25,${R()*.06})`;g.fillRect(R()*2048,R()*300,30+R()*160,10+R()*60)}
  for(let x=0;x<2048;x+=32){const v=R()*16;g.fillStyle=`rgb(${98+v|0},${64+v|0},${38+v*.6|0})`;g.fillRect(x,290,31,222)}g.fillStyle='#4a2d18';g.fillRect(0,284,2048,10);
  if(!k){g.fillStyle='#3c2414';g.fillRect(500,40,1048,472);for(let x=512;x<1536;){const w=14+R()*18,q=g.createLinearGradient(x,0,x+w,0);q.addColorStop(0,'#4d0f12');q.addColorStop(.5,'#a3262a');q.addColorStop(1,'#5a1215');g.fillStyle=q;g.fillRect(x,52,w+1,460);x+=w}g.fillStyle='#d9b45a';g.fillRect(512,96,1024,7);
   g.fillStyle='#f3ead0';g.fillRect(610,150,828,104);g.strokeStyle='#b02c24';g.lineWidth=6;g.strokeRect(618,158,812,88);text(g,'제3회 달빛마을 권투대회',1024,204,60,'#a01f1a',780);
   for(const x of[120,1700]){win(g,x,70)}}
  else{for(let i=0;i<4;i++)win(g,110+i*510,70);for(let i=0;i<3;i++){const x=430+i*510;g.fillStyle='#e9dfc2';g.fillRect(x,96,110,150);text(g,['마을 소식','노래 교실','김장 나눔'][i],x+55,124,22,'#2f5a3a',100);g.fillStyle='rgba(60,50,40,.5)';for(let j=0;j<6;j++)g.fillRect(x+14,148+j*14,60+R()*24,4)}
   }
  shade(g,.38,.42);
  function win(g,x,y){g.fillStyle='#5a3a20';g.fillRect(x-8,y-8,236,196);g.fillStyle='#16203a';g.fillRect(x,y,220,180);glow(g,x+160,y+45,46,'#e8ecff',.75);g.fillStyle='#5a3a20';g.fillRect(x+107,y,6,180);g.fillStyle='#8a9a62';g.fillRect(x-16,y-10,52,206);g.fillRect(x+184,y-10,52,206);g.fillStyle='rgba(0,0,0,.18)';for(let j=0;j<3;j++){g.fillRect(x-8+j*17,y-10,6,206);g.fillRect(x+192+j*17,y-10,6,206)}}},
 market(g,k,T,R){
  const q=g.createLinearGradient(0,0,0,512);q.addColorStop(0,fogCss(T.fog,DIM[T.id]));q.addColorStop(.45,'#1d1636');q.addColorStop(.8,'#5a2a3c');q.addColorStop(1,'#7a3a2a');g.fillStyle=q;g.fillRect(0,0,2048,512);
  for(let i=0;i<110;i++){g.fillStyle=`rgba(255,255,255,${.15+R()*.55})`;g.fillRect(R()*2048,8+R()*170,1.6,1.6)}
  if(!k){glow(g,1500,96,110,'#cfd6ff',.35);g.fillStyle='#f3efd8';g.beginPath();g.arc(1500,96,27,0,TAU);g.fill()}
  for(let L=0;L<2;L++)for(let x=-20;x<2048;){const w=80+R()*130,h=(L?100:190)+R()*(L?90:130),y=512-h;g.fillStyle=L?'#150f1c':'#1c1530';g.fillRect(x,y,w,h);for(let a=x+10;a<x+w-14;a+=19)for(let b=y+12;b<500;b+=24)if(R()<.4){g.fillStyle=['#ffcf7a','#ffe3a8','#8fb7d8','#e89a58'][R()*4|0];g.globalAlpha=.3+R()*.5;g.fillRect(a,b,10,12);g.globalAlpha=1}
    if(L&&R()<.75){const s=['약국','노래방','만화방','분식','철물','다방','사진관','이발'][R()*8|0],cl=['#ff4d6a','#35e0c0','#ffc23a','#5aa2ff'][R()*4|0],yy=y+18+R()*30;g.fillStyle='#0c0812';g.fillRect(x+w/2-40,yy-16,80,34);g.save();g.shadowColor=cl;g.shadowBlur=14;text(g,s,x+w/2,yy+2,25,cl,76);g.restore();glow(g,x+w/2,yy,64,cl,.22)}x+=w+(L?R()*26:0)}
  const f=g.createLinearGradient(0,380,0,512);f.addColorStop(0,'rgba(255,140,60,0)');f.addColorStop(1,'rgba(255,140,60,.3)');g.fillStyle=f;g.fillRect(0,380,2048,132)},
 city(g,k,T,R){
  const q=g.createLinearGradient(0,0,0,512);q.addColorStop(0,fogCss(T.fog,DIM[T.id]));q.addColorStop(.3,'#26364a');q.addColorStop(1,'#3a4d63');g.fillStyle=q;g.fillRect(0,0,2048,512);
  for(let x=0;x<2048;x+=64){g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x,60,4,452)}
  for(let i=0;i<8;i++){const x=i*256+24;g.fillStyle='#101a26';g.fillRect(x-4,92,216,92);const w=g.createLinearGradient(0,96,0,180);w.addColorStop(0,'#5f86a8');w.addColorStop(1,'#a9c6d8');g.fillStyle=w;g.fillRect(x,96,208,84);g.fillStyle='#1a2836';for(let j=1;j<4;j++)g.fillRect(x+j*52-2,96,4,84)}
  g.fillStyle='#d9e2ea';g.fillRect(0,204,2048,5);
  const cs=['#c8372f','#e0a92e','#2c7a4b','#2b62b4','#7a3a90'];for(let i=0;i<16;i++){const x=i*128+20,h=88;g.fillStyle=cs[i%5];g.beginPath();g.moveTo(x,222);g.lineTo(x+88,222);g.lineTo(x+88,222+h);g.lineTo(x+44,222+h-18);g.lineTo(x,222+h);g.fill();text(g,['한빛','체육','투지','우정','승리'][i%5],x+44,254,32,'#fff',78)}
  tier(g,T,R,352,512,26,1.0);g.fillStyle='#1b2a3d';g.fillRect(0,326,2048,14);g.fillStyle='#8fa6bc';g.fillRect(0,322,2048,4)},
 harbor(g,k,T,R){
  const q=g.createLinearGradient(0,0,0,512);q.addColorStop(0,fogCss(T.fog,DIM[T.id]));q.addColorStop(1,'#0c2f38');g.fillStyle=q;g.fillRect(0,0,2048,512);
  // 큰 유리창 너머 밤바다와 크레인
  const w=g.createLinearGradient(0,90,0,300);w.addColorStop(0,'#0c2a44');w.addColorStop(.62,'#c06a3c');w.addColorStop(.66,'#123a4c');w.addColorStop(1,'#0a2836');g.fillStyle=w;g.fillRect(0,90,2048,210);
  for(let i=0;i<5;i++){const x=120+i*410+R()*60,s=.8+R()*.4;g.strokeStyle='#08161e';g.lineWidth=9*s;g.beginPath();g.moveTo(x,226);g.lineTo(x+14,120);g.lineTo(x+60,226);g.moveTo(x-50,138);g.lineTo(x+150*s,122);g.moveTo(x+14,104);g.lineTo(x+140*s,124);g.stroke();g.fillStyle='#ff5a3a';g.beginPath();g.arc(x+14,102,4,0,TAU);g.fill();glow(g,x+14,102,26,'#ff5a3a',.6)}
  for(let i=0;i<3;i++){const x=300+i*640;g.fillStyle='#071218';g.beginPath();g.moveTo(x,206);g.lineTo(x+230,206);g.lineTo(x+206,236);g.lineTo(x+22,236);g.fill();for(let j=0;j<9;j++){g.fillStyle=['#a8452a','#2c6f8a','#c08a2a'][j%3];g.fillRect(x+26+j*19,190-(j%3)*8,17,16+(j%3)*8)}}
  for(let i=0;i<120;i++){g.fillStyle=`rgba(255,${160+R()*80|0},90,${R()*.5})`;g.fillRect(R()*2048,236+R()*60,8+R()*34,1.6)}
  g.fillStyle='#0a242b';for(let x=0;x<2048;x+=128)g.fillRect(x-6,84,12,222);g.fillRect(0,84,2048,10);g.fillRect(0,298,2048,14);
  g.fillStyle='#19e0d8';g.fillRect(0,316,2048,5);glow(g,512,318,260,'#19e0d8',.14);glow(g,1536,318,260,'#19e0d8',.14);tier(g,T,R,342,512,24,.9)},
 world(g,k,T,R){
  const q=g.createLinearGradient(0,0,0,512);q.addColorStop(0,fogCss(T.fog,DIM[T.id]));q.addColorStop(1,'#1a1430');g.fillStyle=q;g.fillRect(0,0,2048,512);
  tier(g,T,R,70,196,17,.62);g.fillStyle='#0a0812';g.fillRect(0,196,2048,40);
  for(let i=0;i<8;i++){text(g,i%2?'WORLD TITLE':'LAST BELL',i*256+128,217,29,i%2?'#ff4a5c':'#ffd36b',230)}g.fillStyle='#ffcf5a';g.fillRect(0,194,2048,3);g.fillRect(0,236,2048,3);
  tier(g,T,R,254,512,21,.95);for(let i=0;i<8;i++){const x=i*256+128;glow(g,x,30,60,i%2?'#6f8cff':'#ff5a6a',.5)}
  for(let i=0;i<70;i++){const x=R()*2048,y=80+R()*420;g.fillStyle='rgba(225,235,255,.75)';g.fillRect(x,y,2.4,2.4)}}
};
// ---------- 링과 건물 ----------
return class Arena{
 constructor(gfx,themeIndex=0,opts={}){
  this.gfx=gfx;this.index=clamp(themeIndex|0,0,THEMES.length-1);const T=this.theme=THEMES[this.index],R=this.R=rng(77+this.index*131);
  this.meshes=[];this.texs=[];this.items=[];this.halos=[];this.fl=[];this.t=0;this.floorY=T.floorY;this.tris=0;
  this.env={key:[.8,7.5,1.6],keyC:T.keyC.slice(),sky:T.sky.slice(),gnd:T.gnd.slice(),r0:[-6,4.2,2.6],r1:[6,4.2,-2.6],c0:T.c0.slice(),c1:T.c1.slice(),fog:T.fog.slice(),fogD:T.fogD,hype:0,flash:0};
  this.canvasTex=this._tex(paintCanvas(T,R));this.atlas=this._tex(paintAtlas(T,R));this.wallTex=this._tex(paintWall(T,R));
  this.scv=cvs(512,256);this.sctx=this.scv.getContext('2d');this.scTex=null;this.scKey='';this._board({names:['홍 코너','청 코너'],round:1,time:180,kd:[0,0],msg:''});
  this.G={st:new Geo(),tr:new Geo(),gl:new Geo(),sg:new Geo(),wl:new Geo(),sc:new Geo(),bm:new Geo()};this.seats=[];
  this._ring(T);this._floor(T);
  if(T.kind==='room')this._room(T);else if(T.kind==='open')this._market(T);else this._bowl(T);
  this._place(T);
  const c=new Geo();face(c,[-3.4,0,-3.4],[3.4,0,-3.4],[3.4,0,3.4],[-3.4,0,3.4],[0,1,0],[1,1,1]);
  const G=this.G;this._item(c,{mode:3,mat:[.92,.03,.1,0],tex:this.canvasTex,noShadow:true});
  this._item(G.gl,{mat:[.42,.05,.1,0]});this._ropes(T);
  this._item(G.st,{mat:[.85,.03,.15,0],noShadow:true});this._item(G.tr,{mat:[.5,.12,0,0],noShadow:true});
  this._item(G.sg,{mode:4,tex:this.atlas,noShadow:true});this._item(G.wl,{mode:4,tex:this.wallTex,noShadow:true});this._item(G.sc,{mode:4,tex:this.scTex,noShadow:true});
  if(this.bag){this.bagItem=this._item(this.bag,{mat:[.45,.05,.1,0],noShadow:true});}
  this.beams=G.bm.I.length?this._mesh(G.bm):null;this._crowd(opts.crowd==null?1:clamp(opts.crowd,0,1));this.G=null}
 _tex(c,old){const gl=this.gfx.gl,t=this.gfx.tex(c,old),x=gl.getExtension('EXT_texture_filter_anisotropic');if(x&&!old)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));if(!old)this.texs.push(t);return t}
 _mesh(g){const m=this.gfx.mesh(g);this.meshes.push(m);this.tris+=g.I.length/3;return m}
 _item(g,o){if(!g.I.length)return null;const i=Object.assign({mesh:this._mesh(g),mode:0},o);this.items.push(i);return i}
 _halo(p,size,c,a){this.halos.push([p[0],p[1],p[2],size,c[0],c[1],c[2],a])}
 _ring(T){
  const{st,gl,sg,sc}=this.G,F=T.floorY,H=-F,steel=[.32,.33,.35],edge=hex(T.edge);
  // 에이프런: 앞뒤/옆 그림이 다르다
  const V=[[[0,0,1],[1,0,0],0],[[0,0,-1],[-1,0,0],0],[[1,0,0],[0,0,-1],1],[[-1,0,0],[0,0,1],1]];
  for(const[n,r,k]of V){sign(sg,add(mul(n,3.41),[0,F/2-.03,0]),r,[0,1,0],6.82,H-.06,[0,k*160/1024+.001,1,(k*160+159)/1024]);
   const a=mad(mul(n,3.4),r,-3.42),b=mad(mul(n,3.4),r,3.42);gl.tube([a[0],-.035,a[2]],[b[0],-.035,b[2]],.042,.042,edge,0,6,false)}
  // 코너: 빨강(-x,+z) 파랑(+x,-z) 흰색 둘
  for(const[sx,sz,col]of[[-1,1,'#c01c22'],[1,-1,'#1c46b4'],[-1,-1,'#d9d9d6'],[1,1,'#d9d9d6']]){
   const c=hex(col),px=sx*3.17,pz=sz*3.17,d=norm([-sx,0,-sz]),s=[d[2],0,-d[0]];gl.tube([px,F,pz],[px,1.5,pz],.055,.055,steel,0,8,false);gl.ball([px,1.5,pz],.075,c,0,8,4);
   const at=(u,w)=>[px+d[0]*u+s[0]*w,pz+d[2]*u+s[2]*w],pr=[at(.07,-.15),at(.07,.15),at(.155,.155),at(.215,.09),at(.215,-.09),at(.155,-.155)];
   prism(gl,pr,.3,1.47,c);prism(gl,[at(.06,-.158),at(.06,.158),at(.163,.163),at(.224,.094),at(.224,-.094),at(.163,-.163)],.86,.95,mul(c,.35));
   for(const y of ROPE_Y)for(const o of[[sx*RL,sz*RN],[sx*RN,sz*RL]])gl.tube([o[0],y,o[1]],[px,y,pz],.014,.014,[.6,.6,.62],0,4,false)}
  // 코너 계단(빨강, 파랑 쪽)
  const n=H>.6?4:1;for(const[x,z]of[[-1,1],[1,-1]])for(let i=0;i<n;i++){const h=H*(i+1)/(n+1),w=.3;st.box([x*2.55,F+h/2,z*(3.45+(n-i-.5)*w)],[.95,h,w],[.1,.105,.12],.02);st.box([x*2.55,F+h+.008,z*(3.45+(n-i-.5)*w+0)],[.96,.016,w+.02],[.17,.145,.06],.02)}
  // 심판석과 본부석
  if(T.id!=='gym'){for(const[x,z,w,d]of[[0,-4.55,2.6,.6],[4.55,.6,.6,1.7],[-4.55,-.6,.6,1.7],[.9,4.55,1.7,.6]]){const c=hex(T.apron);st.box([x,F+.38,z],[w,.76,d],mul(c,.9),.05);st.box([x,F+.78,z],[w+.06,.04,d+.06],[.15,.12,.09],.04);
    for(let i=0;i<2;i++){const o=(i-.5)*(Math.max(w,d)*.5),lx=w>d?x+o:x,lz=w>d?z:z+o;st.box([lx,F+.812,lz],[.24,.012,.24],[.9,.9,.86],.1);const k=1+.62/Math.max(Math.abs(x),Math.abs(z));this.seats.push([lx*k,F-.4,lz*k,0,[.05,.05,.07]]);st.box([lx*k,F+.23,lz*k],[.4,.46,.4],[.05,.05,.06],.03)}}
   // 종
   gl.ball([.95,F+.86,-4.5],.09,[.75,.55,.16],0,8,4,.7)}
 }
 _ropes(T){this.ropes=[];const seg=16,n=6;for(let side=0;side<4;side++){const g=new Geo(),U=[],W=[],sg=side&1?-1:1,ax=side<2;
   const put=(u,y,o,no,c,w)=>{const p=ax?[sg*(RN+o),y,u]:[u,y,sg*(RN+o)],N=ax?[sg*no[1],no[0],0]:[0,no[0],sg*no[1]];U.push(u);W.push(w);return g.v(p,N,c)};
   ROPE_Y.forEach((y0,k)=>{const c=hex(T.ropes[k]),w=[.35,.7,.95,1][k],s=g.P.length/3;for(let i=0;i<=seg;i++){const u=mix(-RL,RL,i/seg),y=y0-.022*(1-(u/RL)*(u/RL));for(let j=0;j<n;j++){const a=j/n*TAU,cy=Math.cos(a),co=Math.sin(a);put(u,y+cy*.021,co*.021,[cy,co],c,w)}}
    for(let i=0;i<seg;i++)for(let j=0;j<n;j++){const a=s+i*n+j,b=s+i*n+(j+1)%n;(ax?sg>0:sg<0)?g.I.push(a,b+n,b,a,a+n,b+n):g.I.push(a,b,b+n,a,b+n,a+n)}});
   // 세로 끈: 로프 사이를 잇는 띠
   for(const u of[-1,1])for(let k=0;k<3;k++){const c=[.62,.6,.56],i=put(u-.016,ROPE_Y[k]-.04,-.023,[0,-1],c,[.35,.7,.95][k]);put(u+.016,ROPE_Y[k]-.04,-.023,[0,-1],c,[.35,.7,.95][k]);put(u+.016,ROPE_Y[k+1]+.02,-.023,[0,-1],c,[.7,.95,1][k]);put(u-.016,ROPE_Y[k+1]+.02,-.023,[0,-1],c,[.7,.95,1][k]);(ax?sg>0:sg<0)?g.I.push(i,i+1,i+2,i,i+2,i+3):g.I.push(i,i+2,i+1,i,i+3,i+2)}
   const it=this._item(g,{mat:[.4,.05,.15,0]});this.ropes.push({it,P0:new Float32Array(g.P),P:new Float32Array(g.P),U,W,ax,sg,x:0,v:0,pos:0,on:false})}}
 _floor(T){const{st}=this.G,s=T.half?[T.half[0]+.1,T.half[1]+.1]:[T.wallA+3,T.wallA+3],y=T.floorY,c=hex(T.floor),n=T.kind==='open'?8:10,e=T.floorE;
  // 바둑판 정점에 조명 얼룩을 구워 넣는다
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x0=mix(-s[0],s[0],i/n),x1=mix(-s[0],s[0],(i+1)/n),z0=mix(-s[1],s[1],j/n),z1=mix(-s[1],s[1],(j+1)/n),k=T.id==='gym'?.96+this.R()*.08:.88+this.R()*.24,b=st.P.length/3;for(const[x,z]of[[x0,z0],[x0,z1],[x1,z1],[x1,z0]])st.v([x,y,z],[0,1,0],mul(c,k),e*Math.exp(-Math.max(Math.hypot(x,z)-5,0)*.09));st.I.push(b,b+1,b+2,b,b+2,b+3)}
 }
 _walls(T,hx,hz,y0,y1){const w=this.G.wl,m=(y0+y1)/2,h=y1-y0;sign(w,[0,m,-hz],[1,0,0],[0,1,0],hx*2,h,[0,.001,1,.499]);sign(w,[0,m,hz],[-1,0,0],[0,1,0],hx*2,h,[0,.001,1,.499]);sign(w,[-hx,m,0],[0,0,-1],[0,1,0],hz*2,h,[0,.501,1,.999]);sign(w,[hx,m,0],[0,0,1],[0,1,0],hz*2,h,[0,.501,1,.999])}
 _beam(a,b,ra,rb,col,i){const g=this.G.bm,y=norm(sub(b,a)),x=norm(cross(y,Math.abs(y[1])>.9?[1,0,0]:[0,1,0])),z=cross(x,y);for(let k=0;k<3;k++){const t=k/3*Math.PI,d=add(mul(x,Math.cos(t)),mul(z,Math.sin(t))),s=g.P.length/3;for(const o of[-1,0,1]){g.v(mad(a,d,ra*o),d,col,o?0:i);g.v(mad(b,d,rb*o),d,col,0)}for(let q=0;q<2;q++){const v=s+q*2;g.I.push(v,v+1,v+3,v,v+3,v+2)}}}
 _lamp(p,to,col,r=.13,halo=.9){const g=this.G.tr,d=norm(sub(to,p));g.tube(mad(p,d,-.3),mad(p,d,.02),r*.7,r*1.1,[.05,.05,.06],0,8,false);g.tube(mad(p,d,-.005),mad(p,d,.0),r,r,col,1,8,true);if(halo)this._halo(mad(p,d,.06),halo,col,.55)}
 _truss(a,b,s=.32,col=[.26,.27,.3]){const g=this.G.tr,y=norm(sub(b,a)),x=norm(cross(y,[0,1,0])),z=[0,1,0],L=len(sub(b,a)),n=Math.max(3,Math.round(L/.75)),c=(t,i,j)=>mad(mad(mad(a,y,t*L),x,i*s/2),z,j*s/2);
  for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])g.tube(c(0,i,j),c(1,i,j),.024,.024,col,.02,4,false);
  for(let k=0;k<n;k++){const u=k%2;for(const i of[-1,1])g.tube(c(k/n,i,u?1:-1),c((k+1)/n,i,u?-1:1),.013,.013,col,.02,3,false);g.tube(c(k/n,u?1:-1,-1),c((k+1)/n,u?-1:1,-1),.013,.013,col,.02,3,false)}}
 _rig(T,h,y,warm,big){const c=[[-h,y,-h],[h,y,-h],[h,y,h],[-h,y,h]];for(let i=0;i<4;i++){this._truss(c[i],c[(i+1)%4]);const a=c[i],b=c[(i+1)%4];for(let k=0;k<3;k++){const p=lerp3(a,b,(k+.5)/3);p[1]-=.32;this._lamp(p,[p[0]*.15,0,p[2]*.15],warm,.12,.75);if(big||k===1)this._beam(p,[p[0]*.3,0,p[2]*.3],.1,big?1.15:1.3,warm,big?.055:.042)}
   this.G.tr.tube(a,[a[0]*1.1,y+6,a[2]*1.1],.015,.015,[.1,.1,.1],.02,3,false)}
  // 코너의 빨강/파랑 색조명
  for(const[i,cl]of[[3,T.c0],[1,T.c1]]){const m=Math.max(...cl),q=mul(cl,1/m),p=add(c[i],[0,-.35,0]);this._lamp(p,[0,.5,0],q,.15,1.5);this._beam(p,[p[0]*-.2,0,p[2]*-.2],.12,1.2,q,.13)}}
 _barrier(T,a,h){const{sg,st}=this.G,F=T.floorY;for(let i=0;i<4;i++){const n=[[0,0,1],[1,0,0],[0,0,-1],[-1,0,0]][i],r=cross(n,[0,1,0]),k=i&1,c=add(mul(n,a),[0,F+h/2+.04,0]),w=a*1.62;sign(sg,c,mul(r,1),[0,1,0],w,h,[0,(321+k*80)/1024,1,(399+k*80)/1024]);const ax=i&1;st.box(add(mul(n,a+.07),[0,F+h/2+.02,0]),ax?[.12,h+.04,w+.04]:[w+.04,h+.04,.12],[.08,.08,.1],.03)}}
 _room(T){
  const[hx,hz]=T.half,{st,tr,sg,sc}=this.G,F=T.floorY,R=this.R;this._walls(T,hx,hz,F,T.top);
  const cc=T.id==='gym'?[.16,.15,.14]:[.42,.36,.27];face(st,[-hx,T.top,-hz],[hx,T.top,-hz],[hx,T.top,hz],[-hx,T.top,hz],[0,-1,0],cc,.09);
  for(let i=-2;i<=2;i++)tr.box([0,T.top-.12,i*4.1],[hx*2,.2,.16],T.id==='gym'?[.1,.09,.08]:[.2,.12,.06],.08);
  for(const x of[-4.6,0,4.6])for(const z of[-5.6,0,5.6]){if(!x&&!z&&T.id==='hall')continue;tr.box([x,T.top-.34,z],[.34,.07,2.3],[.12,.12,.12],.05);tr.box([x,T.top-.39,z],[.2,.04,2.2],[1,.97,.88],1.2);this._halo([x,T.top-.45,z],1.5,[1,.95,.82],.2)}
  // 점수판
  const sy=T.id==='gym'?3.9:3.1,sx=T.id==='gym'?0:0,sw=T.id==='gym'?1.9:2.6;tr.box([-hx+.08,sy,0],[.12,sw/2+.12,sw+.14],[.05,.05,.05],.05);sign(sc,[-hx+.16,sy,0],[0,0,-1],[0,1,0],sw,sw/2,[0,0,1,1]);tr.box([hx-.08,sy,0],[.12,sw/2+.12,sw+.14],[.05,.05,.05],.05);sign(sc,[hx-.16,sy,0],[0,0,1],[0,1,0],sw,sw/2,[0,0,1,1]);
  if(T.id==='gym'){
   const bag=(g,x,z,py,c,l)=>{const Y=T.top-.2;g.tube([x,Y-py,z],[x,2.05-py,z],.012,.012,[.3,.3,.3],.05,3,false);g.tube([x,2.05-py,z],[x,1.86-py,z],.02,.17,[.12,.1,.09],.08,8,false);g.tube([x,1.86-py,z],[x,1.86-l-py,z],.185,.18,c,.09,10,true);for(const k of[.18,l-.2])g.tube([x,1.86-k-py,z],[x,1.8-k-py,z],.189,.189,mul(c,.35),.08,10,false)};
   const leather=[hex('#7a2a20'),hex('#2b2b2e'),hex('#5b3a22'),hex('#8a7a5a')];[[-6.6,-6.9],[-3.9,-7.4],[3.4,-7.3],[7.1,-3.6],[7.3,3.0],[-7.2,3.6]].forEach(([x,z],i)=>bag(st,x,z,0,leather[i%4],1.15));
   this.bag=new Geo();bag(this.bag,0,0,T.top-.2,leather[0],1.2);this.bagPos=[6.2,T.top-.2,-6.6];
   // 매트, 벤치, 역기, 로프걸이, 공
   for(const[x,z,w,d,c]of[[-6.6,-7,3.4,3,'#27435a'],[5.6,-7,4.4,3,'#27435a'],[7,2.2,3,4.6,'#4a201c'],[-7,4.4,3,4,'#4a201c']])st.box([x,F+.03,z],[w,.06,d],hex(c),.13);
   for(const z of[-1.6,1.6]){st.box([-8.2,F+.45,z],[.42,.07,2],[.32,.18,.08],.14);for(const e of[-.8,.8])st.box([-8.2,F+.21,z+e],[.36,.42,.07],[.1,.1,.1],.1)}
   for(const x of[-2,0.2,2.4]){tr.tube([x-.85,F+.28,-8.6],[x+.85,F+.28,-8.6],.016,.016,[.6,.6,.62],.08,6,true);for(const e of[-.62,-.55,.55,.62])tr.tube([x+e-.025,F+.28,-8.6],[x+e+.025,F+.28,-8.6],.24,.24,[.05,.05,.055],.12,12,true)}
   for(const[x,z,r,c]of[[-5.2,6.2,.17,'#a8642a'],[-4.8,6.5,.14,'#2a4a78'],[8.4,-6.8,.17,'#a8642a']])st.ball([x,F+r,z],r,hex(c),.1,10,7);
   for(const[x,z]of[[4.1,-2.4],[-4.2,2.2]]){st.tube([x,F,z],[x,F+.32,z],.13,.16,[.55,.57,.6],.1,10,false);st.tube([x+.3,F,z+.1],[x+.3,F+.42,z+.1],.16,.16,[.3,.17,.08],.1,8,true)}
   for(const k of[-1,1])for(let i=0;i<4;i++){const x=(180+i*500+120)/2048*19-9.5;this._beam([x*k,3.7,k*(hz-.15)],[x*k*.75,F,k*(hz-6.4)],.75,1.35,[1,.86,.6],.11)}
  }else{
   this._steps(T);this._barrier(T,6.0,.62);
   const c1=[];for(let s=0;s<2;s++)for(let i=0;i<=14;i++){const x=mix(-hx+.3,hx-.3,i/14),z=(s?1:-1)*3.9,y=4.55-.45*(1-Math.pow(i/7-1,2)),c=[hex('#d8362c'),hex('#f0b62c'),hex('#2f8a50'),hex('#2f62c0')][i%4];const b=tr.P.length/3;tr.v([x-.16,y,z],[0,0,1],c,.12);tr.v([x,y-.4,z],[0,0,1],c,.12);tr.v([x+.16,y,z],[0,0,1],c,.12);tr.I.push(b,b+1,b+2);if(i<14)tr.tube([x,y,z],[mix(-hx+.3,hx-.3,(i+1)/14),4.55-.45*(1-Math.pow((i+1)/7-1,2)),z],.007,.007,[.7,.7,.6],.1,3,false)}
   for(const[x,z]of[[-1.7,-1.7],[1.7,-1.7],[1.7,1.7],[-1.7,1.7]]){this._lamp([x,4.2,z],[x*.4,0,z*.4],[1,.86,.6],.2,1.2);tr.tube([x,4.4,z],[x,T.top,z],.012,.012,[.1,.1,.1],.05,3,false);this._beam([x,4.15,z],[x*.7,0,z*.7],.18,1.5,[1,.84,.55],.07)}
  }}
 // 팔각형 관중석. 좌석 위치도 함께 만든다
 _steps(T){const{st}=this.G,F=T.floorY,R=this.R,c=T.seat?hex(T.seat):[.1,.1,.1],e=T.seatE||0,solid=T.rise>0;
  for(let r=0;r<T.rows;r++){const a=T.a0+r*T.tread,b=a+T.tread,y=F+(solid?.1:0)+r*T.rise,yp=r?y-T.rise:F,front=a-.36,fb=b-.36,dk=e*Math.exp(-r*.045);
   for(let i=0;i<8;i++){const th=i*Math.PI/4,n=[Math.sin(th),0,Math.cos(th)],t=[Math.cos(th),0,-Math.sin(th)],p=(u,ap,yy)=>[n[0]*ap+t[0]*u*ap*T8,yy,n[2]*ap+t[2]*u*ap*T8];
    if(solid){face(st,p(-1,front,yp),p(1,front,yp),p(1,front,y),p(-1,front,y),mul(n,-1),mul(c,.55),dk);face(st,p(-1,front,y),p(1,front,y),p(1,fb,y),p(-1,fb,y),[0,1,0],mul(c,.32),dk);
     if(T.kind==='bowl'){const w=.42/(front*T8);face(st,p(-1,front-.012,yp),p(-1+w,front-.012,yp),p(-1+w,front-.012,y+.0),p(-1,front-.012,y),mul(n,-1),[.36,.34,.29],dk*(r%2?.7:1.6))}}
    if(!r){const bc=[.045,.04,.04],y2=y+.46,f0=a-.2,f1=a+.2;face(st,p(-.93,f0,y),p(.93,f0,y),p(.93,f0,y2),p(-.93,f0,y2),mul(n,-1),bc,.03);face(st,p(-.93,f1,y),p(.93,f1,y),p(.93,f1,y2),p(-.93,f1,y2),n,bc,.03);face(st,p(-.93,f0,y2),p(.93,f0,y2),p(.93,f1,y2),p(-.93,f1,y2),[0,1,0],bc,.03)}
    const h=a*T8,m=Math.floor((2*h-.7)/T.step);for(let k=0;k<m;k++){let u=(k-(m-1)/2)*T.step;if(m>16&&Math.abs(u)<.42)continue;const j=solid?.06:.2;u+=(R()-.5)*j*2;const ap=a+(R()-.5)*j*(solid?1:2.4),sit=!r||(solid&&R()<.62);this.seats.push([n[0]*ap+t[0]*u,y+(sit?-.4:0)+(R()-.5)*.12-(solid?0:R()*.06),n[2]*ap+t[2]*u,1,null])}}}}
 _market(T){
  const{st,tr,sg,sc}=this.G,F=T.floorY,R=this.R,A=T.wallA;this._walls(T,A,A,F,F+T.wallH);this._steps(T);this._barrier(T,5.9,.72);
  // 포장마차
  const SC=['#c22a20','#d5741c','#a97a18','#1f6a58','#b0302a','#c78a1a','#93591f','#7a3390'];const tops=[];
  for(let i=0;i<12;i++){const th=(i+.5)/12*TAU,n=[Math.sin(th),0,Math.cos(th)],t=[Math.cos(th),0,-Math.sin(th)],D=12.9,o=mul(n,D),p=(u,y,d)=>[o[0]+t[0]*u+n[0]*d,F+y,o[2]+t[2]*u+n[2]*d],c=hex(SC[i%8]),w=[.92,.86,.74],W=1.65,inn=mul(n,-1);
   for(const u of[-W,W])for(const d of[-.9,.9])tr.tube(p(u,0,d),p(u,2.35,d),.03,.03,[.4,.38,.35],.05,4,false);
   face(st,p(-W,0,-.7),p(W,0,-.7),p(W,.95,-.7),p(-W,.95,-.7),inn,mul(c,.7),.12);face(st,p(-W,.95,-.9),p(W,.95,-.9),p(W,.95,-.2),p(-W,.95,-.2),[0,1,0],[.6,.45,.28],.3);
   face(st,p(-W,.95,.9),p(W,.95,.9),p(W,2.3,.9),p(-W,2.3,.9),inn,[1,.55,.2],.34);
   for(let k=0;k<8;k++){const a=mix(-W-.15,W+.15,k/8),b=mix(-W-.15,W+.15,(k+1)/8),cl=k%2?w:c;face(st,p(a,2.3,-1.15),p(b,2.3,-1.15),p(b,2.95,0),p(a,2.95,0),add([0,1,0],inn),cl,.09);face(st,p(a,2.3,1),p(b,2.3,1),p(b,2.95,0),p(a,2.95,0),add([0,1,0],n),cl,.05);face(st,p(a,2.06,-1.16),p(b,2.06,-1.16),p(b,2.3,-1.15),p(a,2.3,-1.15),inn,cl,.12)}
   const k=i%8,ux=(k%4)/4,uy=(736+(k>>2)*144)/1024;sign(sg,p(0,3.12,-.55),mul(t,-1),[0,1,0],2.0,.78,[ux+.003,uy+.002,ux+.247,uy+.138]);
   for(const u of[-1.1,0,1.1]){bulb(tr,p(u,1.95,-.75),.07,[1,.72,.32],1.4);this._halo(p(u,1.95,-.8),.95,[1,.6,.22],.4)}
   for(let q=0;q<4;q++)st.tube(p(-1.2+q*.8,.95,-.55),p(-1.2+q*.8,1.12+R()*.1,-.55),.15,.17,[.55,.55,.58],.12,7,false);
   this.seats.push([...p(R()-.5,-.05,.1),1,[.8,.78,.72]]);tops.push(p(0,3.05,0))}
  // 전구 줄
  const poles=[[-4.7,-4.7],[4.7,-4.7],[4.7,4.7],[-4.7,4.7]],PY=4.5;for(const[x,z]of poles){tr.tube([x,F,z],[x,PY+.1,z],.05,.04,[.3,.3,.32],.04,6,false);this._lamp([x*.98,PY-.15,z*.98],[0,0,0],[1,.88,.62],.2,1.7);this._beam([x*.96,PY-.2,z*.96],[x*.05,0,z*.05],.15,1.5,[1,.8,.48],.1)}
  const cols=[[1,.7,.3],[1,.36,.2],[1,.85,.5],[.45,.9,.6],[1,.62,.25]],str=(a,b,sag,n)=>{let q=a;for(let i=1;i<=n;i++){const u=i/n,p=lerp3(a,b,u);p[1]-=sag*4*u*(1-u);tr.tube(q,p,.008,.008,[.05,.05,.05],0,3,false);if(i<n){const c=cols[(i+n)%5];bulb(tr,[p[0],p[1]-.07,p[2]],.06,c,1.3);this._halo([p[0],p[1]-.07,p[2]],.48,c,.42)}q=p}};
  for(let i=0;i<4;i++){const a=poles[i],b=poles[(i+1)%4];str([a[0],PY,a[1]],[b[0],PY,b[1]],.5,9)}
  for(let i=0;i<12;i++){const s=tops[i],p=poles.reduce((m,q)=>Math.hypot(q[0]-s[0],q[1]-s[2])<Math.hypot(m[0]-s[0],m[1]-s[2])?q:m);str([p[0],PY,p[1]],s,.4,6)}
  // 트럭 위 점수판 두 개
  for(const s of[-1,1]){tr.box([0,F+2.0,s*11.3+s*.1],[3.5,.2,.2],[.1,.1,.1],.05);for(const x of[-1.6,1.6])tr.tube([x,F,s*11.4],[x,F+4.9,s*11.4],.06,.06,[.2,.2,.22],.05,6,false);tr.box([0,F+4.15,s*11.42],[3.5,1.8,.14],[.04,.04,.05],.04);sign(sc,[0,F+4.15,s*11.33],[-s,0,0],[0,1,0],3.3,1.65,[0,0,1,1])}
 }
 _bowl(T){
  const{st,tr,sg,sc,wl}=this.G,F=T.floorY,A=T.wallA,big=T.id==='world',end=F+.1+(T.rows-1)*T.rise,aE=T.a0+T.rows*T.tread-.36;this._steps(T);this._barrier(T,6.15,.78);
  const y0=end+.1,y1=y0+T.wallH,lean=big?3.2:.6,oct=(i)=>{const th=i*Math.PI/4;return[[Math.sin(th),0,Math.cos(th)],[Math.cos(th),0,-Math.sin(th)]]};
  for(let i=0;i<8;i++){const[n,t]=oct(i),p=(u,ap,y)=>[n[0]*ap+t[0]*u*ap*T8,y,n[2]*ap+t[2]*u*ap*T8],u0=(i%2)*.5,v0=((i>>1)%2)*.5,b=wl.P.length/3;
   face(st,p(-1,aE,end),p(1,aE,end),p(1,A,end+.12),p(-1,A,end+.12),[0,1,0],hex(T.seat),.03);
   // 보는 사람 기준 오른쪽 = -t. 네 줄로 나눠 기울어진 면의 그림이 휘지 않게
   const S=6;for(let s=0;s<=S;s++){const u=s/S;wl.v(p(1-2*u,A,y0),mul(n,-1),[u0+u*.5,v0+.498,0]);wl.v(p(1-2*u,A+lean,y1),mul(n,-1),[u0+u*.5,v0+.002,0])}for(let s=0;s<S;s++){const q=b+s*2;wl.I.push(q,q+2,q+3,q,q+3,q+1)}
   const w=big?.05:.04;face(tr,p(-1,A-.05,y0),p(1,A-.05,y0),p(1,A-.05,y0+w),p(-1,A-.05,y0+w),mul(n,-1),big?[1,.7,.25]:T.id==='harbor'?[.1,.9,.85]:[.7,.8,.9],big?.9:.5)}
  const ry=T.id==='city'?5.5:5.7;this._rig(T,big?3.9:3.6,ry,big?[1,.93,.82]:T.id==='harbor'?[.85,1,.95]:[1,.96,.88],big);
  // 매달린 전광판(4면)
  const bw=big?4.4:3.2,bh=bw/2,cy=big?8.3:7.6,cz=bw/2+.06;tr.box([0,cy,0],[bw,bh+.24,bw],[.03,.03,.04],.03);for(const[c,r]of[[[0,cy,cz],[1,0,0]],[[0,cy,-cz],[-1,0,0]],[[cz,cy,0],[0,0,-1]],[[-cz,cy,0],[0,0,1]]])sign(sc,c,r,[0,1,0],bw,bh,[0,0,1,1]);
  for(const s of[1,-1]){tr.box([0,cy+s*(bh/2+.15),0],[bw+.3,.09,bw+.3],big?[1,.62,.2]:T.id==='harbor'?[.1,.85,.8]:[.5,.65,.9],.6)}
  // 관중석 위 큰 화면: 월드는 4면, 나머지는 2면
  for(let i=0;i<(big?4:2);i++){const[n]=oct(big?i*2:i*4),t=cross([0,1,0],n),w=big?6.2:T.id==='harbor'?5:4.2,d=A-(big?.35:.25),y=y0+(big?2.5:T.id==='harbor'?2.6:2.2),r=mul(t,-1);sign(sc,add(mul(n,d),[0,y,0]),r,[0,1,0],w,w/2,[0,0,1,1]);const b=add(mul(n,d+.12),[0,y,0]),ax=Math.abs(n[0])>.5;tr.box(b,ax?[.2,w/2+.3,w+.3]:[w+.3,w/2+.3,.2],big?[.9,.6,.2]:[.05,.06,.08],big?.2:.03)}
  if(T.id==='city'){for(let i=0;i<12;i++){const x=(i%4-1.5)*6,z=((i/4|0)-1)*8;if(Math.abs(x)<4&&!z)continue;tr.tube([x,8.4,z],[x,8.75,z],.42,.12,[.2,.22,.25],.05,8,false);tr.tube([x,8.4,z],[x,8.41,z],.38,.38,[.9,.95,1],1,8,true);this._halo([x,8.3,z],2.2,[.8,.9,1],.35)}
   for(let i=0;i<4;i++){const[n]=oct(i*2+1),t=cross([0,1,0],n);sign(sg,add(mul(n,A-.4),[0,y0+3.1,0]),mul(t,-1),[0,1,0],2.6,2.6,[i/4+.002,481/1024,i/4+.248,735/1024])}}
  if(T.id==='harbor'){for(let i=0;i<8;i++){const th=(i+.5)*Math.PI/4,d=[Math.sin(th),0,Math.cos(th)];let q=null;for(let k=0;k<=6;k++){const u=k/6*1.45,p=[d[0]*A*1.03*Math.cos(u),y0+.3+Math.sin(u)*10.5,d[2]*A*1.03*Math.cos(u)];if(q){tr.tube(q,p,.11,.11,[.16,.3,.33],.06,4,false);if(k<6){bulb(tr,p,.09,[.3,1,.95],1);this._halo(p,.9,[.2,.95,.9],.4)}}q=p}}
   // 신호 깃발 줄
   const fc=[hex('#ff8a2a'),hex('#f2f5f4'),hex('#e5383b'),hex('#1fb5b0'),hex('#f5c33b')];for(let i=0;i<4;i++){const th=i*Math.PI/2+Math.PI/4,a=[Math.sin(th)*5.3,5.6,Math.cos(th)*5.3],b=[Math.sin(th)*16.5,7.2,Math.cos(th)*16.5];for(let k=0;k<16;k++){const u=(k+.5)/16,p=lerp3(a,b,u);p[1]-=1.1*4*u*(1-u);const s=[Math.sin(th)*.24,0,Math.cos(th)*.24],q=tr.P.length/3,c=fc[k%5],nn=[Math.cos(th),0,-Math.sin(th)];tr.v(sub(p,s),nn,c,.1);tr.v(add(p,s),nn,c,.1);tr.v(add(p,[0,-.42,0]),nn,c,.1);tr.I.push(q,q+1,q+2)}}
  }
  if(big){for(const s of[-1,1]){this._truss([-11,7.4,s*8.2],[11,7.4,s*8.2],.45);for(let i=0;i<7;i++){const x=(i-3)*3.3,c=i%2?[1,.24,.3]:[.35,.5,1],p=[x,7.05,s*8.2];this._lamp(p,[x*.6,0,s*13],c,.17,1.8);if(i%2===0)this._beam(p,[x*1.5,1.5,s*14.5],.15,1.3,c,.13)}}
   for(let i=0;i<8;i++){const[n,t]=oct(i);for(const u of[-.55,0,.55]){const p=[n[0]*(A+2.6)+t[0]*u*8,y0+T.wallH-.6,n[2]*(A+2.6)+t[2]*u*8];tr.box(p,[.6,.3,.6],[.95,.97,1],.9);this._halo(p,3.2,i%2?[.6,.7,1]:[1,.8,.7],.45)}}}
 }
 _place(T){const s=this.seats;for(const p of s)p[5]=Math.atan2(-p[0],-p[2])}
 _crowd(k){this.crowd=null;this.count=0;this.spots=[];const T=this.theme,R=this.R;if(!T.crowd||k<=0)return;
  const PAL=[[.5,.05,.05],[.05,.1,.42],[.55,.55,.53],[.05,.05,.06],[.1,.28,.14],[.52,.36,.08],[.3,.12,.34],[.16,.3,.42],[.36,.2,.12],[.62,.3,.16],[.2,.2,.22],[.42,.44,.5]],fan=T.id==='city'?[[.08,.22,.6]]:T.id==='harbor'?[[.7,.26,.04],[.04,.34,.36]]:T.id==='world'?[[.62,.04,.08],[.6,.42,.08]]:[];
  let s=this.seats.filter(p=>p[4]||R()<T.crowd*k);while(s.length>1400)s.splice(R()*s.length|0,1);
  const g=person();g.iP=[];g.iC=[];for(const p of s){const c=p[4]||(fan.length&&R()<.22?fan[R()*fan.length|0]:PAL[R()*PAL.length|0]),v=p[4]?1:.75+R()*.7;g.iP.push(p[0],p[1],p[2],p[5]+(p[4]?0:(R()-.5)*.35));g.iC.push(c[0]*v,c[1]*v,c[2]*v,R());if(Math.hypot(p[0],p[2])>6.4)this.spots.push(p)}
  this.count=s.length;this.personTris=g.I.length/3;this.crowd=this.gfx.mesh(g);this.meshes.push(this.crowd)}
 // ---------- 매 프레임 ----------
 _board(info){const n=info.names||['',''],kd=info.kd||[0,0],T=this.theme,sec=Math.max(0,Math.ceil(info.time||0)),msg=info.msg||'',key=[n[0],n[1],info.round,sec,kd[0],kd[1],msg].join('|');if(key===this.scKey)return;this.scKey=key;
  const g=this.sctx,q=g.createLinearGradient(0,0,0,256);q.addColorStop(0,'#10131f');q.addColorStop(1,'#05060b');g.fillStyle=q;g.fillRect(0,0,512,256);
  g.fillStyle='#8e1620';g.fillRect(0,0,190,74);g.fillStyle='#163a8e';g.fillRect(322,0,190,74);text(g,n[0]||'',95,38,38,'#fff',176);text(g,n[1]||'',417,38,38,'#fff',176);
  text(g,'R'+(info.round||1),256,38,48,'#ffd36b',120);
  if(msg)text(g,msg,256,146,88,'#ffe27a',490);else text(g,(sec/60|0)+':'+String(sec%60).padStart(2,'0'),256,146,122,sec<=10?'#ff5a48':'#f4f6ff',380);
  for(let s=0;s<2;s++)for(let i=0;i<3;i++){const x=s?488-i*30:24+i*30;g.beginPath();g.arc(x,222,10,0,TAU);g.fillStyle=i<kd[s]?'#ffb52e':'#252a3a';g.fill()}
  text(g,'다운',134,223,20,'#8b93ab');text(g,'다운',378,223,20,'#8b93ab');text(g,T.place,256,222,22,'#ffd36b',150);
  g.fillStyle='rgba(0,0,0,.16)';for(let y=0;y<256;y+=3)g.fillRect(0,y,512,1);
  if(this.scTex)this._tex(this.scv,this.scTex);else this.scTex=this._tex(this.scv)}
 bulge(side,pos,amount){const r=this.ropes&&this.ropes[side];if(!r||!(amount>0))return;amount=Math.min(amount,.7);if(amount>=r.x){r.x=amount;r.v=0;r.pos=clamp(pos||0,-2.5,2.5)}r.on=true}
 update(dt,t,info){dt=clamp(dt||0,0,.05);this.t=t;if(info)this._board(info);const E=this.env,P=this.gfx.parts,gl=this.gfx.gl;
  for(const r of this.ropes)if(r.on){const h=dt/2;for(let i=0;i<2;i++){r.v+=(-260*r.x-11*r.v)*h;r.x+=r.v*h}if(Math.abs(r.x)+Math.abs(r.v)*.05<.002){r.x=0;r.v=0;r.on=false}
   for(let i=0;i<r.U.length;i++){const u=r.U[i],f=clamp(u<r.pos?(u+RL)/(r.pos+RL):(RL-u)/(RL-r.pos),0,1),o=r.x*r.W[i]*(1-Math.pow(1-f,1.35)),k=i*3+(r.ax?0:2);r.P[k]=r.P0[k]+r.sg*o}
   gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,r.it.mesh.bufs[0]);gl.bufferSubData(gl.ARRAY_BUFFER,0,r.P)}
  if(this.bagItem){const a=Math.sin(t*1.7)*.035,b=Math.cos(t*1.3)*.02,p=this.bagPos;this.bagItem.m=M.basis(norm([1,a,0]),norm([-a,1,-b]),norm([0,b,1]),p)}
  for(const h of this.halos)P.push(h);
  // 카메라 플래시
  const hy=clamp(E.hype||0,0,1.5),S=this.spots;if(S.length){let n=dt*(this.count/1400)*(1.2+hy*hy*70);while(n>0&&this.fl.length<60){if(Math.random()<n){const p=S[Math.random()*S.length|0];this.fl.push([p[0]*.97,p[1]+1.55,p[2]*.97,.7+Math.random()*.7,.85,.92,1,1]);this.fl[this.fl.length-1].life=.13}n--}}
  for(let i=this.fl.length-1;i>=0;i--){const f=this.fl[i];f.life-=dt;if(f.life<=0){this.fl.splice(i,1);continue}f[7]=Math.min(1,f.life/.09);P.push(f)}
  if(E.flash>0)E.flash=E.flash<.01?0:E.flash*Math.exp(-dt*9)}
 free(){for(const m of this.meshes)this.gfx.free(m);const gl=this.gfx.gl;for(const t of this.texs)gl.deleteTexture(t);this.meshes=[];this.texs=[];this.items=[];this.ropes=[];this.halos=[];this.fl=[];this.spots=[];this.crowd=null;this.beams=null;this.scTex=null;this.bagItem=null}
}})();
