// 라스트 벨 - 그래픽 엔진(WebGL2). 외부 라이브러리 없음.
'use strict';
const clamp=(x,a,b)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s], mad=(a,b,s)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], len=a=>Math.hypot(a[0],a[1],a[2]);
const norm=a=>{const l=len(a)||1e-9;return[a[0]/l,a[1]/l,a[2]/l]}, lerp3=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)], dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const rng=seed=>{let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const hex=h=>{const n=parseInt(h.slice(1),16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255].map(c=>Math.pow(c,2.2))};
// 4x4 행렬(열 우선)
const M={
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
  basis(x,y,z,o){return new Float32Array([x[0],x[1],x[2],0,y[0],y[1],y[2],0,z[0],z[1],z[2],0,o[0],o[1],o[2],1])},
  id(){return M.basis([1,0,0],[0,1,0],[0,0,1],[0,0,0])},
  persp(f,a,n,r){const t=1/Math.tan(f/2),o=new Float32Array(16);o[0]=t/a;o[5]=t;o[10]=(r+n)/(n-r);o[11]=-1;o[14]=2*r*n/(n-r);return o},
  look(e,t,u){const z=norm(sub(e,t)),x=norm(cross(u,z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])},
  invRigid(m){const x=[m[0],m[1],m[2]],y=[m[4],m[5],m[6]],z=[m[8],m[9],m[10]],o=[m[12],m[13],m[14]];return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,o),-dot(y,o),-dot(z,o),1])},
  pt(m,p){return[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]]}
};
// 거리 함수(SDF) 조각
const SD={
  smin(a,b,k){const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},
  smax(a,b,k){return-SD.smin(-a,-b,k)},
  sph(x,y,z,cx,cy,cz,r){return Math.hypot(x-cx,y-cy,z-cz)-r},
  ell(x,y,z,cx,cy,cz,a,b,c){x-=cx;y-=cy;z-=cz;const k0=Math.sqrt(x*x/(a*a)+y*y/(b*b)+z*z/(c*c)),k1=Math.sqrt(x*x/(a*a*a*a)+y*y/(b*b*b*b)+z*z/(c*c*c*c));return k1<1e-6?-Math.min(a,b,c):k0*(k0-1)/k1},
  cone(x,y,z,ax,ay,az,ra,bx,by,bz,rb){const px=x-ax,py=y-ay,pz=z-az,dx=bx-ax,dy=by-ay,dz=bz-az;let h=(px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz);h=h<0?0:h>1?1:h;return Math.hypot(px-dx*h,py-dy*h,pz-dz*h)-(ra+(rb-ra)*h)}
};
// 거리 함수를 부드러운 삼각형 면으로 바꾼다(surface nets). 그늘(AO)도 함께 굽는다.
function netMesh(f,lo,hi,h){
  const nx=Math.ceil((hi[0]-lo[0])/h)+1,ny=Math.ceil((hi[1]-lo[1])/h)+1,nz=Math.ceil((hi[2]-lo[2])/h)+1,g=new Float32Array(nx*ny*nz),B=4,R=h*B*.9;
  for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){
    const d=f(lo[0]+(i+1.5)*h,lo[1]+(j+1.5)*h,lo[2]+(k+1.5)*h),far=Math.abs(d)>R*1.7;
    for(let c=k;c<Math.min(k+B,nz);c++)for(let b=j;b<Math.min(j+B,ny);b++)for(let a=i;a<Math.min(i+B,nx);a++)g[a+nx*(b+ny*c)]=far?d:f(lo[0]+a*h,lo[1]+b*h,lo[2]+c*h)}
  const id=new Int32Array(nx*ny*nz).fill(-1),P=[],N=[],A=[],I=[],e=h*.5;
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    const o=i+nx*(j+ny*k);let m=0,sx=0,sy=0,sz=0,n=0;const v=[];
    for(let c=0;c<8;c++){const d=g[o+(c&1)+nx*((c>>1&1)+ny*(c>>2))];v.push(d);if(d<0)m|=1<<c}
    if(m===0||m===255)continue;
    for(let a=0;a<8;a++)for(let s=0;s<3;s++){const b=a|1<<s;if(b===a)continue;if((v[a]<0)!==(v[b]<0)){const t=v[a]/(v[a]-v[b]);sx+=(a&1)+(s===0?t:0);sy+=(a>>1&1)+(s===1?t:0);sz+=(a>>2)+(s===2?t:0);n++}}
    let x=lo[0]+(i+sx/n)*h,y=lo[1]+(j+sy/n)*h,z=lo[2]+(k+sz/n)*h,gx=f(x+e,y,z)-f(x-e,y,z),gy=f(x,y+e,z)-f(x,y-e,z),gz=f(x,y,z+e)-f(x,y,z-e),l=Math.hypot(gx,gy,gz)||1;gx/=l;gy/=l;gz/=l;
    const d=clamp(f(x,y,z),-h,h);x-=gx*d;y-=gy*d;z-=gz*d;id[o]=P.length/3;P.push(x,y,z);N.push(gx,gy,gz);
    A.push(clamp(.35+.65*(f(x+gx*.03,y+gy*.03,z+gz*.03)/.03*.5+f(x+gx*.07,y+gy*.07,z+gz*.07)/.07*.5),.2,1))}
  const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=i+nx*(j+ny*k),s=g[o]<0,X=1,Y=nx,Z=nx*ny;
    if(s!==(g[o+X]<0))quad(id[o-Y-Z],id[o-Z],id[o],id[o-Y],s);
    if(s!==(g[o+Y]<0))quad(id[o-X-Z],id[o-X],id[o],id[o-Z],s);
    if(s!==(g[o+Z]<0))quad(id[o-X-Y],id[o-Y],id[o],id[o-X],s)}
  return{P,N,A,I}
}
// 상자, 원기둥 등 배경 조립용
class Geo{constructor(){this.P=[];this.N=[];this.C=[];this.I=[]}
  v(p,n,c,e=0){this.P.push(...p);this.N.push(...n);this.C.push(c[0],c[1],c[2],e);return this.P.length/3-1}
  quad(a,b,c,d,col,e=0){const n=norm(cross(sub(b,a),sub(d,a))),i=this.v(a,n,col,e);this.v(b,n,col,e);this.v(c,n,col,e);this.v(d,n,col,e);this.I.push(i,i+1,i+2,i,i+2,i+3)}
  box(c,s,col,e=0){const[x,y,z]=c,[a,b,d]=[s[0]/2,s[1]/2,s[2]/2],p=(i,j,k)=>[x+a*i,y+b*j,z+d*k];
    this.quad(p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1),col,e);this.quad(p(1,-1,-1),p(-1,-1,-1),p(-1,1,-1),p(1,1,-1),col,e);this.quad(p(1,-1,1),p(1,-1,-1),p(1,1,-1),p(1,1,1),col,e);this.quad(p(-1,-1,-1),p(-1,-1,1),p(-1,1,1),p(-1,1,-1),col,e);this.quad(p(-1,1,1),p(1,1,1),p(1,1,-1),p(-1,1,-1),col,e);this.quad(p(-1,-1,-1),p(1,-1,-1),p(1,-1,1),p(-1,-1,1),col,e)}
  tube(a,b,ra,rb,col,e=0,n=10,cap=true){const y=norm(sub(b,a)),x=norm(cross(y,Math.abs(y[1])>.9?[1,0,0]:[0,1,0])),z=cross(x,y),s=this.P.length/3;
    for(let i=0;i<=n;i++){const t=i/n*Math.PI*2,d=add(mul(x,Math.cos(t)),mul(z,Math.sin(t)));this.v(mad(a,d,ra),d,col,e);this.v(mad(b,d,rb),d,col,e)}
    for(let i=0;i<n;i++){const q=s+i*2;this.I.push(q,q+1,q+2,q+2,q+1,q+3)}
    if(cap)for(const[c,r,k]of[[a,ra,-1],[b,rb,1]]){const m=this.v(c,mul(y,k),col,e);for(let i=0;i<=n;i++){const t=i/n*Math.PI*2;this.v(add(c,add(mul(x,Math.cos(t)*r),mul(z,Math.sin(t)*r))),mul(y,k),col,e)}for(let i=0;i<n;i++)k>0?this.I.push(m,m+2+i,m+1+i):this.I.push(m,m+1+i,m+2+i)}}
  ball(c,r,col,e=0,n=10,m=7,sy=1){const s=this.P.length/3;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=j/m*Math.PI,b=i/n*Math.PI*2,d=[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)];this.v([c[0]+d[0]*r,c[1]+d[1]*r*sy,c[2]+d[2]*r],d,col,e)}
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const q=s+j*(n+1)+i;this.I.push(q,q+1,q+n+1,q+1,q+n+2,q+n+1)}}
}
const VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNor;layout(location=2) in vec4 aCol;
#ifdef SKIN
layout(location=3) in uvec4 aB;layout(location=4) in vec4 aW;uniform mat4 uB[17];
#endif
uniform mat4 uVP,uM;
#ifdef SHADOW
void main(){
#else
uniform mat4 uL;out vec3 vP,vN,vR;out vec4 vC,vS;void main(){
#endif
#ifdef SKIN
mat4 m=uB[aB.x]*aW.x+uB[aB.y]*aW.y+uB[aB.z]*aW.z+uB[aB.w]*aW.w;
#else
mat4 m=uM;
#endif
vec4 p=m*vec4(aPos,1.);gl_Position=uVP*p;
#ifndef SHADOW
vP=p.xyz;vN=mat3(m)*aNor;vR=aPos;vC=aCol;vS=uL*vec4(p.xyz+normalize(vN)*.02,1.);
#endif
}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 vP,vN,vR;in vec4 vC,vS;out vec4 o;
uniform vec3 uEye,uKey,uKeyC,uSky,uGnd,uR0,uR1,uC0,uC1,uFog,uTint;uniform vec4 uMat;uniform vec4 uDmg;uniform int uMode;uniform float uPx,uFlash,uFogD;uniform sampler2DShadow uSh;uniform sampler2D uTex;
float shadow(){vec3 s=vS.xyz/vS.w*.5+.5;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.||s.z>1.)return 1.;s.z-=.0012;
 return .25*(texture(uSh,s+vec3(-uPx,-uPx*.4,0))+texture(uSh,s+vec3(uPx*.4,-uPx,0))+texture(uSh,s+vec3(uPx,uPx*.4,0))+texture(uSh,s+vec3(-uPx*.4,uPx,0)));}
