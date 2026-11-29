/* ---- DATA ----
   Each product needs an id plus two images in /images:
   seeds -> images/seeds/<id>-front.jpg and <id>-back.jpg
   cream -> images/cream/<id>-front.jpg and <id>-back.jpg
   Prices are placeholders. */
const img=(folder,id,side)=>`images/${folder}/${id}-${side}.jpg`;
const growing="Sunlight|6–8 hours of direct sun daily|Water|Keep soil consistently moist|Container|3–5 gallon pot with drainage|Growing time|About 60–75 days";
const seed=(id,name,blurb)=>({set:"seed",id,name:name+" Seeds",tag:"50 pcs",price:4.5,photo:`images/seeds/${id}-seeds.png`,front:img("seeds",id,"front"),back:img("seeds",id,"back"),blurb,facts:growing});const creamBlurb="Designed to moisturize and soften dry hands after a day spent tending to your plants. A daily gardening essential, made for green thumbs and city growers alike.";
const cf="Net weight|2 oz / 57 g|How to use|Massage a small amount into clean, dry hands|Key ingredients|Shea butter, aloe leaf juice, jojoba oil|Made in|New York City";
const ING="Aqua (Water), Glycerin, Butyrospermum Parkii (Shea) Butter, Cetearyl Alcohol, Caprylic/Capric Triglyceride, Aloe Barbadensis Leaf Juice, Glyceryl Stearate, Ceteareth-20, Simmondsia Chinensis (Jojoba) Seed Oil, Panthenol, Tocopherol (Vitamin E), Allantoin, Phenoxyethanol, Ethylhexylglycerin, Parfum (Fragrance).";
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
  .map(([id,v])=>({set:"cream",id,name:"Gardener’s Hand Cream",tag:v,price:18,front:img("cream",id,"front"),back:img("cream",id,"back"),sideR:img("cream",id,"side-right"),photo:img("cream",id,"photo"),detail:[`images/cream/${id}-tube-front.png`,`images/cream/${id}-tube-back.png`],sideL:img("cream",id,"side-left"),blurb:creamBlurb,facts:cf,ingr:ING}))
};
/* width / height of the front image for each shelf */
const SPEC={seed:{r:980/1520},cream:{r:280/650}};

let cart=0;
/* ---- TUNING: change these to adjust the feel ---- */
const SPINE_ANGLE=80;   // how far side packs turn away (deg)
const SPINE_GAP=26;     // px between packs on the shelf
const WHEEL_SPEED=.0035;// scroll sensitivity
const EASE_SPEED=9;     // higher = snappier glide
const $=(s,r=document)=>r.querySelector(s),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);

/* critically damped spring: smooth, no overshoot */
function sd(o,k,t,st,dt){const v=k+"V",w=2/st,x=w*dt,e=1/(1+x+.48*x*x+.235*x*x*x),c=o[k]-t,tmp=((o[v]||0)+w*c)*dt;o[v]=((o[v]||0)-w*tmp)*e;o[k]=t+(c+tmp)*e}
const pairs=s=>{const f=s.split("|"),o=[];for(let i=0;i<f.length;i+=2)o.push([f[i],f[i+1]]);return o};
/* Builds one real 3D box: front, back, left side, right side. */
function buildBox(p,spec,H){
  const W=H*spec.r,T=p.set==="cream"?W*.864:Math.min(3.5,Math.max(2.5,W*.02));
  const el=document.createElement("div");el.className="it";
  el.style.cssText=`width:${W}px;height:${H}px;margin-left:${-W/2}px;transform-origin:50% 50% ${-T/2}px`;
  const side=(c,src)=>`<div class="s ${c}" style="width:${T}px;${src?`background:url('${src}') center/100% 100%`:""}"></div>`;
  el.innerHTML=`<div class="box" style="transform-origin:50% 50% ${-T/2}px">
    <img class="f" src="${p.front}" alt="${p.name} (${p.tag})" draggable="false">
    <img class="f" style="transform:translateZ(${-T}px) rotateY(180deg)" src="${p.back}" alt="" draggable="false">
    ${side("l",p.sideL)}${side("r",p.sideR)}</div><div class="sh" style="height:${T}px"></div><div class="cs" style="transform:translateX(-50%) translateZ(${-T/2}px)"></div>`;
  return{el,W,T,box:el.firstElementChild,fl:0,flip:0,h:0};
}

