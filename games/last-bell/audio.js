// 라스트 벨 - 소리. 모두 WebAudio 로 그 자리에서 만든다. 파일 없음.
'use strict';
const Snd=(()=>{
let ac=null,bus={},out=null,noise=null,rev=null,shaper=null,muted=false,want=null,cur=null,timer=0,level=0,crowdG=null,crowdF=null,heartOn=false,heartT=0,voiceTok=0,lastStep=0;
const vol={master:.8,sfx:.9,crowd:.6,music:.5,voice:.9},rnd=(a,b)=>a+Math.random()*(b-a),lim=(x,a,b)=>x<a||x!==x?a:x>b?b:x;
const safe=f=>(...a)=>{try{return f(...a)}catch(e){}};          // 소리 문제로 게임이 멈추면 안 된다
const live=f=>safe((...a)=>{if(ac&&!muted&&ac.state!=='closed')return f(...a)});
const G=(v,to)=>{const g=ac.createGain();g.gain.value=v;if(to)g.connect(to);return g};
const F=(type,f,q,to)=>{const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;if(to)b.connect(to);return b};
// 음량 곡선: 빠르게 올라가 자연스럽게 사라짐
const env=(t,a,peak,d,to)=>{const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(Math.max(peak,.0002),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(to);return g};
const osc=(type,f,t,dur,to,det=0)=>{const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.detune.value=det;o.connect(to);o.start(t);o.stop(t+dur+.03);return o};
const nz=(t,dur,to,rate=1)=>{const s=ac.createBufferSource();s.buffer=noise;s.loop=true;s.playbackRate.value=rate;s.connect(to);s.start(t,Math.random()*1.5);s.stop(t+dur+.03);return s};
const drop=(f0,f1,d,t,peak,dur,to,type='sine')=>{const o=osc(type,f0,t,dur+.02,env(t,.002,peak,dur,to));o.frequency.exponentialRampToValueAtTime(f1,t+d);return o};
const burst=(type,f,q,t,a,peak,d,to,rate)=>nz(t,a+d,F(type,f,q,env(t,a,peak,d,to)),rate);
function build(){
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C({latencyHint:'interactive'});const sr=ac.sampleRate;
  out=G(0,null);const cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;cp.attack.value=.003;cp.release.value=.18;out.connect(cp);cp.connect(ac.destination);
  for(const k of['sfx','crowd','music','voice'])bus[k]=G(vol[k],out);
  noise=ac.createBuffer(1,sr*2,sr);{const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  // 넓은 경기장 울림
  const n=sr*1.3|0,ir=ac.createBuffer(2,n,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<n;i++){l+=((Math.random()*2-1)-l)*.35;d[i]=l*Math.pow(1-i/n,3.2)}}
  const cv=ac.createConvolver();cv.buffer=ir;rev=G(.5,cv);cv.connect(out);
  shaper=ac.createWaveShaper();const w=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;w[i]=Math.tanh(x*2.6)/.99}shaper.curve=w;shaper.connect(bus.sfx);const send=G(.35,rev);bus.sfx.connect(send);
  murmur(sr);setGain(.05)}
// 관중 웅성거림: 사람 목소리 비슷한 음절을 여러 겹 섞어 구운 반복 소리
function murmur(sr){const L=4,r=16000,n=L*r,b=ac.createBuffer(2,n,r);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let v=0;v<14;v++){const f0=rnd(95,230);let ph=Math.random(),p=0,y1=0,y2=0,i=Math.random()*n|0,left=n;while(left>0){const ln=Math.min(left,rnd(.1,.34)*r|0),gap=Math.min(left-ln,Math.random()<.25?rnd(.15,.6)*r|0:rnd(.01,.06)*r|0),ff=rnd(380,1050),k=2*Math.PI*ff/r,q=.965,a1=2*q*Math.cos(k),a2=-q*q,f=f0*rnd(.85,1.25),amp=rnd(.35,1);for(let j=0;j<ln;j++){ph+=f/r;if(ph>1)ph-=1;const x=(ph*2-1)*.5+(Math.random()-.5)*.7,y=x*(1-q)*1.6+a1*y1+a2*y2;y2=y1;y1=y;d[(i+j)%n]+=y*amp*Math.sin(Math.PI*j/ln)*.19}y1=y2=0;i=(i+ln+gap)%n;left-=ln+gap+1}}}
  crowdG=G(0,bus.crowd);crowdF=F('lowpass',900,.3,crowdG);const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.connect(crowdF);s.start();
  const s2=ac.createBufferSource();s2.buffer=b;s2.loop=true;s2.playbackRate.value=.83;const g2=G(.7,crowdF);s2.connect(g2);s2.start(0,2.1);
  const h=ac.createBufferSource();h.buffer=noise;h.loop=true;h.playbackRate.value=.7;h.connect(F('bandpass',620,.5,G(.12,crowdF)));h.start();
  // 물결치듯 커졌다 작아짐
  for(const[f,a]of[[.13,.16],[.31,.1]]){const o=ac.createOscillator(),g=G(a,g2.gain);o.frequency.value=f;o.connect(g);o.start()}}
