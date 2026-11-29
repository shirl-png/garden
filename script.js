/* ---- DATA ----
   Each product needs an id plus two images in /images:
   seeds -> images/seeds/<id>-front.jpg and <id>-back.jpg
   cream -> images/cream/<id>-front.jpg and <id>-back.jpg
   Prices are placeholders. */
const img=(folder,id,side)=>`images/${folder}/${id}-${side}.jpg`;
const growing="Sunlight|6–8 hours of direct sun daily|Water|Keep soil consistently moist|Container|3–5 gallon pot with drainage|Growing time|About 60–75 days";
const seed=(id,name,blurb)=>({set:"seed",id,name:name+" Seeds",tag:"50 pcs",price:4.5,front:img("seeds",id,"front"),back:img("seeds",id,"back"),blurb,facts:growing});
const creamBlurb="Designed to moisturize and soften dry hands after a day spent tending to your plants. A daily gardening essential, made for green thumbs and city growers alike.";
const cf="Net weight|2 oz / 57 g|How to use|Massage a small amount into clean, dry hands|Key ingredients|Shea butter, aloe leaf juice, jojoba oil|Made in|New York City";
const DATA={
 seed:[seed("tomato","Cherry Tomato","Bring a little summer into your apartment with these sweet, juicy cherry tomatoes."),
  seed("cucumber","Cucumber","Grow your own crisp, refreshing cucumbers without leaving the city."),
  seed("carrot","Carrot","A little surprise grows beneath the surface. Sweet, colorful roots for your apartment garden."),
  seed("asparagus","Asparagus","A rewarding addition for gardeners with a little extra space and patience."),
  seed("pepper","Bell Pepper","Crisp peppers in shades of green, red, yellow, and orange."),
  seed("basil","Basil","Bring fresh fragrance into your kitchen with this easy-to-grow herb."),
  seed("flat-parsley","Flat Leaf Parsley","Bring a little flavor into your cooking with these aromatic leaves."),
  seed("dill","Dill","Delicate, feathery, and full of fragrance. A little countryside charm for city living."),
  seed("curly-parsley","Curly Leaf Parsley","Full of little green curls, this classic kitchen herb is as lovely to look at as it is to grow."),
  seed("chive","Chive","Small but full of flavor, chives are a wonderful addition to your windowsill garden."),
  seed("mint","Mint","Fresh, fragrant, and wonderfully easy to grow. A breath of fresh air for your apartment garden."),
  seed("rosemary","Rosemary","Bring a little evergreen into your apartment with this fragrant Mediterranean herb.")],
 cream:[["strawberry","Strawberry"],["apple","Apple"],["blue-bloom","Blue Bloom"]]
  .map(([id,v])=>({set:"cream",id,name:"Gardener’s Hand Cream",tag:v,price:18,front:img("cream",id,"front"),back:img("cream",id,"back"),sideR:img("cream",id,"side-right"),sideL:img("cream",id,"side-left"),blurb:creamBlurb,facts:cf}))
};
/* width / height of the front image for each shelf */
const SPEC={seed:{r:490/700},cream:{r:280/650}};
let cart=0;

