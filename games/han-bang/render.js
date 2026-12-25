// 한 방 - 화면. 그림 선수 + 입체 링. 라이브러리 없음.
'use strict';
const R=(()=>{
const TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a,b)=>x<a?a:x>b?b:x,rnd=(a,b)=>a+Math.random()*(b-a);
let gl,cv,W=0,H=0,scale=1,maxPx=1280*720,prog={},buf={},tex={},sheets={},ref=null;
const VP=new Float32Array(16),cam={x:0,y:1.4,z:5,tx:0,ty:1,tz:0,fov:.6,roll:0,rx:1,rz:0};
const RING=3.05;
function sh(vs,fs){const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o)+s);return o},p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,vs));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u}}
function init(canvas){cv=canvas;gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false});if(!gl)throw Error('WebGL2');
  // 선수: 격자 한 장을 휘고 늘려서 그린다
  prog.spr=sh(`layout(location=0) in vec2 q;uniform mat4 VP;uniform vec4 uv,box;uniform vec3 foot,right,shp;uniform vec4 warp,sq;uniform float mir,flat_;out vec2 t;out vec2 l;
void main(){t=uv.xy+vec2(q.x,1.-q.y)*uv.zw;l=q;vec2 p=vec2(box.x+q.x*box.z,box.y+q.y*box.w);float h=clamp(p.y/1.8,0.,1.2);
 p.x=p.x*sq.x+warp.x*h*h+warp.y*h*(1.-h)*2.+warp.z*smoothstep(.72,.95,h);p.y=p.y*sq.y-abs(warp.x)*h*.12+warp.w;p.x=p.x*mir;
 float c=cos(sq.z),s=sin(sq.z);p=vec2(p.x*c-(p.y-.9)*s,p.x*s+(p.y-.9)*c+.9);
 vec3 w=flat_>.5?foot+right*p.x+shp*p.y+vec3(0.,.006,0.):foot+right*p.x+vec3(0.,p.y,0.);gl_Position=VP*vec4(w,1.);}`,
 `uniform sampler2D C,M;uniform vec3 glove,trunk,skin,rim;uniform vec4 fx;uniform float flat_,alpha,dx;in vec2 t;in vec2 l;out vec4 o;
void main(){vec3 m=texture(M,t).rgb;if(flat_>.5){o=vec4(0.,0.,0.,m.r*alpha*(1.-l.y*.55));return;}
 if(m.r<.03)discard;vec3 c=texture(C,t).rgb;float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b));
 vec3 g=glove*(hi*1.18)+lo*.55;vec3 b=trunk*(c.b*1.45+.03)+lo*.35;float sat=(hi-lo)/(hi+.02);
 vec3 s=c*mix(vec3(1.),skin,smoothstep(.16,.4,sat)*smoothstep(.12,.3,hi));
 c=mix(mix(s,g,m.g),b,m.b);
 float e=texture(M,t+vec2(dx,-.0012)).r;c+=rim*clamp(m.r-e,0.,1.)*1.5;
 c*=mix(.72,1.12,smoothstep(0.,.75,l.y));c=mix(c,vec3(1.,.97,.9),fx.x);c=mix(c,c*vec3(1.35,.5,.42),fx.y);c*=fx.z;
 o=vec4(c,m.r*alpha);}`);
  prog.tx=sh(`layout(location=0) in vec3 p;layout(location=1) in vec2 u;uniform mat4 VP;out vec2 t;out vec3 w;void main(){t=u;w=p;gl_Position=VP*vec4(p,1.);}`,
 `uniform sampler2D C;uniform vec4 k;uniform float time,mode;in vec2 t;in vec3 w;out vec4 o;
void main(){vec2 u=t;if(mode>.5){float r=smoothstep(.45,1.,u.y);u.y+=sin(floor(u.x*170.)*2.4+time*7.)*.004*k.w*r;u.x+=sin(floor(u.y*30.)*3.1+time*3.)*.0006*k.w;}
 vec3 c=texture(C,u).rgb;if(mode>.5){c=pow(c,vec3(.85))*1.15;c*=smoothstep(0.,.2,u.y);}
 else{float d=length(w.xz);c*=1.18-.055*d*d;}
 o=vec4(c*k.rgb,1.);}`);
  prog.col=sh(`layout(location=0) in vec3 p;layout(location=1) in vec4 c;uniform mat4 VP;out vec4 v;void main(){v=c;gl_Position=VP*vec4(p,1.);}`,`in vec4 v;out vec4 o;uniform float k;void main(){o=vec4(v.rgb*k,v.a);}`);
  prog.fx=sh(`layout(location=0) in vec3 p;layout(location=1) in vec4 c;layout(location=2) in vec3 u;uniform mat4 VP;out vec4 v;out vec3 t;void main(){v=c;t=u;gl_Position=VP*vec4(p,1.);}`,
 `in vec4 v;in vec3 t;out vec4 o;void main(){vec2 p=t.xy;float r=length(p),a;
 if(t.z<.5)a=smoothstep(1.,.0,r);                                             // 방울
 else if(t.z<1.5){float g=atan(p.y,p.x);float s=.5+.5*cos(g*7.)*.55+.35*cos(g*13.+1.7);a=smoothstep(.02,-.12,r-.28-.62*s*s)+.5*smoothstep(.6,0.,r);}  // 별
 else if(t.z<2.5)a=smoothstep(.14,0.,abs(r-.84));                              // 고리
 else a=smoothstep(1.,.2,abs(p.y))*smoothstep(1.,.6,abs(p.x));                 // 줄
 if(a<.01)discard;o=vec4(v.rgb*v.a*clamp(a,0.,1.),v.a*clamp(a,0.,1.)*step(2.,t.z*0.));}`);
  const NX=6,NY=14,q=[],ix=[];for(let y=0;y<=NY;y++)for(let x=0;x<=NX;x++)q.push(x/NX,y/NY);for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const a=y*(NX+1)+x;ix.push(a,a+1,a+NX+1,a+1,a+NX+2,a+NX+1)}
  buf.spr=vao([[0,2,q]],ix);buf.sprN=ix.length;
  crowdGeo();floorGeo();buf.dyn=dyn([3,4],6000);buf.fx=dyn([3,4,3],9000);
  gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);resize()}