function setGain(tc=.08){if(!ac)return;const t=ac.currentTime;out.gain.setTargetAtTime(muted?0:lim(vol.master,0,1),t,tc);for(const k in bus)bus[k].gain.setTargetAtTime(lim(vol[k],0,1),t,tc)}
function setCrowd(){if(!crowdG)return;const t=ac.currentTime;crowdG.gain.setTargetAtTime(level<=0?0:.12+level*.95,t,.6);crowdF.frequency.setTargetAtTime(700+level*2600,t,.7)}
// 여러 사람의 함성: 톱니파 무리 + 입 모양 필터 + 숨소리
function roar(t,dur,peak,f0,f1,form,n){peak*=2.3;const g=G(0,bus.crowd);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(peak,t+dur*.16);g.gain.setValueAtTime(peak,t+dur*.35);g.gain.exponentialRampToValueAtTime(.0001,t+dur);g.connect(rev);
  const b1=F('bandpass',form[0],2.2,g),b2=F('bandpass',form[1],3,G(.7,g));b1.frequency.linearRampToValueAtTime(form[0]*.85,t+dur);
  for(let i=0;i<n;i++){const f=rnd(.72,1.5),d=rnd(0,dur*.16),o=ac.createOscillator(),v=G(.26/Math.sqrt(n)*2,null);o.type='sawtooth';o.frequency.setValueAtTime(f0*f,t+d);o.frequency.linearRampToValueAtTime(f1*f*rnd(.95,1.08),t+dur*.3+d);o.frequency.linearRampToValueAtTime(f0*f*.8,t+dur);o.connect(v);v.connect(b1);v.connect(b2);o.start(t+d);o.stop(t+dur)}
  nz(t,dur,F('bandpass',form[0]*1.4,.6,G(.85,g)));nz(t,dur,F('highpass',2600,.4,G(.13,g)));return g}
function bellHit(t){const g=G(.5,bus.sfx);for(const[r,a,d]of[[1,.5,2.6],[2.01,.34,1.8],[2.74,.3,1.3],[4.1,.2,.8],[5.43,.16,.5],[7.2,.1,.25]])osc('sine',742*r,t,d,env(t,.001,a,d,g),rnd(-4,4));burst('highpass',3500,.6,t,.001,.35,.03,g)}
// ---------- 음성 ----------
const NUM=['','원','투','쓰리','포','파이브','식스','세븐','에잇','나인','텐'];
const koVoice=()=>{const s=window.speechSynthesis;if(!s||!window.SpeechSynthesisUtterance)return null;return s.getVoices().find(v=>/^ko/i.test(v.lang))||null};
function speak(txt,rate,pitch){const v=koVoice();if(!v||muted||!ac)return false;const s=window.speechSynthesis,tok=++voiceTok,go=()=>{if(tok!==voiceTok)return;try{const u=new SpeechSynthesisUtterance(txt);u.voice=v;u.lang=v.lang;u.rate=rate;u.pitch=pitch;u.volume=lim(vol.voice*vol.master,0,1);s.speak(u)}catch(e){}};
  // 앞말이 남아 있으면 지우고 새 말만 한다
  if(s.speaking||s.pending){s.cancel();setTimeout(go,40)}else go();return true}
