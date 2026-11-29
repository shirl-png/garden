/* theme.js — colour rooms per product, tinted header, drawer tint, story seal.
   Load it LAST (after script.js, food.js, story.js):  <script src="theme.js" defer></script> */
(()=>{
/* ---- EDIT ME: wall colour for each product id ---- */
const PAL={tomato:"#f2a48c",cucumber:"#b9d6a0",carrot:"#f4b36e",asparagus:"#c9d98e",pepper:"#f0c35a",basil:"#8fc49a",
 "flat-parsley":"#c2d68a",dill:"#e6e3a0","curly-parsley":"#9cc78a",chive:"#b9d8c0",mint:"#9ed8cf",rosemary:"#b3c2b0",
 strawberry:"#f3b8c0",apple:"#cfe39b","blue-bloom":"#b4c8ee",blossom:"#f0b9b0",leaf:"#c6d99a"};
const PAPER="#fbf9f3",FOREST="#1e4d2b",BUTTER="#f5e6bd";
const WASH=.28;   /* 0 = white, 1 = full colour. Lower = fainter */
const fade=h=>mix(rgb("#ffffff"),rgb(h),WASH);
const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
const q=s=>document.querySelector(s),cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),css=c=>`rgb(${c.map(Math.round)})`;

/* story seal: brand text on a circle that turns as you scroll */
const s5=q(".sp5");
if(s5)s5.insertAdjacentHTML("beforeend",`<svg class="seal" viewBox="0 0 200 200" aria-hidden="true"><defs><path id="sealp" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"/></defs>
<text><textPath href="#sealp" textLength="486" lengthAdjust="spacing">The Garden Store ✱ New York City ✱ The Garden Store ✱ New York City ✱</textPath></text>
<path d="M100 122V94M100 100C100 86 88 82 80 84C80 96 90 102 100 100ZM100 94C100 82 112 78 120 80C120 92 110 98 100 94Z"/></svg>`);
const seal=q(".seal");

/* rooms: every full-screen section and the colour it is painted */
const introEl=q(".intro"),rooms=[];
const stat=(sel,hex,dark)=>{const el=q(sel);if(el)rooms.push({el,col:()=>rgb(hex),dark})};
if(introEl)rooms.push({el:introEl,live:1,col:()=>{const p=cl(scrollY/introEl.offsetHeight,0,1),e=p*p*(3-2*p);return mix(fade(BUTTER),fade(PAL.tomato),e)}});
shelves.forEach(s=>rooms.push({el:s.el,live:1,col:()=>{const f=cl(Math.floor(s.pos),0,s.n-1),g=Math.min(f+1,s.n-1);
  return mix(fade(PAL[s.list[f].id]||PAPER),fade(PAL[s.list[g].id]||PAPER),cl(s.pos-f,0,1))}}));
stat(".sp1","#1d2a22",1);stat(".sp2","#ffffff");stat(".sp4","#ffffff");stat(".sp5","#f6f8ef");stat(".end","#ffffff");

const topEl=q(".top");let lastChrome="";
(function loop(){
  const seen=rooms.map(r=>({r,c:css(r.col()),b:r.el.getBoundingClientRect()}));
  let hit=null;
  seen.forEach(({r,c,b})=>{
    if(r.live&&r.el._w!==c){r.el._w=c;r.el.style.setProperty("--wall",c)}
    if(b.top<=60&&b.bottom>60)hit=r.dark?{c,ink:PAPER}:{c,ink:FOREST};
  });
  if(hit&&topEl&&hit.c+hit.ink!==lastChrome){lastChrome=hit.c+hit.ink;topEl.style.setProperty("--chrome",hit.c);topEl.style.setProperty("--chrome-ink",hit.ink)}
  if(seal&&!reduce)seal.style.transform=`rotate(${scrollY*.05}deg)`;
  requestAnimationFrame(loop);
})();

/* details drawer takes the product's colour */
if(typeof openP==="function"){const _o=openP;openP=function(p){drawer.style.setProperty("--tint",css(fade(PAL[p.id]||"#f7f7f2")));return _o.apply(this,arguments)}}
})();