function vao(at,ix){const v=gl.createVertexArray();gl.bindVertexArray(v);for(const[l,n,d]of at){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,0,0)}if(ix){const b=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW)}gl.bindVertexArray(null);return v}
function dyn(sz,max){const v=gl.createVertexArray(),b=gl.createBuffer(),st=sz.reduce((a,c)=>a+c,0);gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,max*st*4,gl.DYNAMIC_DRAW);let o=0;sz.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,st*4,o*4);o+=n});gl.bindVertexArray(null);return{v,b,st,max,d:new Float32Array(max*st),n:0}}
function flush(D,mode){if(!D.n)return;gl.bindVertexArray(D.v);gl.bindBuffer(gl.ARRAY_BUFFER,D.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,D.d,0,D.n*D.st);gl.drawArrays(mode||gl.TRIANGLES,0,D.n);D.n=0}
function crowdGeo(){const p=[],u=[],N=72,Ra=10.2,y0=-1.25,y1=4.95;const P=(a,y,v)=>{p.push(Math.sin(a)*Ra,y,Math.cos(a)*Ra);u.push(a/TAU*3,v)};for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1)/N*TAU;P(a,y0,1);P(b,y0,1);P(a,y1,0);P(b,y0,1);P(b,y1,0);P(a,y1,0)}buf.crowd=vao([[0,3,p],[1,2,u]]);buf.crowdN=N*6}
function floorGeo(){const p=[],u=[],S=3.62,N=6;const P=(i,j)=>{const x=(i/N*2-1)*S,z=(j/N*2-1)*S;p.push(x,0,z);u.push(i/N,j/N)};for(let i=0;i<N;i++)for(let j=0;j<N;j++){P(i,j);P(i+1,j);P(i,j+1);P(i+1,j);P(i+1,j+1);P(i,j+1)}buf.floor=vao([[0,3,p],[1,2,u]]);buf.floorN=N*N*6}
function mkTex(img,o={}){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB8,gl.RGB,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,o.rep?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(o.lod){gl.texParameterf(gl.TEXTURE_2D,gl.TEXTURE_MIN_LOD,0)}return t}
const loadImg=s=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>no(Error('그림을 읽지 못했습니다: '+s));i.src=s});
async function loadBase(tick){const[c,r]=await Promise.all([loadImg('art/crowd.jpg'),loadSheet('ref')]);tex.crowd=mkTex(c,{rep:1});ref=r;tick&&tick();setFloor(0)}
// 선수 그림은 많아야 4장만 들고 있는다(그래픽 메모리)
async function loadSheet(k){if(sheets[k]){sheets[k].use=performance.now();return sheets[k]}const[c,m,j]=await Promise.all([loadImg('art/'+k+'.jpg'),loadImg('art/'+k+'-m.png'),fetch('art/'+k+'.json').then(r=>r.json())]);
  if(sheets[k])return sheets[k];const live=Object.keys(sheets).filter(x=>x!=='ref').sort((a,b)=>sheets[a].use-sheets[b].use);if(k!=='ref'&&live.length>3){const o=sheets[live[0]];gl.deleteTexture(o.C);gl.deleteTexture(o.M);delete sheets[live[0]]}
  return sheets[k]={k,C:mkTex(c),M:mkTex(m),j,use:performance.now()}}
