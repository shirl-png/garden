/* story.js — adds an "Our story" section (5 full-screen chapters) and a nav link.
   Load it AFTER script.js (and food.js if you use it):
   <script src="story.js" defer></script>
   Needs images/story/: city.jpg, seedlings.png, tools.png, shop.png */
(()=>{
/* ---- EDIT ME: all the words live here (draft copy, replace with your own) ---- */
const COPY={
  intro:{label:"[ Our story ]",title:"A greener city, one windowsill at a time",
    text:"The Garden Store is a small shop in New York City for people who grow things in small spaces: windowsills, fire escapes, rooftops and window boxes."},
  start:{label:"[ 01 — It starts small ]",title:"You don’t need a backyard",
    text:"A sunny window, a pot of soil and a little patience is enough to begin. Every seed packet we make is written with the city in mind, with a simple growing guide and a short poem on the back."},
  hands:{label:"[ 02 — Made to be used ]",title:"For hard working hands",
    text:"Digging, pruning and planting are tough on your hands. Our hand cream is made with shea butter, aloe and jojoba oil, and our plant food keeps the garden going between waterings."},
  shop:{label:"[ 03 — Visit ]",title:"Come say hello",
    text:"We’re at 125 Orchard Street, New York, NY 10002. Stop by with your questions, or write to us at help@thegardenstore.com.",},
  end:{title:"Proudly made in New York City",
    text:"For the gardeners who make the city a little greener.",cta:"Shop the shelves ↑"}
};
const IMG="images/story/";

document.head.insertAdjacentHTML("beforeend",`<style>
.ourstory{background:#fff;color:var(--ink)}
.sp{height:100vh;min-height:640px;position:relative;overflow:hidden;scroll-snap-align:start;padding:110px 4vw 6vh;display:flex;align-items:center}
.st-grid{display:grid;grid-template-columns:1fr 1fr;gap:6vw;align-items:center;width:100%;max-width:1300px;margin:0 auto}
.sp.flip .st-fig{order:2}
.st-txt h2{font-size:clamp(2.1rem,4.8vw,4.6rem);line-height:1.02;margin:14px 0 0}
.st-txt p{max-width:38ch;font-size:1.1rem;margin-top:22px}
.st-fig{will-change:transform}
.st-fig img{display:block;mix-blend-mode:multiply}
.st-fig img{width:100%;max-height:68vh;object-fit:contain}
/* chapter 1: full-bleed city photo, text sits on a dark gradient so it stays readable */
.sp1{align-items:flex-end;padding-bottom:9vh;color:#fff}
.st-bg{position:absolute;inset:0;overflow:hidden;background:#1d2a22}
.st-bg img{width:100%;height:100%;object-fit:cover;object-position:50% 68%;transform:scale(1.14);transition:transform 3.4s cubic-bezier(.16,1,.3,1)}
.in .st-bg img{transform:scale(1)}
.st-bg::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(7,16,11,.82) 0%,rgba(7,16,11,.55) 34%,rgba(7,16,11,.12) 62%,rgba(7,16,11,.28) 100%),linear-gradient(90deg,rgba(7,16,11,.5),rgba(7,16,11,0) 65%)}
.sp1 .st-txt{position:relative;z-index:2;max-width:820px;text-shadow:0 2px 24px rgba(0,0,0,.45)}
.sp1 .st-txt h2{font-size:clamp(2.4rem,6.2vw,6rem)}
.sp1 .st-txt p{max-width:44ch}
/* last chapter */
.sp5{text-align:center;justify-content:center}
.sp5 .st-txt{margin:0 auto}
.sp5 .st-txt p{margin-left:auto;margin-right:auto}
.st-cta{display:inline-block;margin-top:28px;background:var(--ink);color:#fff;border-radius:99px;padding:13px 28px;text-decoration:none;transition:background .3s,transform .3s}
.st-cta:hover{background:var(--leaf);transform:translateY(-2px)}
/* reveals */
.rv{opacity:0;transform:translateY(30px);transition:opacity 1s,transform 1.3s cubic-bezier(.16,1,.3,1);transition-delay:calc(var(--d,0)*.14s + .15s)}
.in .rv{opacity:1;transform:none}
.sp:not(.sp1):not(.sp5) .st-fig .st-in{opacity:0;transform:translateY(40px) rotate(-2deg);transition:opacity 1.2s,transform 1.6s cubic-bezier(.16,1,.3,1)}
.sp.in:not(.sp1):not(.sp5) .st-fig .st-in{opacity:1;transform:none}
@media(max-width:800px){.st-grid{grid-template-columns:1fr;gap:3vh}.sp.flip .st-fig{order:0}.st-fig img{max-height:34vh}.st-txt p{font-size:1rem}}
@media(prefers-reduced-motion:reduce){.rv,.st-in,.st-bg img{transition:none!important;transform:none!important}}
</style>`);

const row=(cls,c,img,alt,par)=>`<section class="sp ${cls}"><div class="st-grid">
  <div class="st-fig" data-par="${par}"><div class="st-in"><img src="${IMG}${img}.png" alt="${alt}" loading="lazy"></div></div>
  <div class="st-txt"><span class="small rv">${c.label}</span><h2 class="rv" style="--d:1">${c.title}</h2><p class="rv" style="--d:2">${c.text}</p></div></div></section>`;

const wrap=document.createElement("div");wrap.id="story";wrap.className="ourstory";
wrap.innerHTML=`
<section class="sp sp1"><div class="st-bg"><img src="${IMG}city.jpg" alt="Aerial view of Manhattan and Central Park"></div>
  <div class="st-txt"><span class="small rv">${COPY.intro.label}</span><h2 class="rv" style="--d:1">${COPY.intro.title}</h2><p class="rv" style="--d:2">${COPY.intro.text}</p></div></section>
${row("sp2",COPY.start,"seedlings","Illustration of seedlings growing in terracotta pots",.7)}
${row("sp3 flip",COPY.hands,"tools","Illustration of three garden hand tools",.5)}
${row("sp4",COPY.shop,"shop","Watercolor illustration of a brick shopfront",.6)}
<section class="sp sp5"><div class="st-txt"><h2 class="rv">${COPY.end.title}</h2><p class="rv" style="--d:1">${COPY.end.text}</p><a class="st-cta rv" style="--d:2" href="#seeds">${COPY.end.cta}</a></div></section>`;
$("#visit").before(wrap);

/* nav link */
const sub=$(".sub"),a=document.createElement("a");a.href="#story";a.textContent="[ Our story ]";
sub.insertBefore(a,[...sub.children].find(x=>x.getAttribute("href")==="#visit"));

/* play each chapter's entrance once when it comes into view */
const panels=[...wrap.querySelectorAll(".sp")];
const io2=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io2.unobserve(e.target)}}),{threshold:.35});
panels.forEach(p=>io2.observe(p));
/* highlight the nav link while inside the story */
new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)document.querySelectorAll(".sub a").forEach(x=>x.classList.toggle("on",x===a))}),{rootMargin:"-45% 0px -45% 0px"}).observe(wrap);

/* gentle parallax: illustrations drift a little slower than the page */
const figs=[...wrap.querySelectorAll("[data-par]")];let tk=false;
const upd=()=>{tk=false;figs.forEach(f=>{const r=f.closest(".sp").getBoundingClientRect();if(r.bottom<-80||r.top>innerHeight+80)return;
  f.style.transform=`translate3d(0,${((r.top+r.height/2-innerHeight/2)/innerHeight)*-70*f.dataset.par}px,0)`})};
addEventListener("scroll",()=>{if(!tk){tk=true;requestAnimationFrame(upd)}},{passive:true});upd();
})();