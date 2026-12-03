const IMG=new Proxy({},{get:(_,k)=>"images/"+k+".jpg"});
const G="Sunlight: 6\u20138 hours of direct sun daily. Water: keep soil consistently moist. Container: 3\u20135 gallon pot with drainage. Growing time: approximately 60\u201375 days. Best grown in a sunny spot with room to climb.";
const S=(id,n,c,t)=>({id,name:n+" seeds",cat:c,type:"seeds",price:6,tag:t,sub:"50 pcs (0.25 g)",base:id,kind:"seeds"});
const P=[
S("cherry-tomato","Cherry tomato","vegetables","Bring a little summer into your apartment with these sweet, juicy cherry tomatoes."),
S("cucumber","Cucumber","vegetables","Grow your own crisp, refreshing cucumbers without leaving the city."),
S("carrot","Carrot","vegetables","A little surprise grows beneath the surface. These sweet, colorful roots are a lovely addition to your apartment garden."),
S("asparagus","Asparagus","vegetables","A rewarding addition for gardeners with a little extra space and patience."),
S("bell-pepper","Bell pepper","vegetables","Bell pepper plants grow beautiful, crisp peppers in shades of green, red, yellow and orange."),
S("basil","Basil","herbs","Bring fresh fragrance into your kitchen with this easy-to-grow herb."),
S("flat-leaf-parsley","Flat leaf parsley","herbs","Bring a little flavor into your cooking with these aromatic leaves."),
S("dill","Dill","herbs","Delicate, feathery and full of fragrance, dill brings a little countryside charm to city living."),
S("curly-parsley","Curly leaf parsley","herbs","Full of little green curls, this classic kitchen herb is as lovely to look at as it is to grow."),
S("chive","Chive","herbs","Small but full of flavor, chives are a wonderful addition to your windowsill garden."),
S("mint","Mint","herbs","Fresh, fragrant and wonderfully easy to grow, mint brings a breath of fresh air to your apartment garden."),
S("rosemary","Rosemary","herbs","Bring a little evergreen into your apartment with this fragrant Mediterranean herb.")];
[["forget-me-not","Forget-me-not"],["clover","Clover"],["strawberry","Strawberry"]].forEach(([id,n])=>P.push({id,name:"Gardener\u2019s hand cream, "+n,cat:"hand-cream",type:"cream",price:24,tag:"A daily gardening essential, made for green thumbs and city growers alike. Moisturizes and softens dry hands after a day spent tending to your plants.",sub:"Net wt. 2 oz / 57 g",base:"hc-"+id,kind:"cream"}));
const $=s=>document.querySelector(s),app=$("#app");let cart=[];try{cart=JSON.parse(localStorage.getItem("gs-bag")||"[]")}catch(e){}
const $$=n=>"$"+n.toFixed(0),by=id=>P.find(p=>p.id===id);
const card=p=>`<a class="card" href="#${p.id}"><div class="im"><img src="${IMG[p.base+"-front"]}" alt="${p.name}, front"><img src="${IMG[p.base+"-back"]}" alt="" aria-hidden="true"></div><div class="t"><span>${p.name}</span><span>${$$(p.price)}</span></div></a>`;
function head(t,d){return`<div class="top"><div><h1>${t}</h1><p>${d}</p></div></div>`}
function list(f,t,d,filters){const items=P.filter(f);return head(t,d)+`<div class="tools" role="group" aria-label="Filter">${filters||""}<span style="margin-left:auto;color:var(--mute)">${items.length} items</span></div><div class="grid">${items.map(card).join("")}</div>`}
function home(){return`<div class="hero"><a href="#seeds"><img src="${IMG["carrot-front"]}" alt="Carrot seed packet"><div class="cap"><b>Seed packets</b><span>Shop seeds</span></div></a><a href="#hand-cream"><img src="${IMG["hc-forget-me-not-front"]}" alt="Gardener\u2019s hand cream box"><div class="cap"><b>Hand cream</b><span>Shop hand cream</span></div></a></div>
<div class="intro"><p>Between the buildings, above the street, a little garden finds its feet.</p><p style="font-size:16px;font-family:var(--b);color:var(--mute)">Twelve vegetable and herb seed packets, and a hand cream for the hands that tend them. Made in New York City.</p></div>
<div class="sec"><h2>Vegetables</h2><a class="link" href="#vegetables">View all</a></div><div class="rail">${P.filter(p=>p.cat==="vegetables").map(card).join("")}</div>
<div class="edit"><img src="${IMG["carrot-back"]}" alt="Back of the carrot packet with poem and growing guide" style="object-fit:contain;padding:30px;background:var(--tile)"><div><h3>A poem on every packet</h3><p style="color:var(--mute)">Open a packet and the back tells you how to grow it: sun, water, pot size and timing, with a short poem for each plant.</p><a class="btn" href="#carrot">See the carrot packet</a></div></div>
<div class="sec"><h2>Herbs</h2><a class="link" href="#herbs">View all</a></div><div class="rail">${P.filter(p=>p.cat==="herbs").map(card).join("")}</div>
<div class="sec"><h2>Hand cream</h2><a class="link" href="#hand-cream">View all</a></div><div class="rail">${P.filter(p=>p.type==="cream").map(card).join("")}</div>`}
function pdp(p){const cream=p.type==="cream";return`<div class="pdp">${viewer(p)}
<div class="info"><div class="crumb"><a href="#home">Home</a> / <a href="#${cream?"hand-cream":"seeds"}">${cream?"Hand cream":"Seed packets"}</a></div><h1>${p.name}</h1><div class="price">${$$(p.price)}.00 <span style="color:var(--mute)">\u00a0${p.sub}</span></div>
<p style="margin:0 0 22px">${p.tag}</p><div class="opts"><span class="link">Quantity</span><button id="m" aria-label="Fewer">\u2212</button><span id="qv">1</span><button id="pl" aria-label="More">+</button></div>
<button class="btn solid" id="add" style="margin-bottom:26px">Add to bag</button>
${cream?`<details open><summary>How to use</summary><p>Apply a small amount to clean, dry hands. Massage gently into skin, paying extra attention to dry areas, cuticles and knuckles. Reapply as needed throughout the day.</p></details><details><summary>Ingredients</summary><p>Aqua (Water), Glycerin, Butyrospermum Parkii (Shea) Butter, Cetearyl Alcohol, Caprylic/Capric Triglyceride, Aloe Barbadensis Leaf Juice, Glyceryl Stearate, Ceteareth-20, Simmondsia Chinensis (Jojoba) Seed Oil, Panthenol, Tocopherol (Vitamin E), Allantoin, Phenoxyethanol, Ethylhexylglycerin, Parfum (Fragrance).</p></details>`:`<details open><summary>Growing guide</summary><p>${G}</p></details><details><summary>In the packet</summary><p>50 seeds (0.25 g) in a kraft paper packet, with a poem and growing guide on the back.</p><img class="packshot" style="max-width:130px" src="${IMG[p.base+"-seeds"]}" alt="${p.name}"></details>`}
<details><summary>Shipping and returns</summary><p>Free US shipping over $50. Made with care at 125 Orchard Street, New York.</p></details></div></div>
<div class="sec"><h2>You may also like</h2></div><div class="rail">${P.filter(x=>x.type===p.type&&x.id!==p.id).slice(0,6).map(card).join("")}</div>`}