const RINGS=[{c:'#2f6fb4',e:'#1d3f72',l:'#ffffff'},{c:'#b9b3a4',e:'#7a1c1c',l:'#a01818'},{c:'#3c4a52',e:'#c89b2c',l:'#e6c060'},{c:'#8d2024',e:'#1a1a1e',l:'#f2d9a0'},{c:'#e2ddd0',e:'#1c2c50',l:'#c01818'}];
let ringNo=-1,ropeCol=[[.86,.12,.1],[.95,.95,.92],[.14,.3,.8],[.86,.12,.1]];
function setFloor(n){n=n%RINGS.length;if(n===ringNo)return;ringNo=n;const S=1024,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),r=RINGS[n];g.fillStyle=r.e;g.fillRect(0,0,S,S);g.fillStyle=r.c;const m=S*.066;g.fillRect(m,m,S-2*m,S-2*m);
  for(let i=0;i<2600;i++){g.fillStyle=Math.random()<.5?'rgba(0,0,0,.022)':'rgba(255,255,255,.022)';const w=rnd(4,60);g.save();g.translate(rnd(0,S),rnd(0,S));g.rotate(rnd(0,3));g.fillRect(-w/2,0,w,rnd(1,3));g.restore()}
  for(let i=0;i<16;i++){const x=rnd(m,S-m),y=rnd(m,S-m),q=rnd(8,34),h=g.createRadialGradient(x,y,0,x,y,q);h.addColorStop(0,'rgba(50,20,15,.16)');h.addColorStop(1,'rgba(50,20,15,0)');g.fillStyle=h;g.fillRect(x-q,y-q,q*2,q*2)}
  g.save();g.translate(S/2,S/2);g.globalAlpha=.82;g.strokeStyle=r.l;g.lineWidth=9;g.beginPath();g.arc(0,0,176,0,TAU);g.stroke();g.lineWidth=3;g.beginPath();g.arc(0,0,192,0,TAU);g.stroke();g.fillStyle=r.l;g.textAlign='center';g.textBaseline='middle';g.font='900 150px "Malgun Gothic","Apple SD Gothic Neo",sans-serif';g.fillText('한 방',0,6);g.font='900 24px Impact,sans-serif';g.fillText('BOXING CLUB',0,104);g.restore();
  for(const s of[0,1,2,3]){g.save();g.translate(S/2,S/2);g.rotate(s*Math.PI/2);g.fillStyle=r.l;g.globalAlpha=.9;g.font='900 38px Impact,"Malgun Gothic",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('★   HAN BANG   ★   한 방   ★   HAN BANG   ★',0,S/2-m/2);g.restore()}
  if(tex.floor)gl.deleteTexture(tex.floor);tex.floor=mkTex(c)}
