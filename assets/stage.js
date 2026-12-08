/* =====================================================================
   Custorian particle stage (stage.js)
   270 particles, one per CDSW 3 control, that morph between states:
     badges   cloud of tick badges          outline  badges fade to outlines
     grid     27 x 10 grid by tier          domains  10 domain columns
     risks    98 risk dots + threads        roles    writes / checks / publishes
     levels   Baseline / Standard / Advanced staircase
   Usage
     Compact (animates once when in view, then holds):
       <div class="k-stage" data-stage="grid"></div>
       optional: data-from="outline"  data-region="right|full"  data-tag="CDSW 3"
     Pinned story (scroll-driven):
       <section class="k-story" data-beats="badges,outline,grid,domains,risks,roles,levels">
         <div class="k-story-pin"><div class="k-caps"><div class="k-cap">...</div>...</div></div>
       </section>
   Preview (screenshots only): ?preview=beat:3 freezes stories at beat 3,
   and compact stages jump to their final state.
   Data: CDSW 3 v1.0 control tiers by domain, CDSW 5 v1.0 risks with the
   domains of the controls that treat them.
   ===================================================================== */
(function(){
"use strict";
const DATA = {"ctrl":[[0,"F"],[0,"F"],[0,"F"],[0,"F"],[0,"F"],[0,"C"],[0,"C"],[0,"C"],[0,"F"],[0,"C"],[0,"C"],[0,"C"],[0,"F"],[0,"C"],[0,"C"],[0,"C"],[0,"C"],[0,"A"],[0,"A"],[0,"C"],[0,"F"],[0,"F"],[0,"F"],[0,"C"],[0,"C"],[0,"F"],[0,"F"],[0,"C"],[0,"F"],[1,"F"],[1,"F"],[1,"C"],[1,"F"],[1,"F"],[1,"F"],[1,"C"],[1,"F"],[1,"F"],[1,"F"],[1,"F"],[1,"F"],[1,"F"],[1,"F"],[1,"C"],[1,"F"],[1,"C"],[1,"C"],[1,"C"],[1,"C"],[1,"C"],[1,"F"],[1,"F"],[1,"F"],[1,"F"],[1,"F"],[1,"C"],[1,"F"],[1,"C"],[1,"C"],[1,"F"],[1,"C"],[1,"F"],[1,"C"],[2,"F"],[2,"F"],[2,"F"],[2,"F"],[2,"C"],[2,"F"],[2,"F"],[2,"F"],[2,"F"],[2,"C"],[2,"C"],[2,"C"],[2,"C"],[2,"F"],[2,"F"],[2,"C"],[2,"F"],[2,"F"],[2,"F"],[2,"C"],[2,"F"],[2,"F"],[2,"C"],[2,"C"],[2,"F"],[2,"C"],[2,"F"],[2,"F"],[2,"C"],[3,"C"],[3,"F"],[3,"C"],[3,"C"],[3,"C"],[3,"F"],[3,"F"],[3,"C"],[3,"C"],[3,"C"],[3,"C"],[3,"C"],[3,"F"],[3,"F"],[3,"F"],[3,"C"],[3,"C"],[3,"C"],[3,"C"],[3,"C"],[3,"C"],[3,"C"],[3,"C"],[3,"F"],[3,"C"],[3,"F"],[3,"C"],[3,"C"],[3,"C"],[3,"C"],[3,"C"],[3,"A"],[3,"C"],[3,"C"],[3,"C"],[4,"F"],[4,"F"],[4,"F"],[4,"F"],[4,"C"],[4,"F"],[4,"F"],[4,"F"],[4,"F"],[4,"C"],[4,"F"],[4,"F"],[4,"C"],[4,"F"],[4,"C"],[4,"F"],[4,"C"],[4,"C"],[4,"F"],[4,"F"],[4,"F"],[4,"C"],[4,"F"],[4,"F"],[4,"F"],[4,"C"],[4,"F"],[4,"F"],[4,"C"],[4,"C"],[4,"F"],[4,"F"],[4,"F"],[4,"F"],[4,"C"],[4,"C"],[5,"F"],[5,"F"],[5,"F"],[5,"C"],[5,"F"],[5,"C"],[5,"C"],[5,"F"],[5,"C"],[5,"F"],[5,"C"],[5,"F"],[5,"C"],[5,"C"],[5,"C"],[5,"C"],[5,"F"],[5,"F"],[5,"F"],[5,"C"],[5,"C"],[5,"C"],[5,"F"],[5,"C"],[5,"F"],[5,"F"],[6,"F"],[6,"F"],[6,"C"],[6,"C"],[6,"C"],[6,"F"],[6,"F"],[6,"C"],[6,"C"],[6,"C"],[6,"C"],[6,"C"],[6,"C"],[6,"C"],[6,"C"],[6,"F"],[6,"C"],[6,"C"],[6,"C"],[6,"C"],[6,"C"],[6,"A"],[6,"C"],[6,"C"],[6,"C"],[6,"C"],[6,"C"],[6,"C"],[6,"C"],[6,"C"],[6,"C"],[7,"F"],[7,"F"],[7,"C"],[7,"C"],[7,"C"],[7,"F"],[7,"C"],[7,"C"],[7,"A"],[7,"C"],[7,"F"],[7,"F"],[7,"F"],[7,"F"],[8,"C"],[8,"F"],[8,"F"],[8,"C"],[8,"F"],[8,"F"],[8,"F"],[8,"F"],[8,"C"],[8,"C"],[8,"C"],[8,"C"],[8,"C"],[8,"F"],[8,"F"],[8,"C"],[8,"C"],[8,"C"],[8,"F"],[8,"C"],[8,"C"],[8,"A"],[8,"C"],[8,"A"],[9,"M"],[9,"M"],[9,"M"],[9,"F"],[9,"M"],[9,"M"],[9,"M"],[9,"M"],[9,"M"],[9,"M"],[9,"M"],[9,"M"]],"risks":[["R-CNT-01","Content",2,[3]],["R-CNT-02","Content",4,[1,3]],["R-CNT-03","Content",5,[0,3,4,7]],["R-CNT-04","Content",4,[3,7]],["R-CNT-05","Content",2,[3]],["R-CNT-06","Content",4,[0,3,4,5]],["R-CNT-07","Content",4,[0,3]],["R-CNT-08","Content",1,[3]],["R-CNT-09","Content",2,[3]],["R-CNT-10","Content",2,[3,6]],["R-CNT-11","Content",5,[4]],["R-CNT-12","Content",4,[1,3,5]],["R-CNT-13","Content",1,[6]],["R-CTC-01","Contact",5,[0,4,7]],["R-CTC-02","Contact",5,[4]],["R-CTC-03","Contact",2,[1,3,4,7]],["R-CTC-04","Contact",5,[4,6]],["R-CTC-05","Contact",4,[0,3,4]],["R-CTC-06","Contact",5,[1,4]],["R-CTC-07","Contact",5,[1,5]],["R-CTC-08","Contact",2,[4]],["R-CND-01","Conduct",4,[3,7]],["R-CND-02","Conduct",2,[8]],["R-CND-03","Conduct",4,[2,3,4,7,8]],["R-CND-04","Conduct",4,[3,4,5]],["R-CND-05","Conduct",5,[2,4]],["R-CND-06","Conduct",2,[8]],["R-CND-07","Conduct",2,[2,3,7]],["R-CND-08","Conduct",4,[3]],["R-CND-09","Conduct",2,[8]],["R-CND-10","Conduct",2,[3]],["R-CMR-01","Contract",2,[6]],["R-CMR-02","Contract",2,[2,6,9]],["R-CMR-03","Contract",4,[6]],["R-CMR-04","Contract",2,[1,6]],["R-CMR-05","Contract",1,[6]],["R-CMR-06","Contract",2,[6]],["R-CMR-07","Contract",1,[6]],["R-CMR-08","Contract",4,[6]],["R-CMR-09","Contract",2,[2]],["R-CMR-10","Contract",1,[2,6]],["R-CMR-11","Contract",2,[6]],["R-PRV-01","Privacy",2,[1,2,3,6]],["R-PRV-02","Privacy",4,[0,2]],["R-PRV-03","Privacy",4,[1,2]],["R-PRV-04","Privacy",1,[2]],["R-PRV-05","Privacy",2,[0]],["R-PRV-06","Privacy",4,[5,6]],["R-PRV-07","Privacy",4,[1,2]],["R-PRV-08","Privacy",2,[0,1,2]],["R-PRV-09","Privacy",5,[0,2]],["R-PRV-10","Privacy",2,[2]],["R-PRV-11","Privacy",2,[2]],["R-ADT-01","Advanced Tech",4,[5]],["R-ADT-02","Advanced Tech",5,[3,5]],["R-ADT-03","Advanced Tech",4,[0,5]],["R-ADT-04","Advanced Tech",2,[0,1,5]],["R-ADT-05","Advanced Tech",5,[4,5]],["R-ADT-06","Advanced Tech",4,[5]],["R-ADT-07","Advanced Tech",4,[9]],["R-ADT-08","Advanced Tech",2,[5]],["R-ADT-09","Advanced Tech",4,[5]],["R-ADT-10","Advanced Tech",2,[5]],["R-ADT-11","Advanced Tech",4,[9]],["R-HWB-01","Wellbeing",4,[5,6,8,9]],["R-HWB-02","Wellbeing",2,[6,8]],["R-HWB-03","Wellbeing",4,[5,6,7,8]],["R-HWB-04","Wellbeing",2,[6]],["R-HWB-05","Wellbeing",2,[6]],["R-HWB-06","Wellbeing",2,[6,8]],["R-HWB-07","Wellbeing",4,[6,8]],["R-HWB-08","Wellbeing",1,[6]],["R-RGT-01","Rights & Autonomy",2,[0,2,3,6,7,8]],["R-RGT-02","Rights & Autonomy",1,[0,1,6,8]],["R-RGT-03","Rights & Autonomy",2,[8]],["R-RGT-04","Rights & Autonomy",2,[1,3,7,8]],["R-RGT-05","Rights & Autonomy",4,[1,2,4]],["R-ADT-12","Advanced Tech",5,[9]],["R-PRV-12","Privacy",4,[9]],["R-PRV-13","Privacy",4,[2,9]],["R-ADT-13","Advanced Tech",4,[9]],["R-ADT-14","Advanced Tech",5,[4,5]],["R-ADT-15","Advanced Tech",4,[3,4,5,7]],["R-ADT-16","Advanced Tech",5,[0,4]],["R-ADT-17","Advanced Tech",4,[4,5]],["R-ADT-18","Advanced Tech",2,[0,5]],["R-ADT-19","Advanced Tech",5,[5]],["R-HWB-09","Wellbeing",4,[0]],["R-HWB-10","Wellbeing",2,[6,8]],["R-HWB-11","Wellbeing",2,[6,9]],["R-HWB-12","Wellbeing",1,[6]],["R-HWB-13","Wellbeing",2,[6]],["R-CTC-09","Contact",5,[0,3,4]],["R-CTC-10","Contact",4,[1,3,4,7]],["R-CTC-11","Contact",5,[0,4]],["R-CNT-14","Content",4,[0,3,5]],["R-CNT-15","Content",4,[0,3]],["R-CND-11","Conduct",4,[0,1,2,3]]]};
const DOMS=["Governance","Age","Privacy","Content","Abuse","AI","Design","Redress","Wellbeing","Devices"];
const CATS=["Content","Contact","Conduct","Contract","Privacy","Wellbeing","Advanced Tech","Rights & Autonomy"];
const MODES=["badges","outline","grid","domains","risks","roles","levels"];
const COL={F:[246,244,239],C:[155,124,255],A:[91,65,194],M:[91,65,194]};
const SEVC={5:[246,244,239],4:[155,124,255],2:[120,96,214],1:[78,62,150]};
const PREVIEW=(new URLSearchParams(location.search).get("preview")||"");
const STATIC=/static/.test(PREVIEW);
const REDUCE=matchMedia("(prefers-reduced-motion: reduce)").matches||STATIC;
const PBEAT=(PREVIEW.match(/beat:(\d+)/)||[])[1];
const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,k)=>a+(b-a)*k;
function rnd(s){const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)}
const tierOrder={F:0,C:1,A:2,M:3};

