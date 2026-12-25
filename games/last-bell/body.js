// 라스트 벨 - 선수 몸 만들기, 관절과 자세, 쓰러짐 물리
'use strict';
// 관절 번호. 마지막 3칸은 방향 벡터(얼굴, 왼발, 오른발)
const J={pel:0,wai:1,che:2,nec:3,hed:4,shL:5,elL:6,haL:7,shR:8,elR:9,haR:10,hiL:11,knL:12,anL:13,hiR:14,knR:15,anR:16,hf:17,tfL:18,tfR:19},JN=20;
const jg=(a,i)=>[a[i*3],a[i*3+1],a[i*3+2]], js=(a,i,v)=>{a[i*3]=v[0];a[i*3+1]=v[1];a[i*3+2]=v[2]};
const UA=.285,FA=.262,TH=.44,SH=.41,ARM=[Math.sin(1.15),-Math.cos(1.15),0];
const REST=(()=>{const a=new Float32Array(JN*3),p={pel:[0,.97,0],wai:[0,1.1,0],che:[0,1.26,0],nec:[0,1.49,-.01],hed:[0,1.655,.015],hf:[0,0,1],tfL:[0,0,1],tfR:[0,0,1]};
  for(const[s,k]of[['L',1],['R',-1]]){const sh=[.185*k,1.435,-.01],d=[ARM[0]*k,ARM[1],0];p['sh'+s]=sh;p['el'+s]=mad(sh,d,UA);p['ha'+s]=mad(sh,d,UA+FA);p['hi'+s]=[.095*k,.93,0];p['kn'+s]=[.108*k,.49,.012];p['an'+s]=[.112*k,.08,-.005]}
  for(const k in p)js(a,J[k],p[k]);return a})();
// 뼈: 0골반 1허리 2가슴 3목 4머리 / 5·6·7 왼팔 / 8·9·10 오른팔 / 11·12·13 왼다리 / 14·15·16 오른다리
const BONES=17,NEI={0:[0,1,11,14],1:[1,0,2],2:[2,1,3,5,8],3:[3,2],5:[5,2,6],6:[6,5],8:[8,2,9],9:[9,8],11:[11,0,12],12:[12,11],14:[14,0,15],15:[15,14]};
function frameM(o,y,zh,s){y=norm(y);let x=cross(y,zh);x=len(x)<1e-5?[1,0,0]:norm(x);const z=cross(x,y);return M.basis(mul(x,s),mul(y,s),mul(z,s),o)}
function boneFrames(a,s){const g=i=>jg(a,i),o=[];const pel=g(0),wai=g(1),che=g(2),nec=g(3),hed=g(4);
  const hx=sub(g(J.hiL),g(J.hiR)),sx=sub(g(J.shL),g(J.shR)),up=sub(nec,che),pu=sub(wai,pel);const pz=norm(cross(hx,pu)),cz=norm(cross(sx,up)),cy=norm(up),cx=norm(sx);
  o[0]=frameM(pel,pu,pz,s);o[1]=frameM(wai,sub(che,wai),norm(add(pz,cz)),s);o[2]=frameM(che,up,cz,s);const hy=norm(sub(hed,nec)),hf=g(J.hf);o[3]=frameM(nec,hy,norm(add(cz,hf)),s);
  {const z=norm(hf),x=norm(cross(hy,z)),y=cross(z,x);o[4]=M.basis(mul(x,s),mul(y,s),mul(z,s),hed)}
  const limb=(A,B,C,def,k)=>{const p=g(A),q=g(B),r=g(C),m=lerp3(p,r,.5),pole=norm(add(mul(sub(q,m),9/s),def)),h=mul(pole,k);return[frameM(p,sub(q,p),h,s),frameM(q,sub(r,q),h,s),h,r,norm(sub(r,q))]};
  [[J.shL,1,5],[J.shR,-1,8]].forEach(([j,k,b])=>{const l=limb(j,j+1,j+2,add(add(mul(cz,-.7),mul(cy,-.5)),mul(cx,.15*k)),-1);o[b]=l[0];o[b+1]=l[1];o[b+2]=frameM(l[3],l[4],l[2],s)});
  [[J.hiL,J.tfL,11],[J.hiR,J.tfR,14]].forEach(([j,t,b])=>{const f=g(t),l=limb(j,j+1,j+2,f,1);o[b]=l[0];o[b+1]=l[1];const z=norm(f),x=norm(cross(norm(sub(g(j+1),g(j+2))),z)),y=cross(z,x);o[b+2]=M.basis(mul(x,s),mul(y,s),mul(z,s),l[3])});
  return o}