function resize(){const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight,k=Math.min(devicePixelRatio||1,Math.sqrt(maxPx/(w*h)))*scale;W=Math.max(320,Math.round(w*k));H=Math.max(180,Math.round(h*k));if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}gl.viewport(0,0,W,H)}
function setCam(){const a=W/H,f=1/Math.tan(cam.fov/2);let fx=cam.tx-cam.x,fy=cam.ty-cam.y,fz=cam.tz-cam.z,l=Math.hypot(fx,fy,fz);fx/=l;fy/=l;fz/=l;let rx=-fz,rz=fx,m=Math.hypot(rx,rz);rx/=m;rz/=m;let ux=-rz*fy,uy=rz*fx-rx*fz,uz=rx*fy;cam.rx=rx;cam.rz=rz;cam.fx=fx/Math.hypot(fx,fz);cam.fz=fz/Math.hypot(fx,fz);
  const c=Math.cos(cam.roll),s=Math.sin(cam.roll),Rx=rx*c+ux*s,Ry=uy*s,Rz=rz*c+uz*s,Ux=ux*c-rx*s,Uy=uy*c,Uz=uz*c-rz*s,n=.1,F=60,A=(F+n)/(n-F),B=2*F*n/(n-F),g=f/a,d=(x,y,z)=>-(x*cam.x+y*cam.y+z*cam.z);
  const tR=d(Rx,Ry,Rz),tU=d(Ux,Uy,Uz),tF=-(fx*cam.x+fy*cam.y+fz*cam.z);
  VP.set([g*Rx,f*Ux,-A*fx,fx, g*Ry,f*Uy,-A*fy,fy, g*Rz,f*Uz,-A*fz,fz, g*tR,f*tU,-A*tF+B,tF])}
function project(x,y,z){const w=VP[3]*x+VP[7]*y+VP[11]*z+VP[15];return{x:((VP[0]*x+VP[4]*y+VP[8]*z+VP[12])/w*.5+.5),y:(.5-.5*(VP[1]*x+VP[5]*y+VP[9]*z+VP[13])/w),w}}
const use=P=>{gl.useProgram(P.p);if(P.u.VP)gl.uniformMatrix4fv(P.u.VP,false,VP);return P.u};
const tx=(i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)};
const PX=1.80/512;   // 그림 1점 = 몇 미터
const FW={h9:.0,h10:.0};
function box(sheet,fr,k){const f=sheet.j.f[fr],s=PX*k;return[-f[4]*s,(f[5]-f[3])*s,f[2]*s,f[3]*s,f]}
function sprite(o,flat){const S=o.sheet,u=use(prog.spr),k=(o.size||1),b=box(S,o.fr,k),f=b[4],w=S.j.w,h=S.j.h;gl.uniform4f(u.uv,(f[0]-1)/w,(f[1]-1)/h,(f[2]+2)/w,(f[3]+2)/h);gl.uniform4f(u.box,b[0],b[1],b[2],b[3]);gl.uniform3f(u.foot,o.x+(o.ox||0)*cam.rx,o.y||0,o.z+(o.ox||0)*cam.rz);gl.uniform3f(u.right,cam.rx,0,cam.rz);
  gl.uniform3f(u.shp,cam.fx*.42+cam.rx*.16,0,cam.fz*.42+cam.rz*.16);const p=o.w||[0,0,0,0];gl.uniform4f(u.warp,p[0],p[1],p[2],p[3]);gl.uniform4f(u.sq,(o.sx||1)*(o.wide||1),o.sy||1,o.rot||0,0);gl.uniform1f(u.mir,o.mir||1);gl.uniform1f(u.flat_,flat?1:0);gl.uniform1f(u.alpha,flat?.5:(o.a===undefined?1:o.a));gl.uniform1f(u.dx,(o.mir||1)*.0016);
  gl.uniform3fv(u.glove,o.glove||[.9,.1,.08]);gl.uniform3fv(u.trunk,o.trunk||[.1,.3,.8]);gl.uniform3fv(u.skin,o.skin||[1,1,1]);gl.uniform3fv(u.rim,o.rim||[.5,.42,.3]);gl.uniform4f(u.fx,o.flash||0,o.red||0,o.br===undefined?1:o.br,0);gl.uniform1i(u.C,0);gl.uniform1i(u.M,1);tx(0,S.C);tx(1,S.M);gl.bindVertexArray(buf.spr);gl.drawElements(gl.TRIANGLES,buf.sprN,gl.UNSIGNED_SHORT,0)}