function makeStage(host,opts){
  const cv=document.createElement("canvas");cv.setAttribute("aria-hidden","true");
  (opts.pin||host).insertBefore(cv,(opts.pin||host).firstChild);
  const ctx=cv.getContext("2d");
  const seq=opts.seq.map(m=>Math.max(0,MODES.indexOf(m)));
  const used=new Set(seq);
  let W=0,H=0,DPR=1,small=false,V={};
  const P=DATA.ctrl.map((c,i)=>({i,d:c[0],t:c[1],r1:rnd(i+1),r2:rnd(i+77),r3:rnd(i+913),st:[]}));
  const byTier=[...P].sort((a,b)=>tierOrder[a.t]-tierOrder[b.t]||a.i-b.i);byTier.forEach((p,k)=>p.kTier=k);
  const domIdx=Array.from({length:10},()=>[]);P.forEach(p=>{p.kDom=domIdx[p.d].length;domIdx[p.d].push(p)});
  const R=DATA.risks.map((r,i)=>({id:r[0],cat:r[1],sev:r[2],ds:r[3],r1:rnd(i+501)}));
  const catIdx={};R.forEach(r=>{(catIdx[r.cat]=catIdx[r.cat]||[]).push(r)});
  CATS.forEach(c=>(catIdx[c]||[]).sort((a,b)=>b.sev-a.sev).forEach((r,j)=>{r.j=j}));

  function region(){
    const reg=opts.region||"right";
    if(opts.story){ return small?{x:20,y:H*0.1,w:W-40,h:H*0.42}:{x:W*0.43,y:H*0.16,w:W*0.49,h:H*0.68}; }
    if(reg==="full"||W<860){ const top=reg==="full"?0.14:0.2; return {x:W*0.06,y:H*top,w:W*0.88,h:H*(reg==="full"?0.72:0.64)}; }
    return {x:W*0.53,y:H*0.2,w:W*0.41,h:H*0.6};
  }
  function layout(){
    const r=(opts.pin||host).getBoundingClientRect();
    DPR=Math.min(devicePixelRatio||1,2);W=Math.max(1,r.width);H=Math.max(1,r.height);
    cv.width=W*DPR;cv.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0);
    V=region();small=V.w<620;build();
  }
  function build(){
    const {x,y,w,h}=V;
    const bs=small?9:Math.max(10,Math.min(15,w/52));
    P.forEach(p=>{
      const cx=x+p.r1*w, cy=y-h*0.04+p.r2*h*1.08;
      p.st[0]={x:cx,y:cy,s:bs*(0.75+p.r3*0.5),sh:0,c:[246,244,239],a:0.9,fill:1};
      p.st[1]={x:cx+(p.r3-0.5)*30,y:cy+(p.r1-0.5)*30,s:p.st[0].s,sh:0,c:[246,244,239],a:0.24,fill:0};
    });
    {const cols=small?18:27,rows=Math.ceil(270/cols),cs=Math.min(w/cols,h/rows),gx=x+(w-cs*cols)/2,gy=y+(h-cs*rows)/2;
     P.forEach(p=>{const k=p.kTier;p.st[2]={x:gx+(k%cols+0.5)*cs,y:gy+(Math.floor(k/cols)+0.5)*cs,s:cs*0.62,sh:1,c:COL[p.t],a:1,fill:p.t==="M"?0:1}});V.g2={l:gx,t:gy,w:cs*cols,b:gy+cs*rows}}
    {const colW=w/10,per=3,cs=Math.min(colW*0.86/per,h*0.8/12),base=y+h*0.84;
     P.forEach(p=>{const k=p.kDom,cx=x+colW*(p.d+0.5)-cs*per/2+(k%per+0.5)*cs;p.st[3]={x:cx,y:base-(Math.floor(k/per)+0.5)*cs,s:cs*0.62,sh:1,c:COL[p.t],a:1,fill:p.t==="M"?0:1}});
     V.colW=colW;V.cs3=cs;V.base3=base}
    {const colW=w/10,per=3,cs=Math.min(colW*0.86/per,h*0.5/12),base=y+h*0.98;
     P.forEach(p=>{const k=p.kDom,cx=x+colW*(p.d+0.5)-cs*per/2+(k%per+0.5)*cs;p.st[4]={x:cx,y:base-(Math.floor(k/per)+0.5)*cs,s:cs*0.62,sh:1,c:COL[p.t],a:0.95,fill:p.t==="M"?0:1}});
     V.cs4=cs;V.base4=base;V.top4=base-12*cs;
     const bandY=y+h*0.06,bandH=h*0.22,cw=w/8,rs=Math.min(cw/5.2,bandH/4.5);
     R.forEach(r=>{const ci=CATS.indexOf(r.cat),per2=5;r.x=x+cw*(ci+0.5)-rs*per2/2+(r.j%per2+0.5)*rs;r.y=bandY+(Math.floor(r.j/per2)+0.5)*rs;r.s=rs*0.62});
     V.cw=cw;V.bandY=bandY}
    {const gap=small?10:w*0.035,pw=(w-gap*2)/3,ph=h*0.78,py=y+h*0.11;V.pw=pw;V.ph=ph;V.py=py;V.pgap=gap;
     const cols=small?9:15,rows=Math.ceil(270/cols),cs=Math.min((pw*0.78)/cols,(ph*0.62)/rows),gx=x+(pw-cs*cols)/2,gy=py+ph*0.3;
     P.forEach(p=>{const k=p.kTier;p.st[5]={x:gx+(k%cols+0.5)*cs,y:gy+(Math.floor(k/cols)+0.5)*cs,s:cs*0.6,sh:1,c:COL[p.t],a:1,fill:p.t==="M"?0:1}})}
    {const sw=w/3,per=small?8:11,cs=Math.min(sw*0.8/per,h*0.6/16);
     const groups={F:[],C:[],X:[]};byTier.forEach(p=>{(p.t==="F"?groups.F:p.t==="C"?groups.C:groups.X).push(p)});
     const rowsF=Math.ceil(groups.F.length/per),rowsC=Math.ceil(groups.C.length/per),rowsX=Math.ceil(groups.X.length/per);
     const base=y+h*0.86;V.stair={sw,cs,per,base,rowsF,rowsC,rowsX};
     const place=(arr,col,lift)=>arr.forEach((p,k)=>{p.st[6]={x:x+sw*(col+0.5)-cs*per/2+(k%per+0.5)*cs,y:base-(lift+Math.floor(k/per)+0.5)*cs,s:cs*0.62,sh:1,c:COL[p.t],a:1,fill:p.t==="M"?0:1}});
     place(groups.F,0,0);place(groups.C,1,rowsF);place(groups.X,2,rowsF+rowsC)}
  }

  function badge(x,y,s,a,fill,c){
    ctx.globalAlpha=a;ctx.strokeStyle=ctx.fillStyle="rgb("+c+")";ctx.lineWidth=1;
    ctx.beginPath();ctx.arc(x,y,s/2,0,Math.PI*2);
    if(fill>0.02){ctx.globalAlpha=a*fill;ctx.fill();ctx.globalAlpha=a}
    ctx.stroke();
    ctx.lineWidth=Math.max(1,s*0.1);ctx.strokeStyle=fill>0.5?"#0E0E14":"rgb("+c+")";ctx.globalAlpha=a*(0.35+0.65*fill);
    ctx.beginPath();ctx.moveTo(x-s*0.2,y+s*0.01);ctx.lineTo(x-s*0.05,y+s*0.16);ctx.lineTo(x+s*0.22,y-s*0.14);ctx.stroke();
  }
  function shape(x,y,s,sh,a,fill,c){
    if(sh<0.02){badge(x,y,s,a,fill,c);return}
    const r=lerp(s/2,0,sh);
    ctx.globalAlpha=a;ctx.fillStyle=ctx.strokeStyle="rgb("+c+")";ctx.lineWidth=1;
    ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x-s/2,y-s/2,s,s,r);else ctx.rect(x-s/2,y-s/2,s,s);
    if(fill>0.5)ctx.fill();else ctx.stroke();
    if(sh<0.6&&fill>0.5){ctx.globalAlpha=a*(1-sh/0.6);ctx.strokeStyle="#0E0E14";ctx.lineWidth=Math.max(1,s*0.1);ctx.beginPath();ctx.moveTo(x-s*0.2,y+s*0.01);ctx.lineTo(x-s*0.05,y+s*0.16);ctx.lineTo(x+s*0.22,y-s*0.14);ctx.stroke()}
  }
  function mono(txt,x,y,a,align,size,col){ctx.globalAlpha=a;ctx.fillStyle=col||"#F6F4EF";ctx.font="500 "+(size||10)+"px 'JetBrains Mono', monospace";ctx.textAlign=align||"left";ctx.textBaseline="middle";ctx.fillText(txt,x,y)}
  function sans(txt,x,y,a,size,weight,col,align){ctx.globalAlpha=a;ctx.fillStyle=col||"#F6F4EF";ctx.font=(weight||600)+" "+size+"px Inter, sans-serif";ctx.textAlign=align||"left";ctx.textBaseline="alphabetic";ctx.fillText(txt,x,y)}

  let t=0, time=0;
  // visibility of a mode at sequence position t
  function vis(m){if(!used.has(m))return 0;let v=0;for(let j=0;j<seq.length;j++)if(seq[j]===m)v=Math.max(v,clamp(1-Math.abs(t-j)*1.6,0,1));return v}
  function modeAt(f){return seq[clamp(Math.round(f),0,seq.length-1)]}

  function drawContext(){
    const {x,w}=V;
    const a3=Math.max(vis(3),vis(4)*0.9);
    if(a3>0.01){
      const k34=vis(4)/(vis(3)+vis(4)+1e-6);
      const base=lerp(V.base3,V.base4,k34);
      ctx.globalAlpha=a3*0.5;ctx.fillStyle="rgba(246,244,239,.22)";ctx.fillRect(x,base+4,w,1);
      for(let d=0;d<10;d++){const cx=x+V.colW*(d+0.5);mono("D"+(d+1),cx,base+18,a3*0.85,"center",small?8:10);
        if(!small)mono(DOMS[d].toUpperCase(),cx,base+34,vis(3)*0.5,"center",9);
        const cnt=domIdx[d].length;const top=V.base3-Math.ceil(cnt/3)*V.cs3-14;mono(String(cnt),cx,top,vis(3)*0.7,"center",9.5,"#9B7CFF")}
    }
    const a4=vis(4);
    if(a4>0.01){
      ctx.lineWidth=1;
      R.forEach(r=>{const g=clamp((a4-r.r1*0.5)/0.5,0,1);if(g<=0)return;
        r.ds.forEach(d=>{const tx=x+V.colW*(d+0.5),ty=V.top4-6;ctx.globalAlpha=g*0.075*(r.sev>=4?1.6:1);ctx.strokeStyle="#9B7CFF";ctx.beginPath();ctx.moveTo(r.x,r.y+r.s/2);ctx.bezierCurveTo(r.x,(r.y+ty)/2,tx,(r.y+ty)/2,tx,ty);ctx.stroke()})});
    }
    const a5=vis(5);
    if(a5>0.01){
      const labs=[["01 · Writes","Custorian","The standard, 270 controls"],["02 · Checks","Independent body","Audits each applicable control"],["03 · Publishes","Public register","Level, scope and status"]];
      const k=ease(clamp(a5,0,1)),spread=lerp(-V.pw*0.7,0,k);
      for(let j=0;j<3;j++){
        const px=x+j*(V.pw+V.pgap)+(j===0?0:(j===1?spread*0.6:spread*1.2)),py=V.py;
        ctx.globalAlpha=a5;ctx.strokeStyle=j===1?"rgba(155,124,255,.9)":"rgba(246,244,239,.28)";ctx.lineWidth=1;ctx.strokeRect(px+.5,py+.5,V.pw,V.ph);
        if(j===1){ctx.globalAlpha=a5*0.08;ctx.fillStyle="#9B7CFF";ctx.fillRect(px,py,V.pw,V.ph)}
        const pad=small?8:18;
        mono(labs[j][0].toUpperCase(),px+pad,py+pad+6,a5*0.8,"left",small?7.5:10,j===1?"#9B7CFF":"#F6F4EF");
        sans(labs[j][1],px+pad,py+pad+(small?28:44),a5,small?11:Math.min(22,V.pw/11),600);
        if(!small)mono(labs[j][2],px+pad,py+V.ph-pad-4,a5*0.55,"left",9.5);
        if(j===1){
          const cols=small?9:15,rows=Math.ceil(270/cols),cs=Math.min((V.pw*0.78)/cols,(V.ph*0.62)/rows),gx=px+(V.pw-cs*cols)/2,gy=py+V.ph*0.3;
          const scan=REDUCE?1:(time*0.35)%1;
          for(let q=0;q<270;q++){const cx=gx+(q%cols+0.5)*cs,cy=gy+(Math.floor(q/cols)+0.5)*cs,rowp=Math.floor(q/cols)/rows;
            ctx.globalAlpha=a5*(rowp<scan?0.75:0.16);ctx.strokeStyle=rowp<scan?"#9B7CFF":"#F6F4EF";ctx.strokeRect(cx-cs*0.3,cy-cs*0.3,cs*0.6,cs*0.6)}
          if(!REDUCE){ctx.globalAlpha=a5*0.9;ctx.fillStyle="#9B7CFF";ctx.fillRect(gx-4,gy+scan*rows*cs,cs*cols+8,1)}
        }
        if(j===2){
          const ry=py+V.ph*0.3,rh=Math.min(28,V.ph*0.07);
          for(let q=0;q<6;q++){const yy=ry+q*rh*1.35;ctx.globalAlpha=a5*(q===0?0.9:0.22);ctx.fillStyle="#F6F4EF";ctx.fillRect(px+pad,yy,V.pw*0.42,2);
            ctx.fillRect(px+pad,yy+8,V.pw*0.26,1);
            ctx.globalAlpha=a5*(q===0?1:0.3);ctx.strokeStyle=q===0?"#9B7CFF":"#F6F4EF";ctx.strokeRect(px+V.pw-pad-rh*1.6,yy-2,rh*1.6,rh*0.62);
            if(q===0)mono("L1",px+V.pw-pad-rh*0.8,yy+rh*0.29-2,a5,"center",small?7:9,"#9B7CFF")}
        }
      }
    }
    const a6=vis(6);
    if(a6>0.01){
      const S=V.stair,{sw,cs,base}=S;const tops=[S.rowsF,S.rowsF+S.rowsC,S.rowsF+S.rowsC+S.rowsX];
      const names=[["Level 1","Baseline"],["Level 2","Standard"],["Level 3","Advanced"]];
      for(let j=0;j<3;j++){
        const cx=x+sw*(j+0.5),half=cs*S.per/2+cs*0.5,topY=base-tops[j]*cs-cs*0.6;
        if(j>0){const rowsG=tops[j-1],per=S.per;for(let rr=0;rr<rowsG;rr++)for(let cc=0;cc<per;cc++){const isF=rr<S.rowsF;const gx=cx-cs*per/2+(cc+0.5)*cs,gy=base-(rr+0.5)*cs;ctx.globalAlpha=a6*(isF?0.16:0.22);ctx.fillStyle=isF?"#F6F4EF":"#9B7CFF";ctx.fillRect(gx-cs*0.31,gy-cs*0.31,cs*0.62,cs*0.62)}}
        ctx.globalAlpha=a6*0.4;ctx.fillStyle="rgba(246,244,239,.4)";ctx.fillRect(cx-half,base+6,half*2,1);
        mono(names[j][0].toUpperCase(),cx-half,base+22,a6*0.7,"left",small?7.5:10,j===0?"#9B7CFF":"#F6F4EF");
        sans(names[j][1],cx-half,base+(small?42:50),a6,small?13:20,600);
        if(j===0){mono("THE FLOOR",cx-half,topY-14,a6,"left",small?7.5:10,"#9B7CFF");ctx.globalAlpha=a6;ctx.fillStyle="#9B7CFF";ctx.fillRect(cx-half,topY-4,half*2,2)}
      }
      ctx.globalAlpha=a6*0.5;ctx.strokeStyle="#9B7CFF";ctx.setLineDash([1,5]);ctx.beginPath();ctx.moveTo(x,base+0.5);ctx.lineTo(x+w,base+0.5);ctx.stroke();ctx.setLineDash([]);
    }
    const a2=vis(2);
    if(a2>0.01){const G=V.g2,ly=G.b+(small?22:30);let ly2=ly;const items=[["Foundational 119","F"],["Core 133","C"],["Advanced 7","A"],["Module 11","M"]];let lx=G.l;
      items.forEach(([lab,tk],ii)=>{if(small){lx=G.l+(ii%2)*(G.w/2);ly2=ly+Math.floor(ii/2)*16}else ly2=ly;ctx.globalAlpha=a2;ctx.fillStyle=ctx.strokeStyle="rgb("+COL[tk]+")";if(tk==="M")ctx.strokeRect(lx+.5,ly2-4.5,9,9);else ctx.fillRect(lx,ly2-5,10,10);mono(lab.toUpperCase(),lx+18,ly2,a2*0.75,"left",small?8:10);if(!small)lx+=Math.min(150,G.w/4)});
      mono("CDSW 3 · CONTROL SET V1.0 · 270 CONTROLS",G.l,G.t-(small?16:22),a2*0.6,"left",small?8:10)}
    const a01=Math.max(vis(0),vis(1));
    if(a01>0.01&&!small&&opts.story){mono(t<0.5?"270 CLAIMS · 0 CHECKED":"CLAIMS VERIFIED · 0",V.x+V.w,V.y+V.h+20,a01*0.5,"right",10)}
  }
  function drawOverlay(){
    const a4=vis(4);if(a4<=0.01)return;
    R.forEach(r=>{const g=clamp((a4-r.r1*0.4)/0.6,0,1);if(g<=0)return;const s=r.s*lerp(0.2,1,g);ctx.globalAlpha=g;ctx.fillStyle="rgb("+SEVC[r.sev]+")";ctx.beginPath();ctx.arc(r.x,r.y,s/2,0,Math.PI*2);ctx.fill()});
    if(!small)CATS.forEach((c,ci)=>mono(c.toUpperCase(),V.x+V.cw*(ci+0.5),V.bandY-14,a4*0.6,"center",9));
  }

  function draw(){
    ctx.globalAlpha=1;ctx.clearRect(0,0,W,H);
    ctx.fillStyle="rgba(246,244,239,0.045)";
    for(let gy=12;gy<H;gy+=18)for(let gx=12;gx<W;gx+=18)ctx.fillRect(gx,gy,1,1);
    const last=seq.length-1;
    const i0=Math.min(Math.floor(t),Math.max(0,last-1)), f=last?t-i0:0;
    const A0=seq[i0],B0=seq[Math.min(i0+1,last)];
    const drift=Math.max(vis(0),vis(1));
    drawContext();
    for(const p of P){
      const delay=(p.r1*0.55+(p.kTier/270)*0.25);
      const k=ease(clamp((f-delay*0.45)/(1-0.45*0.8),0,1));
      const A=p.st[A0],B=p.st[B0];
      let x=lerp(A.x,B.x,k),y=lerp(A.y,B.y,k);
      if(drift>0&&!REDUCE){x+=Math.sin(time*0.35+p.r1*20)*14*drift;y+=Math.cos(time*0.28+p.r2*20)*10*drift}
      let a=lerp(A.a,B.a,k);
      // quiet life once settled: rare twinkles on grid-like states
      if(!REDUCE&&!opts.story&&k>=1&&B0>=2){const tw=Math.sin(time*0.9+p.r3*60);if(tw>0.985)a*=0.35}
      const s=lerp(A.s,B.s,k),sh=lerp(A.sh,B.sh,k),fill=lerp(A.fill,B.fill,k);
      const c=[0,1,2].map(j=>Math.round(lerp(A.c[j],B.c[j],k)));
      shape(x,y,s,sh,a,fill,c);
    }
    drawOverlay();
  }

  return {layout,draw,setT(v){t=v},getT(){return t},tick(dt){time+=dt},seq};
}