const RESTINV=boneFrames(REST,1).map(M.invRigid);
function boneMats(a,s){const f=boneFrames(a,s),o=new Float32Array(BONES*16);for(let i=0;i<BONES;i++)o.set(M.mul(f[i],RESTINV[i]),i*16);return{skin:o,f}}
// ── 몸 모양 ──
function bodySDF(m,fat,suit){const u=[],K=SD.smin,ax=ARM[0],ay=ARM[1],R=.8+m*.32,sx=.185,sy=1.435;
  const seg=(t)=>[sx+ax*t,sy+ay*t],[bx0,by0]=seg(.07),[bx1,by1]=seg(.21),[ex,ey]=seg(UA),[wx,wy]=seg(UA+FA),[fx,fy]=seg(UA+.08),[hx,hy]=seg(UA+FA+.04),be=fat*.055;
  return(x,y,z)=>{x=Math.abs(x);let d;
    if(y>.86||x>.3){
      d=SD.ell(x,y,z,0,.98,0,.152+be*.5,.12,.103+be*.5);
      d=K(d,SD.ell(x,y,z,0,1.13,.004+be*.6,.128+be+m*.008,.21,.092+be),.05);
      d=K(d,SD.ell(x,y,z,0,1.32,-.004,.158+m*.014,.2,.108+m*.012),.05);
      d=K(d,SD.ell(x,y,z,.118,1.3,-.035,.05+m*.022,.15,.062+m*.012),.04);
      d=K(d,SD.ell(x,y,z,.078,1.372,.078,.082,.058,.03+m*.018),.022);
      d=K(d,SD.cone(x,y,z,.02,1.535,-.03,.04+m*.008,.155,1.462,-.028,.04+m*.006),.045);
      d=K(d,SD.cone(x,y,z,0,1.45,-.012,.066+m*.006,0,1.6,.004,.056+m*.006),.04);
      d=K(d,SD.cone(x,y,z,.03,1.465,.055,.014,.15,1.468,.02,.014),.03);
      if(!suit&&fat<.6)for(let i=0;i<3;i++)d=K(d,SD.ell(x,y,z,.034,1.215-i*.066,.083-(i===0?.004:0)+be,.03,.029,.012+m*.012),.013);
      d=K(d,SD.ell(x,y,z,.06,1.19,-.075,.04,.13,.035),.035);
      d=K(d,SD.cone(x,y,z,sx+ax*.0,sy+.002,0,.062*R+.008,sx+ax*.075,sy+ay*.075,0,.054*R+.01),.035);
      d=K(d,SD.cone(x,y,z,sx,sy,0,.05*R,ex,ey,0,.037*R+.004),.02);
      d=K(d,SD.cone(x,y,z,bx0,by0,.02,.032*R,bx1,by1,.017,.034*R),.016);
      d=K(d,SD.cone(x,y,z,bx0,by0,-.022,.036*R,bx1,by1,-.016,.029*R),.016);
      d=K(d,SD.cone(x,y,z,ex,ey,0,.04*R+.003,wx,wy,0,.029),.02);
      d=K(d,SD.cone(x,y,z,ex,ey,.008,.036*R,fx,fy,.006,.042*R),.02);
      d=K(d,SD.cone(x,y,z,wx,wy,0,.028,hx,hy,0,.03),.02)
    }else d=9;
    if(y<1.12){let l=SD.cone(x,y,z,.095,.93,0,.088+be*.4,.108,.49,.012,.053);
      l=K(l,SD.cone(x,y,z,.1,.83,.035,.052*R,.108,.6,.03,.044*R),.025);l=K(l,SD.cone(x,y,z,.095,.82,-.04,.05*R,.106,.6,-.022,.034*R),.03);l=K(l,SD.sph(x,y,z,.108,.495,.028,.038),.02);
      l=K(l,SD.cone(x,y,z,.108,.49,.008,.047,.112,.09,-.005,.035),.025);l=K(l,SD.cone(x,y,z,.106,.4,-.03,.04*R,.11,.26,-.02,.026*R),.03);
      l=K(l,SD.ell(x,y,z,.078,.925,-.058,.08,.085,.07),.04);
      const b=SD.cone(x,y,z,.111,.27,-.006,.054,.112,.1,-.004,.047);l=Math.min(l,Math.max(b,y-.265));
      d=d>8?l:K(d,l,.04)}
    return d}}
