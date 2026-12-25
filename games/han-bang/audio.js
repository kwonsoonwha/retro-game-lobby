// 한 방 - 소리. 모두 즉석에서 만들어 낸다(녹음 파일 없음)
'use strict';
const Snd=(()=>{
let ac=null,out,sfx,crowdG,musicG,duck,verb,noise,brown,cN,cF,ex=0,mode=null,nextT=0,stepN=0,last={};
const vol={sfx:.9,crowd:.6,music:.5,voice:.8},now=()=>ac.currentTime,r=(a,b)=>a+Math.random()*(b-a);
function init(){if(ac){if(ac.state==='suspended')ac.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();
  // 타격음은 압축하지 않고 마지막에 깨지지 않게만 막는다
  const lim=ac.createDynamicsCompressor();lim.threshold.value=-3;lim.ratio.value=18;lim.attack.value=.001;lim.release.value=.09;lim.knee.value=2;lim.connect(ac.destination);out=ac.createGain();out.gain.value=.95;out.connect(lim);
  sfx=ac.createGain();sfx.connect(out);duck=ac.createGain();duck.connect(out);crowdG=ac.createGain();crowdG.connect(duck);musicG=ac.createGain();musicG.connect(duck);
  const n=ac.sampleRate*2;noise=ac.createBuffer(1,n,ac.sampleRate);brown=ac.createBuffer(1,n,ac.sampleRate);const a=noise.getChannelData(0),b=brown.getChannelData(0);let l=0;for(let i=0;i<n;i++){a[i]=Math.random()*2-1;l=(l+.02*a[i])/1.02;b[i]=l*3.4}for(let i=0;i<2000;i++){const k=i/2000;b[i]=b[i]*k+b[n-2000+i]*(1-k)}
  verb=ac.createConvolver();const m=ac.sampleRate*1.5|0,ir=ac.createBuffer(2,m,ac.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<m;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/m,3.2)}verb.buffer=ir;const vg=ac.createGain();vg.gain.value=.5;verb.connect(vg);vg.connect(out);
  // 관중 웅성거림
  cN=ac.createBufferSource();cN.buffer=brown;cN.loop=true;cN.loopEnd=1.95;cF=ac.createBiquadFilter();cF.type='bandpass';cF.frequency.value=520;cF.Q.value=.45;const cg=ac.createGain();cg.gain.value=0;cN.connect(cF);cF.connect(cg);cg.connect(crowdG);cN.start();cN.g=cg;
  const h=ac.createBufferSource();h.buffer=noise;h.loop=true;h.playbackRate.value=.7;const hf=ac.createBiquadFilter();hf.type='bandpass';hf.frequency.value=1500;hf.Q.value=.8;const hg=ac.createGain();hg.gain.value=0;h.connect(hf);hf.connect(hg);hg.connect(crowdG);h.start();cN.h=hg;
  apply();setInterval(seq,60)}
function apply(){if(!ac)return;sfx.gain.value=vol.sfx*1.25;crowdG.gain.value=vol.crowd;musicG.gain.value=vol.music*.55}
function env(g,t,a,p,d){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
function tone(o){const t=o.t||now(),x=ac.createOscillator(),g=ac.createGain();x.type=o.w||'sine';x.frequency.setValueAtTime(o.f,t);if(o.f2)x.frequency.exponentialRampToValueAtTime(o.f2,t+(o.fd||o.d));env(g,t,o.a||.002,o.v,o.d);let q=x;if(o.lp){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;q.connect(f);q=f}q.connect(g);g.connect(o.to||sfx);if(o.rv){const s=ac.createGain();s.gain.value=o.rv;g.connect(s);s.connect(verb)}x.start(t);x.stop(t+(o.a||.002)+o.d+.03)}
function nz(o){const t=o.t||now(),x=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();x.buffer=o.b||noise;x.loop=true;x.playbackRate.value=o.r||1;f.type=o.ty||'bandpass';f.frequency.setValueAtTime(o.f,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+o.d);f.Q.value=o.q||.8;env(g,t,o.a||.001,o.v,o.d);x.connect(f);f.connect(g);g.connect(o.to||sfx);if(o.rv){const s=ac.createGain();s.gain.value=o.rv;g.connect(s);s.connect(verb)}x.start(t,Math.random()*1.5);x.stop(t+(o.a||.001)+o.d+.03)}
function dip(k,d){const t=now(),g=duck.gain;g.cancelScheduledValues(t);g.setValueAtTime(k,t);g.linearRampToValueAtTime(k,t+d*.4);g.linearRampToValueAtTime(1,t+d)}
const ok=f=>(...a)=>{if(ac&&ac.state==='running')f(...a)};
const hit=ok((p,kind,crit)=>{const t=now(),j=r(.93,1.07);if(kind==='block'){nz({f:900*j,q:.7,v:.55+p*.3,d:.05});tone({f:190*j,f2:85,v:.6+p*.3,d:.11,w:'triangle'});nz({f:2600,v:.2,d:.03});return}
  dip(1-.35-.5*p,.22+p*.5);
  // 1 찰싹  2 가죽  3 묵직한 저음  4 울림
  nz({ty:'highpass',f:2400*j,v:.55+.6*p,d:.022+p*.012});nz({f:1250*j,f2:420,q:.9,v:1.0+.8*p,d:.06+p*.05});
  if(kind==='body'){nz({b:brown,ty:'lowpass',f:700,v:1.5+p,d:.13});tone({f:125*j,f2:38,v:1.1+.7*p,d:.2+p*.12,fd:.12})}
  else{nz({f:620*j,f2:210,q:1.1,v:.9+.7*p,d:.09+p*.06});tone({f:(230-p*60)*j,f2:44,v:.85+.85*p,d:.13+p*.2,fd:.09});tone({f:420*j,f2:120,v:.4*p+.12,d:.05,w:'square',lp:900})}
  if(p>.4)tone({f:72,f2:31,v:.9*p,d:.34+p*.3,fd:.28});if(p>.55||crit)nz({f:900,f2:200,v:.55*p,d:.16,rv:1.1});
  if(crit){tone({f:58,f2:26,v:1.2,d:.85,fd:.7,rv:.5});nz({ty:'highpass',f:3200,v:.7,d:.05,rv:1.2,t:t+.004})}});
const whoosh=ok(p=>nz({f:420+p*250,f2:1500+p*500,q:1.5,v:.08+p*.2,a:.03,d:.1+p*.08}));
const slip=ok(()=>{nz({f:2400,f2:380,q:2,v:.3,a:.02,d:.28,rv:.4});tone({f:660,f2:1320,v:.08,d:.2,rv:.6})});
const step=ok(()=>{if(now()-(last.s||0)<.16)return;last.s=now();nz({b:brown,ty:'lowpass',f:260,v:.35,d:.06});if(Math.random()<.22)nz({f:2700,f2:3300,q:9,v:.05,a:.02,d:.07})});
const fall=ok(()=>{dip(.15,1.1);nz({b:brown,ty:'lowpass',f:320,v:2.4,d:.4});tone({f:85,f2:27,v:1.5,d:.6,fd:.4,rv:.5});nz({f:700,f2:200,v:.6,d:.16,rv:.6});nz({b:brown,ty:'lowpass',f:500,v:1,d:.2,t:now()+.2})});
const rope=ok(()=>{tone({f:150,f2:78,v:.4,d:.28,w:'triangle'});nz({f:500,f2:900,q:3,v:.25,a:.02,d:.2})});
const bell=ok(n=>{for(let i=0;i<n;i++){const t=now()+i*.3;for(const[f,v,d]of[[784,.34,1.7],[1571,.2,1.2],[2093,.16,.9],[3270,.1,.5],[4710,.06,.3]])tone({t,f:f*1.01,v,d,rv:.3});nz({t,ty:'highpass',f:4000,v:.25,d:.02})}});
const charge=ok(()=>{tone({f:60,f2:240,v:.5,a:.05,d:.36,w:'sawtooth',lp:700});nz({f:300,f2:3000,q:2,v:.35,a:.2,d:.2})});
const cheer=ok(p=>{if(now()-(last.c||0)<.35&&p<.9)return;last.c=now();const t=now()+.05;nz({t,f:900,f2:700,q:.6,v:.3*p+.1,a:.12,d:.8+p*1.6,to:crowdG,rv:.3});nz({t,f:1700,q:1.2,v:.17*p,a:.2,d:.7+p*1.3,to:crowdG});if(p>.8)for(let i=0;i<4;i++){const a=t+r(.1,1.2);tone({t:a,f:r(1700,2300),f2:r(2400,3000),v:.035,a:.06,d:.35,to:crowdG})}});
const gasp=ok(()=>nz({f:500,f2:1300,q:1.1,v:.5,a:.25,d:.35,to:crowdG}));
const heart=ok(()=>{if(now()-(last.h||0)<.85)return;last.h=now();for(const d of[0,.2])tone({t:now()+d,f:62,f2:36,v:d?.5:.75,d:.14})});
const ui=ok(k=>{if(k==='move'){nz({f:1900,q:3,v:.12,d:.025});tone({f:210,f2:150,v:.13,d:.04,w:'triangle'})}else if(k==='go'){nz({f:1100,v:.6,d:.05});tone({f:170,f2:60,v:.7,d:.16})}else if(k==='back'){tone({f:190,f2:110,v:.3,d:.09,w:'triangle'})}else if(k==='ok'){[523,784,1046].forEach((f,i)=>tone({t:now()+i*.06,f,v:.17,d:.22,w:'triangle',rv:.3}))}else if(k==='warn')tone({f:880,v:.12,d:.07,w:'square',lp:1800})});
let vs=[];try{const g=()=>{vs=speechSynthesis.getVoices()};g();speechSynthesis.onvoiceschanged=g}catch(e){}
function say(s,o={}){try{const l=I18N.lang,v=vs.find(v=>v.lang.replace('_','-')===I18N.VOICE[l])||vs.find(v=>v.lang.slice(0,2)===l);if(!v||vol.voice<.02)return;if(o.cut)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(I18N.tr(s));u.voice=v;u.lang=v.lang;u.volume=vol.voice;u.rate=o.rate||1.15;u.pitch=o.pitch||.75;speechSynthesis.speak(u)}catch(e){}}
const NUM=['','원','투','쓰리','포','파이브','식스','세븐','에잇','나인','텐'];
function count(n){say(I18N.lang==='ko'?NUM[n]+'!':n+'!',{cut:true,rate:1.3,pitch:.8});ok(()=>tone({f:140,f2:90,v:.35,d:.12,w:'triangle'}))()}
function crowd(v){ex=v;if(!ac)return;const t=now();cN.g.gain.setTargetAtTime(.22+v*.6,t,.25);cN.h.gain.setTargetAtTime(v*v*.12,t,.3);cF.frequency.setTargetAtTime(430+v*420,t,.3)}
function crowdOff(){if(!ac)return;const t=now();cN.g.gain.setTargetAtTime(.05,t,.4);cN.h.gain.setTargetAtTime(0,t,.3)}
// ---- 음악: 북과 저음 기타 위주 ----
const kick=(t,v=1)=>tone({t,f:130,f2:42,v:.95*v,d:.22,fd:.1,to:musicG}),snare=(t,v=1)=>{nz({t,f:1800,q:.6,v:.42*v,d:.13,to:musicG});tone({t,f:220,f2:150,v:.28*v,d:.08,to:musicG})},hat=(t,v=1)=>nz({t,ty:'highpass',f:7500,v:.13*v,d:.035,to:musicG}),
 bass=(t,n,d,v=1)=>{const f=41.2*Math.pow(2,n/12);tone({t,f,v:.42*v,d,w:'sawtooth',lp:420,a:.006,to:musicG});tone({t,f,v:.4*v,d,to:musicG})},stab=(t,ns,d,v=1)=>{for(const n of ns)tone({t,f:164.8*Math.pow(2,n/12),v:.09*v,d,w:'sawtooth',lp:1500,a:.004,to:musicG,rv:.25})};
const SONG={menu:{b:88,f(i,t,s){const p=i%64;if([0,6,10,16,22,27].includes(i%32))kick(t);if(i%8===4)snare(t);if(i%2===0)hat(t,i%4?.6:1);const B=[0,null,null,0,null,null,3,null,5,null,null,3,null,null,-2,null][i%16],o=[0,0,-4,-2][p/16|0];if(B!==null)bass(t,B+o,s*2.4);if(p===0||p===38)stab(t,[0,3,7,10],.7);if(p===32)stab(t,[-4,0,3,8],.7);if(p===56)stab(t,[-2,2,5,9],.5)}},
 fight:{b:116,f(i,t,s){const k=.5+ex*.6;if([0,3,8,11,14].includes(i%16))kick(t,k);if(i%8===4)snare(t,k*.8);if(ex>.35)hat(t,k);if([0,3,6,8,11,14].includes(i%16))bass(t,[0,0,1,-2][(i/16|0)%4]+(i%16===14?3:0),s*1.6,k);if(ex>.6&&i%16===0)stab(t,[0,7,12],.25,k)}},
 gym:{b:104,f(i,t,s){if(i%4===0)kick(t);if(i%8===4)snare(t);hat(t,i%2?.5:1);if(i%16<12&&i%3===0)bass(t,[0,5,3,7][(i/16|0)%4],s*1.8);if(i%32===28)stab(t,[7,10,14],.2)}},
 win:{b:96,f(i,t,s){if(i%8===0)kick(t);if(i%8===4)snare(t);if(i%2===0)hat(t);if(i%4===0)bass(t,[0,5,7,0][(i/16|0)%4]+3,s*3.4);if(i%16===0)stab(t,[[3,7,10],[8,12,15],[10,14,17],[3,7,15]][(i/16|0)%4],1.1,1.3)}}};
function music(m){if(m===mode)return;mode=m;stepN=0;nextT=ac?now()+.08:0}
function seq(){if(!ac||ac.state!=='running'||!mode||vol.music<.01||document.hidden){if(ac)nextT=now()+.1;return}const S=SONG[mode],s=60/S.b/4;if(nextT<now()-.2)nextT=now()+.05;while(nextT<now()+.16){S.f(stepN,nextT,s);nextT+=s;stepN++}}
return{init,apply,vol,hit,whoosh,slip,step,fall,rope,bell,charge,cheer,gasp,heart,ui,say,count,crowd,crowdOff,music,get ctx(){return ac},_g:()=>({ac,out,sfx})}
})();
