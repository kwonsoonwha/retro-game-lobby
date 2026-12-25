// 라스트 벨 - 경기 규칙, 펀치, 방어, 상대 AI
'use strict';
const R=Math.random, rr=(a,b)=>a+(b-a)*R(), pick=a=>a[R()*a.length|0];
// h:0 앞손 1 뒷손 / k: st 곧게, hk 휘어, up 올려, ov 위에서 / t 전체, hit 맞는 때(초)
const PUNCH={
  jab:{n:'잽',h:0,k:'st',t:.36,hit:.13,dmg:5,st:2.6,tw:-.32,hip:-.12,fw:.09},
  cross:{n:'스트레이트',h:1,k:'st',t:.5,hit:.2,dmg:11,st:6,tw:.62,hip:.62,fw:.12},
  lhook:{n:'앞손 훅',h:0,k:'hk',t:.5,hit:.2,dmg:11.5,st:6.5,tw:-.35,hip:-.42,fw:.05,wd:.5},
  rhook:{n:'뒷손 훅',h:1,k:'hk',t:.58,hit:.25,dmg:14,st:8,tw:.7,hip:.75,fw:.07,wd:-.25},
  lupper:{n:'앞손 어퍼',h:0,k:'up',t:.52,hit:.22,dmg:12.5,st:7,tw:-.25,hip:-.3,fw:.07,wd:.35},
  rupper:{n:'뒷손 어퍼',h:1,k:'up',t:.6,hit:.27,dmg:16,st:9,tw:.55,hip:.6,fw:.09,wd:-.2},
  over:{n:'오버핸드',h:1,k:'ov',t:.72,hit:.34,dmg:20,st:12,tw:.75,hip:.75,fw:.18,wd:-.3},
  sig:{n:'필살 펀치',h:1,k:'hk',t:.85,hit:.4,dmg:34,st:10,tw:.85,hip:.9,fw:.24,wd:-.45,sig:1}};
const SIGS={slugger:['천둥 훅','hk'],swarmer:['회오리 어퍼','up'],outboxer:['번개 스트레이트','st'],counter:['그림자 카운터','st'],boxer:['황금 오버핸드','ov'],technician:['초승달 훅','hk']};
const STYLES={
  boxer:{n:'정통파',d:.98,ag:1,gd:1,dg:.8,mv:.6,cb:[['jab','cross'],['jab','jab','cross'],['jab','cross','lhook'],['cross','lhook'],['jab','cross!','lhook']]},
  outboxer:{n:'아웃복서',d:1.2,ag:.8,gd:.8,dg:1.3,mv:1.4,cb:[['jab'],['jab','jab'],['jab','cross'],['jab','jab','cross'],['jab!','cross']]},
  swarmer:{n:'인파이터',d:.78,ag:1.5,gd:.9,dg:.9,mv:.4,cb:[['lhook!','rhook!'],['lhook','rhook','lupper'],['jab','lhook!','rupper'],['cross!','lhook','rhook'],['lupper','rhook'],['lhook!','lhook','cross']]},
  slugger:{n:'슬러거',d:.88,ag:.85,gd:.7,dg:.4,mv:.35,cb:[['rhook'],['over'],['jab','over'],['lhook','rupper'],['cross','rhook'],['rhook!','over']]},
  counter:{n:'카운터 펀처',d:1.04,ag:.5,gd:1.2,dg:1.9,mv:.8,cb:[['cross'],['jab','cross'],['cross','lhook'],['rupper','lhook']]},
  technician:{n:'테크니션',d:1.0,ag:1.05,gd:1.3,dg:1.3,mv:.9,cb:[['jab','cross!','lhook'],['jab','lupper','cross'],['jab!','jab','rhook'],['lhook!','lhook','cross'],['jab','cross','lhook','rupper']]}};