const SEG=[[0,J.pel,J.wai,.12,.0],[1,J.wai,J.che,.12],[2,J.che,J.nec,.13],[3,J.nec,J.hed,.055],[5,J.shL,J.elL,.05],[6,J.elL,J.haL,.04],[8,J.shR,J.elR,.05],[9,J.elR,J.haR,.04],[11,J.hiL,J.knL,.08],[12,J.knL,J.anL,.05],[14,J.hiR,J.knR,.08],[15,J.knR,J.anR,.05]].map(([b,p,q,r])=>({b,a:b===5||b===8?lerp3(jg(REST,p),jg(REST,q),.1):b===11||b===14?lerp3(jg(REST,p),jg(REST,q),.08):jg(REST,p),c:jg(REST,q),r}));
function skinW(mesh){const n=mesh.P.length/3;mesh.B=[];mesh.W=[];const D={};
  for(let i=0;i<n;i++){const x=mesh.P[i*3],y=mesh.P[i*3+1],z=mesh.P[i*3+2];let bd=9,nb=0;for(const s of SEG){const d=SD.cone(x,y,z,s.a[0],s.a[1],s.a[2],s.r,s.c[0],s.c[1],s.c[2],s.r);D[s.b]=d;if(d<bd&&!(x*s.a[0]<-1e-4)){bd=d;nb=s.b}}
    const c=NEI[nb].filter(b=>!(b>4&&x*(b<8||b>10&&b<14?1:-1)<-.03)).map(b=>[b,Math.exp(-(D[b]-bd)/.022)]).sort((a,b)=>b[1]-a[1]).slice(0,4);while(c.length<4)c.push([0,0]);const t=c.reduce((s,q)=>s+q[1],0);for(const q of c){mesh.B.push(q[0]);mesh.W.push(q[1]/t)}}
  return mesh}
const paint=(m,f)=>{m.C=[];for(let i=0;i<m.A.length;i++){const c=f(m.P[i*3],m.P[i*3+1],m.P[i*3+2],m.N[i*3+1]);m.C.push(c[0],c[1],c[2],m.A[i])}return m};
const headSDF=(x,y,z)=>{const s=x;x=Math.abs(x);const K=SD.smin;let d=SD.ell(x,y,z,0,.036,-.012,.076,.094,.097);
  d=K(d,SD.ell(x,y,z,0,-.04,.022,.056,.064,.064),.045);d=K(d,SD.ell(x,y,z,.0,-.086,.062,.026,.018,.02),.03);d=K(d,SD.cone(x,y,z,.05,-.03,.0,.022,.028,-.085,.045,.018),.03);
  d=K(d,SD.ell(x,y,z,.046,-.012,.06,.022,.018,.022),.028);d=K(d,SD.cone(x,y,z,0,.036,.083,.011,.046,.032,.066,.011),.02);
  d=SD.smax(d,-SD.ell(x,y,z,.031,.012,.094,.02,.013,.02),.014);
  d=K(d,Math.max(SD.sph(x,y,z,.031,.011,.071,.0165),-SD.ell(x,y,z,.0315,.0105,.088,.0132,.0046,.02)),.004);
  d=K(d,SD.cone(x,y,z,0,.026,.083,.008,0,-.016,.106,.0125),.014);d=K(d,SD.ell(x,y,z,.012,-.02,.094,.0085,.0075,.012),.008);
  d=K(d,SD.ell(x,y,z,0,-.044,.08,.025,.0075,.012),.008);d=K(d,SD.ell(x,y,z,0,-.056,.077,.021,.0085,.012),.008);d=SD.smax(d,-SD.ell(x,y,z,0,-.0502,.094,.026,.0016,.012),.004);
  d=K(d,SD.ell(x,y,z,.077,.002,-.012,.009,.028,.018),.01);d=SD.smax(d,-SD.sph(x,y,z,.087,.004,-.004,.009),.006);
  d=K(d,SD.cone(x,y,z,0,-.06,-.018,.055,0,-.15,-.022,.058),.04);return d};
