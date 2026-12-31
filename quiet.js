// The Quiet. The further down the page you go, the closer it gets, and the more stars go out.
(()=>{
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,c=document.createElement("canvas");c.id="quiet";c.setAttribute("aria-hidden","true");document.body.append(c);
const x=c.getContext("2d"),T=Math.PI*2,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));let W,H,on=false,last=0,s=11;const R=()=>(s=(s*16807)%2147483647)/2147483647;
const size=()=>{const k=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;c.width=W*k;c.height=H*k;x.setTransform(k,0,0,k,0,0);calm&&draw(0)};
const st=Array.from({length:150},(_,i)=>({x:R(),y:R(),r:.5+R()*R()*1.900,p:R()*T,v:.4+R()*1.300,z:.15+R()*.5,die:i?.12+R()*.86:9,h:["255,244,222","200,215,255","255,214,150"][R()*3|0]}));
const dust=Array.from({length:70},()=>({a:R()*T,d:R(),v:.35+R()*.8}));let ship=-1,sy=.3;
function draw(t){const max=document.documentElement.scrollHeight-H,D=cl(scrollY/max),k=cl((D-.06)/.94);x.clearRect(0,0,W,H);if(scrollY<H*.35)return;
 // where the black is: a huge disc sliding in from the right
 const m=Math.max(W,H*.6),r=m*(.55+k*.75),cxX=W+r*(1.020-k*.62),cy=H*(.42+Math.sin(t*.07)*.03);
 let g=x.createRadialGradient(W*.18,H*.3,0,W*.18,H*.3,m*.9);g.addColorStop(0,`rgba(96,58,170,${.26*(1-k*.8)})`);g.addColorStop(1,"rgba(96,58,170,0)");x.fillStyle=g;x.fillRect(0,0,W,H);
 for(const q of st){const Y=(((q.y-scrollY/H*.10*q.z)%1)+1)%1*H,X=q.x*W,left=q.die-D,dx=X-cxX,dy=Y-cy;if(left<0||dx*dx+dy*dy<r*r)continue;
  let a=.35+.65*Math.pow(.5+.5*Math.sin(t*q.v+q.p),2);if(left<.02)a*=left/.02*(.4+.6*Math.abs(Math.sin(t*9)));              // about to go out
  x.fillStyle=`rgba(${q.h},${a})`;x.beginPath();x.arc(X,Y,q.r,0,T);x.fill();if(q.r>1.600){x.fillRect(X-q.r*4,Y-.4,q.r*8,.8);x.fillRect(X-.4,Y-q.r*4,.8,q.r*8)}}
 // a ship, trying its luck
 if(!calm){if(ship<0&&Math.random()<.0016){ship=0;sy=.12+Math.random()*.5}if(ship>=0){ship+=.0024;const X=ship*W*1.200-30,Y=H*(sy-ship*.08);const e=Math.hypot(X-cxX,Y-cy)<r;if(ship>1||e)ship=-1;else{g=x.createLinearGradient(X-70,Y+5,X,Y);g.addColorStop(0,"rgba(255,170,80,0)");g.addColorStop(1,"rgba(255,210,130,.8)");x.strokeStyle=g;x.lineWidth=1.800;x.beginPath();x.moveTo(X-70,Y+5);x.lineTo(X,Y);x.stroke();x.fillStyle="#fff3d0";x.beginPath();x.arc(X,Y,1.800,0,T);x.fill()}}}
 // light bending round the edge
 g=x.createRadialGradient(cxX,cy,r*.94,cxX,cy,r*1.340);g.addColorStop(0,"rgba(255,226,160,0)");g.addColorStop(.13,"rgba(255,226,160,0)");const f=W<760?.62:1;g.addColorStop(.155,`rgba(255,226,170,${.62*f})`);g.addColorStop(.19,`rgba(255,160,74,${.34*f})`);g.addColorStop(.42,`rgba(214,96,60,${.12*f})`);g.addColorStop(1,"rgba(120,50,120,0)");x.fillStyle=g;x.beginPath();x.arc(cxX,cy,r*1.340,0,T);x.arc(cxX,cy,r*.98,0,T,true);x.fill();
 x.fillStyle="#000";x.beginPath();x.arc(cxX,cy,r,0,T);x.fill();
 for(const q of dust){if(!calm){q.d-=q.v*.0009;if(q.d<0)q.d=1}const a=q.a+t*.05*q.v+(1-q.d)*1.200,R2=r*(1+q.d*.34);x.fillStyle=`rgba(255,206,130,${.65*(1-q.d)})`;x.beginPath();x.arc(cxX+Math.cos(a)*R2,cy+Math.sin(a)*R2,1.100,0,T);x.fill()}
}
function frame(ms){if(!on)return;requestAnimationFrame(frame);if(ms-last<32)return;last=ms;draw(ms/1000)}
const run=()=>{const go=!calm&&!document.hidden&&!document.querySelector("dialog[open]");if(go&&!on){on=true;requestAnimationFrame(frame)}else if(!go)on=false};
size();addEventListener("resize",size);document.addEventListener("visibilitychange",run);if(calm)addEventListener("scroll",()=>draw(0),{passive:true});
const d=document.querySelector("dialog");d&&new MutationObserver(run).observe(d,{attributes:true,attributeFilter:["open"]});run();
})();
