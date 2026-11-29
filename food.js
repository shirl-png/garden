/* food.js — Plant Food shelf with real 3D dropper bottles (three.js).
   Load it AFTER script.js:  <script src="script.js" defer></script>
                             <script src="food.js" defer></script>
   Needs: images/food/blossom-label.jpg and images/food/leaf-label.jpg
   The 3D engine loads from a CDN. If it can't load (offline), a flat SVG bottle is shown instead. */
(()=>{
/* ---- EDIT ME: names, prices, copy ---- */
const FOOD_ANGLE=30;   // how far the side bottle turns toward the center (deg)
const FOOD_GAP=60;     // px between bottles
const TILT=32;         // how far a bottle turns to follow the mouse (deg)
const GLASS=0x9c5518;  // glass color (amber). Try 0x2f5d3a for green glass
const THREE_URL="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
const blurb="A gentle, all-purpose liquid plant food concentrate for houseplants, herbs, and window-box vegetables. Dispensed from a dropper bottle, so a little goes a long way.";
const facts="Volume|4 fl oz (118 ml)|Type|All-purpose liquid concentrate|Use|Dilute in water before watering|Made in|New York City";
DATA.food=[["blossom","Blossom"],["leaf","Leaf"]].map(([id,v])=>({set:"food",id,name:"Plant Food",tag:v,price:14,label:`images/food/${id}-label.jpg`,blurb,facts}));
SPEC.food={r:.34};   // bottle width / height

document.head.insertAdjacentHTML("beforeend",`<style>
.bf{position:absolute;inset:0;backface-visibility:hidden;filter:brightness(var(--br,1))}
.bs{position:absolute;inset:0}
.bf svg,.bs svg,.bv svg{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible}
.lbl{position:absolute;left:14.17%;top:52.35%;width:71.67%;height:35.88%;overflow:hidden;box-shadow:0 0 0 .5px rgba(0,0,0,.2)}
.gstage .bv .lbl img,.lbl img{width:100%;height:100%;max-width:none;max-height:none;object-fit:cover;display:block;box-shadow:none}
.lbl::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(0,0,0,.34),rgba(0,0,0,0) 20%,rgba(255,255,255,.1) 36%,rgba(0,0,0,0) 52%,rgba(0,0,0,0) 76%,rgba(0,0,0,.3))}
.bv{position:relative;height:100%;aspect-ratio:120/340;filter:drop-shadow(0 22px 14px rgba(30,30,20,.26))}
.gl{position:absolute;left:-25%;bottom:-2%;width:150%;height:104%;pointer-events:none;display:block}
.gstage .bv3{position:relative;height:100%;display:flex;justify-content:center}
.gstage .bv3 canvas{display:block;max-width:none;max-height:none;box-shadow:none;cursor:grab;touch-action:none}
.gstage .bv3 canvas:active{cursor:grabbing}
.gstage .hint{position:absolute;left:18px;bottom:14px;opacity:.55}
.gstage{position:relative}
</style>`);
document.body.insertAdjacentHTML("afterbegin",`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#4d260b"/><stop offset=".16" stop-color="#9c5a22"/><stop offset=".4" stop-color="#cf9042"/><stop offset=".68" stop-color="#a2601f"/><stop offset="1" stop-color="#43200a"/></linearGradient>
<linearGradient id="rb" x1="0" x2="1"><stop offset="0" stop-color="#1c1d1a"/><stop offset=".35" stop-color="#4b4c46"/><stop offset="1" stop-color="#171815"/></linearGradient></defs></svg>`);

/* ---------- real 3D bottle (three.js) ---------- */
let THREE=null;const cache={};
function getBottle(p,mode){
  const k=mode+p.id;if(cache[k])return cache[k];
  const cv=document.createElement("canvas");
  const r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});
  r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.outputColorSpace=THREE.SRGBColorSpace;
  r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.1;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(20,.7,50,1500);
  /* a little photo-studio of soft boxes, so the glass has something to reflect */
  const es=new THREE.Scene();es.background=new THREE.Color(0x6e6e68);
  const sb=(w,h,x,y,z,s)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color().setScalar(s),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)};
  sb(80,20,0,46,6,7);sb(14,80,-40,5,12,6);sb(14,80,40,5,-8,5);sb(44,44,12,8,46,2.4);
  const pm=new THREE.PMREMGenerator(r);scene.environment=pm.fromScene(es,.03).texture;pm.dispose();
  const key=new THREE.DirectionalLight(0xffffff,.9);key.position.set(-60,100,120);scene.add(key);
  scene.add(new THREE.AmbientLight(0xffffff,.25));
  const DS=THREE.DoubleSide,pivot=new THREE.Group(),g=new THREE.Group();pivot.position.y=73.5;g.position.y=-73.5;pivot.add(g);scene.add(pivot);
  const V=(a)=>a.map(([x,y])=>new THREE.Vector2(x,y));
  /* amber glass: rounded base, straight sides, shoulder, neck */
  const glass=new THREE.Mesh(new THREE.LatheGeometry(V([[0,0],[20.5,0],[22.8,1],[24,3.4],[24.2,8],[24.2,63],[23.8,66],[22.2,69.5],[18.5,73.5],[13.5,77],[10.8,79.5],[10.2,82],[10.2,88]]),96),
    new THREE.MeshPhysicalMaterial({color:GLASS,roughness:.08,metalness:0,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.5,side:DS}));
  g.add(glass);
  /* paper label wrapped around the glass */
  const lm=new THREE.MeshStandardMaterial({color:0xd8c4a0,roughness:.78,metalness:0});
  const label=new THREE.Mesh(new THREE.BufferGeometry(),lm);label.position.y=35;g.add(label);
  const wrap=ar=>{const h=52,L=h*ar/24.4;label.geometry.dispose();label.geometry=new THREE.CylinderGeometry(24.4,24.4,h,96,1,true,-L/2,L)};
  wrap(.705);
  new THREE.TextureLoader().load(p.label,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;wrap(t.image.width/t.image.height);lm.map=t;lm.color.set(0xffffff);lm.needsUpdate=true});
  /* black collar with grooves, rubber bulb */
  const metal=new THREE.MeshStandardMaterial({color:0x202120,roughness:.38,metalness:.65});
  const collar=new THREE.Mesh(new THREE.CylinderGeometry(12.6,12.8,18,64),metal);collar.position.y=93;g.add(collar);
  [87,92,97].forEach(y=>{const t=new THREE.Mesh(new THREE.TorusGeometry(12.8,.38,8,64),metal);t.rotation.x=Math.PI/2;t.position.y=y;g.add(t)});
  const bulb=new THREE.Mesh(new THREE.LatheGeometry(V([[0,102],[10.2,102],[10.9,104],[10.3,110],[8.7,118],[7,127],[6,135],[5.1,141],[3.9,144.6],[2.2,146.6],[0,147]]),64),
    new THREE.MeshStandardMaterial({color:0x141512,roughness:.5,metalness:0,envMapIntensity:.8,side:DS}));
  g.add(bulb);
  const o={cv,
    fit(w,h,css){r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
      const z=(147*1.04/2)/Math.tan(cam.fov*Math.PI/360);cam.position.set(0,73.5,z);cam.lookAt(0,73.5,0);
      if(css){cv.style.width=w+"px";cv.style.height=h+"px"}},
    render(yaw,pitch){pivot.rotation.set((pitch||0)*Math.PI/180,yaw*Math.PI/180,0);r.render(scene,cam)}};
  return cache[k]=o;
}
function buildBottle3D(p,spec,H){
  const W=H*spec.r,el=document.createElement("div");el.className="it";
  el.style.cssText=`width:${W}px;height:${H}px;margin-left:${-W/2}px`;
  const gl=getBottle(p,"shelf");gl.fit(W*1.5,H*1.04);gl.cv.className="gl";
  el.append(gl.cv);
  el.insertAdjacentHTML("beforeend",`<div class="cs" style="transform:translateX(-50%)"></div>`);
  const box=document.createElement("div");el.append(box);
  return{el,W,T:W*.3,box,fl:0,flip:0,h:0,gl};
}