class Fighter{
  constructor(def,side){this.def=def;this.S=def.stats;this.side=side;this.s=(def.look.h||180)/180;this.mir=!!def.south;this.x=side*-1.15;this.z=0;this.yaw=side>0?Math.PI/2:-Math.PI/2;this.hp=this.cap=100;this.st=this.stCap=100;this.g=0;this.kd=0;this.kdR=0;this.state='free';this.t=0;this.cur={...POSES.guard};this.imp={p:0,y:0,r:0,b:0,s:0};this.iv={p:0,y:0,r:0,b:0,s:0};this.p=null;this.buf=null;this.guard=false;this.guardT=9;this.gBody=false;this.dg=null;this.grog=0;this.ctr=0;this.vx=this.vz=0;this.mx=this.mz=0;this.face=[0,0,0];this.stat={th:0,ld:0,bl:0,dgd:0,ctr:0,kd:0,dmg:0,combo:0,best:0,pw:0};this.rs=0;this.cmb=0;this.cmbT=0;this.tm=R()*9;this.sweat=0;
    this.feet=[0,1].map(i=>{const q=this.footAt(i);return{x:q[0],y:0,z:q[1],yaw:q[2],pitch:0,u:1}});this.J=this.solve()}
  footAt(i){const L=(i===0)!==this.mir,k=this.mir?-1:1,w=this.state==='win'||this.state==='corner'?1:0,x=(L?mix(.12,.14,w):mix(-.13,-.14,w))*k*this.s,z=(L?mix(.21,.03,w):mix(-.26,-.03,w))*this.s,c=Math.cos(this.yaw),s=Math.sin(this.yaw);return[this.x+x*c+z*s,this.z-x*s+z*c,this.yaw+(L?mix(-.22,.2,w):mix(-.85,-.2,w))*k]}
  loc(w){const k=this.mir?-1:1,x=w[0]-this.x,z=w[2]-this.z,c=Math.cos(this.yaw),s=Math.sin(this.yaw);return[(x*c-z*s)*k/this.s,w[1]/this.s,(x*s+z*c)/this.s]}
  glove(h){const L=(h===0)!==this.mir,e=jg(this.J,L?J.elL:J.elR),a=jg(this.J,L?J.haL:J.haR);return mad(a,norm(sub(a,e)),.09*this.s)}
  head(){return jg(this.J,J.hed)} torso(){return lerp3(jg(this.J,J.wai),jg(this.J,J.che),.55)}
  spd(){return(.86+this.S.spd/330)*(.72+.28*clamp(this.st/45,0,1))*(this.grog>0?.7:1)}
  can(){return this.state==='free'&&!this.dg&&(!this.p||this.p.t>this.p.d.hit+.09)}
  punch(k,body){if(this.state==='hit'&&this.human&&(k!=='sig'||this.g>=100)){this.buf={k,body,t:.4};return false}if(this.state!=='free')return false;if(k==='sig'&&this.g<100)return false;if(!this.can()||this.dg&&this.dg.t<.12){this.buf={k,body,t:.28};return false}
    let d=PUNCH[k];if(k==='sig'){d={...d,k:SIGS[this.def.style][1],n:SIGS[this.def.style][0]};this.g=0}
    const ch=this.p?1:0;this.dg=null;this.p={k,d,body:body&&k!=='over'&&k!=='sig',t:ch?.03:0,done:false,ctr:this.ctr>0,from:ch?[this.cur.lx,this.cur.ly,this.cur.lz,this.cur.rx,this.cur.ry,this.cur.rz]:null};this.st=Math.max(0,this.st-d.st*(body?.95:1)*(1.12-this.S.sta/420));this.stat.th++;this.guard=false;return true}
  dodge(k){if(this.state!=='free'||this.dg||this.p&&this.p.t<this.p.d.hit+.05||this.st<4)return false;this.p=null;this.dg={k,t:0,d:k==='sway'?.46:.44,ok:false};this.st-=3.2;return true}
  solve(){return solvePose(this.cur,this.x,this.z,this.yaw,this.s,this.mir,this.feet,this.imp)}
  kick(p,y,r,b,s){const v=this.iv;v.p+=p;v.y+=y;v.r+=r;v.b+=b;v.s+=s}
  step(o,F,dt){this.t+=dt;this.tm+=dt;this.ctr=Math.max(0,this.ctr-dt);this.grog=Math.max(0,this.grog-dt);this.cmbT-=dt;if(this.cmbT<0)this.cmb=0;
    const live=F.phase==='fight';
    if(this.state==='down'){if(this.rag)this.J=this.rag.step();return}
    if(this.state==='hit'&&this.t>this.hitD){this.state='free'}
    if(live){const rest=!this.p&&!this.dg;this.st=Math.min(this.stCap,this.st+dt*(rest?(this.guard?7:10.5):1.5)*(.62+this.S.sta/140));this.sweat=clamp(this.sweat+dt*.006+(100-this.st)*dt*.0002,0,1);if(rest&&!this.guard)this.hp=Math.min(this.cap,this.hp+dt*.55)}
    // 방향과 이동
    const tx=o.x-this.x,tz=o.z-this.z,D=Math.hypot(tx,tz)||1,ty=this.aimYaw!=null?this.aimYaw:Math.atan2(tx,tz);let dy=ty-this.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));this.yaw+=dy*Math.min(1,dt*(this.p?5:9));
    let mx=this.mx,mz=this.mz,ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml}
    let v=1.55*(.8+this.S.spd/260)*this.spd();if(this.guard)v*=.62;if(this.p||this.state==='hit')v*=.3;if(this.dg)v*=.5;if(this.state==='clinch'||this.state==='win')v=0;const fwd=(mx*tx+mz*tz)/D;if(fwd<-.3)v*=.85;
    const a=Math.min(1,dt*11);this.vx+=(mx*v-this.vx)*a;this.vz+=(mz*v-this.vz)*a;let vx=this.vx,vz=this.vz;
    if(this.p&&live){const q=this.p;if(q.t<q.d.hit&&D>.86*this.s){const l=(q.d.k==='st'||q.d.k==='ov'?1.25:.95)*clamp((D-.8)*3,0,1);vx+=tx/D*l;vz+=tz/D*l}}
    if(this.kb){vx+=this.kb[0];vz+=this.kb[1];const e=Math.exp(-dt*7);this.kb=[this.kb[0]*e,this.kb[1]*e]}
    this.x+=vx*dt;this.z+=vz*dt;const B=2.5;for(const[k,s0,s1]of[['x',0,1],['z',2,3]])if(Math.abs(this[k])>B){F.ropes(this[k]>0?s0:s1,k==='x'?this.z:this.x,Math.abs(this[k])-B);this[k]=clamp(this[k],-B-.0,B)}
    // 자세
    let tgt=POSES.guard,rate=15;const g=this.cur;
    if(this.pose){tgt=POSES[this.pose];rate=7}else if(this.state==='clinch'){tgt=POSES.clinch;rate=9}else if(this.state==='win'){tgt=POSES.win;rate=5}
    else if(this.dg){const q=this.dg;q.t+=dt*this.spd();if(q.t>=q.d)this.dg=null;else if(q.t<q.d*.66){tgt=POSES[q.k];rate=24}}
    else if(this.guard&&!this.p){tgt=this.gBody?POSES.bodyblock:POSES.block;rate=22}else if((this.grog>0||this.st<16)&&!this.p){tgt=POSES.tired;rate=7}
    this.guardT=this.guard?this.guardT+dt:0;let T={...tgt};
    if(!this.pose&&this.state!=='win'){const b=this.tm*(6+this.S.spd*.02),am=this.grog>0?.3:1;T.py+=Math.sin(b)*.011*am;T.ly+=Math.sin(b+.6)*.014;T.ry+=Math.sin(b+1.1)*.012;T.lx+=Math.sin(this.tm*2.1)*.012;T.lz+=Math.sin(this.tm*2.7)*.02;T.tw+=Math.sin(this.tm*1.7)*.04;T.px+=Math.sin(this.tm*1.9)*.018;if(this.grog>0){T.px+=Math.sin(this.tm*4.3)*.07;T.side+=Math.sin(this.tm*3.7)*.16;T.nod+=.15}
      T.lean+=clamp(fwd,-1,1)*ml*.07;const ho=this.loc(o.J?jg(o.J,J.hed):[o.x,1.6,o.z]);T.nod+=clamp((1.62-ho[1])*.7,-.25,.35)}
    if(this.state==='win'){T.ly+=Math.sin(this.tm*7)*.05;T.ry+=Math.sin(this.tm*7+.5)*.05;T.py+=Math.abs(Math.sin(this.tm*3.5))*-.02}
    if(this.p)this.doPunch(o,F,dt,T),rate=34;
    const e=1-Math.exp(-dt*rate);for(const k of PK)g[k]+=(T[k]-g[k])*e;if(this.p&&this.p.hand){const q=this.p.hand,n=this.p.d.h===0?'l':'r',w=1-Math.exp(-dt*60);g[n+'x']+=(q[0]-g[n+'x'])*w;g[n+'y']+=(q[1]-g[n+'y'])*w;g[n+'z']+=(q[2]-g[n+'z'])*w}
    // 맞았을 때 흔들림(용수철)
    const im=this.imp,iv=this.iv;for(const k in im){iv[k]+=(-im[k]*150-iv[k]*(this.grog>0?9:15))*dt;im[k]=clamp(im[k]+iv[k]*dt,-1.1,1.1)}
    this.walk(dt);this.J=this.solve();
    if(this.state==='rise'){const u=clamp(this.t/1.7,0,1);this.cur.py=mix(.52,.09,sstep(.35,1,u));this.J=this.solve();const k=sstep(0,.75,u);for(let i=0;i<this.J.length;i++)this.J[i]=mix(this.ragJ[i],this.J[i],k);if(u>=1){this.state='free';this.pose=null;this.t=0}}
    if(this.buf&&(this.buf.t-=dt)<0)this.buf=null;if(this.buf&&this.can()&&!(this.p&&this.p.t<this.p.d.hit+.1)){const b=this.buf;this.buf=null;this.punch(b.k,b.body)}}
  walk(dt){const F=this.feet,mv=Math.hypot(this.vx,this.vz);for(let i=0;i<2;i++){const f=F[i],q=this.footAt(i),L=(i===0)!==this.mir;if(f.u>=1){const d=Math.hypot(q[0]-f.x,q[1]-f.z),dy=Math.abs(Math.atan2(Math.sin(q[2]-f.yaw),Math.cos(q[2]-f.yaw)));if((d>(mv>.2?.1:.07)||dy>.5)&&(F[1-i].u>=1||d>.32)){f.u=0;f.sx=f.x;f.sz=f.z;f.sy=f.yaw;this.stepped=true}}
      if(f.u<1){f.u=Math.min(1,f.u+dt/.15);const u=sstep(0,1,f.u),px=q[0]+this.vx*.09,pz=q[1]+this.vz*.09;f.x=mix(f.sx,px,u);f.z=mix(f.sz,pz,u);f.yaw=f.sy+Math.atan2(Math.sin(q[2]-f.sy),Math.cos(q[2]-f.sy))*u}
      const pv=!L&&this.p&&this.p.d.h===1?clamp(this.p.ext||0,0,1):0;f.y=Math.sin(Math.min(f.u,1)*Math.PI)*.05+(L?0:.022+.035*pv);f.pitch=(L?0:.22+.35*pv);if(!L&&f.u>=1&&pv)f.yaw=q[2]+pv*.55*(this.mir?-1:1)}}
  doPunch(o,F,dt,T){const p=this.p,d=p.d,sp=this.spd()*(p.sp||1);p.t+=dt*sp;const t=p.t,a=d.hit*.38,sd=d.h===0?1:-1,n=d.h===0?'l':'r';if(t>=d.t){this.p=null;return}
    const wind=t<a?sstep(0,a,t):1-sstep(a,d.hit,t),ext=t<a?0:t<d.hit?Math.pow((t-a)/(d.hit-a),.8):t<d.hit+.045?1:1-sstep(d.hit+.045,d.t,t);p.ext=ext;
    if(t<d.hit*.72||!p.T){let w=p.body?o.torso():o.head();if(!p.body)w=mad(w,[o.vx,0,o.vz],.05);p.T=this.loc(w)}
    let[x,y,z]=p.T;x=clamp(x,-.34,.34);const so=p.body?.215:.175,blk=o.guard&&o.gBody===p.body?.06:0;let E;
    if(d.k==='st')E=[x,y,z-so-blk];else if(d.k==='hk')E=[x+sd*(so-.03+blk),y,z-.05-blk];else if(d.k==='up')E=[x+sd*.02,y-so-.02,z-.06-blk];else E=[x+sd*.04,y+.07,z-so+.02-blk];
    const G=[T[n+'x'],T[n+'y'],T[n+'z']],W=d.k==='st'?[G[0],G[1]-.02,G[2]-.09]:d.k==='hk'?[sd*.3,G[1]-.05,G[2]-.08]:d.k==='up'?[sd*.2,1.08,.16]:[sd*.26,1.62,.02];
    const h=lerp3(G,W,wind*(d.sig?1.15:1));if(t<a){p.hand=h;p.S0=h}else{const s=t<=d.hit+.05?p.S0||W:G;let H=lerp3(s,E,ext);const b=Math.sin(Math.PI*ext)*(t<=d.hit?1:.35);if(d.k==='hk')H[0]+=sd*.16*b,H[2]+=.03*b;else if(d.k==='up'){H[1]-=.13*b;H[2]+=.07*b}else if(d.k==='ov'){H[1]+=.17*b;H[0]+=sd*.07*b}p.hand=H}
    const k=ext,wd=d.wd||0;T.hip+=d.hip*k+wd*.4*wind;T.tw+=d.tw*k+wd*.6*wind;T.pz+=d.fw*k-.03*wind;T.lean+=.1*k;if(p.body){T.py+=.17*k+.07*wind;T.lean+=.2*k;T.side+=(d.h===0?.1:-.1)*k}if(d.k==='up'){T.py+=.09*wind-.03*k;T.lean+=-.08*k}if(d.k==='hk'){T[n+'e']=1;T.side-=sd*.06*k}else if(d.k==='ov'){T[n+'e']=.95;T.side-=sd*.16*k}else T[n+'e']=d.k==='st'?.3*k:.02;
    const on=d.h===0?'r':'l';T[on+'x']=sd*-.075;T[on+'y']=1.47;T[on+'z']=.25;
    if(!p.wh&&t>a){p.wh=1;F.ev('whoosh',{f:this,p})}
    if(!p.done&&t>d.hit-.055&&t<d.hit+.06&&F.phase==='fight'&&o.state!=='down'&&o.state!=='rise'){const gl=this.glove(d.h),q=p.body?dist(gl,o.torso())-.29*o.s:dist(gl,o.head())-.225*o.s;if(q<0){p.done=true;F.strike(this,o,p,gl)}}
    if(!p.done&&t>d.hit+.06){p.done=true;F.missed(this,o,p)}}
}
class Fight{
  constructor(A,B,opt,cb){this.a=new Fighter(A,1);this.b=new Fighter(B,-1);this.o=Object.assign({rounds:3,len:90,lv:.5,train:null},opt);this.cb=cb;this.round=1;this.time=this.o.len;this.phase='intro';this.pt=0;this.stop=0;this.slow=1;this.slowT=0;this.cards=[[],[],[]];this.log=[];this.ref={x:0,z:-1.6,yaw:0,cur:{...POSES.rest},pose:'rest',feet:[{x:.12,y:0,z:-1.6,yaw:0},{x:-.12,y:0,z:-1.6,yaw:0}],s:1.0};this.hype=.25;this.cnt=0;this.refStep(this.a,1/60);
    if(this.o.train){this.phase='fight';this.time=1e9;this.b.inv=true}}
  ev(t,d){this.cb(t,d||{})}
  ropes(s,p,a){if(a>.002)this.ev('rope',{side:s,pos:p,a})}
  setSlow(s,t){this.slow=s;this.slowT=t}
  missed(f,o,p){if(o.dg&&Math.hypot(f.x-o.x,f.z-o.z)<1.35){o.stat.dgd++;o.ctr=.75;o.g=Math.min(100,o.g+9);f.st=Math.max(0,f.st-3);this.ev('dodged',{f:o,o:f})}else this.ev('miss',{f,p})}
  strike(f,o,p,at){const d=p.d,S=f.S;let m=d.dmg*(.58+S.pow/128)*(.42+.58*clamp(f.st/60,0,1))*rr(.9,1.1)*(1.22-o.S.chin/260);let ctr=false;
    if(o.guard&&o.guardT<.15&&!p.d.sig&&o.state==='free'&&!o.dg){f.p=null;f.state='hit';f.t=0;f.hitD=.42;f.kick(-1,0,0,3,0);o.ctr=.8;o.g=Math.min(100,o.g+12);this.stop=.07;this.ev('parry',{f:o,at});return}
    if(p.ctr||o.p&&!o.p.done&&o.p.t>o.p.d.hit*.45&&o.p.t<o.p.d.hit&&o.p.k!=='jab'){ctr=true;m*=1.45}
    if(o.grog>0)m*=1.18;const blocked=o.guard&&o.state!=='hit'&&!(o.grog>0);
    if(blocked){const right=o.gBody===!!p.body;let k=right?(d.k==='up'?.42:.16):.85;k*=1.25-o.S.def/200;const br=o.st<9;if(right&&!br){o.st=Math.max(0,o.st-m*.55);this.dmg(f,o,m*k,p);o.stat.bl++;o.kick(-1.2,0,0,1.8,0);this.push(f,o,.5);this.stop=.022;this.ev('block',{f,o,at,p});f.g=Math.min(100,f.g+2);return}if(br&&right){this.ev('break',{f:o,at});o.guard=false;o.state='hit';o.t=0;o.hitD=.55}}
    // 맞음
    f.cmb++;f.cmbT=1.3;f.stat.best=Math.max(f.stat.best,f.cmb);f.stat.ld++;if(m>12)f.stat.pw++;if(ctr){f.stat.ctr++}m*=1+Math.min(f.cmb-1,5)*.03;f.g=Math.min(100,f.g+m*.55+(ctr?8:0));o.g=Math.min(100,o.g+m*.18);
    const sd=(d.h===0)!==f.mir?1:-1,q=clamp(m/12,.4,2.4);
    if(p.body){o.st=Math.max(0,o.st-m*1.15);o.stCap=Math.max(45,o.stCap-m*.22);o.kick(1.5*q,0,0,-5*q,d.k==='hk'?sd*-3*q:0)}
    else{if(d.k==='up')o.kick(9*q,0,0,3*q,0);else if(d.k==='hk')o.kick(1,-sd*11*q,sd*5*q,1.5*q,sd*-2*q);else o.kick(7*q,-sd*3*q,0,3.4*q,0);if(d.k==='hk')o.face[(-sd>0)?0:1]+=m*.006;else if(d.k==='up')o.face[2]+=m*.004;else{o.face[2]+=m*.003;o.face[R()<.5?0:1]+=m*.0035}}
    this.push(f,o,q*.9);const heavy=m>9.5||ctr;if(!o.p||o.p.t<o.p.d.hit*.8||heavy){o.p=null;o.dg=null;o.state='hit';o.t=0;o.hitD=clamp(.13+m*.013,.14,.52)}
    this.stop=clamp(.018+m*.0042,.02,.13);this.dmg(f,o,p.body?m*.5:m,p);this.ev('hit',{f,o,at,p,m,ctr,heavy});
    if(o.hp<=0&&!o.inv)this.down(f,o,p,m,sd);else if(!o.inv&&!p.body&&o.hp<30&&heavy&&o.grog<=0&&R()<.55){o.grog=2.6;this.ev('groggy',{f:o})}else if(d.sig&&!o.inv){o.grog=2.2}}
  dmg(f,o,m,p){f.rs+=m;f.stat.dmg+=m;if(o.inv)return;m*=this.o.dm||.26;o.hp-=m;o.cap=Math.max(18,o.cap-m*.3)}
  push(f,o,v){const x=o.x-f.x,z=o.z-f.z,l=Math.hypot(x,z)||1;o.kb=[x/l*v,z/l*v]}
  down(f,o,p,m,sd){o.hp=0;o.kd++;o.kdR++;f.stat.kd++;o.state='down';o.p=o.dg=o.buf=null;o.t=0;o.guard=false;const x=o.x-f.x,z=o.z-f.z,l=Math.hypot(x,z)||1,dir=[x/l,0,z/l],L=[-dir[2],0,dir[0]],w=clamp(m/9,1.2,3.4);let h=mul(dir,2.0*w*.8);if(p.d.k==='hk')h=add(mul(L,sd*2.4*w),mul(dir,.8*w));if(p.d.k==='up')h=add(mul(dir,1.5*w),[0,1.5*w,0]);o.rag=new Ragdoll(o.J,[dir[0]*.7+o.vx*.5,0,dir[2]*.7+o.vz*.5],h,o.s,2.95);
    this.phase='kd';this.pt=0;this.cnt=0;this.dn=o;this.up=f;f.p=f.dg=null;f.guard=false;
    const lim=this.o.tko!==false&&o.kdR>=3;o.riseN=0;o.need=12+o.kd*7+(100-o.cap)*.09;const pr=o.S.chin/100*.62+o.cap/100*.62-(o.kd-1)*.2-(p.d.sig?.12:0);o.riseAt=R()<pr?Math.round(clamp(rr(3,6)+(1-pr)*5,3,9)):99;if(lim)o.riseAt=99;o.tko=lim;this.setSlow(.22,1.1);this.ev('down',{f,o,p,last:lim})}
  mash(f){if(this.phase==='kd'&&this.dn===f&&f.state==='down'&&this.cnt>=1&&!f.tko){f.riseN++;return true}}
  clinch(f){const o=f===this.a?this.b:this.a;if(this.phase!=='fight'||this.o.train||!f.can()||f.clT>0||Math.hypot(f.x-o.x,f.z-o.z)>1.0||o.state==='down')return false;if(o.p&&!o.p.done)return false;f.state=o.state='clinch';f.p=o.p=f.dg=o.dg=null;f.t=o.t=0;this.cl=1.7;f.clT=14;this.ev('clinch',{f});return true}
  refStep(cam,dt){const r=this.ref,A=this.a,B=this.b;let tx,tz,look;if(this.phase==='kd'&&this.dn.state!=='rise'){const p=this.dn.rag?jg(this.dn.J,J.che):[this.dn.x,0,this.dn.z],l=Math.hypot(p[0],p[2])||1;tx=p[0]-p[0]/l*.95;tz=p[2]-p[2]/l*.95-.2;look=p;r.pose='count'}
    else{const mx=(A.x+B.x)/2,mz=(A.z+B.z)/2,dx=B.x-A.x,dz=B.z-A.z,l=Math.hypot(dx,dz)||1;let nx=dz/l,nz=-dx/l;const w=this.phase==='end'?.75:1.75;if(!this.camSide)this.camSide=1;tx=clamp(mx+nx*w*this.camSide,-2.4,2.4);tz=clamp(mz+nz*w*this.camSide,-2.4,2.4);look=[mx,0,mz];r.pose=this.cl>0?'mitt':'rest'}
    const vx=clamp((tx-r.x)*2.2,-1.7,1.7),vz=clamp((tz-r.z)*2.2,-1.7,1.7);r.x+=vx*dt;r.z+=vz*dt;let dy=Math.atan2(look[0]-r.x,look[2]-r.z)-r.yaw;r.yaw+=Math.atan2(Math.sin(dy),Math.cos(dy))*Math.min(1,dt*5);const T={...POSES[r.pose]};if(r.pose==='count')T.ry+=Math.sin(this.pt*Math.PI*2)*.17,T.py=.2;const e=1-Math.exp(-dt*8);for(const k of PK)r.cur[k]+=(T[k]-r.cur[k])*e;
    r.feet.forEach((f,i)=>{const s=i?-1:1,c=Math.cos(r.yaw),n=Math.sin(r.yaw),qx=r.x+s*.12*c+vx*.1,qz=r.z-s*.12*n+vz*.1;if(f.u==null)f.u=1;if(f.u>=1&&Math.hypot(qx-f.x,qz-f.z)>.13&&r.feet[1-i].u>=1){f.u=0;f.sx=f.x;f.sz=f.z}if(f.u<1){f.u=Math.min(1,f.u+dt/.22);f.x=mix(f.sx,qx,f.u);f.z=mix(f.sz,qz,f.u);f.y=Math.sin(f.u*Math.PI)*.06}else f.y=0;f.yaw=r.yaw+s*.15});r.J=solvePose(r.cur,r.x,r.z,r.yaw,r.s,false,r.feet,null)}
  step(dt){if(this.slowT>0){this.slowT-=dt;if(this.slowT<=0)this.slow=1}
    if(this.stop>0){this.stop-=dt;return}dt*=this.slow;this.pt+=dt;const A=this.a,B=this.b;
    if(this.phase==='fight'){this.time-=dt;A.clT=Math.max(0,(A.clT||0)-dt);B.clT=Math.max(0,(B.clT||0)-dt);if(this.cl>0){this.cl-=dt;for(const f of[A,B]){f.st=Math.min(f.stCap,f.st+dt*13);f.grog=Math.max(0,f.grog-dt)}if(this.cl<=0){const x=B.x-A.x,z=B.z-A.z,l=Math.hypot(x,z)||1;A.kb=[-x/l*3.2,-z/l*3.2];B.kb=[x/l*3.2,z/l*3.2];A.state=B.state='free';this.ev('breakup')}}
      if(this.time<=0&&!(A.p&&!A.p.done)&&!(B.p&&!B.p.done)&&this.phase==='fight')this.endRound()}
    if(this.phase==='kd'){const o=this.dn,f=this.up;const cx=o.J[0]>0?-2:2,cz=o.J[2]>0?-2:2;f.mx=clamp(cx-f.x,-1,1)*.8;f.mz=clamp(cz-f.z,-1,1)*.8;f.pose=null;
      if(o.state==='down'){const c=Math.floor((this.pt-1.0)/.95)+1;if(c>this.cnt&&c<=10&&c>0){this.cnt=c;this.ev('count',{n:c,o,tko:o.tko});if(o.tko&&c>=2){this.finish(f,'TKO');return}if(c>=10){this.finish(f,'KO');return}if(o.human?o.riseN>=o.need:c>=o.riseAt)this.rise(o)}else if(o.human&&this.cnt>=2&&o.riseN>=o.need)this.rise(o)}
      else if(o.state!=='rise'&&(this.cntT=(this.cntT||0)+dt)>.7){this.cntT=0;this.phase='fight';this.pt=0;o.grog=1.2;f.mx=f.mz=0;this.ev('resume')}}
    if(this.phase==='end'){const w=this.win;if(w){w.state='win';w.aimYaw=this.camYaw||0}}
    for(const[f,o]of[[A,B],[B,A]]){if(this.phase!=='fight'&&this.phase!=='kd'){f.mx=f.mz=0;f.guard=false}f.step(o,this,dt);if(f.stepped){f.stepped=false;this.ev('foot',{f})}}
    const x=B.x-A.x,z=B.z-A.z,l=Math.hypot(x,z)||1,mn=(this.cl>0?.62:.74)*(A.s+B.s)/2;if(l<mn&&A.state!=='down'&&B.state!=='down'&&this.phase!=='end'){const k=(mn-l)/2;if(!B.fix){A.x-=x/l*k;A.z-=z/l*k;B.x+=x/l*k;B.z+=z/l*k}else{A.x-=x/l*k*2;A.z-=z/l*k*2}}
    if(!this.o.train)this.refStep(null,dt);this.hype=Math.max(.16+.25*(1-Math.min(A.hp,B.hp)/100),this.hype-dt*.12)}
  rise(o){o.ragJ=Float32Array.from(o.J);const p=jg(o.J,J.pel);o.x=clamp(p[0],-2.3,2.3);o.z=clamp(p[2],-2.3,2.3);o.vx=o.vz=0;o.yaw=Math.atan2(this.up.x-o.x,this.up.z-o.z);o.feet.forEach((f,i)=>{const q=o.footAt(i);f.x=q[0];f.z=q[1];f.yaw=q[2];f.u=1});o.state='rise';o.t=0;o.pose='tired';o.cur={...POSES.tired};o.imp={p:0,y:0,r:0,b:0,s:0};o.iv={...o.imp};o.rag=null;o.cap=Math.max(24,o.cap*.8);o.hp=Math.max(20,o.cap*.6);o.st=Math.max(o.st,38);this.cntT=0;this.ev('rise',{f:o})}
  endRound(){const A=this.a,B=this.b,W=[];for(let j=0;j<3;j++){let a=10,b=10;const d=A.rs*rr(.9,1.1)-B.rs*rr(.9,1.1);if(d>2)b=9;else if(d<-2)a=9;else R()<.5?b=9:a=9;a-=A.kdR;b-=B.kdR;this.cards[j].push([Math.max(6,a),Math.max(6,b)]);W.push([a,b])}
    for(const f of[A,B]){f.p=f.dg=f.buf=null;f.guard=false;f.state='free';f.roundDmg=f.rs}this.cl=0;this.phase='break';this.pt=0;this.ev('roundEnd',{round:this.round,cards:W});if(this.round>=this.o.rounds)this.decision()}
  nextRound(){const A=this.a,B=this.b;this.round++;this.time=this.o.len;for(const f of[A,B]){f.rs=0;f.kdR=0;f.grog=0;f.x=f.side*-1.15;f.z=0;f.vx=f.vz=0;f.yaw=f.side>0?Math.PI/2:-Math.PI/2;f.st=Math.min(f.stCap,f.st+55);f.cap=Math.min(100,f.cap+3);f.hp=Math.min(f.cap,f.hp+f.cap*(.16+f.S.sta/900));f.imp={p:0,y:0,r:0,b:0,s:0};f.iv={p:0,y:0,r:0,b:0,s:0};f.cur={...POSES.guard};f.feet.forEach((q,i)=>{const w=f.footAt(i);q.x=w[0];q.z=w[1];q.yaw=w[2];q.u=1})}this.phase='intro';this.pt=0}
  decision(){const t=this.cards.map(c=>c.reduce((s,q)=>[s[0]+q[0],s[1]+q[1]],[0,0]));let a=0,b=0;t.forEach(q=>q[0]>q[1]?a++:q[1]>q[0]?b++:0);this.tot=t;const w=a>b?this.a:b>a?this.b:null;this.finish(w,!w?'무승부':(a===3||b===3)?'만장일치 판정':'판정')}
  finish(w,how){if(this.phase==='end')return;this.phase='end';this.pt=0;this.win=w;this.how=how;if(w){w.mx=w.mz=0;w.p=w.dg=null}this.ev('end',{win:w,how,tot:this.tot})}
}
// ── 상대 AI ──
class Brain{
  constructor(f,o,F,lv){this.f=f;this.o=o;this.F=F;this.lv=lv;this.S=STYLES[f.def.style];this.next=rr(.6,1.4);this.q=[];this.dir=R()<.5?1:-1;this.dt=rr(1,3);this.gu=0;this.seen=null;this.off=0}
  step(dt){const f=this.f,o=this.o,F=this.F,L=this.lv,S=this.S;if(F.phase!=='fight'){if(F.phase!=='kd'||F.up!==f)f.mx=f.mz=0;f.guard=false;this.q=[];return}
    const x=o.x-f.x,z=o.z-f.z,D=Math.hypot(x,z)||1,ux=x/D,uz=z/D;this.gu-=dt;this.dt-=dt;if(this.dt<0){this.dt=rr(.8,2.6);this.dir=R()<.5?-1:1;this.off=rr(-.1,.14)}
    // 상대 펀치에 반응
    const p=o.p;if(p&&p!==this.seen&&p.t>mix(.09,.02,L)){this.seen=p;if(D<1.4&&!p.done){const r=R(),dg=mix(.05,.36,L)*S.dg*(.6+f.S.def/180)*(f.st<18?.4:1),gd=mix(.3,.72,L)*S.gd;if(f.can()&&r<dg){const k=p.d.k==='hk'||p.d.k==='ov'?(R()<.7?'duck':'sway'):p.d.k==='up'?'sway':R()<.4?'slipL':R()<.7?'slipR':'sway';if(!p.body&&f.dodge(k)&&R()<mix(.25,.85,L)){this.q=[pick(['cross','lhook','rupper'])];if(R()<L*.7)this.q.push(pick(['lhook','rhook','cross']));this.next=.0}}
        else if(r<dg+gd){this.gu=rr(.28,.6);f.gBody=R()<mix(.55,.93,L)?!!p.body:!p.body}}}
    if(this.gu<=0&&!this.q.length&&D<1.35&&this.next>.18&&R()<dt*mix(1,2.6,L)*S.gd){this.gu=rr(.3,.8);f.gBody=R()<.22}const was=f.guard;
    const hurt=f.grog>0||f.hp<22,rich=o.grog>0||o.hp<20;f.guard=(this.gu>0||hurt&&!this.q.length&&R()<.97&&D<1.3)&&f.state==='free'&&!f.p&&!f.dg;if(f.guard&&!was)f.guardT=R()<L*.22?0:.2;
    // 거리 조절
    let want=S.d*(f.s+o.s)/2+this.off;if(hurt)want=1.7;else if(rich)want=.85;else if(f.st<22)want=1.45;const e=D-want;let m=clamp(e*3.2,-1,1);if(Math.abs(e)<.05)m=0;const cir=this.dir*S.mv*(hurt?.9:.42);
    f.mx=ux*m-uz*cir;f.mz=uz*m+ux*cir;const wall=Math.max(Math.abs(f.x),Math.abs(f.z));if(wall>2.1){f.mx-=f.x*.35;f.mz-=f.z*.35}
    if(hurt&&D<.95&&R()<dt*1.6*(.4+L))F.clinch(f);
    // 공격
    this.next-=dt*S.ag*(rich?2.6:hurt?.35:1)*(f.st<20?.35:1);const reach=1.16*(f.s+o.s)/2;
    if(this.q.length){if(D>reach+.2){if(R()<dt*3)this.q=[]}else if(f.can()||f.p&&f.p.t>f.p.d.hit+.09){let k=this.q[0],b=k.endsWith('!');if(b)k=k.slice(0,-1);if(k!=='jab'&&k!=='cross'&&k!=='over'&&D>.98){f.mx=ux;f.mz=uz;if(R()<dt*2)this.q=[]}else if(f.punch(k,b))this.q.shift()}}
    else if(this.next<=0&&D<reach+.08&&f.st>7){if(f.g>=100&&R()<.5&&D<1.02&&(o.state==='hit'||rich||R()<.3))f.punch('sig');else{this.q=[...pick(S.cb)];if(R()<L*.5)this.q.push(pick(['lhook','cross','rupper']));if(o.guard&&!o.gBody&&R()<L*.8)this.q=this.q.map(k=>k==='over'||k.endsWith('!')?k:k+'!')}this.next=rr(.35,1.25)*mix(2.7,.72,Math.sqrt(L))}}
}
