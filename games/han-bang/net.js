// 한 방 - 온라인 대전. 두 기기를 WebRTC로 바로 잇는다(게임 서버 없음).
// 방을 만든 쪽이 경기를 계산하고, 들어온 쪽은 조작을 보내고 화면을 받는다.
'use strict';
const Net=(()=>{
let pc=null,ch=null,host=false,live=false,on={},log=[],ping=0;
const b64=u=>{let s='';for(const c of u)s+=String.fromCharCode(c);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},un=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function pack(o){const d=new TextEncoder().encode(JSON.stringify(o));if(!window.CompressionStream)return'P'+b64(d);const r=new Response(new Blob([d]).stream().pipeThrough(new CompressionStream('deflate-raw')));return'Z'+b64(new Uint8Array(await r.arrayBuffer()))}
async function unpack(s){s=s.replace(/\s+/g,'');const d=un(s.slice(1));if(s[0]==='P')return JSON.parse(new TextDecoder().decode(d));if(s[0]!=='Z')throw Error('code');return JSON.parse(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text())}
function make(){close();pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});const me=pc;pc.onconnectionstatechange=()=>{if(pc!==me)return;if(['failed','closed'].includes(me.connectionState))lost()}}
const gather=()=>new Promise(ok=>{const p=pc;if(p.iceGatheringState==='complete')return ok();const t=setTimeout(ok,3500);p.addEventListener('icegatheringstatechange',()=>{if(p.iceGatheringState==='complete'){clearTimeout(t);ok()}})});
function wire(c){ch=c;c.onopen=()=>{live=true;on.open&&on.open()};c.onclose=()=>lost();c.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}on.msg&&on.msg(m)}}
function lost(){const w=live;live=false;if(w||on.wait)on.lost&&on.lost()}
async function invite(){make();host=true;wire(pc.createDataChannel('g'));await pc.setLocalDescription(await pc.createOffer());await gather();return pack({v:1,o:pc.localDescription.sdp})}
async function reply(code){const m=await unpack(code);if(!m.o)throw Error('code');make();host=false;pc.ondatachannel=e=>wire(e.channel);await pc.setRemoteDescription({type:'offer',sdp:m.o});await pc.setLocalDescription(await pc.createAnswer());await gather();return pack({v:1,a:pc.localDescription.sdp})}
async function accept(code){const m=await unpack(code);if(!m.a)throw Error('code');await pc.setRemoteDescription({type:'answer',sdp:m.a})}
function close(){live=false;const p=pc,c=ch;pc=null;ch=null;on.wait=false;try{c&&(c.onclose=null,c.close())}catch(e){}try{p&&p.close()}catch(e){}}
function send(o){if(live&&ch&&ch.readyState==='open'&&ch.bufferedAmount<200000)ch.send(JSON.stringify(o))}
// ---- 소리와 효과 호출을 적어 두었다가 상대에게 보낸다 ----
let rec=false;for(const[n,o,l]of[['S',Snd,['hit','whoosh','slip','step','fall','rope','bell','charge','cheer','gasp','count']],['R',R,['impact','dust','guard','ropeHit','dimTo']]])for(const k of l){const f=o[k];o[k]=(...a)=>{if(rec&&log.length<40)log.push([n,k,...a.map(x=>typeof x==='number'?+x.toFixed(3):x)]);return f(...a)}}
const run=l=>{for(const[n,k,...a]of l)try{(n==='S'?Snd:R)[k](...a)}catch(e){}};
const f3=x=>+(+x).toFixed(3);
const vw=v=>[v.fr,f3(v.x),f3(v.z),f3(v.y),f3(v.ox),f3(v.sx),f3(v.sy),f3(v.rot),v.w.map(f3),f3(v.flash),f3(v.red),v.ghost||0,v.br];
function snap(g){const L=g.list(),c=R.cam,s={k:'s',v:[vw(L[0]),vw(L[1])],r:[f3(L[2].x),f3(L[2].z),L[2].fr,L[2].mir],c:[c.x,c.y,c.z,c.tx,c.ty,c.tz,c.fov,c.roll].map(f3),h:g.fs.map(f=>[f.hp,f.shown,f.st,f.stMax,f.gauge,f.downs].map(x=>+x.toFixed(1))),p:g.phase,pt:f3(g.pt),n:g.round,t:f3(g.time),e:f3(g.ex),l:log};log=[];send(s)}
// 들어온 쪽에서 쓰는 가짜 경기: 받은 화면을 그대로 보여 준다
class Mirror{constructor(o,sa,sb){this.o=o;this.two=true;this.net=true;this.rounds=o.rounds;this.round=1;this.time=o.len;this.phase='intro';this.pt=0;this.ex=.4;this.T=0;this.stop=0;this.train=null;this.rep=null;const m=(b,side,sheet)=>({b,side,sheet,hp:100,shown:100,st:100,stMax:100,gauge:0,downs:0,x:side?1:-1,z:0,in:{},mir:side?-1:1,cpu:false,size:cl(b.h/185,.93,1.06),wide:cl(1+(b.kg-92)/92*.42,.93,1.09)});this.a=m(o.a,0,sa);this.c=m(o.b,1,sb);this.fs=[this.a,this.c];this.s=null}
 take(s){this.q=this.s;this.s=s;this.phase=s.p;this.pt=s.pt;this.round=s.n;this.time=s.t;this.ex=s.e;s.h.forEach((h,i)=>{const f=this.fs[i];[f.hp,f.shown,f.st,f.stMax,f.gauge,f.downs]=h;f.x=s.v[i][1];f.z=s.v[i][2]});run(s.l);this.u=0}
 dist(){return Math.hypot(this.a.x-this.c.x,this.a.z-this.c.z)}
 step(dt){this.T+=dt;this.pt+=dt;this.u=(this.u||0)+dt;if(this.s){const[x,y,z,tx,ty,tz,fov,roll]=this.s.c,C=R.cam,k=Math.min(1,dt*30),m=(a,b)=>a+(b-a)*k;C.x=m(C.x,x);C.y=m(C.y,y);C.z=m(C.z,z);C.tx=m(C.tx,tx);C.ty=m(C.ty,ty);C.tz=m(C.tz,tz);C.fov=fov;C.roll=roll}}
 list(){const s=this.s;if(!s)return[];const l=s.v.map((v,i)=>{const f=this.fs[i],b=f.b;return{sheet:f.sheet,fr:v[0],x:v[1],z:v[2],y:v[3],ox:v[4],sx:v[5],sy:v[6],rot:v[7],w:v[8],flash:v[9],red:v[10],ghost:v[11]||null,br:v[12],mir:f.mir,size:f.size,wide:f.wide,skin:SKIN[b.skin]||SKIN['기본'],trunk:COL[b.trunk],glove:COL[b.glove],rim:i?[.28,.42,.75]:[.8,.42,.22]}});l.push(Fight.prototype.refV.call({T:this.T},...s.r));return l}
 punch(f,k){send({k:'p',p:k,b:!!this.c.in.body})}dodge(f,k){send({k:'d',p:k})}skipReplay(){}startReplay(){return false}other(f){return f===this.a?this.c:this.a}}