/* ---- dropper bottle artwork (amber glass, black collar, rubber bulb) ---- */
const bottleSVG=solid=>{const G=solid||"url(#gl)",R=solid||"url(#rb)";
return `<svg viewBox="0 0 120 340" aria-hidden="true">
<path d="M44 72C40 44 44 8 60 5C76 8 80 44 76 72Z" fill="${R}"/>
<rect x="35" y="68" width="50" height="28" rx="4" fill="${R}"/>
<rect x="42" y="94" width="36" height="14" fill="${G}"/>
<path d="M42 106C42 124 10 126 10 154L10 322Q10 336 24 336L96 336Q110 336 110 322L110 154C110 126 78 124 78 106Z" fill="${G}"/>
${solid?"":`<g fill="#fff"><ellipse cx="55" cy="30" rx="3.5" ry="14" opacity=".18"/><rect x="17" y="150" width="6" height="170" rx="3" opacity=".26"/><rect x="99" y="165" width="3" height="140" rx="1.5" opacity=".12"/><rect x="45" y="96" width="4" height="10" opacity=".25"/></g><path d="M38 76H82M38 82H82M38 88H82" stroke="#000" stroke-opacity=".35"/>`}</svg>`};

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
buildBox=function(p,spec,H){return p.set==="food"?(THREE?buildBottle3D(p,spec,H):buildBottle(p,spec,H)):_bb(p,spec,H)};