// 링 줄: 당겨졌다 튕긴다
const rope=[0,1,2,3].map(()=>({p:0,v:0,at:0}));
function ropeHit(x,z,p){let s=Math.abs(x)>Math.abs(z)?(x>0?0:1):(z>0?2:3);rope[s].v+=p;rope[s].at=s<2?z:x}
function vtx(D,x,y,z,c,a){const d=D.d,i=D.n*D.st;if(D.n>=D.max)return;d[i]=x;d[i+1]=y;d[i+2]=z;d[i+3]=c[0];d[i+4]=c[1];d[i+5]=c[2];d[i+6]=a;D.n++}
function quad(D,a,b,c,d,ca,cb,al){vtx(D,...a,ca,al);vtx(D,...b,ca,al);vtx(D,...c,cb,al);vtx(D,...b,ca,al);vtx(D,...d,cb,al);vtx(D,...c,cb,al)}
const mul=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
function ropes(front){const D=buf.dyn,al=front?.34:1;for(let s=0;s<4;s++){const nx=s===0?1:s===1?-1:0,nz=s===2?1:s===3?-1:0,vx=cam.x-nx*RING,vz=cam.z-nz*RING,isF=vx*nx+vz*nz>0;if(isF!==front)continue;const r=rope[s];
   for(let k=0;k<4;k++){const y=.42+k*.31,c=ropeCol[k],hw=.021,N=14;let pr=null;for(let i=0;i<=N;i++){const t=i/N*2-1,al2=t*RING,bow=(1-t*t),near=Math.exp(-Math.pow((al2-r.at)/1.1,2)),o=RING+r.p*(bow*.35+near*.65)*(k>0?1:.6),yy=y-bow*.018+Math.sin(performance.now()*.02+k)*Math.abs(r.v)*.004;const P=nx?[nx*o,yy,al2]:[al2,yy,nz*o];if(pr){const q=front?al*cl((Math.hypot((pr[0]+P[0])/2-cam.x,yy-cam.y,(pr[2]+P[2])/2-cam.z)-1.5)/1.6,0,1):1;if(q>.01){quad(D,[pr[0],pr[1]+hw,pr[2]],[P[0],P[1]+hw,P[2]],pr,P,mul(c,1.15),mul(c,.85),q);quad(D,pr,P,[pr[0],pr[1]-hw,pr[2]],[P[0],P[1]-hw,P[2]],mul(c,.8),mul(c,.3),q)}}pr=P}}}
  // 기둥과 모서리 쿠션
  const cc=[[.8,.1,.1],[.92,.92,.9],[.12,.28,.78],[.92,.92,.9]];[[1,1],[1,-1],[-1,-1],[-1,1]].forEach((q,i)=>{const x=q[0]*(RING+.16),z=q[1]*(RING+.16),dv=(cam.x-x)*q[0]+(cam.z-z)*q[1],isF=dv>0;if(isF!==front)return;const c=cc[i],w=.13,a=front?.4:1;for(let k=0;k<5;k++){const e0=-1+k*.4,e1=e0+.4,sh0=.45+.65*(1-Math.abs(e0+.2)),P=(e,y)=>[x+cam.rx*w*e-q[0]*.12*(1-e*e),y,z+cam.rz*w*e-q[1]*.12*(1-e*e)];quad(D,P(e0,1.5),P(e1,1.5),P(e0,.3),P(e1,.3),mul(c,sh0),mul(c,sh0*.72),a);quad(D,P(e0*.4,1.62),P(e1*.4,1.62),P(e0*.4,-1),P(e1*.4,-1),mul([.5,.5,.55],sh0),mul([.2,.2,.22],sh0),a)}});
  if(D.n){const u=use(prog.col);gl.uniform1f(u.k,dim);flush(D)}}