void main(){
 vec3 N=normalize(vN),V=normalize(uEye-vP);if(!gl_FrontFacing)N=-N;
 vec3 alb=vC.rgb*uTint;float ao=1.,em=0.,rough=uMat.x,sp=uMat.y,wrap=uMat.z;
 if(uMode==0)em=vC.a;else if(uMode<3)ao=vC.a;
 if(uMode==3){vec2 uv=vP.xz/6.8+.5;alb=texture(uTex,uv).rgb;alb*=alb;}
 if(uMode==4){o=vec4(pow(texture(uTex,vC.rg).rgb,vec3(1.1))*1.15,1.);return;}
 if(uMode==1)alb=mix(vec3(dot(alb,vec3(.3,.59,.11))),alb,.8);
 if(uMode==2&&uDmg.w>1.5){vec3 q=vR;float w=fwidth(q.y)+.0008,b=smoothstep(1.012-w,1.012+w,q.y),h=1.-smoothstep(.684-w,.684+w,q.y),s=step(.1,abs(q.x))*(1.-smoothstep(-w,w,abs(q.z)-.024-(.95-q.y)*.05));alb=mix(alb,uDmg.rgb*uTint,max(max(b,h),s));}
 if(uMode==1&&uDmg.w>0.){ // 얼굴 상처와 부기
  float l=exp(-dot(vR-vec3(.04,-.005,.075),vR-vec3(.04,-.005,.075))*1900.)*uDmg.x,r=exp(-dot(vR-vec3(-.04,-.005,.075),vR-vec3(-.04,-.005,.075))*1900.)*uDmg.y,n=exp(-dot(vR-vec3(0.,-.03,.1),vR-vec3(0.,-.03,.1))*4500.)*uDmg.z;
  alb=mix(alb,vec3(.30,.05,.09),clamp((l+r)*.62,0.,.75));alb=mix(alb,vec3(.42,.03,.02),clamp(n*.7,0.,.7));}
 float R=max(abs(vP.x),abs(vP.z)),cone=mix(.05,1.,1.-smoothstep(3.3,6.5,R));
 vec3 L=normalize(uKey-vP);float nl=dot(N,L),sh=R<4.6?shadow():1.;
 float d=max((nl+wrap)/(1.+wrap),0.);vec3 key=uKeyC*cone*mix(.0,1.,sh);
 vec3 c=alb*key*d;
 if(uMode==1)c+=alb*vec3(.55,.13,.07)*uKeyC*cone*(1.-smoothstep(0.,.45,abs(nl)))*.2*mix(.4,1.,sh);
 float e=exp2(11.*(1.-rough)+1.),nv=max(dot(N,V),0.),fr=sp+(1.-sp)*pow(1.-nv,5.)*(1.-rough);
 c+=key*fr*pow(max(dot(N,normalize(L+V)),0.),e)*(e+8.)*.03*max(nl,0.);
 vec3 l0=uR0-vP,l1=uR1-vP;float a0=1./(1.+dot(l0,l0)*.02),a1=1./(1.+dot(l1,l1)*.02);l0=normalize(l0);l1=normalize(l1);
 c+=(alb*max(dot(N,l0),0.)+fr*2.*pow(max(dot(N,normalize(l0+V)),0.),e*.5))*uC0*a0*ao;
 c+=(alb*max(dot(N,l1),0.)+fr*2.*pow(max(dot(N,normalize(l1+V)),0.),e*.5))*uC1*a1*ao;
 vec3 am=mix(uGnd,uSky,N.y*.5+.5);c+=alb*am*ao*mix(.35,1.,cone)+am*pow(1.-nv,4.)*(1.-rough)*.5*ao;
 c+=alb*em*4.;c+=uFlash*alb*.5;
 float f=1.-exp(-max(length(uEye-vP)-7.,0.)*uFogD);c=mix(c,uFog,f*(1.-min(em,1.)*.7));
 c*=.56;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.08);o=vec4(pow(clamp(c,0.,1.),vec3(.4545)),1.);
}`;
const VC=`#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNor;layout(location=2) in vec4 aCol;layout(location=5) in vec4 iP;layout(location=6) in vec4 iC;
uniform mat4 uVP;uniform vec3 uKeyC,uC0,uC1,uFog;uniform float uT,uHype;out vec3 vC;
void main(){float ph=iC.a*40.,up=step(1.-uHype*.75,fract(iC.a*7.3));vec3 p=aPos;
 if(aCol.g>.5){p.y+=up*.42*(.75+.25*sin(uT*9.+ph));p.x*=1.+up*.1;}
 p.y+=abs(sin(uT*(3.+3.*fract(iC.a*13.))+ph))*uHype*.13+sin(uT*1.3+ph)*.012;p.x+=sin(uT*1.1+ph)*.02;
 float c=cos(iP.w),s=sin(iP.w);vec3 q=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c)+iP.xyz;vec3 n=vec3(aNor.x*c+aNor.z*s,aNor.y,-aNor.x*s+aNor.z*c);
 vec3 skin=mix(vec3(.55,.32,.2),vec3(.12,.06,.035),fract(iC.a*3.7)),al=aCol.r>.5?skin:aCol.b>.5?vec3(.02,.015,.012)+iC.rgb*.05:iC.rgb;
 vec3 L=normalize(vec3(0.,5.,0.)-q);float D=length(q.xz);vec3 col=al*(uKeyC*.16*max(dot(n,L)*.7+.3,0.)*exp(-(D-4.)*.11)+uC0*.10*max(dot(n,normalize(vec3(-1.,.6,.3))),0.)+uC1*.10*max(dot(n,normalize(vec3(1.,.6,-.3))),0.)+.02);
 col=mix(col,uFog,1.-exp(-max(D-7.,0.)*.035));col*=.34;col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);vC=pow(clamp(col,0.,1.),vec3(.4545));gl_Position=uVP*vec4(q,1.);}`;
const FC=`#version 300 es
precision mediump float;in vec3 vC;out vec4 o;void main(){o=vec4(vC,1.);}`;
const VPt=`#version 300 es
precision highp float;layout(location=0) in vec4 a;layout(location=1) in vec4 c;uniform mat4 uVP;uniform float uH;out vec4 v;void main(){gl_Position=uVP*vec4(a.xyz,1.);gl_PointSize=clamp(a.w*uH/gl_Position.w,1.,256.);v=c;}`;
const FPt=`#version 300 es
precision mediump float;in vec4 v;out vec4 o;void main(){vec2 d=gl_PointCoord*2.-1.;float r=dot(d,d);if(r>1.)discard;float k=1.-r;o=vec4(v.rgb*v.a*k*k,v.a*k*.0);}`;
const FBm=`#version 300 es
precision mediump float;in vec4 v;out vec4 o;void main(){o=vec4(v.rgb*v.a,0.);}`;
const VBm=`#version 300 es
precision highp float;layout(location=0) in vec3 aPos;layout(location=2) in vec4 aCol;uniform mat4 uVP;out vec4 v;void main(){v=aCol;gl_Position=uVP*vec4(aPos,1.);}`;
class Gfx{
  constructor(cv){const gl=this.gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});if(!gl)throw Error('WebGL2');this.cv=cv;this.scale=1;
    const def=(s,d)=>s.replace('300 es\n','300 es\n'+d.map(x=>'#define '+x+'\n').join(''));
    this.pS=this.prog(def(VS,[]),FS);this.pK=this.prog(def(VS,['SKIN']),FS);this.pZ=this.prog(def(VS,['SHADOW']),'#version 300 es\nprecision mediump float;void main(){}');this.pZK=this.prog(def(VS,['SHADOW','SKIN']),'#version 300 es\nprecision mediump float;void main(){}');
    this.pC=this.prog(VC,FC);this.pP=this.prog(VPt,FPt);this.pB=this.prog(VBm,FBm);
    this.shadowSize(1024);this.pb=gl.createBuffer();this.pv=gl.createVertexArray();gl.bindVertexArray(this.pv);gl.bindBuffer(gl.ARRAY_BUFFER,this.pb);gl.bufferData(gl.ARRAY_BUFFER,32*2048,gl.DYNAMIC_DRAW);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16)}gl.bindVertexArray(null);
    gl.enable(gl.DEPTH_TEST);this.parts=[];this.I=M.id();this.wt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.wt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]))}
  prog(v,f){const gl=this.gl,p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    const u={p};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]','');u[k]=gl.getUniformLocation(p,a.name)}return u}
  shadowSize(n){const gl=this.gl;if(this.st)gl.deleteTexture(this.st);this.sn=n;this.st=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.st);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,n,n,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    this.sf=this.sf||gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.sf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.st,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
  mesh(m){const gl=this.gl,va=gl.createVertexArray(),bufs=[];gl.bindVertexArray(va);const at=(i,d,n,t=gl.FLOAT,int=false)=>{const b=gl.createBuffer();bufs.push(b);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);gl.enableVertexAttribArray(i);int?gl.vertexAttribIPointer(i,n,t,0,0):gl.vertexAttribPointer(i,n,t,false,0,0)};
    at(0,new Float32Array(m.P),3);at(1,new Float32Array(m.N),3);at(2,new Float32Array(m.C),4);if(m.B){at(3,new Uint8Array(m.B),4,gl.UNSIGNED_BYTE,true);at(4,new Float32Array(m.W),4)}
    if(m.iP){at(5,new Float32Array(m.iP),4);at(6,new Float32Array(m.iC),4);gl.vertexAttribDivisor(5,1);gl.vertexAttribDivisor(6,1)}
    const ib=gl.createBuffer();bufs.push(ib);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(m.I),gl.STATIC_DRAW);gl.bindVertexArray(null);return{va,bufs,n:m.I.length,inst:m.iP?m.iP.length/4:0}}
  free(m){if(!m)return;const gl=this.gl;m.bufs.forEach(b=>gl.deleteBuffer(b));gl.deleteVertexArray(m.va)}
  tex(cv,old){const gl=this.gl,t=old||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);return t}
  resize(){const w=Math.max(2,Math.round(this.cv.clientWidth*this.scale)),h=Math.max(2,Math.round(this.cv.clientHeight*this.scale));if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h}}
  // items: {mesh, bones|m, mode, mat, tint, dmg, tex, noShadow}
  frame(cam,env,items,crowd,beams,t){const gl=this.gl;this.resize();const W=this.cv.width,H=this.cv.height;
    const lv=M.mul(M.persp(1.0,1,2,14),M.look(env.key,[0,0,0],[0,0,1]));
    gl.depthMask(true);gl.disable(gl.BLEND);const lite=this.scale<.82;this.fc=(this.fc||0)+1;if(!lite||this.fc&1||!this.lv){this.lv=lv;gl.bindFramebuffer(gl.FRAMEBUFFER,this.sf);gl.viewport(0,0,this.sn,this.sn);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);
    for(const sk of[0,1]){const p=sk?this.pZK:this.pZ;gl.useProgram(p.p);gl.uniformMatrix4fv(p.uVP,false,lv);for(const i of items)if(!i.noShadow&&!!i.bones===!!sk){sk?gl.uniformMatrix4fv(p.uB,false,i.bones):gl.uniformMatrix4fv(p.uM,false,i.m||this.I);gl.bindVertexArray(i.mesh.va);gl.drawElements(gl.TRIANGLES,i.mesh.n,gl.UNSIGNED_INT,0)}}}
    gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);const F=env.fog,tm=x=>Math.pow(clamp((x*=.56)*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0,1),.4545);gl.clearColor(tm(F[0]),tm(F[1]),tm(F[2]),1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const vp=this.vp=M.mul(M.persp(cam.fov,W/H,.05,80),M.look(cam.eye,cam.at,cam.up||[0,1,0]));
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.st);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.wt);
    for(const sk of[1,0]){const p=sk?this.pK:this.pS;gl.useProgram(p.p);gl.uniformMatrix4fv(p.uVP,false,vp);gl.uniformMatrix4fv(p.uL,false,lv);gl.uniform1i(p.uSh,1);gl.uniform1i(p.uTex,0);gl.uniform1f(p.uPx,1.3/this.sn);gl.uniform1f(p.uFlash,env.flash||0);gl.uniform1f(p.uFogD,env.fogD||.035);
      for(const[k,v]of[['uEye',cam.eye],['uKey',env.key],['uKeyC',env.keyC],['uSky',env.sky],['uGnd',env.gnd],['uR0',env.r0],['uR1',env.r1],['uC0',env.c0],['uC1',env.c1],['uFog',env.fog]])gl.uniform3fv(p[k],v);
      for(const i of items)if(!!i.bones===!!sk){sk?gl.uniformMatrix4fv(p.uB,false,i.bones):gl.uniformMatrix4fv(p.uM,false,i.m||this.I);gl.uniform1i(p.uMode,i.mode||0);gl.uniform4fv(p.uMat,i.mat||[.8,.04,0,0]);gl.uniform4fv(p.uDmg,i.dmg||[0,0,0,0]);gl.uniform3fv(p.uTint,i.tint||[1,1,1]);if(i.tex)gl.bindTexture(gl.TEXTURE_2D,i.tex);gl.bindVertexArray(i.mesh.va);gl.drawElements(gl.TRIANGLES,i.mesh.n,gl.UNSIGNED_INT,0)}}
    if(crowd){const p=this.pC;gl.useProgram(p.p);gl.uniformMatrix4fv(p.uVP,false,vp);for(const[k,v]of[['uKeyC',env.keyC],['uC0',env.c0],['uC1',env.c1],['uFog',env.fog]])gl.uniform3fv(p[k],v);gl.uniform1f(p.uT,t);gl.uniform1f(p.uHype,env.hype||0);gl.bindVertexArray(crowd.va);gl.drawElementsInstanced(gl.TRIANGLES,crowd.n,gl.UNSIGNED_INT,0,crowd.inst)}
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
    if(beams){gl.useProgram(this.pB.p);gl.uniformMatrix4fv(this.pB.uVP,false,vp);gl.bindVertexArray(beams.va);gl.drawElements(gl.TRIANGLES,beams.n,gl.UNSIGNED_INT,0)}
    const n=Math.min(this.parts.length,2048);if(n){const d=new Float32Array(n*8);for(let i=0;i<n;i++)d.set(this.parts[i],i*8);gl.useProgram(this.pP.p);gl.uniformMatrix4fv(this.pP.uVP,false,vp);gl.uniform1f(this.pP.uH,H);gl.bindVertexArray(this.pv);gl.bindBuffer(gl.ARRAY_BUFFER,this.pb);gl.bufferSubData(gl.ARRAY_BUFFER,0,d);gl.drawArrays(gl.POINTS,0,n)}
    gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)}
}