const HAIR={none:null,
  short:(x,y,z)=>{const a=Math.abs(x),n=Math.sin(x*190)*Math.sin(z*170)*.0016;return SD.smax(SD.ell(x,y,z,0,.044,-.016,.083,.098,.104)+n,-(y-(z>.02?.062-.1*a:z>-.03?.02+(z+.03)*.8:-.035)),.012)},
  mohawk:(x,y,z)=>SD.smax(SD.ell(x,y,z,0,.06,-.02,.02,.128,.118)+Math.sin(z*160+y*90)*.002,-(y-.02+z*-.2),.01),
  afro:(x,y,z)=>SD.smax(SD.ell(x,y,z,0,.07,-.03,.125,.115,.125)+(Math.sin(x*130)*Math.sin(y*130)*Math.sin(z*130))*.004,-(y-(z>.02?.066:z>-.03?.02+(z+.03)*.9:-.03)),.02),
  bun:(x,y,z)=>SD.smin(HAIR.short(x,y,z),SD.sph(x,y,z,0,.135,-.075,.036)+Math.sin(x*200+z*150)*.0012,.015),
  braids:(x,y,z)=>{const a=(Math.abs(x)+.011)%.022-.011;return SD.smax(SD.ell(x,y,z,0,.042,-.016,.082,.098,.105)+Math.abs(a)*.55-.003,-(y-(z>.02?.064:z>-.03?.02+(z+.03)*.85:-.05)),.008)},
  spiky:(x,y,z)=>SD.smax(SD.ell(x,y,z,0,.052,-.014,.086,.108,.106)+Math.sin(x*105)*Math.sin(z*95+1)*.0095,-(y-(z>.02?.064:z>-.03?.02+(z+.03)*.85:-.03)),.008)};