class Shelf{
  constructor(el){
    this.el=el;this.k=el.dataset.set;this.list=DATA[this.k];this.n=this.list.length;
    this.hero=this.k==="seed";this.pos=0;this.target=0;this.rv=0;this.rvT=0;this.hov=-1;this.cur=-1;this.moved=false;
    el.innerHTML=`<div class="titles"></div><div class="stage"><div class="floor"></div><div class="items"></div>
      <div class="pills"><button data-a="d">+ Details +</button><button data-a="flip">+ Turn over +</button></div></div>
      <div class="foot"><span class="small"><span class="arrows"><button data-a="prev" aria-label="Previous">←</button><button data-a="next" aria-label="Next">→</button></span> <span class="curname"></span></span>
      <span class="small"><span class="price"></span><button data-a="add">Add to basket [+]</button><button data-a="d">View details [+]</button></span></div>`;
    this.items=$(".items",el);this.titles=$(".titles",el);this.stage=$(".stage",el);
    this.ts=this.list.map(p=>{const s=document.createElement("span");s.className="ti";s.innerHTML=`${p.name}<sup>(${p.tag})</sup>`;this.titles.appendChild(s);return s});
    this.build();this.measure();
    el.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b)return;const a=b.dataset.a;
      if(a==="prev")this.go(Math.round(this.target)-1);else if(a==="next")this.go(Math.round(this.target)+1);
      else if(a==="d")openP(this.list[Math.round(this.target)]);
      else if(a==="flip"){const o=this.o[Math.round(this.target)];o.fl=1-o.fl}
      else if(a==="add")addCart(this.list[Math.round(this.target)],1)});
    /* wheel: glides continuously, then settles on the nearest pack. At either end it lets the page scroll on. */
    let idle,burst=null;
    this.stage.addEventListener("wheel",e=>{
      const dl=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
      if(burst===null&&((this.target<=0&&dl<0)||(this.target>=this.n-1&&dl>0)))return;
      e.preventDefault();if(burst===null)burst={s:this.target,d:Math.sign(dl)};
      this.target=clamp(this.target+dl*WHEEL_SPEED,0,this.n-1);
      clearTimeout(idle);idle=setTimeout(()=>{const m=Math.abs(this.target-burst.s)<.5?burst.s+burst.d:this.target;burst=null;this.go(Math.round(m))},130);
    },{passive:false});
    /* drag / swipe */
    let dr=null;
    this.stage.addEventListener("pointerdown",e=>{dr={x:e.clientX,t:this.target};this.moved=false});
    addEventListener("pointermove",e=>{if(!dr)return;const dx=e.clientX-dr.x;if(Math.abs(dx)>6)this.moved=true;
      if(this.moved)this.target=clamp(dr.t-dx/(this.o[0].W*.9),-.25,this.n-.75)});
    addEventListener("pointerup",()=>{if(!dr)return;dr=null;if(this.moved){this.go(Math.round(this.target));setTimeout(()=>this.moved=false,40)}});
  }
  build(){
    this.items.innerHTML="";const H=Math.min(innerHeight*.5,560);
    this.o=this.list.map((p,i)=>{const b=buildBox(p,SPEC[this.k],H);
      b.el.onmouseenter=()=>this.hov=i;b.el.onmouseleave=()=>{if(this.hov===i)this.hov=-1};
      b.el.onclick=()=>{if(this.moved)return;if(i!==Math.round(this.target))this.go(i);else b.fl=1-b.fl};
      this.items.appendChild(b.el);return b});
  }
  measure(){this.tw=this.ts.map(t=>t.offsetWidth);this.c=[0];for(let i=1;i<this.n;i++)this.c[i]=this.c[i-1]+this.tw[i-1]/2+90+this.tw[i]/2}
  go(i){this.target=clamp(i,0,this.n-1);this.o.forEach((b,j)=>{if(j!==this.target)b.fl=0})}
  tick(dt){
    const k=1-Math.exp(-dt*EASE_SPEED),kh=1-Math.exp(-dt*12),kf=1-Math.exp(-dt*6);
    sd(this,"pos",this.target,3.2/EASE_SPEED,dt);sd(this,"rv",this.rvT,1.1,dt);
    const rad=SPINE_ANGLE*Math.PI/180;
    this.o.forEach((b,i)=>{
      const d=i-this.pos,ad=Math.abs(d),s=Math.sign(d),m=ease(Math.min(ad,1));
      sd(b,"h",this.hov===i&&ad>.05?1:0,.18,dt);sd(b,"flip",b.fl,.45,dt);
      const spine=b.T*Math.sin(rad)+b.W*Math.cos(rad);
      const x=s*(m*(b.W/2+spine/2+SPINE_GAP)+Math.max(ad-1,0)*(spine+SPINE_GAP));
      const rot=s*m*(SPINE_ANGLE-b.h*22);
      const rr=0,z=(1-m)*110-m*60+b.h*60+b.flip*130-Math.max(ad-1,0)*10-rr*900;
      b.el.style.transform=`translate3d(${x}px,${rr*40}px,${z}px) rotateY(${rot}deg) scale(${1+b.flip*.05})`;
      b.box.style.transform=`rotateY(${b.flip*180}deg)`;
      b.el.style.setProperty("--br",1-m*.2+b.h*.12);
      b.el.style.visibility=ad>6||rr>.985||(this.hero&&i===0&&!landed)?"hidden":"visible";
    });
    const f=clamp(Math.floor(this.pos),0,this.n-1),g=Math.min(f+1,this.n-1),fr=clamp(this.pos-f,0,1);
    const ca=lerp(this.c[f],this.c[g],fr);
    this.ts.forEach((t,i)=>{const ad=Math.abs(i-this.pos);
      t.style.transform=`translateX(${this.c[i]-ca-this.tw[i]/2}px)`;t.style.opacity=ad>3?0:1-.72*Math.min(ad,1);t.classList.toggle("fade",ad>.5)});
    const idx=clamp(Math.round(this.pos),0,this.n-1);
    if(idx!==this.cur){this.cur=idx;const p=this.list[idx];$(".curname",this.el).textContent=`${String(idx+1).padStart(2,"0")} / ${String(this.n).padStart(2,"0")}   ${p.name} (${p.tag})`;$(".price",this.el).textContent=`$${p.price.toFixed(2)}`}
  }
}

