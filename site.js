const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],by=id=>MEN.find(m=>m.id===id);
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
// extra pictures: drop img/scenes/<deck>.jpg or img/girls/<man>.jpg in and they show up by themselves
const pic=(path,cb)=>{const e=["jpg","webp","png"];let i=0;const t=new Image;t.onload=()=>cb(t.src);t.onerror=()=>++i<e.length&&(t.src=`img/${path}.${e[i]}`);t.src=`img/${path}.${e[0]}`};

// The window: the painting's got the stars, and these are the ones that twinkle
const cv=$("#sky"),cx=cv.getContext("2d"),LAMPS=[[454,742],[533,700],[584,802],[1076,806],[826,570],[1240,85]];let seen=true,out=-1;
const STARS=[];{let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;while(STARS.length<46){const x=r()*930,y=r()*1000;if(y>560&&x>400||x>930-y*.12)continue;STARS.push([x,y,.8+r()*1.7,r()*6.3,.5+r()*1.4])}}
function size(){const d=Math.min(devicePixelRatio||1,2);cv.width=cv.clientWidth*d;cv.height=cv.clientHeight*d}
function sky(t){const k=cv.width/1536;cx.setTransform(k,0,0,k,0,0);cx.clearRect(0,0,1536,1024);
 for(const[x,y,q,o,v]of STARS){const a=calm?.6:Math.pow(.5+.5*Math.sin(t*.001*v+o),3);cx.fillStyle=`rgba(255,244,222,${a})`;cx.beginPath();cx.arc(x,y,q,0,7);cx.fill();if(q>1.9){cx.fillRect(x-q*4,y-.5,q*8,1);cx.fillRect(x-.5,y-q*4,1,q*8)}}
 if(out>=0){const[x,y]=LAMPS[out],g=cx.createRadialGradient(x,y,0,x,y,34);g.addColorStop(0,"rgba(5,4,14,.95)");g.addColorStop(.45,"rgba(5,4,14,.8)");g.addColorStop(1,"rgba(5,4,14,0)");cx.fillStyle=g;cx.beginPath();cx.arc(x,y,34,0,7);cx.fill()}
 if(!calm&&seen)requestAnimationFrame(sky)}
size();addEventListener("resize",()=>{size();calm&&sky(0)});
new IntersectionObserver(e=>{const was=seen;seen=e[0].isIntersecting;if(seen&&!was&&!calm)requestAnimationFrame(sky)}).observe(cv);requestAnimationFrame(sky);
// now and then, one lamp goes out
if(!calm)setInterval(()=>{out=Math.floor(Math.random()*LAMPS.length);setTimeout(()=>out=-1,900)},7000);

// The message
const dial=$("#dial"),wv=$(".wave"),face=$(".face"),heard=$(".heard"),play=$("#play");
let pts=[];for(let i=0;i<=205;i++){const t=i/5;let a=6;for(const p of TAPE){const len=p.who?2.4:5;if(t>p.t+.3&&t<p.t+len+.4)a=24}pts.push([i*4,45+Math.sin(i*1.9)*Math.sin(i*.7+1)*a*(1.1+.5*Math.sin(i*3.1))])}
const path=n=>"M"+pts.slice(0,n).map(p=>p.map(v=>v.toFixed(1)).join(" ")).join("L");
wv.innerHTML=`<path d="${path(999)}"/><path class="lit"/>`;
let cur=-2,run=0,last=0;
function tune(t){dial.value=t;$(".lit",wv).setAttribute("d",path(Math.max(1,Math.round(t*5)+1)));$("#clock").textContent="0:"+String(Math.floor(t)).padStart(2,"0");dial.setAttribute("aria-valuetext",Math.floor(t)+" seconds");
 let i=-1;TAPE.forEach((p,k)=>{if(t>=p.t)i=k});if(t===0&&!run)i=-1;if(i===cur)return;cur=i;
 if(i<0){face.innerHTML="";heard.innerHTML='<p>Press play, or slide the lamp along the line.</p>';return}
 const p=TAPE[i],m=p.who&&by(p.who);
 if(!m){face.innerHTML="";heard.innerHTML=`<p class="line">\u201c${p.line}\u201d</p>`;return}
 face.innerHTML=`<img src="img/men/${m.id}-face.webp" alt="">`;heard.innerHTML=`<p class="line">\u201c${m.name}. ${m.msg.replace("It's all right, Saelith.","It's all right.")}\u201d</p><button data-man="${m.id}">Meet ${m.name}</button>`}