const HAIRN={none:'민머리',short:'짧은 머리',mohawk:'모히칸',afro:'곱슬머리',bun:'묶은 머리',braids:'땋은 머리',spiky:'삐친 머리'};
const gloveSDF=k=>(x,y,z)=>{x*=k;let d=SD.ell(x,y,z,0,.094,.004,.056,.07,.05);d=SD.smin(d,SD.ell(x,y,z,0,.128,-.012,.052,.04,.042),.03);d=SD.smin(d,SD.cone(x,y,z,.05,.045,-.012,.02,.046,.112,-.026,.021),.012);d=SD.smin(d,SD.cone(x,y,z,0,-.03,0,.043,0,.045,0,.043),.02);return d};
const fistSDF=k=>(x,y,z)=>{x*=k;let d=SD.ell(x,y,z,0,.05,0,.036,.045,.026);return SD.smin(d,SD.cone(x,y,z,.032,.02,-.01,.012,.03,.07,-.015,.011),.012)};
const bootSDF=(x,y,z)=>{let d=SD.cone(x,y,z,0,-.03,-.045,.04,0,-.044,.125,.034);d=SD.smin(d,SD.cone(x,y,z,0,-.028,.02,.036,0,.05,-.004,.046),.035);return SD.smax(d,-(y+.074),.008)};
const shortsSDF=(x,y,z)=>{x=Math.abs(x);let d=SD.ell(x,y,z,0,.99,0,.172,.125,.124);d=SD.smin(d,SD.cone(x,y,z,.092,.94,0,.103,.122,.6,.004,.107),.05);d+=Math.sin(Math.atan2(z,x-.11)*7+y*9)*.0035*sstep(.95,.65,y);return Math.max(d,y-1.062,.655-y)};
const SHAPES={};const shape=(k,f)=>SHAPES[k]||(SHAPES[k]=f());
const cp=m=>({P:m.P,N:m.N,A:m.A,I:m.I,B:m.B,W:m.W});
// 외모 설정 → 그릴 수 있는 모델
function buildModel(G,L){
  const sk=hex(L.skin),hc=hex(L.hairC),lerpc=(a,b,t)=>lerp3(a,b,clamp(t,0,1)),wh=[.8,.78,.74],bk=[.015,.015,.018],parts=[],ref=L.ref;
  const mk=String(clamp(Math.round((L.mass??.6)*4)/4,.25,1)),fk=String(Math.round((L.fat||0)*2)/2),T1=hex(L.trunk),T2=hex(L.trim),G1=hex(L.glove),BT=hex(L.boot||'#e8e4da');
  const body=cp(shape('b'+mk+fk+!!ref,()=>skinW(netMesh(bodySDF(+mk,+fk,ref),[-.82,.03,-.2],[.82,1.66,.24],ref?.022:.0178))));
  paint(body,(x,y,z)=>{const a=Math.abs(x);if(ref){if(y<1.03&&a<.3)return y<.27?bk:[.02,.02,.025];const t=(a-.185)/ARM[0];if(a>.2&&t>.17)return sk;if(y>1.49&&a<.12)return sk;return y<1.055?bk:Math.abs(x)<.008&&z>0?[.1,.14,.2]:[.33,.48,.66]}
    if(y<.268&&a<.3)return y>.25?T1:Math.abs(z-.05)<.012?T1:BT;let c=sk;const nip=Math.hypot(a-.088,y-1.352);if(z>.05&&nip<.013)c=mul(sk,.6);if(z>.06&&Math.hypot(x,y-1.075)<.009)c=mul(sk,.4);return c});
  if(!ref){const hid=i=>{const x=Math.abs(body.P[i*3]),y=body.P[i*3+1];return x<.26&&y>.705&&y<1.025};body.I=body.I.filter((v,k,a)=>{const s=k-k%3;return!(hid(a[s])&&hid(a[s+1])&&hid(a[s+2]))})}
  parts.push({mesh:G.mesh(body),skin:1,mode:ref?2:1,mat:ref?[.85,.03,.1,0]:[.52,.045,.32,0],kind:'body'});
  const head=cp(shape('head',()=>netMesh(headSDF,[-.1,-.16,-.13],[.1,.15,.13],.0062)));const buzz=L.hair==='none'?(L.buzz??.0):.85,brd=L.beard||0;
  paint(head,(x,y,z)=>{const a=Math.abs(x);let c=sk;c=lerpc(c,[c[0]*1.1,c[1]*.78,c[2]*.74],sstep(.045,.02,Math.hypot(a-.042,y+.018,(z-.07)))*.45);if(z>.06){const lip=Math.hypot(x/.024,(y+.05)/.0125);if(lip<1.15)c=lerpc(c,[sk[0]*.72,sk[1]*.42,sk[2]*.42],(1.15-lip)*4);if(Math.abs(y+.0502)<.0022&&a<.024)c=mul(sk,.22);const by=.034-Math.abs(a-.028)*.18;if(a>.011&&a<.05&&Math.abs(y-by)<.0052)c=lerpc(c,hc,.88)}
    if(brd){const n=sstep(-.028,-.044,y)*sstep(-.02,.02,z)*(brd>1?1:.45),must=(z>.07&&Math.abs(y+.034)<.006&&a<.028)?(brd>1?1:.4):0,lp=Math.hypot(x/.026,(y+.05)/.013)<1;if(!lp)c=lerpc(c,hc,Math.max(n*sstep(-.115,-.1,y),must))}
    if(y>(z>.02?.066-.1*a:z>-.03?.02+(z+.03)*.8:-.035)&&!(a>.076&&y<.03))c=lerpc(c,hc,buzz);return c});
  parts.push({mesh:G.mesh(head),bone:4,mode:1,mat:[.5,.045,.32,0],kind:'head',off:0});
  const hf=HAIR[L.hair];if(hf){const h=cp(shape('hair'+L.hair,()=>netMesh(hf,[-.15,-.07,-.17],[.15,.21,.13],.0088)));paint(h,(x,y,z)=>mul(hc,.75+.5*Math.abs(Math.sin(x*310+z*130))));parts.push({mesh:G.mesh(h),bone:4,mode:2,mat:[.6,.06,.2,0]})}
  const eye=new Geo(),ir=hex(L.eye||'#3a2414');for(const k of[1,-1]){const c=[.031*k,.011,.071],s=eye.P.length/3;eye.ball(c,.0148,wh,1,20,20);for(let i=s;i<eye.P.length/3;i++){const dx=(eye.P[i*3]-c[0]+.0012*k)/.0148,dy=(eye.P[i*3+1]-c[1])/.0148,r=eye.P[i*3+2]>c[2]?Math.hypot(dx,dy):9,cc=r<.2?[.003,.003,.003]:r<.56?ir:[.36,.33,.31];eye.C[i*4]=cc[0];eye.C[i*4+1]=cc[1];eye.C[i*4+2]=cc[2]}}
  parts.push({mesh:G.mesh(eye),bone:4,mode:2,mat:[.12,.08,.2,0]});
  if(!ref){const sh=cp(shape('shorts',()=>skinW(netMesh(shortsSDF,[-.27,.62,-.17],[.27,1.1,.17],.0152))));paint(sh,()=>T1);parts.push({mesh:G.mesh(sh),skin:1,mode:2,mat:[.42,.09,.15,0],pat:[...T2,2]})}
  for(const[k,b,f]of[[1,7,13],[-1,10,16]]){const g=cp(shape((ref?'fist':'glove')+k,()=>ref?netMesh(fistSDF(k),[-.06,-.02,-.05],[.06,.11,.05],.0078):netMesh(gloveSDF(k),[-.09,-.085,-.08],[.09,.18,.08],.0095)));paint(g,(x,y)=>ref?sk:y<.012?(y>-.012?mul(G1,.5):wh):G1);parts.push({mesh:G.mesh(g),bone:b,mode:ref?1:2,mat:ref?[.55,.04,.3,0]:[.27,.07,.08,0]});
    const bo=cp(shape('boot',()=>netMesh(bootSDF,[-.06,-.09,-.1],[.06,.11,.18],.0105)));paint(bo,(x,y,z)=>ref?bk:y<-.058?wh:Math.abs(x)<.014&&z>-.01&&z<.09?T1:BT);parts.push({mesh:G.mesh(bo),bone:f,mode:2,mat:[.45,.06,.1,0]})}
  return{parts,scale:(L.h||180)/180,free(){parts.forEach(p=>G.free(p.mesh))}}}