return{invite,reply,accept,close,send,snap,Mirror,run,set rec(v){rec=v;log=[]},get live(){return live},get host(){return host},on:o=>on=o}
})();
// ================= 화면 =================
let nsel={};
function online(){Snd.music('menu');game=null;Net.close();Net.rec=false;panel(`<div class="pan" style="left:calc(var(--u)*6);top:calc(var(--u)*7);width:calc(var(--u)*46)"><div class="ttl">온라인 대전</div><p style="margin:.5em 0">서버를 거치지 않고 두 기기를 바로 잇는다. 코드를 주고받는 동안 이 화면을 닫지 말 것.</p><button class="btn it" id="w0">방 만들기<small>내가 초대 코드를 만들어 친구에게 보낸다</small></button><button class="btn it" id="w1">방에 들어가기<small>친구에게 받은 초대 코드를 넣는다</small></button></div>`,{back:()=>{Net.close();menu(2)}});act('#w0',netHost);act('#w1',netJoin)}
const wrapN=h=>panel(`<div class="pap" style="left:calc(var(--u)*6);top:calc(var(--u)*4);width:calc(var(--u)*56)">${h}</div>`,{back:online}),area=(id,ro)=>`<textarea id="${id}" data-raw ${ro?'readonly':''} spellcheck="false"></textarea>`;
const copy=async id=>{const e=$(id);e.focus();e.select();try{await navigator.clipboard.writeText(e.value)}catch(_){document.execCommand('copy')}e.blur();$('#cs').textContent='복사했다'};
const hooks=()=>(nsel={},Net.on({wait:true,open:netReady,msg:netMsg,lost:()=>{const was=game;game=null;Net.rec=false;Net.close();wrapN(`<div class="ttl">${was?'상대가 나갔다':'연결이 끊겼다.'}</div><p>${was?'연결이 끊겼다.':'연결하지 못했다. 두 사람 모두 처음부터 다시 해 보자.'}</p><button class="btn it" id="q0">뒤로</button>`);act('#q0',online)}}));
async function netHost(){wrapN('<div class="ttl">코드를 만드는 중…</div>');hooks();let c;try{c=await Net.invite()}catch(e){return netFail()}if(scr!=='gen')return;wrapN(`<p><b>1. 이 초대 코드를 친구에게 보낸다</b> <span id="cs"></span></p>${area('t1',1)}<button class="btn it" id="q1">복사하기</button><p style="margin-top:1em"><b>2. 친구가 보내 준 답장 코드를 붙여 넣는다</b></p>${area('t2')}<button class="btn it" id="q2">연결하기</button><p id="ns" style="font-weight:700"></p>`);$('#t1').value=c;act('#q1',()=>copy('#t1'));act('#q2',async()=>{$('#ns').textContent='연결하는 중…';try{await Net.accept($('#t2').value)}catch(e){$('#ns').textContent='코드가 맞지 않는다. 처음부터 끝까지 복사했는지 확인하자.'}})}
function netJoin(){hooks();wrapN(`<p><b>1. 친구의 초대 코드를 붙여 넣는다</b></p>${area('t1')}<button class="btn it" id="q1">답장 코드 만들기</button><div id="n2" style="display:none"><p style="margin-top:1em"><b>2. 이 답장 코드를 친구에게 보낸다</b> <span id="cs"></span></p>${area('t2',1)}<button class="btn it" id="q2">복사하기</button></div><p id="ns" style="font-weight:700"></p>`);act('#q1',async()=>{$('#ns').textContent='코드를 만드는 중…';try{const c=await Net.reply($('#t1').value);if(!$('#t2'))return;$('#t2').value=c;$('#n2').style.display='block';$('#ns').textContent='친구가 연결하기를 기다리는 중…'}catch(e){$('#ns').textContent='코드가 맞지 않는다. 처음부터 끝까지 복사했는지 확인하자.'}});act('#q2',()=>copy('#t2'))}
function netFail(){wrapN('<div class="ttl">연결하지 못했다. 두 사람 모두 처음부터 다시 해 보자.</div><button class="btn it" id="q0">뒤로</button>');act('#q0',online)}
const mine=()=>S.career?[Object.assign({},S.career.b,{name:S.career.name,rank:0}),...LIST]:LIST;
function netReady(){game=null;nsel.me=null;Snd.ui('ok');Snd.music('menu');picker('내 선수',b=>{nsel.me=b;Net.send({k:'b',b});wrapN('<div class="ttl">연결됐다. 상대가 고르기를 기다리는 중…</div>');back=leave;netGo()},{list:mine(),back:leave,sub:'온라인'})}
function leave(){Net.close();online()}
function netGo(){if(!Net.host||!nsel.me||!nsel.you)return;const o={a:nsel.me,b:nsel.you,ring:Math.random()*5|0,rounds:Math.min(6,O.rounds),len:O.len};nsel={};Net.send({k:'go',o});netPlay(o)}
const clean=b=>{// 상대가 보낸 선수 정보는 정해진 범위로만 받는다
  const n=(v,a,z)=>cl(Math.round(+v)||a,a,z),h=(o,v,d)=>Object.prototype.hasOwnProperty.call(o,v)?v:d;return{id:'net',rank:0,name:String(b.name||'').slice(0,18)||'?',nick:String(b.nick||'').slice(0,18),from:String(b.from||'').slice(0,18),base:'abcdef'.includes(b.base)&&b.base&&b.base.length===1?b.base:'c',skin:h(DATA.SKIN,b.skin,'기본'),trunk:h(COL,b.trunk,'파랑'),glove:h(COL,b.glove,'빨강'),style:h(DATA.STYLE,b.style,'O'),h:n(b.h,165,200),kg:n(b.kg,70,115),spd:n(b.spd,20,99),pow:n(b.pow,20,99),stm:n(b.stm,20,99),chn:n(b.chn,20,99),lv:5,w:n(b.w,0,999),l:n(b.l,0,999),ko:n(b.ko,0,999)}};