// ---------- 음악 ----------
const mf=n=>440*Math.pow(2,(n-69)/12);
const I={
 kick(t,o,v){drop(125,44,.09,t,.95*v,.26,o);burst('highpass',1800,.5,t,.001,.16*v,.012,o)},
 snare(t,o,v){burst('bandpass',1900,.6,t,.001,.62*v,.15,o);drop(230,150,.05,t,.4*v,.1,o,'triangle')},
 clap(t,o,v){for(let i=0;i<3;i++)burst('bandpass',1300,1.1,t+i*.011,.001,.42*v,i<2?.012:.13,o)},
 hat(t,o,v,op){burst('highpass',7600,.7,t,.001,.2*v,op?.2:.035,o)},
 tom(t,o,v,f){drop(f,f*.55,.16,t,.6*v,.28,o)},
 crash(t,o,v){burst('highpass',4200,.4,t,.002,.3*v,1.3,o)},
 bass(t,o,n,d,v){const g=env(t,.006,.42*v,d*1.05,o),f=F('lowpass',260,5,g);f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(190,t+Math.min(d,.22));osc('sawtooth',mf(n),t,d,f);osc('square',mf(n),t,d,G(.35,f),6);osc('sine',mf(n),t,d,G(.8,g))},
 brass(t,o,n,d,v){const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.17*v,t+.035);g.gain.linearRampToValueAtTime(.12*v,t+d*.6);g.gain.linearRampToValueAtTime(.0001,t+d+.07);g.connect(o);const f=F('lowpass',500,1.4,g);f.frequency.setValueAtTime(420,t);f.frequency.linearRampToValueAtTime(1500+1300*v,t+.06);f.frequency.linearRampToValueAtTime(900,t+d);
  for(const c of[-9,8]){const s=osc('sawtooth',mf(n)*.985,t,d+.08,f,c);s.frequency.linearRampToValueAtTime(mf(n),t+.035);if(d>.45){const l=ac.createOscillator(),a=G(0,s.detune);l.frequency.value=5.3;a.gain.setValueAtTime(0,t+.2);a.gain.linearRampToValueAtTime(11,t+.45);l.connect(a);l.start(t);l.stop(t+d+.1)}}},
 pluck(t,o,n,d,v){const f=F('lowpass',2600,4,env(t,.003,.2*v,d,o));f.frequency.setValueAtTime(3200,t);f.frequency.exponentialRampToValueAtTime(500,t+d);osc('square',mf(n),t,d,f);osc('sawtooth',mf(n),t,d,f,7)},
 pad(t,o,n,d,v){const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.05*v,t+d*.3);g.gain.linearRampToValueAtTime(.0001,t+d*1.08);g.connect(o);const f=F('lowpass',850,.6,g);osc('sawtooth',mf(n),t,d*1.08,f,-6);osc('triangle',mf(n+12),t,d*1.08,f,5)}
};
// 16칸 = 한 마디. 드럼 글자: x 세게, o 약하게. 멜로디: [칸, 음, 길이(칸)]
const TR={
 menu:{bpm:88,vol:.85,form:'AABBCB',swing:.08,sec:{
  A:{ch:[[45,'57 60 64'],[41,'57 60 65'],[38,'57 62 65'],[40,'56 59 64']],k:'x.....o.x.o.....',s:'....x.......x..o',h:'o.x.o.x.o.x.o.x.',b:[[0,0,3],[6,0,2],[8,12,2],[10,0,3],[14,7,2]],m:[[[0,69,6],[8,72,4],[12,71,4]],[[0,69,10],[12,65,4]],[[0,65,6],[8,69,4],[12,67,4]],[[0,68,12]]],inst:'brass',pad:1},
  B:{ch:[[45,'60 64 69'],[43,'59 62 67'],[41,'60 65 69'],[40,'59 64 68']],k:'x..x..o.x.x...o.',s:'....x.......x...',h:'x.xox.xox.xox.xo',b:[[0,0,2],[3,0,2],[6,12,1],[8,0,2],[10,7,2],[13,10,2]],m:[[[0,76,3],[3,74,3],[6,72,6],[12,69,4]],[[0,74,3],[3,72,3],[6,71,8]],[[0,72,3],[3,71,3],[6,69,6],[12,72,4]],[[0,71,6],[6,74,4],[10,76,6]]],inst:'brass',pad:1,stab:[[14,2]]},
  C:{ch:[[38,'57 60 65'],[45,'57 60 64'],[41,'57 60 65'],[40,'56 62 64']],k:'x.......o.......',s:'............o...',h:'....o.......o...',b:[[0,0,10],[12,7,4]],m:[[[2,81,2],[4,77,2],[6,74,2],[10,77,2],[12,74,2]],[[2,76,2],[4,72,2],[6,69,2],[10,72,2],[12,76,2]],[[2,77,2],[4,72,2],[6,69,2],[10,72,2],[12,77,2]],[[2,76,2],[4,74,2],[6,71,2],[10,68,2],[12,71,2],[14,74,2]]],inst:'pluck',pad:1}}},
 fight:{bpm:132,vol:.7,form:'AABACCBD',swing:0,sec:{
  A:{ch:[[40,'59 64 67'],[40,'59 64 67'],[36,'60 64 67'],[38,'57 62 66']],k:'x...x...x...x.o.',s:'....x.......x...',h:'o.x.o.x.o.x.o.xo',b:[[0,0,1],[2,0,1],[4,12,1],[6,0,1],[8,0,1],[10,10,1],[12,7,1],[14,12,1]],m:[[],[],[],[]],inst:'brass',stab:[[0,2],[3,1],[6,2],[11,2]]},
  B:{ch:[[45,'60 64 69'],[43,'59 62 67'],[36,'60 64 67'],[47,'59 63 66']],k:'x..x..x.x..x..x.',s:'....x.......x..o',h:'x.x.x.x.x.x.x.x.',b:[[0,0,2],[3,0,2],[6,0,2],[8,12,2],[11,0,2],[14,7,2]],m:[[[0,76,4],[6,72,2],[8,69,6]],[[0,74,4],[6,71,2],[8,67,6]],[[0,72,3],[3,74,3],[6,76,6],[12,79,4]],[[0,78,8],[8,75,6]]],inst:'brass'},
  C:{ch:[[40,'64 67 71'],[43,'62 67 71'],[45,'60 64 69'],[47,'59 63 66']],k:'x...x...x...x...',s:'....x.......x...',h:'..x...x...x...x.',b:[[0,0,1],[1,0,1],[2,12,1],[4,0,1],[6,0,1],[8,0,1],[9,0,1],[10,12,1],[12,10,1],[14,7,1]],m:[[[0,76,2],[3,79,2],[6,83,2],[8,79,2],[11,76,2],[14,74,2]],[[0,74,2],[3,79,2],[6,83,2],[8,79,2],[11,74,2]],[[0,72,2],[3,76,2],[6,81,2],[8,76,2],[11,72,2],[14,69,2]],[[0,71,2],[3,75,2],[6,78,2],[8,81,2],[11,78,2],[14,75,2]]],inst:'pluck',stab:[[0,2],[8,1]]},
  D:{ch:[[40,'59 64 67'],[40,'59 64 67'],[40,'60 64 69'],[40,'59 63 66']],k:'x.......x.......',s:'................',h:'x.o.x.o.x.o.x.o.',tom:'..x..x....x..x.x',b:[[0,0,2],[8,0,2],[14,10,2]],m:[[[0,64,10]],[[0,67,10]],[[0,69,10]],[[0,71,14]]],inst:'brass'}}},
 gym:{bpm:102,vol:.75,form:'ABACDB',swing:.16,sec:{
  A:{ch:[[38,'60 65 69'],[43,'59 65 69'],[38,'60 65 69'],[36,'59 64 67']],k:'x..o..x...x.....',s:'....x..o.o..x...',h:'x.xox.xox.xox.xx',b:[[0,0,2],[3,0,1],[6,12,1],[7,10,1],[10,0,1],[12,3,1],[14,5,1]],m:[[],[],[],[]],inst:'pluck',stab:[[3,1],[6,1],[10,1],[15,1]],clav:1},
  B:{ch:[[38,'60 65 69'],[43,'59 65 69'],[46,'62 65 69'],[45,'61 64 67']],k:'x..o..x.x.x.....',s:'....x..o.o..x..o',h:'x.xox.xox.xox.xx',b:[[0,0,2],[3,0,1],[6,12,1],[8,0,1],[11,7,2],[14,10,1]],m:[[[0,74,2],[3,77,2],[6,74,1],[8,72,2],[11,69,4]],[[0,71,2],[3,74,2],[6,77,5]],[[0,74,2],[3,72,2],[6,70,1],[8,69,2],[11,65,4]],[[0,69,2],[3,73,2],[6,76,2],[8,79,6]]],inst:'brass',clav:1},
  C:{ch:[[43,'58 62 65'],[38,'57 60 65'],[43,'58 62 65'],[45,'57 61 67']],k:'x.....x.x.....o.',s:'....x.......x...',h:'x.o.x.o.x.o.x.o.',b:[[0,0,3],[4,7,1],[6,10,1],[8,12,3],[12,10,1],[14,7,1]],m:[[[2,82,1],[4,79,1],[6,77,1],[10,74,2]],[[2,81,1],[4,77,1],[6,74,1],[10,72,2]],[[2,82,1],[4,79,1],[6,77,1],[10,79,2]],[[0,81,1],[3,79,1],[6,76,1],[9,73,1],[12,69,3]]],inst:'pluck',pad:1},
  D:{ch:[[38,'60 65 69'],[38,'60 65 69'],[38,'60 65 69'],[38,'60 65 69']],k:'x...x...x...x...',s:'................',h:'..x...x...x...x.',clap:'....x.......x.x.',tom:'..........x..x..',b:[[0,0,1],[6,0,1],[7,3,1],[8,5,1],[14,12,1]],m:[[],[],[],[]],inst:'pluck'}}}
};
function startTrack(name){stopTrack();if(!ac||!TR[name])return;const g=G(0,bus.music);g.connect(G(.1,rev));g.gain.setTargetAtTime(TR[name].vol,ac.currentTime+.05,.35);cur={name,T:TR[name],g,next:ac.currentTime+.12,bar:0,step:0}}
function stopTrack(){if(!cur)return;const c=cur;cur=null;c.g.gain.cancelScheduledValues(ac.currentTime);c.g.gain.setTargetAtTime(0,ac.currentTime,.28);setTimeout(()=>{try{c.g.disconnect()}catch(e){}},2200)}
function step(c){const T=c.T,s16=60/T.bpm/4,sx=T.sec[T.form[(c.bar>>2)%T.form.length]],b4=c.bar&3,st=c.step,t=c.next+(st&1?T.swing*s16:0),[root,cs]=sx.ch[b4],chord=cs.split(' ').map(Number),hit=(p,f)=>{const x=p&&p[st];if(x==='x')f(1);else if(x==='o')f(.45)},rep=c.bar/(4*T.form.length)|0,fill=b4===3&&st>=12,o=c.g,hv=rnd(.88,1.06);
  if(st===0&&b4===0&&c.bar)I.crash(t,o,.5);
  hit(sx.k,v=>I.kick(t,o,v));if(fill&&(c.bar>>2)%2){if(st<15)I.tom(t,o,.7,[210,170,135][st-12]||120);I.snare(t,o,.3+.12*(st-12))}else hit(sx.s,v=>I.snare(t,o,v*.8*hv));
  hit(sx.h,v=>I.hat(t,o,v*hv,st===14&&b4%2));hit(sx.tom,v=>I.tom(t,o,v*.7,st%3?120:92));hit(sx.clap,v=>I.clap(t,o,v*.8));
  for(const[a,n,d]of sx.b)if(a===st)I.bass(t,o,(root<36?root+12:root)-(root>=43?12:0)+n,d*s16*.95,.85*hv);
  // 되풀이할 때마다 멜로디를 조금 바꿔 단조로움을 줄인다
  for(const[a,n,d]of sx.m[b4]||[])if(a===st){const up=rep%2&&sx.inst==='pluck'?-12:0;I[sx.inst](t,o,n+up,d*s16*.92,.9);if(sx.inst==='brass'){I.brass(t,o,n-12,d*s16*.92,.55);if(rep%2)I.brass(t,o,chord[1]+(chord[1]+12<n?12:0),d*s16*.9,.4)}}
  for(const[a,d]of sx.stab||[])if(a===st&&!(rep%2&&Math.random()<.2))for(const n of chord)I.brass(t,o,n,d*s16*.8,.55);
  if(sx.clav&&(st%4===2||(st%4===3&&Math.random()<.45)))I.pluck(t,o,chord[(st>>1)%3]+(Math.random()<.2?12:0),.09,.55);
  if(sx.pad&&st===0)for(const n of chord)I.pad(t,o,n,16*s16,1);
  if(++c.step>15){c.step=0;c.bar++}c.next+=s16}