function modelItems(md,jt,out,o={}){const b=boneMats(jt,md.scale);for(const p of md.parts){if(o.hideHead&&p.bone===4)continue;const it={mesh:p.mesh,mode:p.mode,mat:p.mat};if(p.skin)it.bones=b.skin;else it.m=b.f[p.bone];if(p.mode===1&&o.sweat)it.mat=[p.mat[0]-.2*o.sweat,p.mat[1]+.03*o.sweat,p.mat[2],0];if(p.pat)it.dmg=p.pat;if(p.kind==='head'&&o.dmg)it.dmg=o.dmg;out.push(it)}return b}
// ── 자세 → 관절 ── 앞손=왼손 기준으로 계산하고 왼손잡이는 좌우를 뒤집는다
function ik(a,t,l1,l2,pole){let d=sub(t,a),L=len(d);const m=(l1+l2)*.998;if(L>m){t=mad(a,d,m/L);d=sub(t,a);L=m}if(L<Math.abs(l1-l2)+.03){L=Math.abs(l1-l2)+.03;t=mad(a,norm(d),L);d=sub(t,a)}const u=norm(d),c=(l1*l1+L*L-l2*l2)/(2*L),h=Math.sqrt(Math.max(l1*l1-c*c,0));let p=mad(pole,u,-dot(pole,u));p=norm(p);return[add(mad(a,u,c),mul(p,h)),t]}
const PK=['px','py','pz','hip','lean','side','tw','nod','hyaw','hrol','lx','ly','lz','rx','ry','rz','le','re'];
const pose=o=>{const p={px:0,py:.07,pz:0,hip:-.55,lean:.16,side:0,tw:-.12,nod:.12,hyaw:0,hrol:0,lx:.1,ly:1.44,lz:.4,rx:-.09,ry:1.44,rz:.25,le:.25,re:.25};return Object.assign(p,o)};
const POSES={guard:pose({}),block:pose({py:.1,lean:.2,nod:.3,lx:.075,ly:1.47,lz:.27,rx:-.08,ry:1.46,rz:.24,le:.05,re:.05}),bodyblock:pose({py:.13,lean:.24,nod:.3,lx:.11,ly:1.27,lz:.3,rx:-.12,ry:1.27,rz:.26,le:.1,re:.1}),
  slipL:pose({px:.17,py:.16,side:.4,lean:.24,tw:.2,hrol:.12}),slipR:pose({px:-.17,py:.16,side:-.4,lean:.24,tw:-.3,hrol:-.12}),duck:pose({py:.36,lean:.42,pz:-.02,nod:-.2,ly:1.2,ry:1.2,lz:.36}),sway:pose({pz:-.16,lean:-.32,py:.1,nod:.35,lz:.24}),
  win:pose({hip:-.1,tw:0,py:.01,lean:-.06,nod:-.25,lx:.32,ly:2.0,lz:.05,rx:-.32,ry:2.0,rz:.05,le:.9,re:.9}),tired:pose({py:.12,lean:.34,nod:.35,ly:1.24,ry:1.24,lz:.34,rz:.24}),clinch:pose({py:.05,lean:.3,pz:.05,nod:.2,lx:.2,ly:1.36,lz:.5,rx:-.2,ry:1.36,rz:.5,le:.8,re:.8,hrol:.3}),
  rest:pose({hip:0,tw:0,py:.02,lean:.04,nod:.05,lx:.26,ly:.92,lz:.1,rx:-.26,ry:.92,rz:.1,le:.5,re:.5}),mitt:pose({hip:-.2,tw:0,lx:.17,ly:1.5,lz:.36,rx:-.17,ry:1.5,rz:.36,le:.35,re:.35}),count:pose({hip:0,tw:0,lean:.4,py:.1,nod:.3,lx:.2,ly:1.02,lz:.12,rx:-.1,ry:1.5,rz:.5,le:.6,re:.4}),show:pose({hip:-.35,tw:-.05,py:.04,lean:.05,nod:.02,lx:.17,ly:1.2,lz:.3,rx:-.13,ry:1.22,rz:.27,le:.45,re:.45}),point:pose({hip:0,tw:0,py:.01,lean:.02,nod:0,lx:.24,ly:.92,lz:.08,rx:-.45,ry:1.6,rz:.38,le:.4,re:.4})};
