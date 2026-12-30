"use strict";
// The village behind every screen: one WebGL picture (sky, far hills or the current world, the gate, the terrace).
// Battle screens show it sharp. Every other screen shows the same place dimmed, in the mood of that screen's element.
const SCENE=(()=>{const E=typeof ENG!=="undefined"&&ENG,B=document.body;if(!E){B.classList.add("noscene");return{ok:false,world(){},pulse(){}}}
 const T={},L={},rnd=(a,b)=>a+Math.random()*(b-a),calm=matchMedia("(prefers-reduced-motion:reduce)").matches,FEET=596;
 const MOOD={leaf:{g:[.97,1.05,.97],c:[[.55,.9,.4],[.95,.8,.3]],k:2},fire:{g:[1.12,.93,.85],c:[[1,.5,.16],[1,.78,.3]],k:0},water:{g:[.84,.97,1.17],c:[[.6,.85,1],[.85,.95,1]],k:0},bolt:{g:[.95,.89,1.18],c:[[.8,.65,1],[1,.95,.6]],k:1},earth:{g:[1.08,1,.87],c:[[.9,.75,.5],[1,.9,.6]],k:3}};
 const SHARP={home:1,adv:1,wave:1};let mood=MOOD.leaf,g0=[1,1,1],dim=1,dimTo=1,last=0,emT=0,u=1,ok=false,flash=0,nextBolt=6;
 const probe=k=>{const p=document.createElement("i");p.style.cssText=`position:fixed;visibility:hidden;width:1px;height:env(safe-area-inset-${k},0px)`;B.append(p);return p},pT=probe("top"),pB=probe("bottom");
 function fit(){const w=innerWidth,h=innerHeight;u=Math.min(w,480)/390;E.size(w,h);const st=pT.offsetHeight,fp=document.getElementById('feetp'),yt=st+72*u,yb=h-(fp?fp.offsetHeight:362*u),k=Math.max((yb-yt)/(FEET-118),u*.75);E.g=[k,0,yb-(FEET-422)*k-h/2];E.g0=[...E.g];E.u=u}
 const lay=(t,dp)=>({tex:T[t],x:195,y:927,w:538,h:970.6,dp,a:1,mul:[1,1,1]}),spr=(t,x,y,h,o)=>Object.assign({tex:T[t],x,y,h,w:h*T[t].w/T[t].h,a:1,dp:1},o);
 function build(){L.sky=lay("sky",.05);L.far=lay("v_far",.14);L.mid=lay("v_mid",.42);L.ter=lay("v_ter",.82);L.c0=spr("cloud0",60,300,96,{dp:.08,a:.9});L.c1=spr("cloud1",340,372,118,{dp:.10});L.c2=spr("cloud2",190,470,96,{dp:.3,a:.75});
  L.moon={m:0,x:204,y:199,w:470,h:470,c:[1,.62,.36,.35],k:0,dp:.05};L.world={tex:null,x:195,y:560,w:560,h:350,dp:.12,a:0,mul:[1,1,1]};L.haze={m:0,x:195,y:470,w:900,h:300,c:[1,.6,.45,.0],dp:.2};
  L.seal={m:0,x:195,y:540,w:430,h:150,c:[.2,1,.55,.3],dp:.82};L.pool={m:0,x:195,y:556,w:520,h:150,c:[1,.86,.72,.28],dp:.9};
  E.layers=[L.sky,L.moon,L.c0,L.far,L.world,L.haze,L.c1,L.c2,L.mid,L.ter,L.seal,L.pool]}
 // the picture seen beyond the gate: a world of the Adventure, or nothing (the far village)
 // (the last three world pictures stay in memory; older ones are released, so a long session cannot pile them up)
 let wsrc="";const WC=new Map();
 function show(src,t){L.world.tex=t;L.world.h=L.world.w*t.h/t.w;L.world.y=258+L.world.h;L.world.a=1;L.far.a=0;L.haze.c[3]=.16;WC.delete(src);WC.set(src,t);
  for(const[k,v]of WC){if(WC.size<=3)break;if(v!==L.world.tex){WC.delete(k);E.free(v)}}}
 function world(src){if(src===wsrc||!ok)return;wsrc=src;if(!src){L.world.a=0;L.far.a=1;L.haze.c[3]=0;return}
  if(WC.has(src))return show(src,WC.get(src));E.tex(src).then(t=>{if(WC.has(src)){E.free(t);t=WC.get(src)}else WC.set(src,t);if(wsrc===src)show(src,t)}).catch(()=>{})}
 function apply(){const k=B.dataset.scr||"home";mood=MOOD[B.dataset.el]||MOOD.leaf;dimTo=SHARP[k]?0:1;B.classList.toggle("stage",!!SHARP[k]);if(ok)fit()}
 function ambient(dt,t){L.c0.x=((t*3.2+60)%620)-115;L.c1.x=510-((t*4.1+170)%640);L.c2.x=((t*6+300)%700)-150;L.seal.c[3]=(.24+.10*Math.sin(t*1.7))*(1-dim*.6);
  emT+=dt;if(emT>.1&&!calm){emT=0;const c=mood.c[Math.random()<.6?0:1],k=mood.k;
   if(k===2&&Math.random()<.5)E.put({x:rnd(-20,420),y:rnd(120,400),vx:rnd(12,40),vy:rnd(14,34),s:rnd(6,11),k:2,c,r:Math.random(),vr:rnd(-.25,.25),l:rnd(4,7),a0:.95,w:rnd(1,6),f:1});
   else if(k===0&&Math.random()<.7)E.put({x:rnd(0,390),y:rnd(380,640),vx:rnd(-8,8),vy:rnd(-46,-16),s:rnd(3,7),c,l:rnd(1.2,2.6),a0:.85,w:rnd(1,6)});
   else if(k===1&&Math.random()<.5)E.put({x:rnd(0,390),y:rnd(150,560),vx:rnd(-20,20),vy:rnd(-20,20),s:rnd(5,10),k:1,c,l:rnd(.25,.6),a0:.9,r:Math.random(),vr:3});
   else if(k===3&&Math.random()<.6)E.put({x:rnd(-20,400),y:rnd(300,620),vx:rnd(8,26),vy:rnd(-8,4),s:rnd(8,18),k:3,c,l:rnd(2,4),a0:.22,f:1.2,w:rnd(1,6)})}
  if(mood===MOOD.bolt&&!calm){nextBolt-=dt;if(nextBolt<0){nextBolt=rnd(7,13);flash=.001}}}
 function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||.016);last=now;if(document.hidden||!ok||B.classList.contains("tdon")||B.classList.contains("cineon"))return;
  E.tick(dt);dim+=(dimTo-dim)*Math.min(1,dt*5);for(let i=0;i<3;i++)g0[i]+=(mood.g[i]-g0[i])*Math.min(1,dt*3);const p=E.post;
  let ex=1-.52*dim;if(flash){flash+=dt;ex+=.22*Math.max(0,1-flash/.5)*(1-dim*.6);if(flash>.5)flash=0}
  if(!SCENE.busy){p.exp=ex;p.night=.3*dim;p.vig=.35+.25*dim;p.grade=g0;if(!calm){E.cam.x=Math.sin(E.t*.23)*9;E.cam.y=Math.sin(E.t*.31)*4}}
  ambient(dt,E.t);SCENE.tick&&SCENE.tick(dt);E.draw()}
 Promise.all(["sky","cloud0","cloud1","cloud2","v_far","v_mid","v_ter"].map(n=>E.tex("img/kit/"+n+".webp").then(t=>T[n]=t))).then(()=>{fit();build();ok=true;apply();dim=dimTo;addEventListener("resize",fit);addEventListener("kitfit",fit);new MutationObserver(apply).observe(B,{attributes:true,attributeFilter:["data-scr","data-el"]});requestAnimationFrame(frame)}).catch(e=>{console.error(e);B.classList.add("noscene")});
 return{ok:true,world,T,L,E,get u(){return u},busy:false,tick:null,pulse(v=.3){flash=.001}}})();