function apron(){const D=buf.dyn,S=3.62,c=RINGS[Math.max(0,ringNo)].e,h=parseInt(c.slice(1),16),e=[(h>>16)/255,(h>>8&255)/255,(h&255)/255];for(const[a,b,n]of[[[-S,S],[S,S],[0,1]],[[S,S],[S,-S],[1,0]],[[S,-S],[-S,-S],[0,-1]],[[-S,-S],[-S,S],[-1,0]]]){if((cam.x-a[0])*n[0]+(cam.z-a[1])*n[1]<0)continue;quad(D,[a[0],0,a[1]],[b[0],0,b[1]],[a[0],-1.2,a[1]],[b[0],-1.2,b[1]],mul(e,.75),mul(e,.12),1)}
  const u=use(prog.col);gl.uniform1f(u.k,dim);flush(D)}
// ---- 조각 효과 ----
const parts=[];let dim=1,dimT=1;
function add(o){if(parts.length<420)parts.push(Object.assign({x:0,y:0,z:0,vx:0,vy:0,vz:0,g:0,s:.05,gs:0,t:0,l:.4,c:[1,1,1],a:1,k:0,rot:0,str:0},o))}
function impact(x,y,z,dir,p,kind){// p 0~1.4
  const f=.55+p*1.1,cx=cam.rx,cz=cam.rz,ox=-cam.fx*.35,oz=-cam.fz*.35;x+=ox;z+=oz;
  if(kind==='block'){add({x,y,z,s:.16,gs:1.4,l:.13,c:[.75,.85,1],k:2,a:.9});add({x,y,z,s:.2,gs:-.6,l:.09,c:[.7,.8,1],k:1,a:.6,rot:rnd(0,6)});for(let i=0;i<5;i++)add({x,y,z,vx:rnd(-2,2)*cx,vz:rnd(-2,2)*cz,vy:rnd(-.5,2),g:6,s:.014,l:.25,c:[.8,.9,1]});return}
  add({x,y,z,s:.34*f,gs:-.7,l:.11+p*.05,c:[1,.95,.75],k:1,a:1.5,rot:rnd(0,6)});add({x,y,z,s:.5*f,gs:.8,l:.07+p*.04,c:[1,.55,.15],k:1,a:.9,rot:rnd(0,6)});add({x,y,z,s:.14*f,gs:3.2*f,l:.2+p*.08,c:[1,.9,.7],k:2,a:1});if(p>.6)add({x,y,z,s:.1,gs:6*f,l:.26,c:[1,.4,.2],k:2,a:.8});
  add({x,y,z,s:.55*f,gs:0,l:.12,c:[1,.8,.5],k:0,a:.8});
  const n=14+p*34|0;for(let i=0;i<n;i++){const a=rnd(-1.2,1.35),v=rnd(1.5,5.5)*(.6+p*.7),h=Math.cos(a)*v*dir;add({x,y:y+rnd(-.05,.08),z,vx:h*cx+rnd(-.5,.5),vz:h*cz+rnd(-.5,.5),vy:Math.sin(a)*v+.7,g:9,s:rnd(.007,.018)*(1+p*.35),str:.035,l:rnd(.25,.65),c:kind==='body'?[.8,.85,.9]:[.85,.93,1],a:.85})}
  for(let i=0;i<4+p*8;i++){const a=rnd(0,TAU),v=rnd(4,8)*f;add({x,y,z,vx:Math.cos(a)*v*cx,vz:Math.cos(a)*v*cz,vy:Math.sin(a)*v,s:.012+.012*p,str:.075,l:rnd(.07,.16),c:[1,.88,.55],a:1.2,k:3})}}