// p:자세값, s:키 배율, mir:왼손잡이, feet:[왼발,오른발] 월드 좌표 {x,y,z,yaw}
function solvePose(p,x0,z0,yaw,s,mir,feet,imp){const a=new Float32Array(JN*3),L={},c=Math.cos(yaw),sn=Math.sin(yaw),k=mir?-1:1;
  const W=v=>{const x=v[0]*k*s,z=v[2]*s;return[x0+x*c+z*sn,v[1]*s,z0-x*sn+z*c]},iW=w=>{const x=w[0]-x0,z=w[2]-z0;return[(x*c-z*sn)*k/s,w[1]/s,(x*sn+z*c)/s]},D=v=>{const x=v[0]*k,z=v[2];return[x*c+z*sn,v[1],-x*sn+z*c]};
  const ry=t=>[[Math.cos(t),0,-Math.sin(t)],[Math.sin(t),0,Math.cos(t)]],im=imp||{p:0,y:0,r:0,b:0,s:0};
  const[hx,hz]=ry(p.hip),cyaw=p.hip+p.tw+im.y*.35,[cx,cz]=ry(cyaw),le=p.lean-im.b*.6,sd=p.side+im.s*.4;
  const pel=[p.px,.955-p.py,p.pz-im.b*.05],u1=norm([sd*.55,1,le*.6]),u2=norm([sd,1,le]),u3=norm([sd*1.05,1,le*1.12]);L.pel=pel;L.wai=mad(pel,u1,.13);L.che=mad(L.wai,u2,.16);L.nec=mad(L.che,u3,.225);
  const hy=p.hyaw+im.y,hp=p.nod-im.p,hr=p.hrol+im.r,up=norm([sd*.3+hr,1,le*.35+hp*.5]),hf=norm([Math.sin(hy),-Math.sin(hp),Math.cos(hy)*Math.cos(hp)]);L.hed=add(mad(L.nec,up,.155),mul(hf,.028));
  const tilt=v=>norm(mad(v,u3,-dot(v,u3))),X=tilt(cx);const sh=mad(L.nec,u3,-.055);L.shL=add(mad(sh,X,.182),mul(cz,Math.max(0,p.lz-.3)*.12));L.shR=add(mad(sh,X,-.182),mul(cz,Math.max(0,p.rz-.3)*.12));
  const HX=norm(mad(hx,u1,-dot(hx,u1)));const hb=mad(pel,u1,-.04);L.hiL=mad(hb,HX,.095);L.hiR=mad(hb,HX,-.095);
  const pole=(e,d)=>norm([d*(.25+e*1.1),-1+e*.75,-.45]);let r=ik(L.shL,[p.lx,p.ly,p.lz],UA,FA,pole(p.le,1));L.elL=r[0];L.haL=r[1];r=ik(L.shR,[p.rx,p.ry,p.rz],UA,FA,pole(p.re,-1));L.elR=r[0];L.haR=r[1];
  const f=mir?[feet[1],feet[0]]:feet,leg=(h,ft)=>{const t=iW([ft.x,ft.y+.08*s,ft.z]),d=[Math.sin(ft.yaw-yaw)*k,0,Math.cos(ft.yaw-yaw)],q=ik(h,t,TH,SH,norm([d[0]+h[0]*.6,.1,d[2]]));return[q[0],q[1],norm([d[0],-ft.pitch||0,d[2]])]};
  r=leg(L.hiL,f[0]);L.knL=r[0];L.anL=r[1];const t1=r[2];r=leg(L.hiR,f[1]);L.knR=r[0];L.anR=r[1];const t2=r[2];
  for(const n in L){let m=n;if(mir&&/[LR]$/.test(n))m=n.slice(0,2)+(n[2]==='L'?'R':'L');js(a,J[m],W(L[n]))}
  js(a,J.hf,D(hf));js(a,mir?J.tfR:J.tfL,D(t1));js(a,mir?J.tfL:J.tfR,D(t2));return a}
