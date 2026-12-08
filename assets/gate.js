/* =====================================================================
   Custorian entry gate (gate.js)
   A black start screen: violet halftone field with drifting shimmer,
   a large white CUSTORIAN wordmark, a 270-column dot waveform with a
   "000 -> 270 controls loading" counter, then two discs: Enter, Read CDSW.
   Usage: put this as the FIRST element inside <body> (synchronous, no defer):
     <script src="assets/gate.js" data-read="cdsw/index.html"></script>
   Shown once per browser session (sessionStorage), skipped entirely under
   prefers-reduced-motion and under any ?preview= value except ?preview=gate (or gate:ready, which skips the count).
   Dismiss: Enter disc, a click anywhere, the Enter or Escape key.
   On exit it fades out and the page's .k-hero rises in (see k.css, k-pre).
   ===================================================================== */
(function(){
  var KEY="k-gate-seen", doc=document.documentElement;
  var script=document.currentScript;
  var read=(script&&script.getAttribute("data-read"))||"cdsw/index.html";
  var preview=new URLSearchParams(location.search).get("preview")||"";
  var force=/^gate/.test(preview);
  var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  var seen=false; try{seen=sessionStorage.getItem(KEY)==="1"}catch(e){}
  if(!force&&(reduce||preview||seen))return;

  doc.classList.add("k-gating","k-pre");
  var el=document.createElement("div");
  el.className="k-gate";el.setAttribute("data-dk","");el.setAttribute("role","dialog");el.setAttribute("aria-label","Custorian");
  el.innerHTML=
    '<div class="k-gate-top k-mono"><span>CDSW v1.0 &middot; 270 controls</span><span>Foreningen Custorian</span></div>'+
    '<div class="k-gate-mid">'+
      '<div class="k-gate-word" aria-hidden="true">Custorian</div>'+
      '<canvas class="k-gate-wave" aria-hidden="true"></canvas>'+
      '<div class="k-gate-ui">'+
        '<div class="k-gate-pair">'+
          '<button class="k-disc vio" type="button" data-enter><canvas aria-hidden="true"></canvas><span>Enter</span></button>'+
          '<a class="k-disc wht" href="'+read+'"><span>Read CDSW</span></a>'+
        '</div>'+
        '<div class="k-gate-count" aria-live="polite"><b>000</b>controls loading</div>'+
      '</div>'+
    '</div>'+
    '<div class="k-gate-foot k-mono"><span>This standard cannot be bought.</span><span>Press Enter</span></div>';
  document.body.insertBefore(el,document.body.firstChild);

  var word=el.querySelector(".k-gate-word"), wave=el.querySelector(".k-gate-wave"), count=el.querySelector(".k-gate-count b");
  var g=wave.getContext("2d"), W=0,H=0,dpr=1, start=performance.now()-(preview==="gate:ready"?5000:0), closing=0, running=true, done=false;
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
  function hash(i){var x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}

  /* wordmark: split into letters, fit width, gentle weight wave */
  var txt=word.textContent;word.textContent="";
  var L=[];for(var i=0;i<txt.length;i++){var s=document.createElement("span");s.textContent=txt[i];word.appendChild(s);L.push(s)}
  function fitWord(){
    var box=el.querySelector(".k-gate-mid").clientWidth;
    word.style.fontSize="100px";word.style.width="max-content";
    L.forEach(function(s){s.style.fontWeight=900});
    var w=word.offsetWidth||1;word.style.width="";
    word.style.fontSize=Math.min(100*box/w*0.98, innerHeight*0.26)+"px";
  }
  function size(){
    dpr=Math.min(devicePixelRatio||1,2);
    W=wave.clientWidth;H=wave.clientHeight;
    wave.width=W*dpr;wave.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0);
    fitWord();
  }
  size();addEventListener("resize",size);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(size);

  /* violet dither for the Enter disc */
  var BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  (function dither(cv){
    var size=112,res=44,off=document.createElement("canvas");off.width=off.height=res;
    var og=off.getContext("2d"),img=og.createImageData(res,res);
    cv.width=size*dpr;cv.height=size*dpr;var c=cv.getContext("2d");c.imageSmoothingEnabled=false;
    var P=[[14,14,20],[91,65,194],[155,124,255],[246,244,239]];
    function f(now){
      var t=now/1000*.55,d=img.data;
      for(var y=0;y<res;y++)for(var x=0;x<res;x++){
        var u=x/res,v=y/res;
        var q=Math.sin(u*6.2+t)+Math.sin(v*5.1-t*1.3)+Math.sin((u+v)*4.4+t*.7)+Math.sin(Math.sqrt((u-.5)*(u-.5)+(v-.5)*(v-.5))*14-t*1.6);
        q=(q+4)/8;var th=(BAYER[(y&3)*4+(x&3)]+.5)/16;var idx=clamp(Math.floor(q*2.6+th-.2),0,3);
        var p=P[idx],o=(y*res+x)*4;d[o]=p[0];d[o+1]=p[1];d[o+2]=p[2];d[o+3]=255}
      og.putImageData(img,0,0);c.drawImage(off,0,0,cv.width,cv.height);
      if(running)requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  })(el.querySelector(".k-disc.vio canvas"));

  var dur=1900;
  function frame(now){
    var t=(now-start)/1000, p=clamp((now-start)/dur,0,1);
    count.textContent=String(Math.round(270*(1-Math.pow(1-p,2)))).padStart(3,"0");
    if(p>=1&&!el.classList.contains("ready")){el.classList.add("ready");var b=el.querySelector("[data-enter]");try{b.focus({preventScroll:true})}catch(e){}}
    /* word weight wave */
    var cx=(Math.sin(t*0.7)*0.5+0.5)*L.length;
    for(var j=0;j<L.length;j++){var d=Math.abs(j+0.5-cx);L[j].style.fontWeight=Math.round(900-560*Math.exp(-d*d/3))}
    /* waveform */
    g.clearRect(0,0,W,H);
    var n=270, mx=Math.min(W,1500), x0=(W-mx)/2, step=mx/n, mid=H/2, gap=4;
    var col=closing?Math.max(0,1-(now-closing)/450):1;
    var front=p*n*1.1;
    for(var i=0;i<n;i++){
      var x=x0+i*step, reveal=clamp(front-i,0,1);
      var amp=(.12+.55*Math.pow(hash(i),1.6)+.12*Math.sin(t*2.2+i*.37))*(H*0.48)*reveal*col;
      var dots=Math.floor(amp/gap), hot=Math.abs(front-i)<6&&p<1;
      g.fillStyle=hot?"#9B7CFF":(i%9===0?"#9B7CFF":"#F6F4EF");
      for(var k=-dots;k<=dots;k++){var ff=1-Math.abs(k)/(dots+1);g.globalAlpha=(.18+.72*ff)*(hot?1:.9);g.fillRect(x-.85,mid+k*gap-.85,1.7,1.7)}
    }
    g.globalAlpha=1;
    if(running)requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  function enter(){
    if(done)return;done=true;
    try{sessionStorage.setItem(KEY,"1")}catch(e){}
    closing=performance.now();
    el.classList.add("out");
    doc.classList.remove("k-gating");
    requestAnimationFrame(function(){requestAnimationFrame(function(){doc.classList.remove("k-pre")})});
    document.removeEventListener("keydown",onKey);
    setTimeout(function(){running=false;el.remove();document.dispatchEvent(new CustomEvent("k:gate-done"))},900);
  }
  function onKey(e){if(e.key==="Enter"||e.key==="Escape"){if(e.key==="Enter"&&document.activeElement&&document.activeElement.tagName==="A")return;e.preventDefault();enter()}}
  document.addEventListener("keydown",onKey);
  el.addEventListener("click",function(e){if(e.target.closest("a"))return;enter()});
})();