/* ---- Intro: the tomato packet floats in the hero, then falls onto the seed shelf as you scroll ---- */
const intro=$(".intro"),fly=$("#fly");
let ib=null,mx=0,my=0,smx=0,smy=0,landed=false,Hi=1;const t0=performance.now()/1000;
function buildIntro(){fly.innerHTML="";Hi=Math.min(innerHeight*.62,600);ib=buildBox(DATA.seed[0],SPEC.seed,Hi);
  ib.el.style.cssText+=`;left:50%;top:50%;bottom:auto;margin-top:${-Hi/2}px`;ib.el.onclick=()=>{ib.fl=1-ib.fl};fly.appendChild(ib.el)}
addEventListener("mousemove",e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1});
/* where the first pack of the seed shelf sits on screen once the shelf is snapped into view */
function heroTarget(){
  const st=shelves[0].stage,H=shelves[0].o[0].el.offsetHeight,sH=st.offsetHeight,s=2400/(2400-110);
  return{x:st.offsetLeft+st.offsetWidth/2,y:st.offsetTop+sH/2+(sH*.83-H/2-sH/2)*s,s:H/Hi*s};
}
function introTick(t,dt){
  smx+=(mx-smx)*(1-Math.exp(-dt*4));smy+=(my-smy)*(1-Math.exp(-dt*4));
  const ih=intro.offsetHeight,cw=fly.clientWidth,ch=fly.clientHeight,p=clamp(scrollY/ih,0,1);
  const e=ease(clamp((t-t0)/2,0,1)),f=ease(p),r=ease(clamp(p*1.3,0,1));
  const nl=p>=.999;if(landed&&!nl)shelves[0].go(0);landed=nl;       /* hand over to the real shelf pack */
  ib.el.style.visibility=landed?"hidden":"visible";
  ib.el.style.pointerEvents=p<.02?"auto":"none";
  if(p>.25)ib.fl=0;sd(ib,"flip",ib.fl,.45,dt);
  const g=heroTarget(),bob=Math.sin(t*1.3)*7*e*(1-p);
  const x=lerp(cw/2,g.x,f)-cw/2,y=lerp(90+(ih-160)/2+bob,g.y,f)-ch/2;
  const ry=lerp(lerp(105,-24,e)+smx*18,0,r),rx=lerp(-smy*6,0,r)+Math.sin(p*Math.PI)*8;
  const z=lerp(lerp(-500,60,e),0,f)+ib.flip*100*(1-f),sc=lerp(lerp(.7,1,e),g.s,f);
  ib.el.style.transform=`translate(${x}px,${y}px) perspective(2400px) translateZ(${z}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${sc})`;
  ib.box.style.transform=`rotateY(${ib.flip*180}deg)`;
  ib.el.style.setProperty("--cs",f);
  fx.hero(cw/2+x,ch/2+y,sc,ry,dt,p);
}