function dust(x,z,n){for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(.4,1.8);add({x,y:.06,z,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:rnd(.1,.7),g:.6,s:rnd(.05,.16),gs:.35,l:rnd(.4,.9),c:[.3,.28,.25],a:.3})}}
function guard(x,y,z,dir){for(let i=0;i<9;i++)add({x,y,z,vx:rnd(2,5)*dir*cam.rx,vz:rnd(2,5)*dir*cam.rz,vy:rnd(1,3.4),g:9,s:.02,l:1,c:[.95,.95,1],str:.02});add({x,y,z,vx:3.4*dir*cam.rx,vz:3.4*dir*cam.rz,vy:3.6,g:8,s:.05,l:1.3,c:[1,1,1],a:1.4})}
function drawFx(dt,time,ex){const D=buf.fx,cx=cam.rx,cz=cam.rz;
  if(Math.random()<dt*(3+ex*26)){const a=Math.atan2(cam.fx,cam.fz)+rnd(-.6,.6),r=9.9;add({x:Math.sin(a)*r,y:rnd(-.3,2.9),z:Math.cos(a)*r,s:rnd(.12,.34),gs:-.8,l:.11,c:[.85,.95,1],a:1.5,k:1,rot:rnd(0,6)})}
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;if(p.t>=p.l){parts[i]=parts[parts.length-1];parts.pop();continue}p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.g&&p.y<.02){p.y=.02;p.vx*=.3;p.vz*=.3;p.vy=0}p.s=Math.max(.001,p.s+p.gs*dt);
   const k=1-p.t/p.l,al=p.a*Math.min(1,k*1.8);let ux,uy,vx,vy;if(p.str){const h=p.vx*cx+p.vz*cz,L=Math.hypot(h,p.vy)||1,ln=p.s+L*p.str;ux=h/L*ln;uy=p.vy/L*ln;vx=-p.vy/L*p.s;vy=h/L*p.s}else{const c=Math.cos(p.rot),s=Math.sin(p.rot);ux=c*p.s;uy=s*p.s;vx=-s*p.s;vy=c*p.s}
   if(D.n+6>D.max)continue;const q=(a,b)=>{const d=D.d,j=D.n*D.st,h=ux*a+vx*b;d[j]=p.x+cx*h;d[j+1]=p.y+uy*a+vy*b;d[j+2]=p.z+cz*h;d[j+3]=p.c[0];d[j+4]=p.c[1];d[j+5]=p.c[2];d[j+6]=al;d[j+7]=a;d[j+8]=b;d[j+9]=p.k;D.n++};q(-1,-1);q(1,-1);q(-1,1);q(1,-1);q(1,1);q(-1,1)}
  if(D.n){use(prog.fx);gl.blendFunc(gl.ONE,gl.ONE);flush(D);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}}