let ac,gain,snd=true;
function noise(){if(ac){ac.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A;const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1;const s=ac.createBufferSource();s.buffer=b;s.loop=true;const f=ac.createBiquadFilter();f.type="bandpass";f.frequency.value=1500;f.Q.value=.6;gain=ac.createGain();gain.gain.value=0;s.connect(f).connect(gain).connect(ac.destination);s.start()}
function thud(v=.5){if(!ac||!snd)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(115,t);o.frequency.exponentialRampToValueAtTime(42,t+.16);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.32)}
const hiss=()=>{if(gain)gain.gain.setTargetAtTime(run&&snd?.035:0,ac.currentTime,.08)};
const KN=[4.6,5.2,5.8,25.2,25.8,26.4,39.2,39.8,40.4];
function stop(){run=0;play.textContent=+dial.value>=41?"Play again":"Play";hiss()}
function tick(n){if(!run)return;const a=+pos,b=Math.min(41,a+(n-last)/1000);last=n;KN.forEach(k=>{if(a<k&&b>=k)thud(.4)});pos=b;tune(b);b>=41?stop():requestAnimationFrame(tick)}
let pos=0;
play.onclick=()=>{if(run){stop();return}if(pos>=41){pos=0;cur=-2}noise();run=1;last=performance.now();play.textContent="Pause";hiss();requestAnimationFrame(tick)};
dial.oninput=()=>{pos=+dial.value;tune(pos);if(!run)play.textContent="Play"};
$("#snd").onclick=e=>{snd=!snd;e.target.setAttribute("aria-pressed",snd);e.target.textContent=snd?"Sound on":"Sound off";hiss()};
tune(0);

