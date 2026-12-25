// 한 방 - 경기 규칙, 타격, 컴퓨터 선수, 카메라
'use strict';
const cl=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const {P,COL,SKIN}=DATA,HALF=R.RING-.32;
const zero=()=>({jab:[0,0],cross:[0,0],hook:[0,0],upper:[0,0],bjab:[0,0],bhook:[0,0],big:[0,0],dmg:0,downs:0,dodge:0});
class Spr{constructor(k,d){this.k=k;this.d=d;this.x=0;this.v=0}up(dt){const n=Math.max(1,Math.ceil(dt/.008));dt/=n;for(let i=0;i<n;i++){this.v+=(-this.k*this.x-this.d*this.v)*dt;this.x+=this.v*dt}return this.x}}
class Boxer{
 constructor(b,side,cpu){this.b=b;this.side=side;this.cpu=cpu;this.mir=side?-1:1;this.x=side?1:-1;this.z=0;this.y=0;this.hpMax=100;this.hp=100;this.stMax=100;this.st=100;this.gauge=0;this.size=cl(b.h/185,.93,1.06);this.wide=cl(1+(b.kg-92)/92*.42,.93,1.09);this.downs=0;this.rDowns=0;this.stat=zero();this.rs=zero();this.rounds=[];this.score=[0,0,0];
  this.lean=new Spr(210,15);this.whip=new Spr(320,17);this.sq=new Spr(420,20);this.in={x:0,y:0,guard:false,body:false};this.buf=null;this.reset()}
 reset(){this.state='idle';this.fr='a1';this.pf='a1';this.pt=1;this.t=0;this.seq=null;this.i=0;this.vx=0;this.vz=0;this.stun=0;this.combo=0;this.comboT=0;this.counter=0;this.flash=0;this.shake=0;this.rot=0;this.buf=null;this.walk=0;this.y=0;this.vy=0;this.fwdV=0;this.shown=this.hp;this.plan=[];this.think=.5;this.press=0;this.dodgeOk=false}
 set(fr){if(fr!==this.fr){this.pf=this.fr;this.pt=0;this.fr=fr}}
 get busy(){return this.state!=='idle'&&this.state!=='guard'}
 speed(){return(1.16-this.b.spd/99*.34)*(this.st<14?1.3:1)}
 play(st,seq,done){this.state=st;this.seq=seq;this.i=0;this.t=0;this.done=done;this.set(seq[0][0])}
}
class Fight{
 constructor(o){this.o=o;this.a=new Boxer(o.a,0,!!o.cpuA);this.c=new Boxer(o.b,1,o.cpuB!==false);this.fs=[this.a,this.c];this.round=1;this.rounds=o.rounds||6;this.len=o.len||90;this.time=this.len;this.phase='intro';this.pt=0;this.stop=0;this.slow=1;this.slowT=0;this.T=0;this.ex=.15;this.yaw=0;this.cam={d:7.5,h:2.2,ty:1,zoom:new Spr(260,16),sx:new Spr(500,14),sy:new Spr(560,15),roll:new Spr(300,13)};this.log=[];this.rec=[];this.rep=null;this.ref={x:0,z:-1.7,fr:'a1',mir:1,t:0,y:0};this.focus=null;this.train=o.train||null;this.yawT=0;this.place();R.clearFx()}
 place(){this.a.reset();this.c.reset();this.a.x=-1.15;this.c.x=1.15;this.a.z=this.c.z=0;this.yaw=0;for(const f of this.fs){f.shown=f.hp}}
 emit(k,...v){this.o.on&&this.o.on(k,...v)}
 begin(){this.phase='fight';this.pt=0;this.time=this.len;this.a.reset();this.c.reset();Snd.bell(1);this.emit('bell');this.ex=.5}
 other(f){return f===this.a?this.c:this.a}
 dist(){return Math.hypot(this.c.x-this.a.x,this.c.z-this.a.z)}
 axis(){const d=this.dist()||1;return[(this.c.x-this.a.x)/d,(this.c.z-this.a.z)/d]}
 // ---- 조작 ----
 punch(f,k){if(this.phase==='down'){if(f.state==='down'){f.press+=(k!==f.lastK?1:.45);f.lastK=k;f.sq.v+=1.2}return}if(this.phase!=='fight')return;if(f.in.body){if(k==='jab')k='bjab';else if(k!=='big')k='bhook'}f.buf={k,t:.26};this.tryPunch(f)}
 dodge(f,k){if(this.phase!=='fight')return;f.buf={k,t:.16};this.tryPunch(f)}
 tryPunch(f){if(!f.buf)return;const k=f.buf.k;const rec=f.state==='atk'&&f.i>f.hitI,can=!f.busy||(rec&&(f.landed||f.t>f.seq[f.i][1]*.6||f.i>f.hitI+1)&&f.curK!=='big');if(!can)return;f.buf=null;
  if(k==='duck'||k==='sway'){if(f.st<4)return;f.st-=3;f.play('dodge',k==='duck'?[['h2',.34],['a2',.06]]:[['h3',.33],['a1',.05]]);f.dk=k;f.dodgeOk=true;if(k==='sway')f.fwdV=-1.1;f.sq.v-=3;Snd.whoosh(.2);return}
  const p=P[k];if(!p)return;const sup=k==='big'&&f.gauge>=100;if(sup){f.gauge=0;this.superT=1;this.emit('super',f);this.slow=.35;this.slowT=.32;Snd.charge&&Snd.charge()}
  const s=f.speed()*(sup?.85:1),q=[];for(const[r,d]of p.pre)q.push([r,d*s]);q.push([p.mid[0],p.mid[1]*s,'go']);const hi=q.length;q.push([p.hit[0],p.hit[1],'hit']);for(const[r,d]of p.rec)q.push([r,d*s]);
  f.st=Math.max(0,f.st-p.st*(1.25-f.b.stm/99*.55));f.hitI=hi;f.curK=k;f.landed=false;f.sup=sup;f.weak=f.st<=0;f.rs[k][0]++;f.play('atk',q);f.lean.v-=p.pw*1.4;if(p.pre.length)f.sq.v-=p.pw*2.4;const e=this.other(f);if(e.cpu)this.aiReact(e,f,p)}
 // ---- 타격 ----
 strike(f){const e=this.other(f),p=P[f.curK],[ax,az]=this.axis(),s=f.side?-1:1,d=this.dist(),reach=p.reach*f.size+.17;f.lean.v+=1.2+p.pw*2.2;f.sq.v+=2*p.pw;Snd.whoosh(.25+p.pw*.6);
  if(this.train&&this.train.kind==='dodge'&&f.side===1)this.train.tries++;
  const down=['down','fall','rise','out'].includes(e.state);if(down||d>reach){f.whiff=true;return}
  if(e.state==='dodge'&&e.t<.30){const duckMiss=e.dk==='duck'&&p.z==='head'&&f.curK!=='upper',swayMiss=e.dk==='sway'&&p.z==='head';if(duckMiss||swayMiss){f.whiff=true;e.counter=.75;e.gauge=Math.min(100,e.gauge+14);e.rs.dodge++;this.slow=.3;this.slowT=.2;Snd.slip();this.emit('dodge',e,f);if(this.train&&this.train.kind==='dodge')this.train.n++;return}}
  const fr=f.sheet.j.f[p.hit[0]],k=R.PX*f.size,hy=(fr[5]-fr[9])*k,hx=(fr[8]-fr[4])*k*f.wide;let ix=f.x+ax*s*Math.min(hx,d-.02),iz=f.z+az*s*Math.min(hx,d-.02),iy=p.z==='body'?cl(hy,.95,1.2):cl(hy,1.36,1.62);
  const facing=e.state==='guard'||(e.state==='block'),gz=e.in.body?'body':'head',blk=facing&&(gz===p.z||(e.cpu&&Math.random()<.35));
  const tired=.62+.38*f.st/100,pow=.34+f.b.pow/99*.52;let dm=p.dmg*pow*tired*(Fight.DM||.28)*rnd(.92,1.08);
  if(blk){const br=f.curK==='big';e.hp=Math.max(1,e.hp-dm*(br?.4:.1));e.st-=dm*(br?2.4:1.15);R.impact(ix,iy,iz,s,p.pw,'block');Snd.hit(cl(p.pw,.15,1),'block');this.stop=br?.13:.035+p.pw*.05;e.shake=.02+p.pw*.03;this.kick(s,p.pw*.4);e.fwdV=-(p.kb*.8);f.landed=true;f.gauge=Math.min(100,f.gauge+2);
    if(e.st<=0){e.st=14;this.hurt(e,'h8',1.0,'daze');this.emit('text',e,'가드 붕괴','red');this.ex=1}else this.hurt(e,gz==='body'?'m8':'h1',.12+p.pw*.13,'block');this.emit('block',e);return}
  const cnt=f.counter>0||(e.state==='atk'&&e.i<=e.hitI),n=e.stun>0||e.state==='hurt'?e.combo+1:1;e.combo=n;e.comboT=.7;
  dm/=.68+e.b.chn/99*.55;dm*=Math.pow(.9,n-1);if(cnt)dm*=1.55;if(f.sup)dm*=1.75;if(e.dk==='duck'&&e.state==='dodge')dm*=1.25;if(e.state==='hurt'&&e.why==='daze')dm*=1.3;dm*=(this.o.dmg||1)*(f.cpu?(this.o.cpuDmg||1):1);
  const pw=p.pw*(cnt?1.25:1)*(f.sup?1.35:1);if(p.z==='body'){e.hp-=dm*.6;e.stMax=Math.max(35,e.stMax-dm*.42);e.st=Math.max(0,e.st-dm*1.3)}else{e.hp-=dm;e.st=Math.max(0,e.st-dm*.25)}
  f.landed=true;f.rs[f.curK][1]++;f.rs.dmg+=dm;f.gauge=Math.min(100,f.gauge+3+p.pw*7+(cnt?8:0));f.counter=0;
  const ko=e.hp<=0;if(this.o.noKo&&ko){e.hp=30}
  // 멈춤 → 밀림 → 흔들림
  this.stop=(p.pw<.3?.062:.075+p.pw*.115)+(cnt?.06:0)+(f.sup?.16:0)+(ko?.22:0);e.flash=1;e.red=1;e.shake=.035+pw*.075;e.whip.v-=(p.z==='head'?1:.15)*(2.2+pw*5.2);e.lean.v-=1.2+pw*3.6;if(p.z==='body'){e.lean.v+=4+pw*4;e.sq.v-=3.5}if(f.curK==='upper'){e.sq.v+=5;e.y=.01;e.vy=1.5}
  R.impact(ix,iy,iz,s,cl(pw,0,1.6),p.z);Snd.hit(cl(.12+pw*.75,0,1),p.z,cnt||f.sup||ko);this.kick(s,pw);if(pw>.55)R.dimTo(.32);if(pw>.45||ko){this.focus={x:ix,y:iy,z:iz,t:.0,l:.18+pw*.16}}
  e.fwdV=-(p.kb*(1+pw*.35));if(cnt)this.emit('text',f,'카운터!','gold');else if(n>=3)this.emit('combo',f,n);if(f.sup)this.emit('text',f,'한 방!!','big');
  this.emit('hit',f,e,dm,p,cnt);this.ex=Math.min(1,this.ex+.12+pw*.4);if(pw>.55)Snd.cheer(cl(pw*.6,.25,1));if(this.train)this.trainHit(f,p);
  if(ko&&!this.o.noKo){e.hp=0;return this.knock(e,f,pw)}
  let re=p.re,st=p.stun*(cnt?1.3:1);if(re==='h9x')return this.hurt(e,'h4',.28,'hurt',[['h8',.62*(cnt?1.3:1)]]);
  if(p.z==='head'&&((e.hp<28&&pw>.45&&Math.random()<.55)||(cnt&&pw>.7))){this.emit('text',e,'휘청!','red');return this.hurt(e,re,st*.7,'daze',[['h8',.75]])}
  if(n>=6){this.hurt(e,re,.16,'hurt');e.fwdV=-3.6;return}
  this.hurt(e,re,st,'hurt')}
 hurt(e,fr,t,why,more){e.why=why;e.stun=t;e.buf=null;e.plan=[];e.play(why==='block'?'block':'hurt',[[fr,t],...(more||[])]);e.pt=1}
 kick(s,p){const c=this.cam,k=DATA.save.opt.shake;c.zoom.v+=(1.2+p*4.2)*k;c.sx.v+=s*(.7+p*2.5)*k;c.sy.v+=rnd(-1,1)*(.5+p*1.6)*k;c.roll.v+=s*(.12+p*.55)*k}
 knock(e,f,pw){e.downs++;e.rDowns++;f.rs.downs++;e.state='fall';e.seq=null;e.t=0;e.set('h9');e.pt=1;e.vy=1.15+pw*.5;e.y=.06;e.fwdV=-(2.4+pw*1.3);e.vRot=-(.7+pw*.35);this.phase='down';this.pt=0;this.cnt=0;this.slow=.3;this.slowT=.55;this.fallen=e;this.winner=null;this.ex=1;const[ax]=this.axis();R.guard(e.x,1.5,e.z,f.side?-1:1);R.dimTo(.15);f.buf=null;f.in.x=0;Snd.cheer(1);Snd.gasp&&Snd.gasp();this.emit('knock',e,f);
  const chn=e.b.chn/99;e.need=13+e.downs*8-chn*6;e.press=0;e.riseAt=Math.random()<cl(1.12-e.downs*.2-(pw>1.2?.25:0)+chn*.25,0.05,.97)?cl(Math.round(rnd(3,6)+e.downs*1.3),4,9):0;if(this.o.noRise)e.riseAt=0;this.tko=e.rDowns>=3}
 // ---- 진행 ----
 step(rt){rt=Math.min(rt,.05);this.T+=rt;
  if(this.rep)return this.stepReplay(rt);
  let dt=rt;if(this.slowT>0){this.slowT-=rt;dt*=this.slow}
  for(const f of this.fs){f.flash=Math.max(0,f.flash-rt*(this.stop>0?10:18));f.red=Math.max(0,(f.red||0)-rt*3.2);f.shake*=Math.pow(this.stop>0?.02:.0005,rt);f.shown+=(f.hp-f.shown)*Math.min(1,rt*2.2)}
  if(this.stop>0){this.stop-=rt;for(const f of this.fs){f.pt+=rt}this.camera(rt,rt*.4);this.record(rt);return}
  this.pt+=dt;const ph=this.phase;
  if(ph==='fight'){if(!this.train||this.train.clock)this.time-=dt;if(!this.train&&this.time<=0){this.time=0;return this.endRound()}if(this.train)this.trainStep(dt);this.ex=Math.max(.12,this.ex-dt*.16)}
  for(const f of this.fs)this.upd(f,dt);
  this.collide(dt);if(ph==='down')this.downStep(dt);this.refStep(dt);this.camera(rt,dt);this.record(rt)}
 upd(f,dt){const e=this.other(f),s=f.side?-1:1,[ax,az]=this.axis();f.lean.up(dt);f.whip.up(dt);f.sq.up(dt);f.pt+=dt;if(f.counter>0)f.counter-=dt;if(f.comboT>0){f.comboT-=dt;if(f.comboT<=0)f.combo=0}if(f.stun>0)f.stun-=dt;if(f.buf){f.buf.t-=dt;if(f.buf.t<=0)f.buf=null}
  if(this.phase==='fight'){if(f.cpu)this.ai(f,dt);if(f.buf)this.tryPunch(f)}
  let mv=0,mz=0;const sp=(1.45+f.b.spd/99*.75)*(f.st<14?.7:1);
  if(f.seq){f.t+=dt;const q=f.seq[f.i];if(q[2]==='go'&&!q.go){q.go=1}if(q[2]==='go'||(q[2]==='hit'&&f.t<.05)){const p=P[f.curK],gap=this.dist()-(p.reach*f.size-.10);if(gap>0&&f.lng<p.lunge*(f.sup?1.4:1)){const m=Math.min(gap,p.lunge*(f.sup?1.4:1)-f.lng,dt*p.lunge/.06);f.lng+=m;f.x+=ax*s*m;f.z+=az*s*m}}
   while(f.seq&&f.t>=f.seq[f.i][1]){f.t-=f.seq[f.i][1];f.i++;if(f.i>=f.seq.length){f.seq=null;f.whiff=false;f.state='idle';const d=f.done;f.done=null;d&&d();break}const n=f.seq[f.i];f.set(n[0]);if(n[2]==='hit'){this.strike(f);if(this.stop>0)break;if(!f.landed&&f.curK==='big')f.seq[f.seq.length-1][1]+=.25}}
   if(!f.seq&&this.phase==='fight')f.set('a1')}
  if(f.state!=='atk')f.lng=0;
  if(!f.busy&&this.phase==='fight'){f.state=f.in.guard?'guard':'idle';mv=f.in.x*s;mz=f.in.y;const g=f.state==='guard'?.45:1;if(mv||mz){f.walk+=dt*(5.2+f.b.spd/50);const l=Math.hypot(mv,mz);f.x+=(ax*s*mv/l+ -az*s*mz/l)*sp*g*dt*(mv<0?.85:1);f.z+=(az*s*mv/l+ ax*s*mz/l)*sp*g*dt*(mv<0?.85:1);if((f.walk%1)<(dt*5.2))Snd.step()}else f.walk=0;
   f.set(f.state==='guard'?(f.in.body?'m8':'h1'):(mv||mz)?((f.walk%1)<.5?(mv<0?'m2':'m1'):'a1'):(f.st<14?'a2':'a1'));
   f.st=Math.min(f.stMax,f.st+dt*(f.state==='guard'?6.5:10.5)*(.62+f.b.stm/99*.6))}else if(f.state!=='atk')f.st=Math.min(f.stMax,f.st+dt*3.5);
  if(f.fwdV){f.x+=ax*s*f.fwdV*dt;f.z+=az*s*f.fwdV*dt;f.fwdV*=Math.pow(f.state==='fall'?.16:.006,dt);if(Math.abs(f.fwdV)<.04)f.fwdV=0}
  if(f.vy||f.y>0){f.vy-=(f.state==='fall'?6.2:9.8)*dt;f.y+=f.vy*dt;if(f.state==='fall')f.rot+=(f.vRot||0)*dt;if(f.y<=0){f.y=0;if(f.state==='fall')this.land(f);else f.vy=0}}}
 land(f){const s=f.side?-1:1;f.rot=0;f.bounce=(f.bounce||0)+1;R.dust(f.x-s*.4*this.axis()[0],f.z-s*.4*this.axis()[1],16);Snd.fall();this.cam.sy.v-=2.6*DATA.save.opt.shake;this.cam.zoom.v+=1.2;f.set('h10');f.pt=1;f.sq.v=-4;if(f.bounce===1){f.vy=.75;f.y=.01;f.vRot=0}else{f.vy=0;f.bounce=0;f.state='down';f.fwdV*=.3}}
 collide(dt){const a=this.a,c=this.c,d=this.dist(),m=.70;if(d<m&&!['down','fall','rise'].includes(a.state)&&!['down','fall','rise'].includes(c.state)){const[ax,az]=this.axis(),h=(m-d)/2;a.x-=ax*h;a.z-=az*h;c.x+=ax*h;c.z+=az*h}
  for(const f of this.fs)for(const k of['x','z']){if(Math.abs(f[k])>HALF){const sg=Math.sign(f[k]),over=Math.abs(f[k])-HALF;f[k]=sg*HALF;const v=Math.abs(f.fwdV);if(v>1.1&&f.state!=='fall'){R.ropeHit(f.x,f.z,v*1.6);f.fwdV=v*.5;Snd.rope&&Snd.rope();this.ex=Math.min(1,this.ex+.1)}else if(over>.002&&v>.6)R.ropeHit(f.x,f.z,v*.6)}}}
 downStep(dt){const e=this.fallen,f=this.other(e);if(e.state==='fall')return;if(this.tko&&this.pt>1.6&&!this.cnt){this.emit('text',e,'TKO!','big');return this.finish(f,'TKO')}
  f.in.x=0;if(!f.busy){f.set((this.T*2.4%1)<.5?'a1':'m2');const[ax,az]=this.axis(),s=f.side?-1:1;if(this.dist()<2.5){f.x-=ax*s*dt*.9;f.z-=az*s*dt*.9}}
  if(this.pt<1.3)return;const n=Math.floor((this.pt-1.3)/.92)+1;if(e.state==='down'&&n>this.cnt&&n<=10){this.cnt=n;Snd.count(n);this.emit('count',n);if(n===10){return this.finish(f,'KO')}
   if(e.cpu&&e.riseAt&&n>=e.riseAt)this.rise(e)}
  if(!e.cpu&&e.state==='down'){e.press=Math.max(0,e.press-dt*1.6);this.emit('mash',cl(e.press/e.need,0,1));if(e.press>=e.need)this.rise(e)}}
 rise(e){e.state='rise';e.play('rise',[['h11',.55],['m11',.4],['a2',.35]],()=>{e.hp=cl(52-e.downs*9,16,50);e.st=Math.max(e.st,45);e.reset();e.shown=e.hp;const f=this.other(e);f.reset();this.phase='fight';this.pt=0;this.emit('resume');Snd.say('박스!')});this.emit('mash',-1);Snd.cheer(.9)}
 refStep(dt){if(this.o.noRef)return;const r=this.ref,e=this.fallen;let tx,tz,[ax,az]=this.axis();const mx=(this.a.x+this.c.x)/2,mz=(this.a.z+this.c.z)/2,bx=R.cam.fx||0,bz=R.cam.fz||-1;if(this.phase==='down'||(this.phase==='over'&&this.how!=='판정')){tx=e.x+bx*.55+ax*(e.side?-1:1)*.35;tz=e.z+bz*.55+az*(e.side?-1:1)*.35}else if(this.phase==='over'){tx=mx+bx*.5;tz=mz+bz*.5}else{tx=mx+bx*1.55+ax*Math.sin(this.T*.35)*.9;tz=mz+bz*1.55+az*Math.sin(this.T*.35)*.9}
  tx=cl(tx,-HALF,HALF);tz=cl(tz,-HALF,HALF);const dx=tx-r.x,dz=tz-r.z,d=Math.hypot(dx,dz),v=Math.min(d,dt*(this.phase==='down'?3.4:1.3));if(d>.06){r.x+=dx/d*v;r.z+=dz/d*v;if(d>.25){r.t+=dt;r.fr=(r.t*3%1)<.5?'a2':'a1';const h=dx*ax+dz*az;if(Math.abs(h)>.05)r.mir=h>0?1:-1}}
  if(d<=.3){if(this.phase==='down'&&e.state==='down'){r.mir=e.side?1:-1;r.fr=((this.pt-1.3)/.92%1)<.5?'a4':'a5'}else if(this.phase==='over')r.fr=this.pt<2.2&&this.how!=='판정'?'a6':'a7';else if(this.phase==='fight'&&this.pt<.8)r.fr='a3';else r.fr='a1'}}
 // ---- 카메라: 두 선수의 옆모습을 늘 유지하면서 링 둘레를 돈다 ----
 camera(rt,dt){const c=this.cam,C=R.cam,[ax,az]=this.axis();let yt=Math.atan2(az,ax),dy=yt-this.yaw;while(dy>Math.PI)dy-=Math.PI*2;while(dy<-Math.PI)dy+=Math.PI*2;this.yaw+=dy*Math.min(1,rt*7);c.zoom.up(rt);c.sx.up(rt);c.sy.up(rt);c.roll.up(rt);
  const m=DATA.save.opt.cam,D=this.dist();let mx=(this.a.x+this.c.x)/2,mz=(this.a.z+this.c.z)/2,d=[4.05,3.35,5.6][m]+Math.max(0,D-1.25)*.95,h=[1.38,1.25,2.7][m],ty=[1.02,1.12,.75][m],off=0;const asp=R.W/R.H;if(asp<1.5)d*=1.5/asp;
  if(this.phase==='intro'){const t=cl(this.pt/4.6,0,1),q=t*t*(3-2*t);d=lerp(9.5,d,q);h=lerp(4.2,h,q);off=lerp(-1.5,0,q)}
  if(this.phase==='down'){const e=this.fallen,k=cl(this.pt*1.6,0,1);mx=lerp(mx,e.x,.45*k);mz=lerp(mz,e.z,.45*k);d-=.25*k;ty-=.18*k;h-=.25*k;off=.16*k*Math.sin(this.pt*.4)}
  if(this.phase==='rest'){ty=-.15;h=1.5;d-=1.2}
  if(this.phase==='over'){const w=this.winF;if(w){const k=cl(this.pt-.4,0,1);mx=lerp(mx,w.x,.75*k);mz=lerp(mz,w.z,.75*k);d-=.55*k;off=Math.sin(this.pt*.35)*.4}}
  if(this.focus){const f=this.focus;f.t+=rt;const k=Math.sin(cl(f.t/f.l,0,1)*Math.PI);mx=lerp(mx,f.x,.3*k);mz=lerp(mz,f.z,.3*k);d-=.75*k;ty+=.10*k;if(f.t>=f.l)this.focus=null}
  c.d=lerp(c.d,d,Math.min(1,rt*(this.focus?26:5)));c.h=lerp(c.h,h,Math.min(1,rt*5));c.ty=lerp(c.ty,ty,Math.min(1,rt*6));c.mx=c.mx===undefined?mx:lerp(c.mx,mx,Math.min(1,rt*10));c.mz=c.mz===undefined?mz:lerp(c.mz,mz,Math.min(1,rt*10));
  this.setCam(this.yaw+off,Math.max(2.2,c.d-c.zoom.x*.9),c.h,c.ty,c.mx,c.mz)}
 setCam(y,d,h,ty,mx,mz){const c=this.cam,C=R.cam,rx=Math.cos(y),rz=Math.sin(y),fx=rz,fz=-rx,sx=c.sx.x*.35,sy=c.sy.x*.22;C.x=mx-fx*d+rx*sx;C.z=mz-fz*d+rz*sx;C.y=h+sy+Math.sin(this.T*.8)*.012;C.tx=mx+rx*sx*.7;C.tz=mz+rz*sx*.7;C.ty=ty+sy;C.roll=c.roll.x*.16;C.fov=.56}
 // ---- 다시 보기 ----
 record(rt){if(this.phase!=='fight'&&this.phase!=='down'||(this.phase==='down'&&this.pt>1.7))return;this.rec.push({t:this.T,v:this.fs.map(f=>this.view(f)),r:[this.ref.x,this.ref.z,this.ref.fr,this.ref.mir],y:this.yaw,m:[this.cam.mx,this.cam.mz],hit:R._last});R._last=null;while(this.rec.length&&this.T-this.rec[0].t>5)this.rec.shift()}
 startReplay(){const i=this.rec.findIndex(r=>r.v[this.fallen.side].fr==='h9');if(i<0)return false;const a=this.rec[i].t-1.1,b=this.rec[i].t+1.5;this.rep={q:this.rec.filter(r=>r.t>=a&&r.t<=b),t:0,k:this.rec[i].t,n:0};R.clearFx();this.emit('replay',true);return this.rep.q.length>5}
 stepReplay(rt){const p=this.rep,q=p.q,cur=q[Math.min(p.i||0,q.length-1)],near=Math.abs(cur.t-p.k)<.22;p.t+=rt*(near?.14:.42);const T=q[0].t+p.t;while((p.i||0)<q.length-1&&q[(p.i||0)+1].t<=T){p.i=(p.i||0)+1;const h=q[p.i].hit;if(h){R.impact(...h);Snd.hit(1,'head',true);this.cam.zoom.v+=3;this.cam.roll.v+=.5}}for(const s of['zoom','sx','sy','roll'])this.cam[s].up(rt);
  const r=q[p.i||0],u=cl(p.t/(q[q.length-1].t-q[0].t),0,1);this.setCam(r.y+lerp(-.62,.5,u)*(p.n%2?-1:1),lerp(3.5,2.75,Math.sin(u*Math.PI)),lerp(.85,1.7,u),1.15,r.m[0],r.m[1]);if((p.i||0)>=q.length-1){this.rep=null;this.emit('replay',false)}}
 skipReplay(){if(this.rep){this.rep=null;this.emit('replay',false)}}
 // ---- 그릴 것 ----
 view(f){const b=f.b,atk=f.state==='atk',idle=!f.busy,br=idle?Math.sin(this.T*(f.st<25?7:3.6)+f.side*2)*(f.st<25?.016:.009):0,w=f.state==='walk',sh=f.shake>.002&&this.stop>0?Math.sin(this.T*115)*f.shake:0,bob=f.walk?Math.abs(Math.sin(f.walk*Math.PI))*.022:0;const g=[];
  if(f.pt<.055&&!f.whiff)g.push({fr:f.pf,a:.5*(1-f.pt/.055)});if(atk&&(f.i===f.hitI||f.i===f.hitI-1)&&f.pt<.12){const o=P[f.curK].pw;g.push({ox:-.09*f.mir*(1+o),a:.30,br:1.25},{ox:-.19*f.mir*(1+o),a:.15,br:1.4})}
  if(f.sup&&atk)g.push({sx:1.035,sy:1.02,a:.4,flash:.0,br:2.4});
  return{sheet:f.sheet,fr:f.fr,x:f.x,z:f.z,y:f.y+bob-(f.fr==='h10'?.075:0),ox:sh,mir:f.mir,size:f.size,wide:f.wide,sx:1-f.sq.x*.35,sy:1+cl(f.sq.x,-.22,.22)+br,rot:f.rot,w:[cl(f.lean.x,-.2,.24),br*.6,cl(f.whip.x*.45,-.09,.05),0],flash:f.flash>.35?.92:f.flash*.8,red:f.red*.55,br:f.st<14&&idle?.9:1,skin:SKIN[b.skin]||SKIN['기본'],trunk:COL[b.trunk],glove:COL[b.glove],rim:f.side?[.28,.42,.75]:[.8,.42,.22],ghost:g.length?g:null}}
 list(){if(this.rep){const r=this.rep.q[Math.min(this.rep.i||0,this.rep.q.length-1)];return[...r.v.map(v=>({...v})),this.refV(...r.r)]}const l=this.fs.map(f=>this.view(f));if(!this.o.noRef)l.push(this.refV(this.ref.x,this.ref.z,this.ref.fr,this.ref.mir));return l}
 refV(x,z,fr,mir){return{sheet:R.ref,fr,x,z,mir,size:.645,trunk:[.4,.4,.4],glove:[.9,.2,.2],rim:[.25,.25,.3],pri:.1,br:.92,sy:1+Math.sin(this.T*2)*.004}}
 // ---- 컴퓨터 선수 ----
 aiReact(e,f,p){if(this.phase!=='fight'||e.busy||e.noDef)return;const lv=e.b.lv+(this.o.diff||0),ch=cl(.10+lv*.068+(e.b.style==='C'?.12:0)-(e.st<20?.1:0),.05,.86);if(Math.random()>ch||this.dist()>1.75)return;const dl=(p.pre.reduce((a,b)=>a+b[1],0)+p.mid[1])*f.speed(),q=Math.random(),dod=e.b.style==='C'?.55:e.b.style==='O'?.4:.22;const need=p.z;
  if(q<dod&&dl>.07){e.ai={t:Math.max(.0,dl-rnd(.10,.17)),k:need==='body'?'back':(p.n==='어퍼컷'||Math.random()<.5?'sway':'duck'),c:Math.random()<.3+lv*.06}}else{e.in.guard=true;e.in.body=Math.random()<.8?need==='body':need!=='body';e.gT=dl+rnd(.25,.5)}}
 ai(f,dt){const e=this.other(f),lv=f.b.lv+(this.o.diff||0),sty=f.b.style,d=this.dist();if(this.train&&this.train.kind!=='spar'&&f.side===1)return this.trainAi(f,dt);
  if(f.ai){f.ai.t-=dt;if(f.ai.t<=0){const k=f.ai.k,c=f.ai.c;f.ai=null;if(k==='back')f.fwdV=-2;else this.dodge(f,k);if(c)f.plan=[pick(['cross','hook','upper']),pick(['jab','bhook','hook'])]}}
  if(f.gT>0){f.gT-=dt;f.in.x=0;if(f.gT<=0){f.in.guard=false;if(Math.random()<.3+lv*.05&&d<1.3)f.plan=[pick(['jab','cross','bhook'])]}return}
  f.think-=dt;if(f.plan.length&&d<1.55&&(!f.busy||(f.state==='atk'&&f.landed&&f.i>f.hitI))){if(!f.buf){const k=f.plan.shift();f.in.body=false;f.buf={k,t:.3}}}
  const want={O:1.42,S:1.12,W:.92,C:1.32}[sty]+(f.st<25?.5:0);const nearRope=Math.max(Math.abs(f.x),Math.abs(f.z))>HALF-.35;const s=f.side?-1:1;let mv=d>want+.12?1:d<want-.18&&!nearRope?-1:0;if(f.think<=0){f.think=rnd(.55,1.05)*(1.35-lv*.085)*({W:.72,O:.9}[sty]||1);f.cir=Math.random()<.55?pick([-1,1,.6,-.6]):0;if(nearRope)f.cir=pick([-1,1]);
   const eOpen=e.state==='hurt'||e.whiff||(e.state==='atk'&&e.i>e.hitI),agg=cl(.42+lv*.045+(sty==='W'?.18:0)+(eOpen?.35:0)-(f.st<25?.45:0),.05,.96);
   if(Math.random()<agg&&d<1.75){const T={O:[['jab'],['jab','jab'],['jab','cross'],['jab','jab','cross'],['bjab','cross']],S:[['cross'],['hook'],['jab','hook'],['bhook','upper'],['big'],['jab','cross','hook']],W:[['jab','cross','hook'],['bhook','hook'],['jab','bhook','hook'],['bjab','bhook'],['hook','cross','bhook','upper']],C:[['jab'],['jab','cross'],['cross','hook'],['bjab','hook']]}[sty];let c=pick(T).slice();if(f.gauge>=100&&(e.state==='hurt'||Math.random()<.3+lv*.04))c=['jab','big'];if(lv<4)c=c.slice(0,2);if(e.state==='hurt'&&e.why==='daze'&&lv>2)c=[f.gauge>=100?'big':'hook','upper'];if(f.st<30)c=c.slice(0,1);f.plan=c;f.dash=d>1.2}
   else if(Math.random()<.18+lv*.02){f.in.guard=true;f.in.body=Math.random()<.3;f.gT=rnd(.3,.8)}}
  if(f.plan.length&&d>1.12)mv=1;f.in.x=mv*s;f.in.y=(f.cir||0)*(mv&&f.plan.length?.2:.7)}
 // ---- 훈련 ----
 trainStep(dt){const t=this.train;t.left-=dt;if(t.kind==='combo'){t.idle+=dt;if(t.idle>1.5&&t.pos>0){t.pos=0;this.emit('train')}this.c.hp=100;this.c.st=100}if(t.kind==='dodge'){this.a.hp=Math.max(this.a.hp,40)}if(t.kind==='power')this.c.hp=100;this.a.st=Math.max(this.a.st,t.kind==='power'?60:35);if(t.left<=0){this.phase='over';this.pt=0;this.emit('trainEnd',t)}}
 trainHit(f,p){const t=this.train,k=f.curK;if(f.side)return;t.hits=(t.hits||0)+1;if(t.kind==='combo'){t.idle=0;if(t.seq[t.pos]===k){t.pos++;if(t.pos>=t.seq.length){t.n++;t.pos=0;t.seq=this.newCombo(t.n);Snd.ui('ok')}}else{t.pos=t.seq[0]===k?1:0}this.emit('train')}if(t.kind==='power'){t.n+=Math.round(p.dmg*(1+f.b.pow/99)*(f.sup?2:1));this.emit('train')}}
 newCombo(n){const B=['jab','cross','hook','upper','bjab','bhook'],l=Math.min(5,2+(n/2|0));const r=['jab'];while(r.length<l)r.push(pick(B));return r}
 trainAi(f,dt){const t=this.train,d=this.dist(),s=f.side?-1:1;f.in.x=0;f.in.y=0;f.noDef=true;if(t.kind==='dodge'){f.st=100;f.in.x=d>1.02?s:0;f.think-=dt;if(f.think<=0&&!f.busy&&d<1.35){f.think=rnd(.65,1.25)*cl(1.15-t.n*.02,.55,1.2);f.buf={k:pick(['cross','hook','cross','hook','big','jab']),t:.3};this.emit('warn')}}else if(d>1.5)f.in.x=s*.6}
 // ---- 라운드 끝 ----
 endRound(){this.phase='rest';this.pt=0;Snd.bell(3);for(const f of this.fs){f.in.x=f.in.y=0;f.in.guard=false;if(['idle','guard','atk'].includes(f.state)){f.reset();f.shown=f.hp}}
  const a=this.a,c=this.c,q=a.rs.dmg-c.rs.dmg;for(let j=0;j<3;j++){const m=q+rnd(-5,5);let sa=10,sc=10;if(m>1.5)sc=9;else if(m<-1.5)sa=9;sa-=a.rDowns;sc-=c.rDowns;a.score[j]+=Math.max(6,sa);c.score[j]+=Math.max(6,sc)}
  for(const f of this.fs){f.rounds.push(f.rs);for(const k in f.rs)if(Array.isArray(f.rs[k])){f.stat[k][0]+=f.rs[k][0];f.stat[k][1]+=f.rs[k][1]}else f.stat[k]+=f.rs[k]}
  if(this.round>=this.rounds){let w=0;for(let j=0;j<3;j++)w+=Math.sign(a.score[j]-c.score[j]);this.how='판정';this.closed=true;return this.finish(w>0?a:w<0?c:null,'판정')}
  this.emit('rest',this.round)}
 nextRound(care){this.round++;for(const f of this.fs){const k=f.side?this.o.careB||pick(['hp','st','mix']):care||'mix';f.hp=Math.min(100,f.hp+(k==='hp'?27:k==='mix'?17:9));f.stMax=Math.min(100,f.stMax+(k==='st'?22:k==='mix'?13:7));f.st=f.stMax;f.rDowns=0;f.rs=zero()}this.place();this.phase='ready';this.pt=0}
 finish(w,how){this.how=how;this.winF=w;this.phase='over';this.pt=0;if(!this.closed){this.closed=true;for(const f of this.fs){f.rounds.push(f.rs);for(const k in f.rs)if(Array.isArray(f.rs[k])){f.stat[k][0]+=f.rs[k][0];f.stat[k][1]+=f.rs[k][1]}else f.stat[k]+=f.rs[k]}}Snd.bell(how==='판정'?1:4);Snd.cheer(1);this.ex=1;for(const f of this.fs)if(f!==this.fallen||how==='판정'){f.reset();f.shown=f.hp;f.state='out';f.set(f===w?'m9':'a2')}if(w)w.sq.v=5;if(how!=='판정'&&this.fallen){this.fallen.state='down';this.fallen.set('h10')}this.emit('over',w,how)}
}
// 다시 보기에 쓸 마지막 타격 위치를 기억한다
{const f=R.impact;R.impact=(...a)=>{R._last=a;f(...a)}}