/* ---- Seeds that spill out of the packet while it falls, then rest on the shelf floor ---- */
const fx=(()=>{
  const cv=$("#seedfx"),c=cv.getContext("2d"),S=[],reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
  const GRAVITY=1700,   // px/s² how fast seeds drop
        RATE=70,        // max seeds per second while the packet moves
        MAXSEEDS=240;   // pile size cap
  let dpr=1,pcx=null,pcy=null,psy=null,acc=0;
  const size=()=>{dpr=Math.min(devicePixelRatio||1,2);cv.width=innerWidth*dpr;cv.height=innerHeight*dpr};
  size();addEventListener("resize",size);
  const R=(a,b)=>a+Math.random()*(b-a);
  /* y of the shelf floor (where pack bottoms stand), in viewport px; follows the page scroll */
  const floorY=()=>{const sh=shelves[0],st=sh.stage,sH=st.offsetHeight,s=2400/(2400-110);
    return sh.el.offsetTop-scrollY+st.offsetTop+sH/2+(sH*.83-sH/2)*s};
  function spawn(cx,cy,sc,ry,vx,vy){
    const halfW=Hi*SPEC.seed.r*sc/2*Math.max(.3,Math.abs(Math.cos(ry*Math.PI/180)));
    const side=R(-.85,.85);
    S.push({x:cx+side*halfW,y:cy-Hi*sc/2+8*sc,vx:side*R(70,230)+R(-35,35)+vx*.4,vy:-R(60,240)+vy*.25,
      a:R(0,6.28),sp:R(-9,9),ph:R(0,6.28),pf:R(5,11),sz:R(9,14)*Hi/600,off:R(6,44),b:0,st:0});
    if(S.length>MAXSEEDS)S.splice(0,S.length-MAXSEEDS);
  }
  return{
    /* called every frame by introTick with the packet's on-screen centre, scale and turn */
    hero(cx,cy,sc,ry,dt,p){
      if(psy===null){pcx=cx;psy=scrollY}
      const vx=(cx-pcx)/dt,vs=(scrollY-psy)/dt;pcx=cx;psy=scrollY;
      if(reduce||landed||p<.02||!(dt>0))return;
      /* the page scrolling is the packet "dropping" toward the shelf: the faster the scroll, the more seeds shake loose */
      acc+=clamp((Math.abs(vs)-150)/900,0,1)*RATE*(.5+.7*p)*dt;
      while(acc>=1){acc--;spawn(cx,cy,sc,ry,vx,Math.abs(vs)*.5)}
    },
    draw(dt){
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);
      if(!S.length)return;
      c.setTransform(dpr,0,0,dpr,0,0);
      const fl=floorY();
      for(let i=S.length-1;i>=0;i--){const q=S[i];
        if(q.st===0){
          q.vy+=GRAVITY*dt;q.vx*=Math.exp(-1.1*dt);q.ph+=q.pf*dt;
          q.x+=(q.vx+Math.sin(q.ph)*26)*dt;q.y+=q.vy*dt;q.a+=q.sp*dt;
          if(q.y>=fl+q.off&&q.vy>0){
            if(!q.b&&q.vy>220){q.y=fl+q.off;q.vy*=-.26;q.vx*=.55;q.sp*=.4;q.b=1}
            else{q.st=1;q.sp=0}
          }
        }
        if(q.st===1)q.y=fl+q.off;
        if(q.y>innerHeight+80||q.y<-80){S.splice(i,1);continue}
        const rest=q.st===1,sx=.45+.55*Math.abs(Math.cos(q.ph)),L=q.sz;
        c.save();c.translate(q.x,q.y);
        if(rest){c.fillStyle="rgba(20,25,15,.16)";c.beginPath();c.ellipse(.8,1.6,L*.52,L*.2,q.a,0,6.283);c.fill()}
        if(rest){c.scale(1,.5);c.rotate(q.a)}else{c.rotate(q.a);c.scale(sx,1)}
        if(!rest){c.save();c.rotate(-q.a);c.fillStyle="rgba(20,25,15,.22)";c.beginPath();c.ellipse(1.5,3,L*.5*sx,L*.34,q.a,0,6.283);c.fill();c.restore()}
        c.fillStyle="#e2c47c";c.strokeStyle="rgba(92,64,22,.75)";c.lineWidth=1;
        c.beginPath();c.ellipse(0,0,L*.5,L*.34,0,0,6.283);c.fill();c.stroke();
        c.fillStyle="rgba(255,248,225,.65)";c.beginPath();c.ellipse(L*.08,-L*.1,L*.22,L*.09,0,0,6.283);c.fill();
        c.fillStyle="rgba(110,76,28,.55)";c.beginPath();c.ellipse(-L*.34,0,L*.08,L*.08,0,0,6.283);c.fill();
        c.restore();
      }
    }
  };
})();