/* bottles keep facing mostly forward and follow the mouse; the 3D ones really turn */
const _tick=Shelf.prototype.tick;
Shelf.prototype.tick=function(dt){
  _tick.call(this,dt);if(this.k!=="food")return;
  this.o.forEach((b,i)=>{
    const d=i-this.pos,ad=Math.abs(d),s=Math.sign(d),m=ease(Math.min(ad,1));
    const x=s*(m*(b.W+FOOD_GAP)+Math.max(ad-1,0)*(b.W+FOOD_GAP));
    const tl=1-.5*m,ry=-s*m*FOOD_ANGLE*(1-.6*b.h)+smx*TILT*tl*(1+b.h*.5),rx=-smy*5*tl;
    const z=(1-m)*110-m*50+b.h*50+b.flip*130;
    if(b.gl){
      b.el.style.transform=`translate3d(${x}px,0,${z}px) scale(${1+b.flip*.05})`;
      if(this.inView!==false)b.gl.render(ry+b.flip*360,rx);
    }else b.el.style.transform=`translate3d(${x}px,0,${z}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${1+b.flip*.05})`;
  });
};

/* ---- details page for plant food ---- */
const _op=openP;let vid=0;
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
  const views=[{n:"Bottle",cls:"",html:THREE?`<div class="bv3"></div><span class="small hint">Drag to turn</span>`:`<div class="bv">${bottleSVG()}<div class="lbl"><img src="${p.label}" alt="${p.name} (${p.tag})"></div></div>`,after:THREE&&(()=>viewer(p,gs))},
               {n:"Label",cls:"one",html:`<img src="${p.label}" alt="${p.name} label">`}];
  const show=(v,b)=>{cancelAnimationFrame(vid);gs.style.animation="none";void gs.offsetWidth;gs.style.animation="";gs.className="gstage "+v.cls;gs.innerHTML=v.html;[...tabs.children].forEach(x=>x.classList.toggle("on",x===b));if(v.after)v.after()};
  views.forEach((v,i)=>{const b=document.createElement("button");b.textContent=v.n;b.onclick=()=>show(v,b);tabs.appendChild(b);if(!i)show(v,b)});
  let q=1;const out=$("output",dBody),bt=dBody.querySelectorAll(".qty button");
  bt[0].onclick=()=>{q=Math.max(1,q-1);out.textContent=q};bt[1].onclick=()=>{q++;out.textContent=q};
  $("#add").onclick=()=>{addCart(p,q);closeP()};
  body.classList.add("open");drawer.setAttribute("aria-hidden","false");$("#close").focus();
};
/* drag-to-turn viewer inside the details page */
function viewer(p,gs){
  const host=$(".bv3",gs),bt=getBottle(p,"view"),hh=Math.max(240,gs.clientHeight-70);
  bt.fit(hh*.62,hh*1.04,true);host.append(bt.cv);
  let yaw=-20,drag=null,auto=true;const t0=performance.now();
  bt.cv.onpointerdown=e=>{drag={x:e.clientX,y:yaw};auto=false;bt.cv.setPointerCapture(e.pointerId)};
  bt.cv.onpointermove=e=>{if(drag)yaw=drag.y+(e.clientX-drag.x)*.6};
  bt.cv.onpointerup=()=>drag=null;
  const loop=t=>{if(!body.classList.contains("open")||!host.isConnected)return;
    if(auto)yaw=-20+Math.sin((t-t0)/1400)*30;bt.render(yaw,-smy*4);vid=requestAnimationFrame(loop)};
  vid=requestAnimationFrame(loop);
}

/* ---- add the shelf + nav link, then hook into the existing loop ---- */
const sec=document.createElement("section");sec.className="shelf";sec.id="food";sec.dataset.set="food";
$("#visit").before(sec);
const sub=$(".sub"),a=document.createElement("a");a.href="#food";a.textContent="[ Plant food ]";
sub.insertBefore(a,[...sub.children].find(x=>x.getAttribute("href")==="#visit"));
const sh=new Shelf(sec);shelves.push(sh);io.observe(sec);
new IntersectionObserver(es=>es.forEach(e=>sh.inView=e.isIntersecting)).observe(sec);
import(THREE_URL).then(m=>{THREE=m;sh.build();sh.measure()}).catch(e=>console.warn('3D bottles unavailable, using flat bottles',e));
document.fonts&&document.fonts.ready.then(()=>sh.measure());
})();