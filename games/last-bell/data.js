// 라스트 벨 - 선수 60명, 리그, 훈련, 장비, 업적. 모두 지어낸 인물이다.
'use strict';
const SKINS=['#e2b18c','#d9a47e','#d9a077','#c68a5e','#a86f47','#87553a','#6a4029','#4c2d1e'],HCOL=['#17110e','#2b1a10','#4a2c17','#7a4a22','#b98237','#c9c2b4','#6b2a1a','#2d3f7a'],CLOTH=['#c8202c','#1c46a8','#17181c','#efe9dc','#d99a1c','#1c7a4c','#6a2585','#e0601c','#1b8a9c','#8c1d3a'];
const LEAGUES=[
  {n:'동네 리그',s:'동네 회관에서 시작하는 첫걸음',rounds:3,len:60,arena:1,purse:100},
  {n:'시장배 리그',s:'야시장 특설링, 관중 바로 앞에서',rounds:3,len:75,arena:2,purse:250},
  {n:'시티 챔피언십',s:'시립 체육관의 진짜 프로들',rounds:4,len:75,arena:3,purse:600},
  {n:'하버 그랑프리',s:'항구 돔에 모인 강자들',rounds:5,len:80,arena:4,purse:1400},
  {n:'월드 타이틀',s:'월드 스타디움, 마지막 종이 울릴 때까지',rounds:6,len:90,arena:5,purse:4000}];
const BOSS=[['마두식','철문',{style:'slugger',look:{h:188,mass:.9,fat:.5,skin:SKINS[2],hair:'none',buzz:.5,beard:2,trunk:'#17181c',trim:'#d99a1c',glove:'#17181c'},line:'이 동네에서 내 문을 연 놈은 아직 없다.'}],
  ['오로라 킴','야시장의 여왕',{style:'outboxer',look:{h:176,mass:.5,skin:SKINS[1],hair:'bun',hairC:'#8f2f1c',trunk:'#6a2585',trim:'#efe9dc',glove:'#e0601c'},line:'불빛보다 빠른 잽, 본 적 있어?'}],
  ['강태산','무너지지 않는 산',{style:'boxer',look:{h:186,mass:1,skin:SKINS[2],hair:'short',trunk:'#1c46a8',trim:'#efe9dc',glove:'#1c46a8'},line:'열두 번을 맞아도 한 번을 제대로 치면 된다.'}],
  ['카이로 벨몬트','그림자',{style:'counter',south:true,look:{h:183,mass:.7,skin:SKINS[6],hair:'braids',beard:1,trunk:'#efe9dc',trim:'#17181c',glove:'#efe9dc'},line:'먼저 쳐. 네 주먹이 내 신호니까.'}],
  ['빅토르 “라스트” 그라프','마지막 종소리',{style:'technician',look:{h:191,mass:1,skin:SKINS[0],hair:'spiky',hairC:'#c9c2b4',beard:1,trunk:'#c8202c',trim:'#d99a1c',glove:'#d99a1c',eye:'#4a6f86'},line:'종이 울리면, 서 있는 건 늘 나였다.'}]];
const NA=['박','김','이','최','정','윤','서','한','조','장','임','신'],NB=['철민','도윤','강호','대건','상필','재혁','무진','태식','건우','용팔','성규','봉수','하람','진욱'],NC=['라몬','디에고','오스카','제임스','마르코','이반','콰메','세르게이','루카스','하산','토마스','파블로','레온','안토니','말릭'],ND=['바르가','오르테가','브라운','페트로프','멘사','실바','노리스','하지치','크루즈','오코예','듀발','모레티','킨타나','워드','소사'],NN=['번개손','황소','독사','망치','새벽길','돌주먹','야간열차','두더지','빙판','들개','대장간','파도','까마귀','화물차','종소리','사냥개','모래폭풍','늦가을','철사','고장난 시계','불도저','도깨비','강철턱','소나기','백전노장','꿀벌','칼바람','등대','뒷골목','용광로'];
function makeRoster(){const r=rng(20261225),P=a=>a[r()*a.length|0],out=[],used={},st=Object.keys(STYLES),hs=Object.keys(HAIR);
  for(let i=0;i<60;i++){const lg=i/12|0,pos=i%12,boss=pos===11,q=i/59,base=26+q*60+(boss?6:0),style=st[(i*5+(r()*3|0))%6];let name,nick,x={};
    if(boss){[name,nick,x]=BOSS[lg]}else{do{name=r()<.5?P(NA)+P(NB):P(NC)+' '+P(ND)}while(used[name]);used[name]=1;nick=NN[(i*7+3)%NN.length]}
    const ST=x.style||style,b={slugger:[-8,14,-6,8,-8],swarmer:[4,2,10,4,-6],outboxer:[14,-8,6,-6,4],counter:[4,4,-4,-2,12],boxer:[0,2,2,2,2],technician:[6,-2,2,-4,10]}[ST],v=k=>Math.round(clamp(base+b[k]+(r()-.5)*10,12,99));
    const T=P(CLOTH);let G=P(CLOTH);out.push({id:i,name,nick,style:ST,south:x.south??r()<.2,stats:{spd:v(0),pow:v(1),sta:v(2),chin:v(3),def:v(4)},look:Object.assign({h:Math.round(170+r()*20),mass:+(.35+r()*.65).toFixed(1),fat:r()<.2?+(r()*.8).toFixed(1):0,skin:P(SKINS),hair:P(hs),hairC:P(HCOL.slice(0,6)),beard:r()<.35?(1+r()*2|0):0,buzz:.6,trunk:T,trim:T==='#efe9dc'?'#17181c':'#efe9dc',glove:G},x.look||{}),lg,rank:60-i,boss,line:x.line,lv:clamp(.05+q*.9+(boss?.08:0),0,1)})}
  for(const k in RIVAL){const v=RIVAL[k],o=out[k];Object.assign(o,v,{look:{...o.look,...v.look}})}return out}
