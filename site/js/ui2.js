"use strict";
// The new frame's small amount of script. It only calls what the game already has; no rule or number is changed here.
(()=>{const $$=i=>document.getElementById(i),dock=$$("dock"),B=document.body;
 const GO={home:()=>$$("thome").click(),team:()=>$$("tteam").click(),summon:()=>$$("tspin").click(),quest:()=>$$("tprog").click(),menu:()=>$$("menu").click()};
 dock.addEventListener("click",e=>{const b=e.target.closest("[data-d]");if(b)GO[b.dataset.d]()});
 $$("crest").onclick=()=>tab("profl");
 addEventListener("keydown",e=>{if(e.key==="Tab")B.classList.add("kb")});addEventListener("pointerdown",()=>B.classList.remove("kb"),{passive:true});
 // the rankings shortcut the old Home had now lives in the Menu, beside PvP
 {const b=document.createElement("button");b.id="tlb";b.innerHTML='<i class="lic"><svg viewBox="128 128 128 128" aria-hidden="true"><image href="img/ui/ic.webp" width="1024" height="640"/></svg></i><b>Leaderboard</b><small>Season rankings</small>';
  b.onclick=()=>{nav(false);const h=document.querySelector('[data-hm="2"]');if(h)h.click();else{$$("tpvp").click();setTimeout(()=>{const t=document.querySelector('#pvp [data-p="tab:board"]');t&&t.click()},80)}};$$("modes").append(b)}
 // how tall the screen is, in the kit's own units (390 across): short screens get a tighter stage
 const tall=()=>{const u=Math.min(innerWidth,480)/390;B.classList.toggle("short",innerHeight/u<770);window.dispatchEvent(new Event("kitfit"))};addEventListener("resize",tall);tall();
 // what is open right now, as classes on the body. (The styles could ask with :has(), but some Safari versions
 // miss such changes; a class never does.) sheet = Menu or Settings, deep = a turn battle, tip, cutting, hasbk.
 const flag=(cls,test,els,o)=>{const f=()=>B.classList.toggle(cls,!!test());for(const e of els)new MutationObserver(f).observe(e,o);f()},A=k=>({attributes:true,attributeFilter:k});
 flag("sheet",()=>$$("nav").classList.contains("open")||$$("drawer").classList.contains("open"),[$$("nav"),$$("drawer")],A(["class"]));
 flag("tip",()=>!$$("tut").hidden,[$$("tut")],A(["hidden"]));flag("cutting",()=>$$("cut").classList.contains("on"),[$$("cut")],A(["class"]));flag("hasbk",()=>!$$("bk").hidden,[$$("bk")],A(["hidden"]));
 flag("deep",()=>document.querySelector("#gate:not([hidden]) .gbat,#pvp:not([hidden]) .pbat"),[$$("gate"),$$("pvp")],{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
 // tapping outside a side sheet closes it
 $$("scrim").onclick=()=>{nav(false);drawer(false)};
 const AT={home:"home",team:"team",units:"team",summon:"summon",quest:"quest"};
 function mark(){const k=AT[B.dataset.scr];dock.querySelectorAll("[data-d]").forEach(b=>b.classList.toggle("on",b.dataset.d===k))}
 new MutationObserver(mark).observe(B,{attributes:true,attributeFilter:["data-scr"]});mark();
 // counters the old top bar did not have
 function tick(){try{const lv=plv();$$("crest").lastElementChild.textContent=lv.l;$$("crest").firstElementChild.style.setProperty("--p",lv.p);$$("crest").setAttribute("aria-label","Your profile, level "+lv.l);
   const n=typeof allReady==="function"?Number(allReady())||0:0,e=dock.querySelectorAll("em");e[2].textContent=n>0?(n>99?"99+":n):"";
   const t=(s.ntix||0)+(s.tix||0);e[1].textContent=t>0?(t>99?"99+":t):"";e[0].textContent=""}catch(err){}}
 setInterval(tick,1000);setTimeout(tick,60);
 // numbers count up: the game keeps the true totals; the counters in the frame ease toward them and pop on a jump
 const CU={},still=matchMedia("(prefers-reduced-motion:reduce)").matches;
 function cup(k,v,dt,el){const o=CU[k]||(CU[k]={v});if(still||!isFinite(v)){o.v=v;return v}
  if(v>o.v*1.02+2&&el&&!o.lock){o.lock=1;el.classList.remove("pop");el.offsetWidth;el.classList.add("pop");setTimeout(()=>o.lock=0,700)}
  o.v+=(v-o.v)*(1-Math.exp(-dt/.24));if(Math.abs(v-o.v)<=Math.abs(v)*4e-4+.5)o.v=v;return o.v}
 const put=(el,x)=>{if(el&&el.textContent!==x)el.textContent=x};let lt=0;
 function frame(t){requestAnimationFrame(frame);const dt=Math.min(.1,(t-lt)/1000||0);lt=t;if(document.hidden)return;
  try{const c=$$("coin").querySelector("b");put(c,fmt(cup("c",s.coins,dt,c)));
   const p=$$("tpw").querySelector("b");put(p,fmt(Math.round(cup("p",tpower(),dt,p))));
   const x=$$("cx").lastElementChild;put(x,fmt(Math.round(cup("s",s.stars,dt,x))))}catch(e){}}
 requestAnimationFrame(frame);
})();
// ---------- Home stage ----------
(()=>{const $$=i=>document.getElementById(i),go=$$("hgo");if(!go)return;
 go.onclick=()=>setBattle(s.mode);
 $$("hmodes").onclick=e=>{const b=e.target.closest("[data-m]");if(!b)return;({wave:()=>setBattle("wave"),gate:()=>$$("ggate").click(),td:()=>$$("gtd").click(),pvp:()=>$$("tpvp").click()})[b.dataset.m]()};
 function lab(){const w=s.mode==="wave";go.classList.toggle("wv",w);go.querySelector("b").textContent=w?"ENDLESS WAVES":"ADVENTURE";go.querySelector("small").textContent=$$("aname").textContent}
 new MutationObserver(lab).observe($$("aname"),{childList:true,characterData:true,subtree:true});setInterval(lab,1500);setTimeout(lab,200);
 // the world beyond the gate follows the level being fought
 const sc=$$("scenery");function wld(){const a=sc.querySelector(".arbg"),m=a&&/url\(["']?([^"')]+)/.exec(a.style.backgroundImage);SCENE.world(m&&document.body.classList.contains("stage")?m[1]:"")}
 new MutationObserver(wld).observe(sc,{childList:true});new MutationObserver(wld).observe(document.body,{attributes:true,attributeFilter:["class"]});setTimeout(wld,400)})();
// ---------- every label stays inside its box: measured once when its words change, made smaller only if it needs it ----------
(()=>{const S=[ // [what, clear space to keep on each side]
 ["#hpl [data-g] b",0],["#nav button b,#nav button small",0],
 ["#ptb button,.ptabs button,#sside button,.seg button,#mul button,#amenu button,#drawer button,.tbt button,.acts .eqb,.tsh button,.tdac button,.tdrl button,.pfw button,.pstack button,.anr button,.lbc button,.hsm button,#am,#spdb,.uq button,.ucl,.gck button,.gbase button,.pfoot button,.svb button,.prow button,.nqk button,#aprev,#anext,.wpga button,.cbtn,.qca,.tdgo,.ted,.plink,.gdep button,#wnew,.pgb button,.smt button",9],
 [".wpath b",0],[".ltile b,.ltile small",0],[".mdl b,.mdl small",0],[".tslots em",0],[".stbox button small,.stbox button b",0],[".tdk b,.tdk small",0],[".mc b,.mc small",0],[".mll b,.mll span",0],[".rels b,.rels small",0],
 ["#coin b,#tpw b,#cx b,#afoe",0],["#ibody .hero h3,#pfn,.tnm h3,.tdt,.ctitle,#name,#cutname",0],["#banner,.pbann",14],[".tst dt,.tst dd",0],[".kn b,.kn small",4],[".strip small",0]];
 const seen=new WeakMap(),rg=document.createRange();let due=0;
 function one(e,pad){const t=e.textContent.replace(/\d/g,"0");if(!t||seen.get(e)===t)return;const w=e.clientWidth||(e.parentElement&&e.parentElement.clientWidth);if(!w)return;
  seen.set(e,t);if(e.style.fontSize)e.style.fontSize="";const cs=getComputedStyle(e);
  let box=e.clientWidth;if(cs.display==="inline"){let p=e.parentElement;while(p&&getComputedStyle(p).display==="inline")p=p.parentElement;box=p?p.clientWidth:0}
  rg.selectNodeContents(e);let a=1e9,b=-1e9;for(const r of rg.getClientRects())if(r.width){a=Math.min(a,r.left);b=Math.max(b,r.right)}
  const rot=e.getBoundingClientRect().width/(e.offsetWidth||1)||1,have=box-2*pad,need=(b-a)/rot;if(have>8&&need>have+.5)e.style.fontSize=Math.max(6.6,Math.floor(parseFloat(cs.fontSize)*have/need*10)/10)+"px"}
 function run(){due=0;for(const [q,pad] of S)for(const e of document.querySelectorAll(q))try{one(e,pad)}catch(x){}}
 const ask=()=>{if(!due)due=requestAnimationFrame(run)};
 new MutationObserver(ask).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["hidden","class","open"]});
 const again=()=>{for(const [q] of S)document.querySelectorAll(q).forEach(e=>seen.delete(e));ask()};
 addEventListener("resize",again);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(again);setTimeout(again,1500);ask()})();