async function netPlay(o){ctx={next:netReady,net:true};Net.rec=Net.host;netPlay.care=null;await play(Object.assign({},o,{cpuB:false,net:true}));}
function netMsg(m){const g=game;switch(m.k){
  case'b':nsel.you=clean(m.b||{});netGo();break;
  case'go':if(!Net.host){const o=m.o;netPlay({a:clean(o.a),b:clean(o.b),ring:cl(o.ring|0,0,4),rounds:cl(o.rounds|0,1,12),len:cl(o.len|0,60,180)})}break;
  case's':if(g&&g.take)g.take(m);break;
  case'e':if(g&&g.take)netEvent(m.a);break;
  case'i':if(g&&Net.host){const c=netPlay.in=netPlay.in||{};c.x=cl(+m.x||0,-1,1);c.y=cl(+m.y||0,-1,1);c.guard=!!m.g;c.body=!!m.b}break;
  case'p':if(g&&Net.host&&P[m.p]){g.c.in.body=!!m.b;g.punch(g.c,m.p)}break;
  case'd':if(g&&Net.host&&(m.p==='duck'||m.p==='sway'))g.dodge(g.c,m.p);break;
  case'r':if(Net.host){netPlay.you=['hp','st','mix'].includes(m.c)?m.c:'mix';netRest()}break}}
function netRest(){const g=game;if(!g||!netPlay.care||!netPlay.you)return;const y=netPlay.you;const c=netPlay.care;netPlay.care=netPlay.you=null;g.o.careB=y;g.nextRound(c);H={};open('hud');back=null;Net.send({k:'e',a:['next']});$('#touch').classList.add('on')}
function netEvent(a){const g=game,[k,...v]=a.map(x=>x==='@0'?g.a:x==='@1'?g.c:x);if(k==='next'){H={};open('hud');back=null;$('#touch').classList.add('on');return}if(k==='stat'){g.a.rounds=v[0];g.c.rounds=v[1];g.a.stat=v[2];g.c.stat=v[3];g.a.score=v[4];g.c.score=v[5];return}if(k==='over'){g.winF=v[0];g.how=v[1];g.len=g.o.len}ev(k,...v)}
let nt=0;function netTick(dt){const g=game;if(!g||!Net.live)return;nt+=dt;if(nt<1/32)return;nt=0;if(Net.host)Net.snap(g);else{const i=g.c.in;Net.send({k:'i',x:i.x||0,y:i.y||0,g:!!i.guard,b:!!i.body})}}