// The men
$(".ports").innerHTML=MEN.map(m=>`<a class="port" href="#${m.id}" style="--acc:${m.acc}"><i><img src="img/men/${m.id}.webp" alt="" loading="lazy" width="800" height="1200"></i><b>${m.name}</b><u>${m.title}</u><q>${m.quote}</q></a>`).join("");
document.addEventListener("click",e=>{const b=e.target.closest("[data-man]");if(b){if(run)stop();location.hash=b.dataset.man}});
const ties=m=>`<ul class="ties">${Object.entries(m.ties).map(([k,v])=>`<li><button data-man="${k}">${by(k).name}</button><br>${v}</li>`).join("")}</ul>`;
const list=m=>`<ol>${m.intros.map(i=>`<li><b>${i[0]}</b><br>${i[1]}</li>`).join("")}</ol>`;
const dlg=$("#prof");let home=0;
function show(){const m=by(location.hash.slice(1));if(!m){dlg.open&&dlg.close();return}
 const link=(window.BOT_LINKS||{})[m.id],g=m.girl;dlg.style.setProperty("--acc",m.acc);dlg.style.setProperty("--me",`url(img/men/${m.id}.webp)`);
 dlg.innerHTML=`<div class="bar"><button class="close">Close</button></div><div class="prof"><div class="big"><img src="img/men/${m.id}.webp" alt="${m.full}" width="800" height="1200"></div><div class="right"><div class="nm"><h2 id="pname" tabindex="-1" autofocus>${m.name}</h2></div><div class="info">
 <p>${m.title}. ${m.meta}.</p><blockquote>\u201c${m.quote}\u201d</blockquote><p class="hook">${m.hook}</p><p>${m.about}</p>
 ${m.last?'<p class="warn">Play him last. He gives away the ending of all the others.</p>':""}
 ${link?`<a class="go" href="${encodeURI(link)}" target="_blank" rel="noopener">Play ${m.name}</a>`:""}
 <h3>What the message says to him</h3><video autoplay muted loop playsinline poster="img/banners/${m.id}.jpg" src="img/banners/${m.id}.mp4" aria-label="${m.name}. ${m.msg}"></video>

 <h3>Who he comes with</h3><p>${m.pet}.</p>
 <h3>His story, in order</h3>${m.last?`<button class="show">Show me anyway</button><p>These hint at the ending, so they're hidden.</p>`:list(m)}
 <h3>The others</h3>${ties(m)}
 <button class="copy">Copy the link to this page</button></div></div></div>`;
 if(calm)$("video",dlg).removeAttribute("autoplay");
 if(!dlg.open){home=scrollY;dlg.showModal()}dlg.scrollTop=0;document.title=m.full+" | The Last Transmission"}
dlg.addEventListener("click",e=>{if(e.target.closest(".close"))dlg.close();
 const s=e.target.closest(".show");if(s){const m=by(location.hash.slice(1));s.nextElementSibling.remove();s.outerHTML=list(m)}
 const c=e.target.closest(".copy");if(c){const u=location.href;(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>c.textContent="Link copied",()=>prompt("Copy this link:",u))}});
dlg.addEventListener("close",()=>{dlg.innerHTML="";document.title="The Last Transmission";if(by(location.hash.slice(1)))history.replaceState(null,"",location.pathname+location.search);scrollTo({top:home,behavior:"instant"})});
addEventListener("hashchange",show);show();

// Where to start
const mb=$(".mood");
function mood(k){$$("button",mb).forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===k));
 $(".picks").innerHTML=`<p>${MOODS[k][1]}</p><ul>${MEN.filter(m=>!m.last).map(m=>{const i=m.intros.find(x=>x[2]===k);return`<li><button data-man="${m.id}"><img src="img/men/${m.id}-face.webp" alt="" loading="lazy"><span><b>${m.name}: ${i[0]}</b><span>${i[1]}</span></span></button></li>`}).join("")}</ul>`}
for(const k in MOODS){const b=document.createElement("button");b.dataset.k=k;b.textContent=MOODS[k][0];b.onclick=()=>mood(k);mb.append(b)}mood("f");

// On a phone the words sit under the painting, so after a tap bring them up into view
const toView=box=>{if(innerWidth>859)return;const r=box.getBoundingClientRect(),d=Math.min(r.bottom-innerHeight+96,r.top-12);if(d>0)scrollBy({top:d,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})};

// The lift. Each deck is a strip of the painting: how far down it starts and stops, out of 1536
const tw=$(".tower"),car=$(".car"),AT={pent:[40,224],ward:[224,384],window:[384,514],ball:[514,702],infirm:[702,839],dock:[839,1008],thirty:[1008,1161],cab:[1161,1350],forty:[1398,1532]};
const label=d=>d.name||"Deck Forty";
for(const d of DECKS){const b=document.createElement("button"),[y,z]=AT[d.id];b.className="deck";b.dataset.d=d.id;b.style.top=y/15.36+"%";b.style.height=(z-y)/15.36+"%";b.setAttribute("aria-label",label(d));b.innerHTML=`<span>${label(d)}</span>`;b.onclick=()=>{$(".deckinfo").dataset.tap=1;ride(d);toView($(".deckinfo"))};tw.append(b)}
function ride(d){const box=$(".deckinfo"),[y,z]=AT[d.id];$$(".deck",tw).forEach(b=>b.setAttribute("aria-pressed",b.dataset.d===d.id));car.style.top=(y+z)/30.72+"%";
 box.dataset.d=d.id;box.innerHTML=`<h3>${label(d)}</h3><p>${d.text}</p>${d.who.length?`<div class="names">${d.who.map(w=>`<button data-man="${w}">Meet ${by(w).name}</button>`).join("")}</div>`:""}`;
 pic("scenes/"+d.id,src=>{if(box.dataset.d!==d.id||$("img",box))return;const im=new Image;im.src=src;im.alt=label(d);box.prepend(im);if(box.dataset.tap)toView(box)})}
ride(DECKS[2]);

// Who owes who
const ring=$(".ring"),sv=$("svg",ring),P={},tied=new Set;
MEN.forEach((m,i)=>{const a=i/8*Math.PI*2-Math.PI/2;P[m.id]=[50+39*Math.cos(a),48+39*Math.sin(a)]});
for(const m of MEN)for(const k in m.ties){const key=[m.id,k].sort().join();if(tied.has(key))continue;tied.add(key);sv.insertAdjacentHTML("beforeend",`<line data-k="${key}" x1="${P[m.id][0]}" y1="${P[m.id][1]}" x2="${P[k][0]}" y2="${P[k][1]}"/>`)}
for(const m of MEN){const b=document.createElement("button");b.dataset.id=m.id;b.style.left=P[m.id][0]+"%";b.style.top=P[m.id][1]+"%";b.innerHTML=`<img src="img/men/${m.id}-face.webp" alt="" loading="lazy" width="400" height="400">${m.name}`;b.onclick=()=>web(m);ring.append(b)}
function web(m){$$("line",sv).forEach(l=>l.classList.toggle("on",l.dataset.k.split(",").includes(m.id)));
 $$("button",ring).forEach(b=>{const on=b.dataset.id===m.id;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on);b.classList.toggle("dim",!on&&!tied.has([m.id,b.dataset.id].sort().join()))});
 $(".webtext").innerHTML=`<h3>${m.name}</h3>${ties(m)}`}
web(by("dax"));

// Knock three times
for(const s of SECRETS){const b=document.createElement("button");b.className="door";let n=0;const say=["Knock three times","Knock twice more","Once more"];
 b.innerHTML=`<span class="shut"><b>${s.q}</b><span>${s.w}</span><span class="n" aria-live="polite">${say[0]}</span></span><span class="in"><b>${s.q}</b><span>${s.a}</span></span>`;
 b.onclick=()=>{if(n>2)return;n++;noise();thud(.6);b.classList.remove("k1","k2");void b.offsetWidth;b.classList.add(n%2?"k1":"k2");
  if(n<3)$(".n",b).textContent=say[n];else setTimeout(()=>{b.classList.add("open")},260)};
 $(".doors").append(b)}

// The departures board: nobody's leaving, so it quotes the men instead
{const box=$(".flaps"),who=$(".who");let cols=0,rows=7,cells=[],i=MEN.length*3,busy=0,seenB=false,timer;const AB="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const wrap=q=>{const o=[];let l="";for(const w of q.toUpperCase().split(" ")){if((l+" "+w).trim().length>cols){o.push(l);l=w}else l=(l+" "+w).trim()}o.push(l);return o};
function lay(){const n=box.clientWidth<520?16:24;if(n===cols)return;cols=n;rows=Math.max(...MEN.map(m=>wrap(m.quote).length));box.style.setProperty("--n",cols);box.innerHTML="<i></i>".repeat(cols*rows);cells=[...box.children];put(MEN[i%MEN.length],true)}
function put(m,now){const L=wrap(m.quote),top=Math.floor((rows-L.length)/2),my=++busy;who.innerHTML=`<p class="sr">${m.name} says: ${m.quote}</p><p><b>${m.name}</b>, ${m.title.toLowerCase()}</p><button class="go" data-man="${m.id}">Meet ${m.name}</button><button class="nx">Next</button>`;
 cells.forEach((c,k)=>{const ro=Math.floor(k/cols)-top,l=L[ro]||"",pad=Math.floor((cols-l.length)/2),ch=l[k%cols-pad]||"";if(now||calm){c.textContent=ch;return}if(c.textContent===ch)return;
  let n=3+Math.random()*7|0;const go=()=>{if(my!==busy)return;c.classList.remove("f");void c.offsetWidth;c.classList.add("f");c.textContent=n?AB[Math.random()*36|0]:ch;n--&&setTimeout(go,62)};setTimeout(go,(k%cols)*24+ro*30)})}
const step=()=>{i++;put(MEN[i%MEN.length]);clearInterval(timer);if(seenB&&!calm)timer=setInterval(step,8000)};
who.addEventListener("click",e=>{e.target.closest(".nx")&&step()});lay();addEventListener("resize",lay);
new IntersectionObserver(([e])=>{seenB=e.isIntersecting;clearInterval(timer);if(seenB&&!calm)timer=setInterval(step,8000)},{threshold:.4}).observe(box)}