/* ---- Boot ---- */
const shelves=[...document.querySelectorAll(".shelf")].map(e=>new Shelf(e));
buildIntro();
let last=performance.now();
(function frame(now){const dt=Math.min((now-last)/1000,.05);last=now;shelves.forEach(s=>s.tick(dt));introTick(now/1000,dt);fx.draw(dt);requestAnimationFrame(frame)})(last);
addEventListener("resize",()=>{shelves.forEach(s=>{s.build();s.measure()});buildIntro()});
document.fonts&&document.fonts.ready.then(()=>shelves.forEach(s=>s.measure()));

/* keyboard + nav highlight */
let active=shelves[0];
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){active=shelves.find(s=>s.el===e.target)||active;active.rvT=1;
  document.querySelectorAll(".sub a").forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+e.target.id))}}),{threshold:.6});
shelves.forEach(s=>io.observe(s.el));
addEventListener("keydown",e=>{if(e.key==="Escape")closeP();if(document.body.classList.contains("open"))return;
  const a=Math.round(active.target);
  if(e.key==="ArrowRight")active.go(a+1);if(e.key==="ArrowLeft")active.go(a-1);
  if(e.key==="Enter"){const o=active.o[a];o.fl=1-o.fl}});

/* drawer + basket */
const body=document.body,dBody=$("#dBody"),drawer=$("#drawer");
function openP(p){
  const c=p.set==="cream",rows=pairs(p.facts).map(([k,v])=>`<li><span>${k}</span><span>${v}</span></li>`).join("");
const views = c
  ? [{n:"Tubes",im:p.detail}]
  : [
      {n:"Seeds",im:[p.photo]},
      {n:"Packet",im:[p.front,p.back]}
    ];

if(c)views.push({n:"Box",im:[p.front,p.back]});
if(c)views.push({n:"Photo",im:[p.photo],opt:1});
  dBody.innerHTML=`<div class="dg"><div class="gal"><div class="gstage"></div><div class="tabs"></div></div>
  <div class="info"><span class="small">${c?"Hand care":"Seeds"} (${p.tag})</span><h3>${p.name}</h3><div class="price2">$${p.price.toFixed(2)}</div><p class="lede">${p.blurb}</p>
  <div class="buy"><span class="qty"><button aria-label="Fewer">−</button><output>1</output><button aria-label="More">+</button></span><button class="go" id="add">Add to basket</button></div>
  <details open><summary>${c?"Details":"Growing guide"}</summary><ul class="facts">${rows}</ul></details>
  ${p.ingr?`<details><summary>Ingredients</summary><p class="ingr">${p.ingr}</p></details>`:""}
  <details><summary>Made in New York City</summary><p class="ingr">Proudly made in New York City, for the gardeners who make the city a little greener. Questions? help@thegardenstore.com</p></details></div></div>`;
  [...dBody.querySelectorAll(".info>*")].forEach((e,i)=>e.style.setProperty("--i",i));
  const gs=$(".gstage",dBody),tabs=$(".tabs",dBody);
  const show=(v,btn)=>{gs.style.animation="none";void gs.offsetWidth;gs.style.animation="";gs.className="gstage "+(v.n==="Tubes"?"tubes":!c?"seed-gallery":v.im.length===1?"one":"");
    gs.innerHTML=v.im.map(s=>`<img src="${s}" alt="${p.name}">`).join("");[...tabs.children].forEach(x=>x.classList.toggle("on",x===btn))};
  const tab=v=>{const x=document.createElement("button");x.textContent=v.n;x.onclick=()=>show(v,x);tabs.appendChild(x);return x};
  views.forEach((v,i)=>{if(!v.opt){const x=tab(v);if(!i)show(v,x)}else{const im=new Image();im.onload=()=>tab(v);im.src=v.im[0]}});
  let q=1;const out=$("output",dBody),bt=dBody.querySelectorAll(".qty button");
  bt[0].onclick=()=>{q=Math.max(1,q-1);out.textContent=q};bt[1].onclick=()=>{q++;out.textContent=q};
  $("#add").onclick=()=>{addCart(p,q);closeP()};
  body.classList.add("open");drawer.setAttribute("aria-hidden","false");$("#close").focus();
}
function closeP(){body.classList.remove("open");drawer.setAttribute("aria-hidden","true")}
function addCart(p,n){cart+=n;const cb=$("#cartBtn");cb.classList.remove("bump");void cb.offsetWidth;cb.classList.add("bump");$("#count").textContent=cart;toast(`${p.name} (${p.tag}) added to your basket`)}
$("#close").onclick=closeP;$("#scrim").onclick=closeP;
$("#cartBtn").onclick=()=>toast(cart?`${cart} item${cart>1?"s":""} in your basket`:"Your basket is empty");
function toast(t){const el=$("#toast");el.textContent=t;el.classList.add("on");clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove("on"),2400)}