const VIEWS={seeds:[["front","Front",0,0],["back","Back",0,180],["seeds","The seeds"]],cream:[["front","Front",0,0],["right","Right side",0,-90],["back","Back",0,180],["left","Left side",0,90]]};
const DIM={seeds:[523,700,3],cream:[208,474,177]};
function viewer(p){const v=VIEWS[p.kind],im=k=>`url(${IMG[p.base+"-"+k]})`,s=p.kind==="seeds",bg=k=>`style="background-image:${im(k)}"`;
const faces=`<div class="face f" ${bg("front")}></div><div class="face b" ${bg("back")}></div><div class="face r" ${s?"":bg("right")}></div><div class="face l" ${s?"":bg("left")}></div><div class="face t" ${bg("top")}></div><div class="face o" ${bg("bottom")}></div>`;
return`<div class="left"><div class="viewer" id="vw"><div class="stage" id="st" tabindex="0" aria-label="${p.name} 3D view. Drag or use arrow keys to rotate."><div class="cube" id="cb">${faces}</div></div><img class="flat" id="fl" src="${IMG[p.base+"-flat"]}" alt="${p.name}, flat layout"><div class="hint">Drag to rotate</div></div>
<div class="thumbs" id="th">${v.map((x,i)=>`<button data-i="${i}" aria-pressed="${i===0}" aria-label="${x[1]}"><img src="${IMG[p.base+"-"+x[0]]}" alt=""><span>${x[1]}</span></button>`).join("")}</div></div>`}
function initViewer(p){const st=$("#st"),cb=$("#cb"),vw=$("#vw"),th=[...document.querySelectorAll("#th button")],v=VIEWS[p.kind],[W,H,D]=DIM[p.kind];let rx=-8,ry=-30,drag=null;
function size(){const hh=Math.min(st.clientHeight*.78,620),k=Math.min(hh/H,(st.clientWidth*.7)/Math.max(W,D*1.2));cb.style.setProperty("--w",W*k+"px");cb.style.setProperty("--h",H*k+"px");cb.style.setProperty("--d",D*k+"px")}
function ap(){cb.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`}
function mark(i){th.forEach((b,j)=>b.setAttribute("aria-pressed",j===i))}
function go(i){const x=v[i];mark(i);if(x[0]==="flat"||x[0]==="seeds"){const f=$("#fl");f.src=IMG[p.base+"-"+x[0]];f.alt=p.name+(x[0]==="seeds"?", the seeds":", flat layout");f.classList.toggle("sm",x[0]==="seeds");vw.classList.add("isflat");return}vw.classList.remove("isflat");requestAnimationFrame(size);rx=x[2];ry=x[3]+Math.round((ry-x[3])/360)*360;ap()}
th.forEach(b=>b.onclick=()=>go(+b.dataset.i));
st.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY};st.classList.add("drag");st.setPointerCapture(e.pointerId)});
st.addEventListener("pointermove",e=>{if(!drag)return;ry+=(e.clientX-drag.x)*.45;rx=Math.max(-90,Math.min(90,rx-(e.clientY-drag.y)*.45));drag={x:e.clientX,y:e.clientY};mark(-1);ap()});
const end=()=>{drag=null;st.classList.remove("drag")};st.addEventListener("pointerup",end);st.addEventListener("pointercancel",end);
st.addEventListener("keydown",e=>{const d={ArrowLeft:[0,-30],ArrowRight:[0,30],ArrowUp:[-30,0],ArrowDown:[30,0]}[e.key];if(d){e.preventDefault();rx=Math.max(-90,Math.min(90,rx+d[0]));ry+=d[1];mark(-1);ap()}});
addEventListener("resize",size);size();ap();setTimeout(()=>{rx=0;ry=0;ap()},60)}
const seg=(k,v,l)=>`<button aria-pressed="${k===v}" onclick="location.hash='${v}'">${l}</button>`;
const V={home,
seeds:()=>list(p=>p.type==="seeds","Seed packets","Twelve vegetables and herbs, 50 seeds each.",["seeds","vegetables","herbs"].map((v,i)=>seg("seeds",v,["All","Vegetables","Herbs"][i])).join("")),
vegetables:()=>list(p=>p.cat==="vegetables","Vegetables","Tomato, cucumber, carrot, asparagus and bell pepper.",["seeds","vegetables","herbs"].map((v,i)=>seg("vegetables",v,["All","Vegetables","Herbs"][i])).join("")),
herbs:()=>list(p=>p.cat==="herbs","Herbs","For the windowsill: basil, parsley, dill, chive, mint and rosemary.",["seeds","vegetables","herbs"].map((v,i)=>seg("herbs",v,["All","Vegetables","Herbs"][i])).join("")),
"hand-cream":()=>list(p=>p.type==="cream","Hand cream","Gardener\u2019s hand cream, 2 oz. For hard working hands."),
shop:()=>list(()=>true,"Shop all","Seed packets and hand cream."),
"our-story":()=>head("Our story","A small garden shop at 125 Orchard Street, New York.")+`
<div class="intro"><p>Between the buildings, above the street, a little garden finds its feet.</p>
<p style="font-size:16px;font-family:var(--b);color:var(--mute)">The Garden Store is for people who grow things in apartments. No backyard needed: a sunny window, a pot of soil and a little patience is enough.</p></div>
<div class="edit"><img src="${IMG["cherry-tomato-back"]}" alt="Back of a seed packet with a poem and growing guide" style="object-fit:contain;padding:30px;background:var(--tile)"><div><h3>Easy to start, made for beginners</h3><p style="color:var(--mute)">You don\u2019t need a backyard, a green thumb or any gardening experience to begin. Our seeds are chosen because they grow well in pots and on windowsills, so a sunny spot, a container with drainage and a little water are all it takes.</p><p style="color:var(--mute)">Every packet holds 50 seeds, plenty to plant now and try again if the first round doesn\u2019t go to plan. On the back you\u2019ll find a simple growing guide covering sunlight, watering, pot size and how long to wait for your harvest, written in plain language with no jargon. Follow the steps, check in on your plants each day, and in about two to three months you\u2019ll be picking something you grew yourself.</p><p style="color:var(--mute)">There\u2019s also a short poem on every packet, because we think growing something should feel good from the very first day.</p><a class="btn" href="#seeds">Shop seed packets</a></div></div>
<div class="edit" style="grid-template-columns:1fr 1.2fr;margin-top:2px"><div><h3>Made with care in NYC</h3><p style="color:var(--mute)">Gardening is rewarding, but it can be tough on your hands. Our hand cream is made in New York City for the gardeners who make the city a little greener.</p><a class="btn" href="#hand-cream">Shop hand cream</a></div><img src="${IMG["hc-forget-me-not-right"]}" alt="Side of the hand cream box reading Made with care in NYC" style="object-fit:contain;padding:30px;background:var(--tile)"></div>
<div class="intro"><p style="font-size:20px">125 Orchard Street<br>New York, NY 10002</p><a class="link" href="mailto:help@thegardenstore.com">help@thegardenstore.com</a></div>`};
let q=1;
function route(){const h=(location.hash||"#home").slice(1);const p=by(h);closeAll();
app.innerHTML=p?pdp(p):(V[h]||home)();window.scrollTo(0,0);document.title=(p?p.name:"The Garden Store")+(p?" | The Garden Store":"");
if(p){initViewer(p);q=1;$("#m").onclick=()=>{q=Math.max(1,q-1);$("#qv").textContent=q};$("#pl").onclick=()=>{q++;$("#qv").textContent=q};$("#add").onclick=()=>{add(p.id,q);open("bag")}}}
function save(){try{localStorage.setItem("gs-bag",JSON.stringify(cart))}catch(e){}render()}
function add(id,n){const l=cart.find(c=>c.id===id);l?l.n+=n:cart.push({id,n});save()}
function render(){const c=cart.reduce((a,l)=>a+l.n,0);$("#cn").textContent=c;$("#sub").textContent=$$(cart.reduce((a,l)=>a+l.n*by(l.id).price,0));
$("#lines").innerHTML=cart.length?cart.map(l=>{const p=by(l.id);return`<div class="line"><div class="im"><img src="${IMG[p.base+"-front"]}" alt=""></div><div><div style="display:flex;justify-content:space-between"><span>${p.name}</span><span>${$$(p.price*l.n)}</span></div><small>${p.sub}</small><div class="q"><button data-d="${l.id}" aria-label="Fewer">\u2212</button>${l.n}<button data-u="${l.id}" aria-label="More">+</button><button class="link" data-r="${l.id}" style="margin-left:auto">Remove</button></div></div></div>`}).join(""):`<p class="empty">Your bag is empty.</p><a class="btn" href="#shop">Shop all</a>`}
$("#lines").onclick=e=>{const t=e.target,d=t.dataset;if(d.u)cart.find(c=>c.id===d.u).n++;else if(d.d){const l=cart.find(c=>c.id===d.d);l.n--;if(l.n<1)cart=cart.filter(c=>c!==l)}else if(d.r)cart=cart.filter(c=>c.id!==d.r);else return;save()};
function open(id){$("#"+id).classList.add("on");$("#veil").classList.add("on")}
function closeAll(){document.querySelectorAll(".drawer").forEach(d=>d.classList.remove("on"));$("#veil").classList.remove("on")}
$("#mb").onclick=()=>open("menu");$("#bb").onclick=()=>open("bag");$("#veil").onclick=closeAll;document.querySelectorAll("[data-close]").forEach(b=>b.onclick=closeAll);
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeAll()});
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("on");setTimeout(()=>t.classList.remove("on"),2600)}
$("#co").onclick=()=>toast(cart.length?"This is a demo store. Checkout is not connected.":"Add an item to your bag first.");
$("#sg").onclick=()=>{const v=$("#em");if(/\S+@\S+\.\S+/.test(v.value)){toast("Thanks, you are signed up.");v.value=""}else toast("Enter a valid email address.")};
addEventListener("hashchange",route);render();route();