function tick(){if(!ac||ac.state!=='running')return;const now=ac.currentTime;
  if(cur){if(cur.next<now-.02)cur.next=now+.04;while(cur&&cur.next<now+.24)step(cur)}
  if(heartOn&&!muted){if(heartT<now)heartT=now+.03;while(heartT<now+.2){for(const[d,v]of[[0,1],[.17,.7]]){drop(74,38,.1,heartT+d,.85*v,.2,bus.sfx);burst('lowpass',170,.7,heartT+d,.004,.4*v,.09,bus.sfx)}heartT+=.72}}}
const api={vol,
 init:safe(()=>{if(!ac){build();if(!ac)return;setCrowd();if(want)startTrack(want);timer=setInterval(safe(tick),50);if(window.speechSynthesis)window.speechSynthesis.getVoices()}if(ac.state==='suspended'){const p=ac.resume();if(p&&p.catch)p.catch(()=>{})}}),
 setVol:safe((k,v)=>{if(!(k in vol))return;vol[k]=lim(+v,0,1);setGain()}),
 hit:live((p=.5,kind='head')=>{p=lim(+p,0,1);const t=ac.currentTime+.002,r=rnd(.88,1.14),v=.4+p*.75,dst=G(v,shaper),w=G(.12+p*.35,rev);dst.connect(w);
  if(kind==='block'){drop(150*r,70,.05,t,.4,.09,dst);burst('bandpass',520*r,1,t,.002,.75,.06,dst);burst('bandpass',1500*r,.8,t+.004,.002,.28,.035,dst);burst('highpass',3200,.5,t+.012,.008,.07,.07,dst);return}
  const bd=kind==='body',L=bd?.24+p*.12:.15+p*.13;
  drop((bd?120:172)*r,bd?37:46,bd?.1:.075,t,1,L,dst);drop((bd?205:330)*r,bd?80:120,.035,t,.5,.06,dst,'triangle');      // 배를 치는 저역 + 뼈대
  burst('bandpass',(bd?560:1050)*r,.9,t,.001,bd?.75:.85,.05+p*.035,dst);                                                       // 살과 글러브
  burst('highpass',(bd?2100:2900)*r,.6,t,.001,(bd?.16:.38)*(.5+p*.7),.018+p*.016,dst);                                         // 가죽 짝 소리
  burst('bandpass',rnd(2200,3400),1.4,t+.018,.012,.07+p*.05,.08,dst,.8);                                                       // 가죽이 쓸림
  if(p>.62){drop(66*r,28,.2,t+.006,.75*p,.4,dst);burst('lowpass',420,.7,t+.01,.004,.5*p,.2,dst)}
  if(bd&&p>.4)burst('bandpass',rnd(700,900),2.4,t+.06,.03,.16*p,.16,bus.sfx)}),
 whoosh:live((p=.5)=>{p=lim(+p,0,1);const t=ac.currentTime,d=.13+p*.07,f=F('bandpass',500,1.3,env(t,d*.45,.16+p*.2,d*.6,bus.sfx)),c=rnd(.85,1.2);f.frequency.setValueAtTime(420*c,t);f.frequency.exponentialRampToValueAtTime((1500+p*900)*c,t+d*.5);f.frequency.exponentialRampToValueAtTime(380*c,t+d*1.1);nz(t,d*1.15,f)}),
 step:live(()=>{const t=ac.currentTime;if(t-lastStep<.05)return;lastStep=t;const r=rnd(.85,1.2);drop(95*r,52,.04,t,.16,.07,bus.sfx);burst('lowpass',700*r,.6,t,.003,.12,.045,bus.sfx);if(Math.random()<.3)burst('bandpass',rnd(2300,3200),7,t+.02,.012,.035,.05,bus.sfx)}),
 bell:live((n=1)=>{const t=ac.currentTime+.01;n=lim(n|0,1,10);for(let i=0;i<n;i++)bellHit(t+i*.34)}),
 crowd:safe(l=>{l=lim(+l,0,1);if(Math.abs(l-level)<.004&&l!==0)return;if(l===level)return;level=l;if(ac)setCrowd()}),
 cheer:live((p=.6)=>{p=lim(+p,0,1);const t=ac.currentTime+.01,d=1.4+p*2.2;roar(t,d,.22+p*.5,200,290,[820,1350],8+(p*8|0));const g=G(.2+p*.3,bus.crowd);for(let i=0,n=20+p*50|0;i<n;i++){const u=t+Math.random()*d*.9;burst('bandpass',rnd(900,2100),1.6,u,.001,rnd(.08,.3)*(1-(u-t)/d*.6),.02,g)}
  if(p>.45)for(let i=0;i<1+(p*2|0);i++){const u=t+rnd(.2,d*.6),f=rnd(1900,2500),o=osc('sine',f,u,.5,env(u,.04,.045,.42,bus.crowd));o.frequency.linearRampToValueAtTime(f*1.35,u+.18);o.frequency.linearRampToValueAtTime(f*.9,u+.45)}}),
 gasp:live(()=>roar(ac.currentTime+.01,1.15,.42,235,175,[480,860],12)),
 count:safe(n=>{n=lim(n|0,1,10);if(speak(NUM[n],1.12,.72)||!ac||muted)return;const t=ac.currentTime+.01;osc('square',n===10?440:660,t,.2,F('lowpass',1800,.7,env(t,.005,.2,n===10?.5:.17,bus.voice)));drop(180,90,.05,t,.4,.1,bus.voice)}),
 say:safe(x=>{if(x)speak(String(x),1.0,.85)}),
 ui:live(k=>{const t=ac.currentTime+.003,o=bus.sfx;if(k==='ok'){drop(150,60,.06,t,.4,.12,o);burst('bandpass',1500,1,t,.001,.25,.04,o);osc('triangle',523,t+.01,.16,env(t+.01,.004,.15,.14,o));osc('triangle',784,t+.07,.22,env(t+.07,.004,.15,.2,o))}else if(k==='back'){osc('triangle',440,t,.1,env(t,.004,.15,.09,o));osc('triangle',294,t+.06,.16,env(t+.06,.004,.14,.14,o))}else{osc('triangle',620,t,.05,env(t,.002,.12,.045,o));burst('bandpass',2400,2,t,.001,.08,.015,o)}}),
 fall:live(()=>{const t=ac.currentTime+.003,o=G(.95,shaper);o.connect(G(.4,rev));for(const[d,v]of[[0,1],[.13,.55],[.24,.3]]){drop(rnd(88,104),30,.13,t+d,v,.36,o);burst('lowpass',360,.7,t+d,.003,.75*v,.15,o);burst('bandpass',rnd(900,1300),.8,t+d,.002,.2*v,.05,o)}burst('bandpass',210,3,t+.05,.03,.35,.5,o)}),
 slip:live(()=>{const t=ac.currentTime,f=F('bandpass',900,2,env(t,.05,.5,.15,bus.sfx));f.frequency.setValueAtTime(800,t);f.frequency.exponentialRampToValueAtTime(3000,t+.17);nz(t,.21,f);burst('bandpass',rnd(2600,3300),9,t+.02,.02,.06,.07,bus.sfx)}),
 parry:live(()=>{const t=ac.currentTime+.002,r=rnd(.94,1.07);burst('bandpass',1700*r,1.2,t,.001,.65,.035,shaper);drop(260*r,120,.04,t,.45,.07,shaper);for(const[f,a]of[[1244,.09],[1865,.06],[2489,.03]])osc('sine',f*r,t,.32,env(t,.002,a,.3,bus.sfx))}),
 heart:safe(on=>{on=!!on;if(on===heartOn)return;heartOn=on;if(ac&&on)heartT=ac.currentTime+.05}),
 music:safe(name=>{name=name||null;if(name&&!TR[name])return;if(name===want&&(!ac||(cur?cur.name:null)===name))return;want=name;if(!ac)return;if(name)startTrack(name);else stopTrack()}),
 mute:safe(b=>{muted=!!b;setGain(.03);if(muted){voiceTok++;if(window.speechSynthesis)window.speechSynthesis.cancel()}})
};
return api})();