/* ---------- compact stages ---------- */
function initCompact(host){
  const target=host.dataset.stage||"grid";
  const ti=MODES.indexOf(target);
  const from=host.dataset.from||MODES[Math.max(0,ti-1)];
  const S=makeStage(host,{seq:[from,target],region:host.dataset.region});
  if(host.dataset.tag){const tg=document.createElement("div");tg.className="k-stage-tag k-mono";tg.textContent=host.dataset.tag;host.appendChild(tg)}
  let visible=false,started=0,last=0,raf=0;
  S.layout();
  const final=REDUCE||PREVIEW;
  if(final){S.setT(1);S.draw()}
  function loop(now){
    const dt=Math.min(64,now-(last||now));last=now;S.tick(dt/1000);
    if(!started)started=now;
    const p=clamp((now-started-250)/2200,0,1);
    S.setT(p);S.draw();
    raf=visible?requestAnimationFrame(loop):0;
  }
  const io=new IntersectionObserver(es=>{es.forEach(e=>{visible=e.isIntersecting;if(visible&&!final&&!raf){last=0;raf=requestAnimationFrame(loop)}})},{threshold:0.15});
  io.observe(host);
  addEventListener("resize",()=>{S.layout();if(final||!raf)S.draw()});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(final||!raf)S.draw()});
}

