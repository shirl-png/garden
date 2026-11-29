/* food.js — adds a third shelf: Plant Food on dropper bottles.
   Load it AFTER script.js:  <script src="script.js" defer></script>
                             <script src="food.js" defer></script>
   Needs: images/food/blossom-label.jpg and images/food/leaf-label.jpg */
(()=>{
/* ---- EDIT ME: names, prices, copy ---- */
const FOOD_ANGLE=22;   // how far the side bottle turns toward the center (deg)
const FOOD_GAP=46;     // px between bottles
const TILT=16;         // how much a bottle follows the mouse (deg)
const blurb="A gentle, all-purpose liquid plant food concentrate for houseplants, herbs, and window-box vegetables. Dispensed from a dropper bottle, so a little goes a long way.";
const facts="Volume|4 fl oz (118 ml)|Type|All-purpose liquid concentrate|Use|Dilute in water before watering|Made in|New York City";
DATA.food=[["blossom","Blossom"],["leaf","Leaf"]].map(([id,v])=>({set:"food",id,name:"Plant Food",tag:v,price:14,label:`images/food/${id}-label.jpg`,blurb,facts}));
SPEC.food={r:120/340};   // bottle width / height

/* ---- styles ---- */
document.head.insertAdjacentHTML("beforeend",`<style>
.bf{position:absolute;inset:0;backface-visibility:hidden;filter:brightness(var(--br,1))}
.bs{position:absolute;inset:0}
.bf svg,.bs svg,.bv svg{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible}
.lbl{position:absolute;left:14.17%;top:52.35%;width:71.67%;height:35.88%;overflow:hidden;box-shadow:0 0 0 .5px rgba(0,0,0,.2)}
.gstage .bv .lbl img,.lbl img{width:100%;height:100%;max-width:none;max-height:none;object-fit:cover;display:block;box-shadow:none}
.lbl::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(0,0,0,.34),rgba(0,0,0,0) 20%,rgba(255,255,255,.1) 36%,rgba(0,0,0,0) 52%,rgba(0,0,0,0) 76%,rgba(0,0,0,.3))}
.bv{position:relative;height:100%;aspect-ratio:120/340;filter:drop-shadow(0 22px 14px rgba(30,30,20,.26))}
</style>`);
document.body.insertAdjacentHTML("afterbegin",`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#4d260b"/><stop offset=".16" stop-color="#9c5a22"/><stop offset=".4" stop-color="#cf9042"/><stop offset=".68" stop-color="#a2601f"/><stop offset="1" stop-color="#43200a"/></linearGradient>
<linearGradient id="rb" x1="0" x2="1"><stop offset="0" stop-color="#1c1d1a"/><stop offset=".35" stop-color="#4b4c46"/><stop offset="1" stop-color="#171815"/></linearGradient></defs></svg>`);

/* ---- dropper bottle artwork (amber glass, black collar, rubber bulb) ---- */
const bottleSVG=solid=>{const G=solid||"url(#gl)",R=solid||"url(#rb)";
return `<svg viewBox="0 0 120 340" aria-hidden="true">
<path d="M44 72C40 44 44 8 60 5C76 8 80 44 76 72Z" fill="${R}"/>
<rect x="35" y="68" width="50" height="28" rx="4" fill="${R}"/>
<rect x="42" y="94" width="36" height="14" fill="${G}"/>
<path d="M42 106C42 124 10 126 10 154L10 322Q10 336 24 336L96 336Q110 336 110 322L110 154C110 126 78 124 78 106Z" fill="${G}"/>
${solid?"":`<g fill="#fff"><ellipse cx="55" cy="30" rx="3.5" ry="14" opacity=".18"/><rect x="17" y="150" width="6" height="170" rx="3" opacity=".26"/><rect x="99" y="165" width="3" height="140" rx="1.5" opacity=".12"/><rect x="45" y="96" width="4" height="10" opacity=".25"/></g><path d="M38 76H82M38 82H82M38 88H82" stroke="#000" stroke-opacity=".35"/>`}</svg>`};

/* a bottle is a few stacked cut-outs, so it has a little real depth when it turns */
function buildBottle(p,spec,H){
  const W=H*spec.r,T=W*.3,el=document.createElement("div");el.className="it";
  el.style.cssText=`width:${W}px;height:${H}px;margin-left:${-W/2}px;transform-origin:50% 50% ${-T/2}px`;
  const slices=Array.from({length:10},(_,i)=>`<div class="bs" style="transform:translateZ(${-(i+1)*T/11}px)">${bottleSVG("#4b270d")}</div>`).join("");
  el.innerHTML=`<div class="box" style="transform-origin:50% 50% ${-T/2}px">${slices}
    <div class="bf" style="transform:translateZ(${-T}px) rotateY(180deg)">${bottleSVG()}</div>
    <div class="bf">${bottleSVG()}<div class="lbl"><img src="${p.label}" alt="${p.name} (${p.tag})" draggable="false"></div></div></div>
    <div class="sh" style="height:${T}px"></div><div class="cs" style="transform:translateX(-50%) translateZ(${-T/2}px)"></div>`;
  return{el,W,T,box:el.firstElementChild,fl:0,flip:0,h:0};
}
const _bb=buildBox;
buildBox=function(p,spec,H){return p.set==="food"?buildBottle(p,spec,H):_bb(p,spec,H)};

/* bottles keep facing mostly forward and follow the mouse */
const _tick=Shelf.prototype.tick;
Shelf.prototype.tick=function(dt){
  _tick.call(this,dt);if(this.k!=="food")return;
  this.o.forEach((b,i)=>{
    const d=i-this.pos,ad=Math.abs(d),s=Math.sign(d),m=ease(Math.min(ad,1));
    const x=s*(m*(b.W+FOOD_GAP)+Math.max(ad-1,0)*(b.W+FOOD_GAP));
    const tl=1-.5*m,ry=-s*m*FOOD_ANGLE*(1-.6*b.h)+smx*TILT*tl*(1+b.h*.5),rx=-smy*5*tl;
    const z=(1-m)*110-m*50+b.h*50+b.flip*130;
    b.el.style.transform=`translate3d(${x}px,0,${z}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${1+b.flip*.05})`;
  });
};

/* ---- details page for plant food ---- */
const _op=openP;
openP=function(p){
  if(p.set!=="food")return _op(p);
  const rows=pairs(p.facts).map(([k,v])=>`<li><span>${k}</span><span>${v}</span></li>`).join("");
  dBody.innerHTML=`<div class="dg"><div class="gal"><div class="gstage"></div><div class="tabs"></div></div>
  <div class="info"><span class="small">Plant care (${p.tag})</span><h3>${p.name}</h3><div class="price2">$${p.price.toFixed(2)}</div><p class="lede">${p.blurb}</p>
  <div class="buy"><span class="qty"><button aria-label="Fewer">−</button><output>1</output><button aria-label="More">+</button></span><button class="go" id="add">Add to basket</button></div>
  <details open><summary>Details</summary><ul class="facts">${rows}</ul></details>
  <details><summary>Made in New York City</summary><p class="ingr">Proudly made in New York City, for the gardeners who make the city a little greener. Questions? help@thegardenstore.com</p></details></div></div>`;
  [...dBody.querySelectorAll(".info>*")].forEach((e,i)=>e.style.setProperty("--i",i));
  const gs=$(".gstage",dBody),tabs=$(".tabs",dBody);
  const views=[{n:"Bottle",cls:"",html:`<div class="bv">${bottleSVG()}<div class="lbl"><img src="${p.label}" alt="${p.name} (${p.tag})"></div></div>`},
               {n:"Label",cls:"one",html:`<img src="${p.label}" alt="${p.name} label">`}];
  const show=(v,b)=>{gs.style.animation="none";void gs.offsetWidth;gs.style.animation="";gs.className="gstage "+v.cls;gs.innerHTML=v.html;[...tabs.children].forEach(x=>x.classList.toggle("on",x===b))};
  views.forEach((v,i)=>{const b=document.createElement("button");b.textContent=v.n;b.onclick=()=>show(v,b);tabs.appendChild(b);if(!i)show(v,b)});
  let q=1;const out=$("output",dBody),bt=dBody.querySelectorAll(".qty button");
  bt[0].onclick=()=>{q=Math.max(1,q-1);out.textContent=q};bt[1].onclick=()=>{q++;out.textContent=q};
  $("#add").onclick=()=>{addCart(p,q);closeP()};
  body.classList.add("open");drawer.setAttribute("aria-hidden","false");$("#close").focus();
};

/* ---- add the shelf + nav link, then hook into the existing loop ---- */
const sec=document.createElement("section");sec.className="shelf";sec.id="food";sec.dataset.set="food";
$("#visit").before(sec);
const sub=$(".sub"),a=document.createElement("a");a.href="#food";a.textContent="[ Plant food ]";
sub.insertBefore(a,[...sub.children].find(x=>x.getAttribute("href")==="#visit"));
const sh=new Shelf(sec);shelves.push(sh);io.observe(sec);
document.fonts&&document.fonts.ready.then(()=>sh.measure());
})();