function beams(){const D=buf.dyn;for(const[x,z]of[[-2,-2],[2,-2],[-2,2],[2,2]]){if((x-cam.x)*cam.fx+(z-cam.z)*cam.fz<2)continue;const c=[.5,.46,.36];quad(D,[x-cam.rx*.15,5.4,z-cam.rz*.15],[x+cam.rx*.15,5.4,z+cam.rz*.15],[x-cam.rx*1.3,0,z-cam.rz*1.3],[x+cam.rx*1.3,0,z+cam.rz*1.3],c,[0,0,0],.32*dim)}
  if(D.n){gl.blendFunc(gl.SRC_ALPHA,gl.ONE);const u=use(prog.col);gl.uniform1f(u.k,1);flush(D);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}}
function draw(list,o,dt,time){resizeIf();setCam();dim=lerp(dim,dimT,Math.min(1,dt*(dimT<dim?60:7)));dimT=1;for(const r of rope){r.v+=(-r.p*190-r.v*7)*dt;r.p+=r.v*dt;r.p=cl(r.p,-.3,.55)}
  gl.clearColor(.012,.012,.02,1);gl.clear(gl.COLOR_BUFFER_BIT);
  let u=use(prog.tx);gl.uniform1i(u.C,0);gl.uniform1f(u.time,time);gl.uniform1f(u.mode,1);const d=dim*(o.crowd===undefined?.92:o.crowd);gl.uniform4f(u.k,d,d,d,.4+(o.ex||0)*2.4);tx(0,tex.crowd);gl.bindVertexArray(buf.crowd);gl.drawArrays(gl.TRIANGLES,0,buf.crowdN);
  apron();u=use(prog.tx);gl.uniform1f(u.mode,0);gl.uniform4f(u.k,dim,dim,dim,0);tx(0,tex.floor);gl.bindVertexArray(buf.floor);gl.drawArrays(gl.TRIANGLES,0,buf.floorN);
  beams();ropes(false);
  // 바닥 그림자: 몸 모양 + 닿은 자리의 짙은 얼룩
  const E=buf.dyn;for(const s of list){const ly=s.fr==='h10',w=ly?1.05:s.fr==='h9'?.8:.42,h=ly?.34:.2,a=(ly?.75:.6)/(1+(s.y||0)*2.5),cx=s.x+(ly?0:(s.ox||0)*cam.rx),cz=s.z;for(let i=0;i<14;i++){const p=q=>{const c=Math.cos(q/14*TAU)*w,n=Math.sin(q/14*TAU)*h;return[cx+cam.rx*c+cam.fx*n,.005,cz+cam.rz*c+cam.fz*n]},A=p(i),B=p(i+1);vtx(E,cx,.005,cz,[0,0,0],a);vtx(E,A[0],A[1],A[2],[0,0,0],0);vtx(E,B[0],B[1],B[2],[0,0,0],0)}}
  use(prog.col);flush(E);for(const s of list)if(s.fr!=='h10'&&s.fr!=='h9')sprite(s,true);
  list.sort((a,b)=>((b.x-cam.x)*cam.fx+(b.z-cam.z)*cam.fz+(b.pri||0))-((a.x-cam.x)*cam.fx+(a.z-cam.z)*cam.fz+(a.pri||0)));for(const s of list){if(s.ghost)for(const g of s.ghost)sprite(Object.assign({},s,g,{ghost:null}));sprite(s)}
  drawFx(dt,time,o.ex||0);if(!o.noFront)ropes(true)}
let lw=0,lh=0;function resizeIf(){if(cv.clientWidth!==lw||cv.clientHeight!==lh){lw=cv.clientWidth;lh=cv.clientHeight;resize()}}
return{init,loadBase,loadSheet,draw,cam,project,impact,dust,guard,ropeHit,setFloor,add,RING,PX,get ref(){return ref},dimTo:v=>{dimT=Math.min(dimT,v)},get W(){return W},get H(){return H},
  get scale(){return scale},setScale:s=>{scale=s;resize()},setMax:p=>{maxPx=p;resize()},clearFx:()=>{parts.length=0},gl:()=>gl,RINGS}
})();
