/* Eventos Mário — núcleo: temas, configuração, fotos (IndexedDB), animações */
const EV=[["💍","Casamento Angolano"],["🥂","Casamento Europeu"],["👶","Batizado"],["🎂","Aniversário"],["💃","Kizomba Night"],["🥁","Festival de Semba"],["🎭","Carnaval de Luanda"],["🏆","Gala Corporativa"],["🎓","Formatura"],["💐","Noivado"],["🌺","Alembamento"],["🌍","Noite Afro-Chic"],["🎆","Réveillon"],["🎷","Festival de Jazz"],["🍼","Baby Shower"],["🎤","Conferência"]];
const PAL=[["Ouro de Luanda","#1a0f05","#3b2208","#f5c451","#fff4dc"],["Baobá ao Pôr do Sol","#2a0e0a","#7a2e12","#ff9f43","#fff1e6"],["Savana Dourada","#2b2108","#6b5217","#e8c547","#fffbe8"],["Atlântico","#04162b","#0b3a63","#4cc9f0","#eaf7ff"],["Esmeralda do Congo","#04201a","#0b5a45","#2ee6a6","#e9fff7"],["Rubi Imperial","#2a040c","#6e0f25","#ff4d6d","#fff0f3"],["Quartzo Rosa","#3a1226","#8a3a63","#ffb3d1","#fff0f7"],["Noite de Gala","#07070f","#1b1b3a","#c9b6ff","#f4f0ff"],["Kente Real","#1c1000","#0e4d2b","#ffd23f","#fff9e0"],["Mármore de Lisboa","#f4f1ea","#d9d2c3","#9b7a2f","#2a2418"],["Lavanda de Provença","#2a1f45","#5b4a8f","#d7b8ff","#f6f0ff"],["Safira Real","#050b2e","#14307a","#5b8cff","#eef3ff"],["Cobre Africano","#2a1306","#8a4a22","#ff8c42","#fff1e4"],["Marfim Elegante","#fbf7ef","#e9dfc8","#b8893a","#2b2316"],["Jacarandá","#1d0b33","#5a1f8a","#ff7bd5","#fff0fb"],["Carnaval","#1a0033","#d3004c","#ffd400","#ffffff"],["Deserto do Namibe","#33200e","#b8742f","#ffd9a0","#fff7ec"],["Oceano Índico","#02242b","#07828f","#7ff5e6","#e8fffc"]];
const STY=["Clássico","Moderno","Afro Pattern","Neon"];
const THEMES=[];EV.forEach(e=>PAL.forEach(p=>STY.forEach((s,i)=>THEMES.push({id:THEMES.length,name:`${e[1]} · ${p[0]} · ${s}`,ev:e[1],pal:p[0],sty:i,b1:p[1],b2:p[2],ac:p[3],tx:p[4]}))));
const AMB={sparkles:"Faíscas douradas",confetti:"Confete",fireworks:"Fogo de artifício",petals:"Pétalas",lanterns:"Lanternas",aurora:"Aurora"};
const INTRO={envelope:"Envelope 3D",curtain:"Cortinas de gala",flip:"Cartão giratório"};
const DEF={theme:0,ambient:"sparkles",intro:"envelope",wa:"244900000000",title:"Casamento Mário & Ana",sub:"Convidamos-o para uma celebração inesquecível",date:"2027-06-20T16:00",place:"Luanda, Angola",pass:""};
const cfg=()=>({...DEF,...JSON.parse(localStorage.em_cfg||"{}")});
const saveCfg=c=>{const safe={...c};delete safe.pass;localStorage.em_cfg=JSON.stringify(safe);return api("/api/config",{method:"PUT",body:safe})};
const invs=()=>JSON.parse(localStorage.em_inv||"[]");
const saveInv=v=>{localStorage.em_inv=JSON.stringify(v);return api("/api/invites/import",{method:"POST",body:{invites:v}}).catch(e=>console.warn("Convites ainda não sincronizados:",e.message))};
async function api(path,opts={}){const active=new URLSearchParams(location.search).get("evento")||localStorage.getItem("em_active_event")||"principal";const join=path.includes("?")?"&":"?";if(!/[?&]evento=/.test(path))path+=join+"evento="+encodeURIComponent(active);const headers={...(opts.body instanceof FormData?{}:{"Content-Type":"application/json"}),...(opts.headers||{})};const r=await fetch(path,{method:opts.method||"GET",headers,credentials:"same-origin",body:opts.body==null?undefined:(opts.body instanceof FormData?opts.body:JSON.stringify(opts.body))});let data={};try{data=await r.json()}catch{}if(!r.ok)throw new Error(data.error||`Erro ${r.status}`);return data}
async function syncAdmin(){const d=await api("/api/bootstrap");localStorage.em_cfg=JSON.stringify(d.config);localStorage.em_inv=JSON.stringify(d.invites);if(d.activeEvent)localStorage.setItem("em_active_event",d.activeEvent.slug);return d}
async function lookupInvite(pin){return api(`/api/invites/lookup?pin=${encodeURIComponent(pin)}`)}
async function createInvite(name,guests){return api("/api/invites",{method:"POST",body:{name,guests}})}
async function deleteInvite(id){return api(`/api/invites/${encodeURIComponent(id)}`,{method:"DELETE"})}
async function checkIn(code){return api("/api/checkin",{method:"POST",body:{code}})}
async function loginAdmin(password){return api("/api/login",{method:"POST",body:{password}})}
async function logoutAdmin(){return api("/api/logout",{method:"POST",body:{}})}
async function sessionAdmin(){return api("/api/session")}
function applyTheme(t){const s=document.documentElement.style;s.setProperty("--b1",t.b1);s.setProperty("--b2",t.b2);s.setProperty("--ac",t.ac);s.setProperty("--tx",t.tx);document.body.className=document.body.className.replace(/sty\d/g,"")+" sty"+t.sty;}
/* Fotos partilhadas: Cloudflare R2 através da API segura */
const ph={async all(){const d=await api("/api/photos");return d.photos.map(p=>({...p,src:p.url}))},async add(f){const fd=new FormData();fd.append("file",f);return api("/api/photos",{method:"POST",body:fd})},async del(id){return api(`/api/photos/${encodeURIComponent(id)}`,{method:"DELETE"})}};
async function legacyPhotos(){return new Promise(resolve=>{try{const r=indexedDB.open("em_db",1);r.onerror=()=>resolve([]);r.onsuccess=()=>{const db=r.result;if(!db.objectStoreNames.contains("ph"))return resolve([]);const q=db.transaction("ph").objectStore("ph").getAll();q.onsuccess=()=>resolve(q.result||[]);q.onerror=()=>resolve([])}}catch{resolve([])}})}
/* Animações de fundo em canvas (resolução até 3x para ecrãs 4K) */
function startFx(mode){const c=document.getElementById("fx");if(!c)return;const x=c.getContext("2d"),D=Math.min(devicePixelRatio||1,3);let W,H,P=[],T=0;
const ac=getComputedStyle(document.documentElement).getPropertyValue("--ac").trim()||"#f5c451",cols=[ac,"#ffffff","#ff4d6d","#4cc9f0","#2ee6a6","#ffd400"],R=(a,b)=>a+Math.random()*(b-a);
const rs=()=>{W=c.width=innerWidth*D;H=c.height=innerHeight*D};rs();onresize=rs;cancelAnimationFrame(window._fx);
const mk=()=>{const k=P.length<5||Math.random()<.5;const p={x:R(0,W),y:mode=="sparkles"||mode=="lanterns"?(k?R(0,H):H+20*D):(k?R(0,H):-20*D),a:R(0,6.28),va:R(-.08,.08),s:R(0,6),c:cols[(Math.random()*cols.length)|0]};
if(mode=="sparkles"){p.c=ac;p.vx=R(-.2,.2)*D;p.vy=-R(.3,1)*D;p.r=R(1,3.5)*D}
else if(mode=="lanterns"){p.c=ac;p.vx=R(-.15,.15)*D;p.vy=-R(.4,1)*D;p.r=R(10,22)*D}
else{p.vx=R(-.5,.5)*D;p.vy=R(1,3)*D;p.r=R(5,11)*D;if(mode=="petals")p.c=Math.random()<.5?ac:"#ffb3d1"}return p};
const loop=()=>{T++;x.clearRect(0,0,W,H);
if(mode=="aurora"){x.globalCompositeOperation="lighter";for(let i=0;i<4;i++){const cx=W*(.5+.4*Math.sin(T/300+i*1.7)),cy=H*(.5+.3*Math.cos(T/260+i*2.3)),g=x.createRadialGradient(cx,cy,0,cx,cy,W*.45);g.addColorStop(0,cols[i]+"66");g.addColorStop(1,"transparent");x.fillStyle=g;x.fillRect(0,0,W,H)}x.globalCompositeOperation="source-over"}
else{if(mode=="fireworks"){if(T%70==1){const bx=R(.15,.85)*W,by=R(.1,.5)*H,col=cols[(Math.random()*6)|0];for(let i=0;i<100;i++){const a=R(0,6.283),s=R(1,6)*D;P.push({x:bx,y:by,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:2*D,life:100,c:col,fw:1})}}}
else while(P.length<(mode=="lanterns"?22:mode=="sparkles"?120:150))P.push(mk());
P=P.filter(p=>{p.x+=p.vx;p.y+=p.vy;x.fillStyle=p.c;
if(p.fw){p.vy+=.06*D;p.vx*=.985;p.life--;x.globalAlpha=Math.max(p.life/100,0);x.beginPath();x.arc(p.x,p.y,p.r,0,6.283);x.fill()}
else if(mode=="sparkles"){x.globalAlpha=.3+.7*Math.abs(Math.sin(T/22+p.a));x.shadowBlur=14*D;x.shadowColor=p.c;x.beginPath();x.arc(p.x,p.y,p.r,0,6.283);x.fill();x.shadowBlur=0}
else if(mode=="lanterns"){x.globalAlpha=.85;x.shadowBlur=30*D;x.shadowColor=p.c;x.beginPath();x.roundRect(p.x,p.y,p.r*1.3,p.r*1.8,p.r*.4);x.fill();x.shadowBlur=0}
else{p.a+=p.va;p.x+=Math.sin(T/40+p.s)*.6*D;x.globalAlpha=.9;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.beginPath();if(mode=="petals")x.ellipse(0,0,p.r,p.r/2,0,0,6.283);else x.rect(-p.r/2,-p.r/4,p.r,p.r/2);x.fill();x.restore()}
x.globalAlpha=1;return p.fw?p.life>0:(p.y>-60*D&&p.y<H+60*D)})}
window._fx=requestAnimationFrame(loop)};loop()}