// ── 쓰러짐 물리 ──
const RC=[[0,1],[1,2],[2,3],[3,4],[5,8],[3,5],[3,8],[2,5],[2,8],[5,6],[6,7],[8,9],[9,10],[11,14],[0,11],[0,14],[1,11],[1,14],[11,12],[12,13],[14,15],[15,16],[4,5],[4,8],[5,11],[8,14],[5,14],[8,11],[2,4],[2,0]],RR=[.12,.12,.13,.07,.1,.08,.05,.07,.08,.05,.07,.1,.06,.06,.1,.06,.06];
class Ragdoll{constructor(jt,vel,hit,s,lim){this.a=Float32Array.from(jt);this.o=new Float32Array(51);this.s=s;this.lim=lim;this.hf=jg(jt,J.hf);
    for(let i=0;i<17;i++){const v=add(vel,i===4?hit:i===3||i===5||i===8?mul(hit,.6):i===2?mul(hit,.35):[0,0,0]);for(let k=0;k<3;k++)this.o[i*3+k]=this.a[i*3+k]-v[k]/60}
    this.c=RC.map(([p,q])=>[p,q,dist(jg(REST,p),jg(REST,q))*s]);this.t=0}
  step(){const a=this.a,o=this.o;this.t++;for(let i=0;i<17;i++){const g=a[i*3+1]<RR[i]*this.s*1.15;for(let k=0;k<3;k++){const x=a[i*3+k],v=(x-o[i*3+k])*(g&&k!==1?.72:.992);o[i*3+k]=x;a[i*3+k]=x+v-(k===1?9.8/3600:0)}}
    // 무릎이 먼저 풀리고 엉덩이가 가라앉도록 초반엔 상체를 살짝 받친다
    if(this.t<16)for(const i of[2,3,4])a[i*3+1]+=.0011;
    for(let n=0;n<10;n++){for(const[p,q,l]of this.c){const dx=a[q*3]-a[p*3],dy=a[q*3+1]-a[p*3+1],dz=a[q*3+2]-a[p*3+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,k=(d-l)/d*.5;a[p*3]+=dx*k;a[p*3+1]+=dy*k;a[p*3+2]+=dz*k;a[q*3]-=dx*k;a[q*3+1]-=dy*k;a[q*3+2]-=dz*k}
      for(const[p,q,l]of[[5,7,.24],[8,10,.24],[11,13,.4],[14,16,.4],[4,7,.17],[4,10,.17],[12,15,.13],[13,16,.13],[7,2,.2],[10,2,.2]]){const d=sub(jg(a,q),jg(a,p)),L=len(d),m=l*this.s;if(L<m){const k=(m-L)/(L||1)*.5;for(let c=0;c<3;c++){a[p*3+c]-=d[c]*k;a[q*3+c]+=d[c]*k}}}
      for(let i=0;i<17;i++){const r=RR[i]*this.s;if(a[i*3+1]<r)a[i*3+1]=r;for(const k of[0,2])if(Math.abs(a[i*3+k])>this.lim)a[i*3+k]=mix(a[i*3+k],Math.sign(a[i*3+k])*this.lim,.4)}}
    const cz=norm(cross(sub(jg(a,5),jg(a,8)),sub(jg(a,3),jg(a,2))));this.hf=norm(lerp3(this.hf,cz,.15));js(a,J.hf,this.hf);
    for(const[h,t]of[[11,J.tfL],[14,J.tfR]]){const p=jg(a,h),k=jg(a,h+1),n=jg(a,h+2),y=norm(sub(k,n));let f=add(mul(sub(k,lerp3(p,n,.5)),4),cz);f=norm(mad(f,y,-dot(f,y)));js(a,t,norm(lerp3(jg(a,t),f,.2)))}
    return a}}