// 얼굴 그림(art/fighter-N.jpg)이 있는 강자들. 3D 모습도 그림에 맞춘다
const RIVAL={
  59:{face:1,look:{skin:SKINS[0],hair:"short",hairC:"#6f6559",beard:1,trunk:"#c8202c",trim:"#d99a1c",glove:"#d99a1c"}},
  35:{face:2,look:{skin:SKINS[1],hair:"short",hairC:"#17110e",beard:0,trunk:"#17181c",trim:"#d99a1c",glove:"#d99a1c"}},
  22:{face:3,name:"콰메 아센소",nick:"쇠기둥",line:"밀어 봐. 안 밀리니까.",look:{skin:SKINS[5],mass:1,hair:"none",hairC:"#17110e",beard:2,trunk:"#1c7a4c",trim:"#efe9dc",glove:"#1c7a4c"}},
  34:{face:4,name:"디에고 살바티에라",nick:"독사",line:"문신 하나에 KO 하나야.",look:{skin:SKINS[3],hair:"short",hairC:"#17110e",beard:1,trunk:"#8c1d3a",trim:"#efe9dc",glove:"#8c1d3a"}},
  46:{face:5,name:"이반 노르드룬",nick:"빙판",line:"손에 감은 붕대, 네가 풀어 봐.",look:{skin:SKINS[0],hair:"spiky",hairC:"#b98237",beard:0,trunk:"#1c46a8",trim:"#efe9dc",glove:"#1c46a8",eye:"#4a6f86"}},
  40:{face:6,name:"아룬 데브랄",nick:"백전노장",line:"젊음은 3라운드면 지친다.",look:{skin:SKINS[4],hair:"short",hairC:"#17110e",beard:1,trunk:"#e0601c",trim:"#17181c",glove:"#e0601c"}},
  47:{face:7,look:{skin:SKINS[5],hair:"braids",hairC:"#17110e",beard:1,trunk:"#d99a1c",trim:"#17181c",glove:"#d99a1c"}},
  57:{face:8,name:"하산 엘라미",nick:"모래폭풍",line:"내 그림자를 때리고 있던데?",look:{skin:SKINS[3],hair:"afro",hairC:"#17110e",beard:1,trunk:"#efe9dc",trim:"#17181c",glove:"#efe9dc"}}};
const ROSTER=makeRoster();
const REFLOOK={ref:1,h:178,mass:.4,fat:.2,skin:SKINS[2],hair:'short',hairC:'#c9c2b4',trunk:'#101014',trim:'#101014',glove:'#101014',boot:'#101014'};
const GEAR=[{id:'mouth',n:'맞춤 마우스피스',d:'턱 +4',c:300,s:{chin:4}},{id:'shoes',n:'경량 복싱화',d:'스피드 +4',c:500,s:{spd:4}},{id:'wrap',n:'명장의 핸드랩',d:'파워 +4',c:700,s:{pow:4}},{id:'mask',n:'고산 훈련 마스크',d:'체력 +5',c:1200,s:{sta:5}},{id:'video',n:'상대 분석 영상실',d:'수비 +6',c:2000,s:{def:6}},{id:'coach',n:'전설의 코너맨',d:'모든 능력 +3',c:5000,s:{spd:3,pow:3,sta:3,chin:3,def:3}}];
const STAT={spd:'스피드',pow:'파워',sta:'체력',chin:'맷집',def:'수비'};
const ACH=[['win1','첫 승','첫 경기에서 이겼다'],['ko1','첫 KO','상대를 10초 안에 일어나지 못하게 했다'],['r1ko','1라운드 KO','첫 라운드에 끝냈다'],['ctr10','읽고 있었다','한 경기에서 카운터 10번'],['cmb8','8연타','끊기지 않는 8연속 적중'],['back','오뚝이','다운당한 뒤 역전승'],['clean','그림자 밟기','다운 없이 회피 15번'],['sig','필살!','필살 펀치로 다운을 뺏었다'],['lg1','동네 챔피언','동네 리그 정복'],['lg3','시티 챔피언','시티 챔피언십 정복'],['lg5','라스트 벨','월드 챔피언이 되었다'],['sv5','서바이버','서바이벌 5연승'],['tr','연습벌레','훈련 20번 완료'],['draw','팽팽했다','무승부를 기록했다']];
const SAVE='lastbell.v1',Store={d:null,load(){try{this.d=JSON.parse(localStorage.getItem(SAVE))}catch(e){}this.d=Object.assign({me:null,set:{},ach:{},rec:{w:0,l:0,d:0,ko:0,sv:0,tr:0}},this.d||{});this.d.set=Object.assign({q:'auto',cam:0,shake:true,diff:1,vol:.8,mus:.5,voice:true},this.d.set);return this.d},save(){try{localStorage.setItem(SAVE,JSON.stringify(this.d))}catch(e){}}};
const newMe=()=>({name:'도전자',nick:'신인',style:'boxer',south:false,stats:{spd:34,pow:34,sta:34,chin:34,def:34},look:{h:180,mass:.6,fat:0,skin:SKINS[1],hair:'short',hairC:HCOL[0],beard:0,buzz:.6,trunk:'#c8202c',trim:'#efe9dc',glove:'#c8202c'},next:0,pts:6,money:0,tr:3,gear:{},w:0,l:0,d:0,ko:0});
const meDef=m=>{const s={...m.stats};for(const g of GEAR)if(m.gear[g.id])for(const k in g.s)s[k]=Math.min(100,s[k]+g.s[k]);return{name:m.name,nick:m.nick,style:m.style,south:m.south,stats:s,look:m.look}};
