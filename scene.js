/* scene.js — load it BEFORE theme.js (and after script.js / food.js / story.js):
     <script src="story.js" defer></script>
     <script src="scene.js" defer></script>
     <script src="theme.js" defer></script>
   What it does, without touching theme.js:
   1. swaps the two heavy apartment drawings (thousands of tiny SVG shapes + a live filter) for flat images,
      keeping the animated vines on top of them
   2. drops the rotating seal on the last page
   3. replaces the repeated shelf/story vines with a few fewer, different ones (same hand-drawn style)
   Needs: images/scene/hero.png and images/scene/story.png */
(()=>{
/* ---------- EDIT ME: where the extra vines grow (remove a line to remove that vine) ---------- */
const PLAN={
  seeds:()=>vine({seed:11,x:2,side:"l",h:84,top:60,sway:24,freq:2.3,tip:"bud",fruit:2,tendrils:2}),
  food: ()=>vine({seed:23,x:3,side:"r",h:62,top:110,sway:15,freq:1.6,tip:"daisy",tendrils:1}),
  sp2:  ()=>vine({seed:37,x:2,side:"r",h:90,top:50,sway:30,freq:2.9,tip:"leaf",berries:3,tendrils:3})
};
const IMG={hero:"images/scene/hero.png",story:"images/scene/story.png"};

document.head.insertAdjacentHTML("beforeend",`<style>img.scene{display:block;object-fit:cover;object-position:50% 100%;user-select:none;-webkit-user-drag:none}</style>`);

/* ---------- hand-drawn style vine generator ---------- */
const COL={g:"#7ea84e",d:"#5b8a38",l:"#b9d56a",cream:"#fbf8ee",ink:"#3a2f2b",red:"#d9533a",y:"#f2c14e",bud:"#62a14a",budl:"#a9d583"};
const LEAF=["M0 0C7-15 24-17 32 0C24 15 7 15 0 0Z","M0 0C4-12 18-19 31-11C27-5 21-4 16-3C25 0 24 8 14 10C7 11 1 7 0 0Z","M0 0C-2-14 12-22 25-14C33-8 29 6 16 10C8 12 1 8 0 0Z"];
const f1=n=>Math.round(n*10)/10;
function vine(o){
  let s=o.seed||7;const R=()=>(s=s*16807%2147483647)/2147483647;
  const H=800,top=o.top??70,T=o.dur??3.2,A=o.sway??22,F=o.freq??2.2,ph=R()*6.28,N=56,d0=o.delay??.2;
  const P=t=>{const y=H-10-(H-10-top)*t,x=75+A*Math.sin(F*6.283*t+ph)*(.45+.55*Math.sin(Math.min(1,t*1.4)*1.57));return[Math.min(125,Math.max(25,x)),y]};
  const del=t=>f1(d0+t*T*.85);
  const pts=[];for(let i=0;i<=N;i++){const[x,y]=P(i/N);pts.push([x+(R()-.5)*1.1,y])}
  let g=`<path class="stem" pathLength="1" style="--d:${d0};--t:${T}s" d="M${pts.map(p=>f1(p[0])+" "+f1(p[1])).join(" L")}" fill="none" stroke="${COL.g}" stroke-width="${o.w||4.4}" stroke-linecap="round" stroke-linejoin="round"/>`;
  /* leaves, alternating sides */
  let t=.09,side=R()<.5?1:-1;
  while(t<.92){const[x,y]=P(t),sc=(o.leaf||1)*(.75+R()*.6),ang=side>0?-(18+R()*34):-(130+R()*34),r=R(),col=r<.55?COL.g:r<.8?COL.d:COL.l;
    g+=`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)}) scale(${f1(sc)})"><path class="lf" style="--d:${del(t)}" d="${LEAF[Math.floor(R()*3)]}" fill="${col}" stroke="${COL.cream}" stroke-width="1.8"/></g>`;
    side=-side;t+=.05+R()*.06}
  /* curly tendrils */
  for(let k=0;k<(o.tendrils||0);k++){const tt=.22+R()*.55,[px,py]=P(tt),sd=R()<.5?1:-1,cx=px+sd*15,cy=py-8,th=Math.atan2(py-cy,px-cx),q=[];
    for(let a=0;a<=10.7;a+=.35){const rr=16-13*(a/10.7),an=th+sd*a;q.push(f1(cx+rr*Math.cos(an))+" "+f1(cy+rr*Math.sin(an)))}
    g+=`<path class="stem" pathLength="1" style="--d:${del(tt)};--t:.9s" d="M${q.join(" L")}" fill="none" stroke="${COL.g}" stroke-width="2.4" stroke-linecap="round"/>`}
  /* tomatoes / berries hanging near the stem */
  for(let k=0;k<(o.fruit||0);k++){const tt=.3+R()*.5,[px,py]=P(tt),sd=R()<.5?1:-1,r=10+R()*3;
    g+=`<g transform="translate(${f1(px+sd*(14+R()*6))} ${f1(py+8)})"><g class="fr" style="--d:${del(tt)+.5}"><circle r="${f1(r)}" fill="${COL.red}" stroke="${COL.cream}" stroke-width="2"/><ellipse cx="${f1(-r*.35)}" cy="${f1(-r*.35)}" rx="${f1(r*.28)}" ry="${f1(r*.16)}" fill="#fff" opacity=".55" transform="rotate(-35 ${f1(-r*.35)} ${f1(-r*.35)})"/><path d="M-5 ${-r+1}L0 ${-r+6}L5 ${-r+1}L0 ${-r-3}Z" fill="${COL.d}"/></g></g>`}
  for(let k=0;k<(o.berries||0);k++){const tt=.28+R()*.55,[px,py]=P(tt),sd=R()<.5?1:-1,col=R()<.5?COL.y:COL.red;
    for(let b=0;b<3;b++)g+=`<g transform="translate(${f1(px+sd*(12+b*7+R()*3))} ${f1(py+4+b*5-R()*4)})"><g class="fr" style="--d:${del(tt)+.4+b*.12}"><circle r="${f1(4.5+R()*2)}" fill="${col}" stroke="${COL.cream}" stroke-width="1.6"/></g></g>`}
  /* tip */
  const[xt,yt]=P(1),dt=del(1)+.35;
  if(o.tip==="daisy"){let pet="";for(let i=0;i<10;i++)pet+=`<ellipse cx="0" cy="-15" rx="5.5" ry="12" transform="rotate(${f1(i*36+R()*8-4)})" fill="${COL.cream}" stroke="${COL.ink}" stroke-width="1.6"/>`;
    g+=`<g transform="translate(${f1(xt)} ${f1(yt-6)})"><g class="fl" style="--d:${dt}">${pet}<circle r="8" fill="${COL.y}" stroke="${COL.ink}" stroke-width="1.6"/></g></g>`}
  else if(o.tip==="bud"){const r=22+R()*4;let sp="";for(let i=0;i<7;i++){const a=i*.897+R()*.2;sp+=`<line x1="0" y1="0" x2="${f1(Math.cos(a)*r*.8)}" y2="${f1(Math.sin(a)*r*.8)}"/>`}
    g+=`<g transform="translate(${f1(xt)} ${f1(yt-r+4)})"><g class="fl" style="--d:${dt}"><circle r="${f1(r)}" fill="${COL.bud}" stroke="${COL.cream}" stroke-width="2.2"/><g stroke="${COL.budl}" stroke-width="2" stroke-linecap="round">${sp}</g></g></g>`}
  else if(o.tip==="leaf")g+=`<g transform="translate(${f1(xt)} ${f1(yt)}) rotate(-90) scale(1.2)"><path class="lf" style="--d:${dt}" d="${LEAF[1]}" fill="${COL.l}" stroke="${COL.cream}" stroke-width="1.8"/></g>`;
  const pos=o.side==="r"?`left:auto;right:${o.x??2}vw`:`left:${o.x??2}vw`;
  return `<svg class="vg gp pm" viewBox="0 0 150 800" preserveAspectRatio="xMinYMax meet" aria-hidden="true" style="height:${o.h||80}%;${pos}">${g}</svg>`;
}
window.__vine=vine;

/* ---------- intercept what theme.js inserts ---------- */
const _iah=Element.prototype.insertAdjacentHTML;
Element.prototype.insertAdjacentHTML=function(pos,html){
  if(typeof html==="string"){
    if(html.indexOf('class="seal"')>-1)return;                       /* no rotating circle on the last page */
    html=html.replace(/<svg class="scene hero stat"[\s\S]*?<\/svg>/,`<img class="scene hero stat flat" src="${IMG.hero}" alt="" width="2880" height="840" decoding="async" draggable="false">`)
             .replace(/<svg class="scene story stat"[\s\S]*?<\/svg>/,`<img class="scene story stat flat" src="${IMG.story}" alt="" width="2880" height="940" decoding="async" draggable="false">`);
    if(html.startsWith('<svg class="vg gp pm')){                     /* the repeated side vines */
      const plan=PLAN[this.id]||(this.classList&&this.classList.contains("sp2")&&PLAN.sp2);
      if(!plan)return;
      html=plan();
    }
  }
  return _iah.call(this,pos,html);
};
})();