// Online play for the website version: the three services the game asks for (saved records, the live room
// and the player's identity) built on Firebase Realtime Database with anonymous sign-in.
(()=>{
const cfg=window.FIREBASE_CONFIG||{};if(!cfg.apiKey||!cfg.databaseURL)return;
const SDK="https://www.gstatic.com/firebasejs/10.14.1/",add=f=>new Promise((y,n)=>{const e=document.createElement("script");e.src=SDK+f;e.onload=y;e.onerror=()=>{e.remove();n(new Error("offline"))};document.head.append(e)});
const enc=k=>encodeURIComponent(k).replace(/\./g,"%2E"),path=p=>p.split("/").map(enc).join("/"),dec=k=>decodeURIComponent(k);
const err=e=>({code:/permission/i.test(String(e&&(e.code||e.message)))?"invalid_argument":"unavailable",message:String(e&&e.message||e)});
const read=v=>{if(!v||typeof v.j!=="string")return null;try{const x=JSON.parse(v.j);return x&&typeof x==="object"?x:null}catch(e){return null}};
const snap=(id,v)=>{const d=read(v);return{id,exists:!!d,data:()=>d||undefined,metadata:{fromCache:false,hasPendingWrites:false}}};
let boot=null;
const start=()=>boot||(boot=(async()=>{
  if(!window.firebase||!firebase.database){await add("firebase-app-compat.js");await add("firebase-auth-compat.js");await add("firebase-database-compat.js")}
  if(!firebase.apps.length)firebase.initializeApp(cfg);
  const auth=firebase.auth(),had=await new Promise(y=>{const off=auth.onAuthStateChanged(u=>{off();y(u)})}),uid=(had||(await auth.signInAnonymously()).user).uid,fb=firebase.database(),TS=firebase.database.ServerValue.TIMESTAMP;
  // say plainly which setup step is missing, instead of a general connection error
  await Promise.race([fb.ref("players").limitToFirst(1).once("value"),new Promise((_,n)=>setTimeout(()=>n(new Error("offline")),12000))]);
  return{uid,db:makeDb(fb,TS),room:await makeRoom(fb,TS,uid),user:{id:async()=>uid,can:async()=>true}};
})().catch(e=>{boot=null;const c=String(e&&(e.code||""))+" "+String(e&&e.message||e);window.NET_WHY=/operation-not-allowed|admin-restricted|configuration-not-found/i.test(c)?"Setup step missing: turn on Anonymous sign-in in Firebase, under Authentication, Sign-in method.":/permission/i.test(c)?"Setup step missing: the database rules aren't published yet. Paste them in Firebase, under Realtime Database, Rules.":/api-key/i.test(c)?"The Firebase settings in config.js don't look right.":"";console.warn("online:",c);throw e}));
function makeDb(fb,TS){
  const doc=p=>{const r=fb.ref(path(p)),id=p.split("/").pop();return{id,path:p,
    get:()=>r.once("value").then(x=>snap(id,x.val()),e=>{throw err(e)}),
    set:v=>r.set({j:JSON.stringify(v),r:Number(v&&v.r)||0,live:v&&v.live===1?1:0,t:TS}).catch(e=>{throw err(e)}),
    delete:()=>r.remove().catch(e=>{throw err(e)}),
    onSnapshot(f,bad){const h=x=>f(snap(id,x.val()));r.on("value",h,e=>bad&&bad(err(e)));return()=>r.off("value",h)}}};
  const col=(p,o={})=>{
    let q=fb.ref(path(p));if(o.w)q=q.orderByChild(o.w[0]).equalTo(o.w[1]);else if(o.by)q=q.orderByChild(o.by[0]);if(o.n)q=o.by&&o.by[1]==="desc"?q.limitToLast(o.n):q.limitToFirst(o.n);
    const list=x=>{const L=[];x.forEach(c=>{const d=snap(dec(c.key),c.val());if(d.exists)L.push(d)});if(o.by){const k=o.by[0],m=o.by[1]==="desc"?-1:1;L.sort((a,b)=>m*((Number(a.data()[k])||0)-(Number(b.data()[k])||0)))}return{docs:L,size:L.length,empty:!L.length,metadata:{fromCache:false}}};
    return{path:p,where:(a,_,c)=>col(p,{...o,w:[a,c]}),orderBy:(a,b)=>col(p,{...o,by:[a,b]}),limit:n=>col(p,{...o,n}),doc:i=>doc(p+"/"+i),
      get:()=>q.once("value").then(list,e=>{throw err(e)}),
      onSnapshot(f,bad){const h=x=>f(list(x));q.on("value",h,e=>bad&&bad(err(e)));return()=>q.off("value",h)}}};
  return{doc,collection:p=>col(p)};
}
async function makeRoom(fb,TS,uid){
  const here=fb.ref("room/here"),bus=fb.ref("room/bus"),mine=here.push(),peer=mine.key,on={},seen=new Set();let pr={},up=false,off=0;
  const put=()=>up?mine.set({by:uid,p:JSON.stringify(pr),t:TS}).catch(e=>{throw err(e)}):Promise.resolve();
  fb.ref(".info/serverTimeOffset").on("value",x=>{off=Number(x.val())||0});
  fb.ref(".info/connected").on("value",x=>{up=x.val()===true;if(up)mine.onDisconnect().remove().then(put).catch(()=>{})});
  addEventListener("pagehide",()=>{mine.remove().catch(()=>{})});addEventListener("pageshow",e=>{if(e.persisted)put().catch(()=>{})});
  // wait for the server's clock, so a phone with the wrong time still hears every move
  for(let k=0;!up;k++){if(k>100)throw new Error("offline");await new Promise(y=>setTimeout(y,100))}
  await new Promise(y=>setTimeout(y,250));const t0=Date.now()+off;
  // messages are gone a few seconds after they are sent; anything older was left by a closed app
  bus.orderByChild("t").endAt(t0-60000).limitToFirst(50).once("value",x=>x.forEach(c=>{c.ref.remove().catch(()=>{})}),()=>{});
  bus.orderByChild("t").startAt(t0-1500).on("child_added",x=>{const m=x.val();if(!m||seen.has(x.key))return;seen.add(x.key);if(seen.size>600)seen.delete(seen.values().next().value);let d;try{d=JSON.parse(m.d)}catch(e){return}(on[m.k]||[]).forEach(f=>f({topic:m.k,data:d,peer:m.peer,by:m.by,isMe:m.by===uid,sameTab:m.peer===peer,kind:"viewer",guest:false}))},()=>{});
  return{
    async emit(k,d){const r=bus.push();try{await r.set({by:uid,peer,k,d:JSON.stringify(d===undefined?null:d),t:TS})}catch(e){throw err(e)}setTimeout(()=>r.remove().catch(()=>{}),9000)},
    on(k,f){(on[k]=on[k]||[]).push(f);return()=>{on[k]=on[k].filter(x=>x!==f)}},
    async presence(o){for(const k in o)if(o[k]===null)delete pr[k];else pr[k]=o[k];await put()},
    onPeers(f,bad){const h=x=>{const L=[];x.forEach(c=>{const v=c.val();let p={};try{p=JSON.parse(v.p)||{}}catch(e){}if(v&&v.by)L.push({peer:c.key,by:v.by,isMe:v.by===uid,sameTab:c.key===peer,kind:"viewer",guest:false,presence:p,updatedAt:v.t})});f({peers:L,joined:[],left:[],updated:[]})};here.on("value",h,e=>bad&&bad(err(e)));return()=>here.off("value",h)},
    connected:()=>up};
}
window.claude={use:async n=>{const x=await start();return{db:x.db,room:x.room,user:x.user}[n]||null}};
})();