class Shelf{
  constructor(el){
    this.el=el;this.k=el.dataset.set;this.list=DATA[this.k];this.a=0;this.spec=SPEC[this.k];
    el.innerHTML=`<div class="titles"></div><div class="stage"><div class="floor"></div><div class="items"></div>
      <div class="pills"><button data-a="d">+ Details +</button><button data-a="add">+ Add to basket +</button></div></div>
      <div class="foot"><span class="small"><span class="arrows"><button data-a="prev" aria-label="Previous">←</button><button data-a="next" aria-label="Next">→</button></span> <span class="cur"></span></span>
      <span class="small"><span class="price"></span><button data-a="add">Add to basket [+]</button><button data-a="d">View details [+]</button></span></div>`;
    this.items=el.querySelector(".items");this.titles=el.querySelector(".titles");this.stage=el.querySelector(".stage");
    this.els=this.list.map((p,i)=>{
      const d=document.createElement("div");d.className="it";d.dataset.i=i;
      d.innerHTML=`<div class="box"><img class="f" src="${p.front}" alt="${p.name} (${p.tag})" draggable="false"><div class="s l" ${p.sideL?`style="background:url('${p.sideL}') center/100% 100%"`:""}></div><div class="s r" ${p.sideR?`style="background:url('${p.sideR}') center/100% 100%"`:""}></div></div><div class="sh"></div>`;
      this.items.appendChild(d);return d});
    this.ts=this.list.map((p,i)=>{const s=document.createElement("span");s.innerHTML=`${p.name}<sup>(${p.tag})</sup>`;this.titles.appendChild(s);return s});
    el.addEventListener("click",e=>{
      const it=e.target.closest(".it"),b=e.target.closest("[data-a]");
      if(it&&!this.moved){const i=+it.dataset.i;i===this.a?openP(this.list[i]):this.go(i)}
      if(b){const a=b.dataset.a;a==="prev"?this.go(this.a-1):a==="next"?this.go(this.a+1):a==="d"?openP(this.cur()):addCart(this.cur(),1)}
    });
    let sx=0,drag=false;this.moved=false;
    this.stage.addEventListener("pointerdown",e=>{drag=true;this.moved=false;sx=e.clientX});
    addEventListener("pointerup",()=>drag=false);
    addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-sx;if(Math.abs(dx)>60){this.go(this.a+(dx<0?1:-1));sx=e.clientX;this.moved=true;setTimeout(()=>this.moved=false,50)}});
    let wt=0;this.stage.addEventListener("wheel",e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&Date.now()-wt>350){e.preventDefault();wt=Date.now();this.go(this.a+(e.deltaX>0?1:-1))}},{passive:false});
    this.layout();
  }
  cur(){return this.list[this.a]}
  go(i){this.a=Math.max(0,Math.min(this.list.length-1,i));this.layout()}
  layout(){
    const H=Math.min(innerHeight*.5,560),W=H*this.spec.r,T=this.k==="cream"?W*.864:Math.max(26,W*.2);
    this.els.forEach((el,i)=>{
      const d=i-this.a,ad=Math.abs(d),s=Math.sign(d);
      el.style.width=W+"px";el.style.height=H+"px";el.style.marginLeft=-W/2+"px";
      el.querySelectorAll(".s").forEach(x=>x.style.width=T+"px");
      const proj=W*.41+T*.91,x=d===0?0:s*(W/2+proj*.5+20+(ad-1)*proj*.8);
      el.style.transform=`translateX(${x}px) translateZ(${d===0?60:-ad*30}px) rotateY(${d===0?0:s*66}deg)`;
      el.style.opacity=ad>5?0:1;el.style.pointerEvents=ad>5?"none":"auto";
      el.style.filter=d===0?"none":`brightness(${1-Math.min(ad,4)*.04})`;el.style.zIndex=100-ad;
      el.tabIndex=d===0?0:-1;
    });
    const c=this.ts[this.a],cw=c.offsetWidth,W2=this.titles.offsetWidth;
    this.ts.forEach((t,i)=>{const d=i-this.a;t.className=d===0?"":d<0?"p":"n";t.style.opacity=Math.abs(d)>1?0:"";
      t.style.left=d===0?(W2-t.offsetWidth)/2+"px":d<0?(W2-cw)/2-t.offsetWidth-70+"px":(W2+cw)/2+70+"px"});
    this.el.querySelector(".cur").textContent=`${this.cur().name} (${this.cur().tag})`;
    this.el.querySelector(".price").textContent=`$${this.cur().price.toFixed(2)}`;
  }
}
const shelves=[...document.querySelectorAll(".shelf")].map(e=>new Shelf(e));
addEventListener("resize",()=>shelves.forEach(s=>s.layout()));
document.fonts&&document.fonts.ready.then(()=>shelves.forEach(s=>s.layout()));

/* keyboard + active section + nav highlight */
let active=shelves[0];
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){active=shelves.find(s=>s.el===e.target);
  document.querySelectorAll(".sub a").forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+e.target.id))}}),{threshold:.6});
shelves.forEach(s=>io.observe(s.el));
addEventListener("keydown",e=>{if(e.key==="Escape")closeP();if(body.classList.contains("open"))return;
  if(e.key==="ArrowRight")active.go(active.a+1);if(e.key==="ArrowLeft")active.go(active.a-1);if(e.key==="Enter"&&document.activeElement.classList.contains("it"))openP(active.cur())});

/* drawer + basket */
const body=document.body,dBody=document.getElementById("dBody"),drawer=document.getElementById("drawer");
function openP(p){
  const f=p.facts.split("|"),rows=[];for(let i=0;i<f.length;i+=2)rows.push(`<li><span>${f[i]}</span><span>${f[i+1]}</span></li>`);
  dBody.innerHTML=`<div class="views">${[p.front,p.back,p.sideR,p.sideL].filter(Boolean).map(s=>`<img src="${s}" alt="${p.name} packaging">`).join("")}</div><h3>${p.name}</h3><div class="small">(${p.tag}) · $${p.price.toFixed(2)}</div><p>${p.blurb}</p><ul class="facts">${rows.join("")}</ul><button class="go" id="add">Add to basket</button>`;
  document.getElementById("add").onclick=()=>{addCart(p,1);closeP()};
  body.classList.add("open");drawer.setAttribute("aria-hidden","false");document.getElementById("close").focus();
}
function closeP(){body.classList.remove("open");drawer.setAttribute("aria-hidden","true")}
function addCart(p,n){cart+=n;document.getElementById("count").textContent=cart;toast(`${p.name} (${p.tag}) added to your basket`)}
document.getElementById("close").onclick=closeP;document.getElementById("scrim").onclick=closeP;
document.getElementById("cartBtn").onclick=()=>toast(cart?`${cart} item${cart>1?"s":""} in your basket`:"Your basket is empty");
function toast(t){const el=document.getElementById("toast");el.textContent=t;el.classList.add("on");clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove("on"),2400)}