// Scene engine: draws the village, the squad, particles and slashes with WebGL, then one finishing pass
// (split screen, shock ring, speed blur, night, ink). Everything on screen goes through the same light.
"use strict";
const ENG=(()=>{
const cv=document.getElementById("scene"),gl=cv.getContext("webgl",{alpha:false,antialias:false,powerPreference:"high-performance"});
if(!gl)return null;
const E={W:390,H:844,g:[1,0,0],t:0,cam:{x:0,y:0,z:0,roll:0,shx:0,shy:0},post:{split:0,ang:-.62,off:0,gap:0,ring:-1,rx:.5,ry:.5,blur:0,ink:0,night:0,exp:1,vig:.35,chr:0,white:0,line:0,lp:0},parts:[],layers:[],fx:[]};
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o)+s.slice(0,80));return o};
const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,"precision highp float;"+f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u,a:gl.getAttribLocation(p,"a")}};
// sprites: a bending grid, so capes and hair can sway
const S=prog(`attribute vec2 a;uniform vec3 G;uniform vec4 R;uniform vec2 V;uniform vec4 T;uniform vec4 Q;uniform vec4 W;varying vec2 u;varying vec2 sp;
void main(){u=a;vec2 q=a-vec2(.5,1.);float up=1.-a.y,sd=a.x-W.w;
q.y*=1.+W.x*sin(T.x*2.1+T.y)*up;q.x+=W.y*sin(T.x*1.7+T.y+a.y*3.)*up*up;
float h=smoothstep(.02,.5,sd);q.x+=W.z*h*sin(T.x*3.1+a.x*7.+a.y*5.+T.y)*.6;q.y+=W.z*h*cos(T.x*2.6+a.x*8.+T.y);
vec2 p=q*R.zw;float c=cos(T.z),s=sin(T.z);p=mat2(c,s,-s,c)*p;p+=R.xy;p=(p-vec2(195.,422.)-Q.xy)*Q.z;c=cos(Q.w);s=sin(Q.w);p=mat2(c,s,-s,c)*p;sp=p;p=p*G.x+G.yz;gl_Position=vec4(p.x/V.x*2.,-p.y/V.y*2.,0.,1.);}`,
`uniform sampler2D X;uniform vec4 M;uniform vec4 A;uniform vec4 C;varying vec2 u;varying vec2 sp;void main(){vec4 c=texture2D(X,u);float ht=0.;if(C.w!=0.){float d=dot(sp,C.xy)-C.z;if(d*C.w<0.)discard;if(abs(C.w)<1.5)ht=exp(-abs(d)*.11)*1.1+exp(-abs(d)*.6);}c.rgb*=M.rgb;c.rgb+=vec3(1.,.46,.12)*ht*c.a;c.rgb=mix(c.rgb,A.rgb*c.a,A.a);gl_FragColor=c*M.a;}`);
// strokes and glows made in the shader
const X=prog(`attribute vec2 a;uniform vec3 G;uniform vec4 R;uniform vec2 V;uniform float g;uniform vec4 Q;varying vec2 u;void main(){u=a*2.-1.;vec2 p=u*R.zw*.5;float c=cos(g),s=sin(g);p=mat2(c,s,-s,c)*p+R.xy;p=(p-vec2(195.,422.)-Q.xy)*Q.z;c=cos(Q.w);s=sin(Q.w);p=mat2(c,s,-s,c)*p;p=p*G.x+G.yz;gl_Position=vec4(p.x/V.x*2.,-p.y/V.y*2.,0.,1.);}`,
`uniform float m,k,t;uniform vec4 C;varying vec2 u;float n(vec2 p){return fract(sin(dot(floor(p),vec2(12.9,78.2)))*43758.5);}
void main(){float a=0.;vec3 c=C.rgb;float r=length(u);
if(m<.5){a=pow(max(0.,1.-r),2.2);}
else if(m<1.5){float d=length(u-vec2(0.,.55*1.)),e=length(u-vec2(0.,.86));float o=smoothstep(1.,.97,d)*smoothstep(.86,.95,e);float w=clamp((u.x+1.)*.5,0.,1.);o*=smoothstep(k-1.,k-.55,w)*smoothstep(k+.02,k-.06,w);a=o;c=mix(c,vec3(1.),smoothstep(.90,.99,e)*(1.-smoothstep(.97,1.05,e))*.9);}
else if(m<2.5){float w=(1.-abs(u.x));float y=abs(u.y)/max(.001,pow(w,.5));a=smoothstep(1.,.15,y);c=mix(c,vec3(1.),smoothstep(.5,.0,y));}
else if(m<3.5){float q=abs(r-k);a=smoothstep(.10*(1.-k*.6),0.,q)*(1.-k);}
else if(m<4.5){float g=atan(u.y,u.x)*28.;float s=n(vec2(g,floor(t*14.)));a=step(.62,s)*smoothstep(k,1.1,r)*(.35+.65*n(vec2(g,3.)));}
else{float y=u.y*.5+.5;float f=sin(u.x*9.+t*6.)*.08+sin(u.x*21.-t*9.)*.05;a=smoothstep(k+f,k+f-.03,y);c=mix(c,vec3(1.,.95,.7),smoothstep(k-.5,k,y)*.6);a*=smoothstep(1.,.96,r);}
a*=C.a;gl_FragColor=vec4(c*a,a*(m<4.5&&m>3.5?1.:.0)+(m>4.5?a:0.));}`);
const P=prog(`attribute vec4 a;attribute vec4 b;uniform vec3 G;uniform vec2 V;uniform vec4 Q;uniform float d;varying vec4 c;varying float k;void main(){vec2 p=(a.xy-vec2(195.,422.)-Q.xy)*Q.z;float g=cos(Q.w),s=sin(Q.w);p=mat2(g,s,-s,g)*p;p=p*G.x+G.yz;gl_Position=vec4(p.x/V.x*2.,-p.y/V.y*2.,0.,1.);gl_PointSize=a.z*d*Q.z*G.x;c=b;k=a.w;}`,
`varying vec4 c;varying float k;void main(){vec2 u=gl_PointCoord*2.-1.;float a;if(k<.5)a=pow(max(0.,1.-length(u)),1.6);else if(k<1.5){float q=k-1.;float g=q*6.283*2.;u=mat2(cos(g),sin(g),-sin(g),cos(g))*u;a=step(abs(u.x)*1.1+abs(u.y)*2.6,1.);}else if(k<2.75){float g=(k-2.)*12.566;u=mat2(cos(g),sin(g),-sin(g),cos(g))*u;a=step(length(vec2(u.x*1.,u.y*(1.9+u.x))),.82);}else{a=pow(max(0.,1.-length(u)),1.25);}gl_FragColor=vec4(c.rgb*c.a*a,(k<.5?0.:c.a*a));}`);
P.b=gl.getAttribLocation(P.p,"b");
const F=prog(`attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x,a.y);gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,0.,1.);}`,
`uniform sampler2D X;uniform vec2 V;uniform vec4 sp;uniform vec4 rg;uniform vec4 fx;uniform vec4 gx;uniform vec3 gr;uniform vec2 ln;uniform float t;varying vec2 u;
vec3 S(vec2 p){p=clamp(p,.001,.999);return texture2D(X,vec2(p.x,1.-p.y)).rgb;}float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 p=u,px=(p-.5)*V;vec2 n=vec2(-sin(sp.x),cos(sp.x)),d=vec2(cos(sp.x),sin(sp.x));float s=dot(px,n)-sp.w,along=dot(px,d);vec3 gap=vec3(0.);float inG=0.;
if(sp.y>0.||sp.z>0.){float g=sp.z*(1.+.0*along);float sd=sign(s);if(abs(s)<g){inG=1.;float q=1.-abs(s)/max(g,.001);gap=mix(vec3(1.,.96,.92),vec3(.86,.04,.12),smoothstep(0.,.35,q));gap=mix(gap,vec3(.05,.0,.04),smoothstep(.3,.75,q));}px-=n*sd*g;px+=d*sd*sp.y;p=px/V+.5;vec2 e=max(-p,p-1.);float o=max(e.x*V.x,e.y*V.y);if(o>0.&&inG<.5){inG=1.;gap=mix(vec3(.90,.05,.14),vec3(.05,.0,.04),smoothstep(0.,9.,o));}}
vec2 q=(p-rg.xy)*V;float r=length(q)/V.x;if(rg.z>=0.){float w=r-rg.z;float a=exp(-w*w*260.)*rg.w;p-=normalize(q+.001)*a*.05;}
vec3 c;if(fx.x>.001||fx.w>.001){c=vec3(0.);vec2 o=(p-rg.xy);float j=h(u*V+t)*.5;for(int i=0;i<8;i++){float k=(float(i)+j)/8.;vec2 e=p-o*k*fx.x;vec3 m=S(e);if(fx.w>.001){m.r=S(e+vec2(fx.w,0.)).r;m.b=S(e-vec2(fx.w,0.)).b;}c+=m;}c/=8.;}else c=S(p);
float l=dot(c,vec3(.3,.59,.11));vec3 nt=l*vec3(.22,.26,.55)+c*c*vec3(.55,.12,.30);c=mix(c,nt,fx.z);
float b=smoothstep(.13,.16,l)*.26+smoothstep(.30,.34,l)*.30+smoothstep(.55,.60,l)*.44;vec3 ik=mix(vec3(.035,.02,.06),vec3(.95,.92,.90),b);float rd=smoothstep(.10,.22,c.r-max(c.g,c.b))*step(.25,c.r);ik=mix(ik,vec3(.86,.06,.14),rd);c=mix(c,ik,fx.y);
c*=gx.x*gr;float v=length((u-.5)*vec2(1.05,1.0));c*=1.-gx.y*smoothstep(.32,.80,v);if(ln.x>0.){float w=abs(dot((u-.5)*V,n)-sp.w),al=dot((u-.5)*V,d)/V.y+.5;float hd=smoothstep(ln.y,ln.y-.12,al);c+=(exp(-w*w*.12/ln.x)*1.3+exp(-w*.05)*.5*vec3(1.,.35,.45))*hd*ln.x;}
c=mix(c,gap,inG);c=mix(c,vec3(1.),gx.z);c+=(h(u*V+t)-.5)*.022;gl_FragColor=vec4(c,1.);}`);
// buffers
const N=14,gv=[],gi=[];for(let y=0;y<=N;y++)for(let x=0;x<=N;x++)gv.push(x/N,y/N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*(N+1)+x;gi.push(i,i+1,i+N+1,i+1,i+N+2,i+N+1)}
const bG=gl.createBuffer(),bI=gl.createBuffer(),bQ=gl.createBuffer(),bP=gl.createBuffer(),PM=900,pd=new Float32Array(PM*8);
gl.bindBuffer(gl.ARRAY_BUFFER,bG);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(gv),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bI);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(gi),gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,bQ);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,bP);gl.bufferData(gl.ARRAY_BUFFER,pd.byteLength,gl.DYNAMIC_DRAW);
let fb,ft;
E.size=(w,h)=>{E.W=w;E.H=h;E.d=Math.min(2,window.devicePixelRatio||1)*(E.q||1);cv.width=Math.round(w*E.d);cv.height=Math.round(h*E.d);if(ft)gl.deleteTexture(ft);ft=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,ft);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,cv.width,cv.height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);fb=fb||gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ft,0)};
const up=(i,w,h)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return{t,w,h}};
E.canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return up(c,w,h)};
// design point -> screen pixels, and -> 0..1 for the finishing pass
E.at=(x,y,dp=1)=>{const q=Q(dp);return[(x-195-q[0])*q[2]*E.g[0]+E.g[1]+E.W/2,(y-422-q[1])*q[2]*E.g[0]+E.g[2]+E.H/2]};
E.to1=(x,y,dp)=>{const[a,b]=E.at(x,y,dp),q=Q(1),k=q[2]*E.g[0];return[(a-E.W/2-E.g[1])/k+195+q[0],(b-E.H/2-E.g[2])/k+422+q[1]]};
E.clipY=(y,dp=1)=>{const q=Q(dp);return[0,1,(y-422-q[1])*q[2],-2]};
E.free=t=>{if(t&&t.t){gl.deleteTexture(t.t);t.t=null}};
E.tex=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{try{ok(up(i,i.width,i.height))}catch(e){no(e)}};i.onerror=()=>no(Error("missing "+src));i.src=src});
// depth: 0 = far away (hardly moves), 1 = the plane the squad stands on, above 1 = closer than that
const Q=dp=>{const c=E.cam,z=1+c.z*dp;return[(c.x*dp+c.shx*(.4+.6*dp)),(c.y*dp+c.shy*(.4+.6*dp)),z,c.roll*Math.min(1,.4+dp*.6)]};
const attr=(l,n,s=0,o=0)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,s,o)};
const drawS=o=>{if(!o.tex||o.a<=0)return;const u=S.u;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,o.tex.t);gl.uniform4f(u.R,o.x,o.y,o.w*(o.flip?-1:1),o.h);gl.uniform4f(u.T,E.t,o.ph||0,o.rot||0,0);const q=Q(o.dp??1);gl.uniform4f(u.Q,...q);const w=o.sway||[0,0,0,.5];gl.uniform4f(u.W,...w);const m=o.mul||[1,1,1];gl.uniform4f(u.M,m[0],m[1],m[2],o.a??1);const a=o.add||[0,0,0,0];gl.uniform4f(u.A,...a);const c=o.cut||[0,0,0,0];gl.uniform4f(u.C,...c);gl.drawElements(gl.TRIANGLES,gi.length,gl.UNSIGNED_SHORT,0)};
const drawX=f=>{const u=X.u;gl.uniform4f(u.R,f.x,f.y,f.w,f.h);gl.uniform1f(u.g,f.rot||0);gl.uniform4f(u.Q,...Q(f.dp??1));gl.uniform1f(u.m,f.m);gl.uniform1f(u.k,f.k||0);gl.uniform1f(u.t,E.t);gl.uniform4f(u.C,...f.c);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
E.draw=()=>{gl.viewport(0,0,cv.width,cv.height);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.clearColor(.06,.04,.1,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
let mode="";const use=m=>{if(m===mode)return;mode=m;if(m==="s"){gl.useProgram(S.p);gl.uniform1i(S.u.X,1);gl.bindBuffer(gl.ARRAY_BUFFER,bG);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bI);attr(S.a,2);gl.uniform2f(S.u.V,E.W,E.H);gl.uniform3f(S.u.G,...E.g)}else{gl.useProgram(X.p);gl.bindBuffer(gl.ARRAY_BUFFER,bQ);attr(X.a,2);gl.uniform2f(X.u.V,E.W,E.H);gl.uniform3f(X.u.G,...E.g)}};
for(const l of E.layers){if(l.hide)continue;if(l.m!==undefined){use("x");drawX(l)}else{use("s");drawS(l)}}for(const f of E.fx){use("x");drawX(f)}
let n=0;for(const p of E.parts){if(n>=PM)break;const o=n*8;pd[o]=p.x;pd[o+1]=p.y;pd[o+2]=p.s;pd[o+3]=p.k===0?0:p.k+((p.r||0)%1+1)%1*.499;pd[o+4]=p.c[0];pd[o+5]=p.c[1];pd[o+6]=p.c[2];pd[o+7]=p.a;n++}
if(n){gl.useProgram(P.p);gl.bindBuffer(gl.ARRAY_BUFFER,bP);gl.bufferSubData(gl.ARRAY_BUFFER,0,pd.subarray(0,n*8));attr(P.a,4,32,0);attr(P.b,4,32,16);gl.uniform2f(P.u.V,E.W,E.H);gl.uniform3f(P.u.G,...E.g);gl.uniform4f(P.u.Q,...Q(1));gl.uniform1f(P.u.d,E.d);gl.drawArrays(gl.POINTS,0,n);gl.disableVertexAttribArray(P.b)}
gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.BLEND);gl.useProgram(F.p);gl.activeTexture(gl.TEXTURE2);gl.uniform1i(F.u.X,2);gl.bindTexture(gl.TEXTURE_2D,ft);gl.bindBuffer(gl.ARRAY_BUFFER,bQ);attr(F.a,2);const p=E.post,u=F.u;gl.uniform2f(u.V,E.W,E.H);gl.uniform4f(u.sp,p.ang,p.split,p.gap,p.off);gl.uniform4f(u.rg,p.rx,p.ry,p.ring,Math.max(0,1-p.ring));gl.uniform4f(u.fx,p.blur,p.ink,p.night,p.chr);gl.uniform4f(u.gx,p.exp,p.vig,p.white,0);gl.uniform3f(u.gr,...(p.grade||[1,1,1]));gl.uniform2f(u.ln,p.line,p.lp);gl.uniform1f(u.t,E.t%10);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
E.tick=dt=>{E.t+=dt;for(let i=E.parts.length;i--;){const p=E.parts[i];p.l-=dt;if(p.l<=0){E.parts.splice(i,1);continue}p.vx*=1-(p.dr||0)*dt;p.vy=p.vy*(1-(p.dr||0)*dt)+(p.g||0)*dt;p.x+=p.vx*dt+(p.w?Math.sin(E.t*2+p.w)*12*dt:0);p.y+=p.vy*dt;p.r=(p.r||0)+(p.vr||0)*dt;p.a=p.a0*Math.min(1,p.l/(p.f||.4))*Math.min(1,(p.L-p.l)/.12+.05)}};
E.put=p=>{if(E.parts.length<PM-20)E.parts.push(Object.assign({x:0,y:0,vx:0,vy:0,s:6,k:0,c:[1,1,1],a0:1,L:p.l||1,l:1,a:0},p))};
cv.addEventListener("webglcontextlost",e=>{e.preventDefault();setTimeout(()=>location.reload(),300)});
return E})();
