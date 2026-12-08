/* =====================================================================
   Custorian Kinetic behaviour (k.js). Load with defer, after k.css.
   - fitted, weight-reactive type (.k-fit)          - header theme over [data-dk]
   - custom cursor                                   - reveals, count-ups
   - pinned scenes (.k-count, .k-roles, .k-swap)     - marquees (.k-mq)
   - section index highlight (.k-toc)                - mobile menu
   - accordion expand/collapse all, copy buttons
   Preview for screenshots only: ?preview=static lays everything out
   statically (same as reduced motion).
   ===================================================================== */
(function(){
  var Q=new URLSearchParams(location.search), PREVIEW=Q.get("preview")||"";
  if(/static/.test(PREVIEW))document.documentElement.classList.add("k-static");
  /* ?preview=...&only=k-story shows just the matching sections (screenshots) */
  var ONLY=PREVIEW&&Q.get("only");
  if(ONLY)Array.prototype.forEach.call(document.querySelectorAll("main > *"),function(el){if(!el.classList.contains(ONLY)&&el.id!==ONLY)el.style.display="none"});
  var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches||/static/.test(PREVIEW);
  var fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
  var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
  function ease(t){return 1-Math.pow(1-t,3)}
  function seg(p,a,b){return clamp((p-a)/(b-a),0,1)}

  /* ---------- active nav ---------- */
  var here=(location.pathname.split("/").pop()||"index.html");
  var inSub=/\/cdsw\/[^/]*$/.test(location.pathname);
  $$(".k-nav a,.k-ft-links a").forEach(function(a){
    var h=(a.getAttribute("href")||"").split("#")[0];
    var file=h.split("/").pop()||"index.html";
    var isCdsw=/cdsw\/(index\.html)?$/.test(h);
    if(a.classList.contains("k-nav-cta"))return;
    if((inSub&&isCdsw)||(!inSub&&!/\//.test(h)&&file===here)) a.setAttribute("aria-current","page");
  });

  /* ---------- mobile menu (built from the nav) ---------- */
  var hd=$(".k-hd"), nav=$(".k-nav");
  if(hd&&nav){
    var burger=document.createElement("button");burger.className="k-burger";burger.type="button";burger.setAttribute("aria-expanded","false");burger.innerHTML="<span>Menu</span><i></i>";
    nav.appendChild(burger);
    var menu=document.createElement("div");menu.className="k-menu";menu.id="k-menu";burger.setAttribute("aria-controls","k-menu");
    var links=$$("a:not(.k-nav-cta)",nav).map(function(a){return '<a class="big"'+(a.getAttribute("aria-current")?' aria-current="page"':'')+' href="'+a.getAttribute("href")+'">'+a.textContent+'</a>'}).join("");
    menu.innerHTML='<nav aria-label="Menu">'+links+'</nav><div class="k-mono">Foreningen Custorian &middot; CDSW v1.0</div>';
    document.body.appendChild(menu);
    function setMenu(open){document.body.classList.toggle("k-menu-open",open);burger.setAttribute("aria-expanded",open);burger.querySelector("span").textContent=open?"Close":"Menu"}
    burger.addEventListener("click",function(){setMenu(!document.body.classList.contains("k-menu-open"))});
    menu.addEventListener("click",function(e){if(e.target.closest("a"))setMenu(false)});
    addEventListener("keydown",function(e){if(e.key==="Escape")setMenu(false)});
  }

  /* ---------- split letters of fitted lines ---------- */
  function split(el){
    var out=[];
    Array.prototype.slice.call(el.childNodes).forEach(function(n){
      var cls=n.nodeType===1?n.className:"", txt=n.textContent;
      for(var i=0;i<txt.length;i++){var s=document.createElement("span");s.textContent=txt[i]===" "?" ":txt[i];if(cls)s.className=cls;out.push(s)}
    });
    el.innerHTML="";out.forEach(function(s){el.appendChild(s)});return out;
  }
  var fits=$$(".k-fit"), letters=[];
  fits.forEach(function(f){var base=f.classList.contains("heavy")?900:820;f._base=base;split(f).forEach(function(s){s._w=base;s._b=base;letters.push(s)})});
  var probe=document.createElement("span");
  probe.style.cssText="position:absolute;visibility:hidden;white-space:nowrap;text-transform:uppercase;letter-spacing:-.01em;font-size:100px;left:-9999px;top:0;font-family:Inter,system-ui,sans-serif";
  document.body.appendChild(probe);
  function fitAll(){
    fits.forEach(function(f){
      var w=f.clientWidth;if(!w)return;
      probe.style.fontWeight=f._base;probe.style.letterSpacing="-.01em";probe.textContent=f.textContent;
      f.style.fontSize=(100*w/probe.offsetWidth*0.985)+"px";
    });
    $$(".k-swap").forEach(function(sw){
      var st=$(".stage",sw), wa=$(".wa",sw), we=$(".we",sw);if(!st)return;
      probe.style.fontWeight=900;probe.style.letterSpacing="-.04em";probe.textContent=we.textContent;
      var s2=100*st.clientWidth/probe.offsetWidth*0.97;wa.style.fontSize=we.style.fontSize=s2+"px";
    });
    $$(".k-roles").forEach(function(sec){
      var pin=$(".k-pin",sec),cs=getComputedStyle(pin),rw=pin.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
      var words=$$(".k-role .w",sec), longest=words.reduce(function(a,w){return w.textContent.length>a.length?w.textContent:a},"");
      probe.style.fontWeight=900;probe.style.letterSpacing="-.035em";probe.textContent=longest;
      var rs=Math.min(100*rw*(innerWidth>760?0.66:0.97)/probe.offsetWidth,innerHeight*0.2);
      words.forEach(function(w){w.style.fontSize=rs+"px"});
    });
  }

  /* ---------- marquees ---------- */
  var mqs=$$(".k-mq");
  mqs.forEach(function(m){
    var items=(m.dataset.items||"").split("|").filter(Boolean).map(function(s){var p=s.split("::");return p.length>1?{sup:p[0],t:p[1]}:{sup:"",t:p[0]}});
    if(!items.length)return;
    var html="";for(var r=0;r<(reduce?1:3);r++)items.forEach(function(d){html+='<span class="it">'+(d.sup?'<sup>'+d.sup+'</sup>':'')+d.t.replace(/&(?!amp;)/g,"&amp;")+'</span>'});
    m.innerHTML=html;m.setAttribute("aria-hidden","true");m._x=+m.dataset.dir>0?-m.scrollWidth/3:0;
  });

  /* ---------- count-ups ---------- */
  function countUp(el){
    var to=+el.dataset.count, dec=(el.dataset.count.split(".")[1]||"").length, pre=el.dataset.pre||"", suf=el.dataset.suf||"";
    if(reduce){el.textContent=pre+to.toFixed(dec)+suf;return}
    var t0=performance.now(),d=+(el.dataset.dur||1400);
    (function f(now){var p=ease(clamp((now-t0)/d,0,1));el.textContent=pre+(to*p).toFixed(dec)+suf;if(p<1)requestAnimationFrame(f)})(t0);
  }

  /* ---------- reveals ---------- */
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var t=e.target;t.classList.add("in");if(t.dataset.count!==undefined)countUp(t);io.unobserve(t)}})},{threshold:.3,rootMargin:"0px 0px -5% 0px"});
  $$("[data-reveal],.k-step,.k-floorline,.k-slide,[data-count]").forEach(function(s,i){
    if(s.classList.contains("k-slide")&&!s.style.transitionDelay){var sib=$$(".k-slide",s.parentNode).indexOf(s);s.style.transitionDelay=(sib*0.12)+"s"}
    if(reduce){s.classList.add("in");if(s.dataset.count!==undefined)countUp(s)}else io.observe(s);
  });

  /* ---------- section index ---------- */
  var tocLinks=$$(".k-toc a[href^='#']");
  if(tocLinks.length){
    var secs=tocLinks.map(function(a){return document.getElementById(a.getAttribute("href").slice(1))}).filter(Boolean);
    function tocUpdate(){
      var cur=secs[0],lim=innerHeight*0.32;
      secs.forEach(function(s){if(s.getBoundingClientRect().top<lim)cur=s});
      tocLinks.forEach(function(a){a.classList.toggle("on",a.getAttribute("href")==="#"+(cur&&cur.id))});
    }
    addEventListener("scroll",tocUpdate,{passive:true});tocUpdate();
  }

  /* ---------- accordions: expand / collapse all ---------- */
  $$("[data-acc-all]").forEach(function(b){
    b.addEventListener("click",function(){
      var scope=b.closest("[data-acc-scope]")||document, open=b.dataset.accAll==="open";
      $$("details.k-acc",scope).forEach(function(d){d.open=open});
    });
  });
  /* open an accordion targeted by the URL hash */
  if(location.hash){var tgt=document.getElementById(location.hash.slice(1));if(tgt&&tgt.tagName==="DETAILS")tgt.open=true}

  /* ---------- copy buttons ---------- */
  $$("[data-copy]").forEach(function(b){b.addEventListener("click",function(){
    var txt=b.dataset.copy;(navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(function(){var o=b.textContent;b.textContent="Copied";setTimeout(function(){b.textContent=o},1400)}).catch(function(){});
  })});

  /* ---------- header solid after first screen ---------- */
  function hdSolid(){if(hd)hd.classList.toggle("solid",scrollY>innerHeight*0.55)}
  addEventListener("scroll",hdSolid,{passive:true});hdSolid();

  var darks=$$("[data-dk]");
  function theme(cy){
    var hdDark=false,curDark=false;
    for(var q=0;q<darks.length;q++){var rr=darks[q].getBoundingClientRect();if(!rr.height)continue;if(rr.top<=33&&rr.bottom>33)hdDark=true;if(rr.top<=cy&&rr.bottom>cy)curDark=true}
    if(hd)hd.classList.toggle("dk",hdDark);
    return curDark;
  }

  if(reduce){fitAll();addEventListener("resize",fitAll);theme(0);addEventListener("scroll",function(){theme(0)},{passive:true});
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitAll);return}

  /* ---------- cursor ---------- */
  var mx=innerWidth*.5,my=innerHeight*.4,cx=mx,cy=my,lastMove=-1e9,cur=document.createElement("div");
  cur.className="k-cursor hide";cur.setAttribute("aria-hidden","true");document.body.appendChild(cur);
  if(fine){
    document.body.classList.add("k-cur");
    addEventListener("mousemove",function(e){if(lastMove<0){cx=e.clientX;cy=e.clientY;cur.classList.remove("hide")}mx=e.clientX;my=e.clientY;lastMove=performance.now()});
    document.addEventListener("mouseover",function(e){var t=e.target.closest("a,button,summary,label,[data-cursor]");cur.classList.toggle("big",!!t);var tx=e.target.closest("input,textarea,select");cur.classList.toggle("hide",!!tx)});
    document.addEventListener("mouseleave",function(){cur.classList.add("hide")});
    document.addEventListener("mouseenter",function(){cur.classList.remove("hide")});
  }

  /* ---------- scenes ---------- */
  function prog(sec){var r=sec.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight),0,1)}
  var counts=$$(".k-count").map(function(s){return {s:s,big:$(".big",s),num:$(".num",s),bars:$$(".bar i",s),tiles:$$(".t",s),tnum:$$(".t b",s)}});
  var roles=$$(".k-roles").map(function(s){return {s:s,r:$$(".k-role",s)}});
  var swaps=$$(".k-swap").map(function(s){return {s:s,strike:$(".strike",s),wa:$(".wa",s),eL:$$(".we span",s)}});
  swaps.forEach(function(w){var we=$(".we",w.s);if(we&&!$("span",we)){split(we);w.eL=$$(".we span",w.s)}});
  var drifts=$$(".k-hero .k-lines .k-fit, .k-phero .k-lines .k-fit");
  var idleRef=$(".k-lines")||fits[0];
  var lastY=scrollY,vel=0;

  function frame(now){
    cx+=(mx-cx)*.22;cy+=(my-cy)*.22;
    if(fine)cur.style.transform="translate("+cx+"px,"+cy+"px)";
    cur.classList.toggle("dk",theme(cy));
    /* letter weights */
    var idle=now-lastMove>2600||!fine;
    var refR=idleRef?idleRef.getBoundingClientRect():{top:innerHeight*.4,height:0};
    var px=idle?innerWidth*(.5+.42*Math.sin(now/1400)):mx;
    var py=idle?(refR.top+refR.height*.5+Math.sin(now/900)*innerHeight*.12):my;
    var sig=Math.max(innerWidth*.13,120);
    for(var i=0;i<letters.length;i++){
      var s=letters[i],r=s.getBoundingClientRect();
      if(r.bottom<0||r.top>innerHeight)continue;
      var dx=r.left+r.width/2-px,dy=r.top+r.height/2-py,d2=dx*dx+dy*dy;
      var t=s._b-(s._b-160)*Math.exp(-d2/(2*sig*sig));
      s._w+=(t-s._w)*.12;
      var w=Math.round(s._w);if(w!==s._last){s.style.fontWeight=w;s._last=w}
    }
    var y=scrollY;vel+=((y-lastY)-vel)*.1;lastY=y;
    drifts.forEach(function(l,k){l.style.transform="translateX("+((k%2?-1:1)*y*.18)+"px)"});
    counts.forEach(function(c){
      var p=prog(c.s),a=ease(seg(p,0,.42)),b=ease(seg(p,.5,.8));
      c.num.textContent=Math.round(270*a);
      c.big.style.transform="translateY("+(-b*24)+"vh) scale("+(1-b*.62)+")";
      c.bars.forEach(function(x,k){x.style.transform="scaleX("+ease(seg(p,.52+k*.05,.72+k*.05))+")"});
      c.tiles.forEach(function(t,k){var q=ease(seg(p,.56+k*.06,.78+k*.06));t.style.opacity=q;t.style.transform="translateY("+(30*(1-q))+"px)";c.tnum[k].textContent=Math.round(+c.tnum[k].dataset.n*q)});
    });
    roles.forEach(function(o){var pr=prog(o.s),n=o.r.length,st=.72/n;o.r.forEach(function(r,k){var q=ease(seg(pr,k*st*1.05,k*st*1.05+st));r.style.transform="translateX("+((1-q)*105)+"vw)";r.style.opacity=q>0?1:0})});
    swaps.forEach(function(w){var ps=prog(w.s),st=ease(seg(ps,.05,.38)),fade=seg(ps,.38,.55);
      w.strike.style.width=(st*100)+"%";w.wa.style.opacity=1-fade;
      w.eL.forEach(function(e,k){var q=ease(seg(ps,.48+k*.04,.62+k*.04));e.style.opacity=q;e.style.transform="translateY("+(.25*(1-q))+"em)"})});
    mqs.forEach(function(m){
      if(!m._x&&m._x!==0)return;
      var r=m.getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight+50)return;
      var dir=+m.dataset.dir||-1,w=m.scrollWidth/3;
      m._x+=dir*(0.6+Math.min(Math.abs(vel),60)*.35);
      if(m._x<-w)m._x+=w;if(m._x>0)m._x-=w;
      m.style.transform="translateX("+m._x+"px)";
    });
    requestAnimationFrame(frame);
  }
  function start(){fitAll();requestAnimationFrame(frame)}
  addEventListener("resize",fitAll);
  document.addEventListener("k:gate-done",fitAll);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(start);else addEventListener("load",start);
})();