/* ---------- pinned stories ---------- */
function initStory(story){
  const pin=story.querySelector(".k-story-pin");
  const seq=(story.dataset.beats||MODES.join(",")).split(",").map(s=>s.trim());
  const N=seq.length;
  const caps=[...story.querySelectorAll(".k-cap")];
  const S=makeStage(story,{seq,story:true,pin});
  let bar=document.querySelector(".k-progress");
  if(!bar){bar=document.createElement("div");bar.className="k-progress";document.body.appendChild(bar)}
  const rail=story.querySelector(".k-rail"),hint=story.querySelector(".k-hint");
  let rb=[];
  if(rail){for(let i=0;i<N;i++){const b=document.createElement("button");b.type="button";b.innerHTML="<span>0"+(i+1)+"</span><i></i>";b.setAttribute("aria-label","Step "+(i+1));b.onclick=()=>scrollTo({top:story.offsetTop+i*innerHeight+2,behavior:REDUCE?"auto":"smooth"});rail.appendChild(b)}rb=[...rail.children]}
  const FIX=PBEAT!==undefined?Math.min(N-1,Math.max(0,+PBEAT-1)):null;
  function size(){story.style.height=STATIC?"900px":FIX!==null?"100svh":((N-1)*innerHeight+innerHeight*1.6)+"px";S.layout()}
  let tTarget=0,t=0,visible=true;
  function readScroll(){
    if(FIX!==null){tTarget=FIX;return}
    if(STATIC){tTarget=N-1;return}
    const top=story.getBoundingClientRect().top+scrollY,span=story.offsetHeight-innerHeight;
    const raw=clamp((scrollY-top)/innerHeight,0,N-1);
    tTarget=raw;
    const pr=clamp((scrollY-top)/span,0,1);
    bar.style.transform="scaleX("+pr+")";
    bar.classList.toggle("on",scrollY>top-10&&scrollY<top+span+10);
    if(hint)hint.style.opacity=scrollY>top+40?0:1;
  }
  size();readScroll();t=tTarget;
  let last=performance.now();
  function frame(now){
    const dt=Math.min(64,now-last);last=now;S.tick(dt/1000);
    t=REDUCE?Math.round(tTarget):t+(tTarget-t)*(1-Math.pow(0.0009,dt/1000));
    S.setT(t);S.draw();
    const small=innerWidth<760;
    caps.forEach((el,i)=>{const d=t-i,o=clamp(1-Math.abs(d)*2.2,0,1);el.style.opacity=o;el.style.transform=small?"translateY("+(-d*24)+"px)":"translateY(calc(-40% + "+(-d*36)+"px))";el.setAttribute("aria-hidden",o<0.5?"true":"false")});
    const ai=Math.round(t);rb.forEach((b,i)=>b.classList.toggle("on",i===ai));
    if(visible)requestAnimationFrame(frame);else running=false;
  }
  let running=false;
  function go(){if(!running){running=true;last=performance.now();requestAnimationFrame(frame)}}
  new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)go()},{threshold:0}).observe(story);
  addEventListener("scroll",readScroll,{passive:true});
  addEventListener("resize",()=>{size();readScroll()});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{S.layout()});
  go();
}

function init(){
  document.querySelectorAll(".k-story").forEach(initStory);
  document.querySelectorAll(".k-stage[data-stage]").forEach(initCompact);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
