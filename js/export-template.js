/* ============================================================
 * Memento — Stage 3 standalone HTML export templates
 *
 * Exports two STRINGS that get inlined into the single-file book:
 *   readerCss : all chrome/layout/animation styles for the offline
 *               reader (page content styles come from
 *               MementoBookCSS.page at assembly time).
 *   readerJs  : the complete dependency-free reader controller.
 *
 * The embedded script is written ES5-style (quotes + concat, no
 * template literals) so it can live safely inside String.raw.
 * ============================================================ */
(function () {
  'use strict';

  var readerCss = `
.xr-app{position:relative;height:100vh;height:100dvh;display:flex;flex-direction:column;overflow:hidden}
[hidden]{display:none!important}
.xr-top{position:relative;z-index:40;flex:none;padding:14px 20px 0}
.xr-top-inner{max-width:1320px;margin:0 auto;display:flex;align-items:center;gap:13px;padding:9px 12px 9px 16px;background:rgba(255,250,241,.95);border:1px solid rgba(233,220,198,.9);border-radius:18px;box-shadow:0 18px 44px -18px rgba(20,12,4,.65);color:#4a3826}
.xr-brand{display:inline-flex;align-items:center;gap:8px;flex:none;font-family:Georgia,serif;font-weight:700;font-size:15px;color:#9c5a26;letter-spacing:.02em}
.xr-brand .xr-dot{font-size:17px}
.xr-top-sep{width:1px;height:26px;background:#e3d3b8;flex:none}
.xr-title{flex:1 1 auto;min-width:0;font-family:Georgia,"Times New Roman",serif;font-size:18px;font-weight:700;color:#3d2c18;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.xr-icon{flex:none;width:39px;height:39px;border-radius:50%;border:1.5px solid #ddc9a8;background:#fffdf7;color:#6b5236;cursor:pointer;display:inline-grid;place-items:center;transition:transform .16s ease,background .16s ease}
.xr-icon:hover{background:#fdf4e6;transform:translateY(-2px)}
.xr-icon svg{width:17px;height:17px}
.xr-stage{position:relative;z-index:10;flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center;padding:18px 28px 96px}
.xr-cover-stage,.xr-back-stage{display:flex;flex-direction:column;align-items:center;gap:28px;width:100%;animation:xrFade .5s ease both}
@keyframes xrFade{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.xr-book-wrap{perspective:2400px}
.xr-closed-book{position:relative;width:clamp(300px,40vw,540px);aspect-ratio:960/660;transform-style:preserve-3d;animation:xrDrop .7s cubic-bezier(.2,.9,.25,1.2) both}
@keyframes xrDrop{from{opacity:0;transform:translateY(34px) scale(.96)}to{opacity:1;transform:none}}
.xr-pages{position:absolute;top:7px;bottom:-7px;left:12px;right:-9px;border-radius:4px 10px 10px 4px;background:repeating-linear-gradient(90deg,rgba(120,92,54,.16) 0 1px,transparent 1px 4px),linear-gradient(180deg,#fbf3df,#ecdcba);box-shadow:0 24px 50px -18px rgba(0,0,0,.7)}
.xr-cover{position:absolute;inset:0;border-radius:7px 15px 15px 7px;overflow:hidden;transform-origin:left center;background-color:var(--cover-color,#e3cfa3);color:var(--cover-ink,#48331c);box-shadow:inset 14px 0 26px -18px rgba(40,24,8,.65),0 30px 60px -20px rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;text-align:center;padding:8% 9%}
.xr-cover img.xr-cover-photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.xr-cover-scrim{position:absolute;inset:0;background:radial-gradient(ellipse 82% 64% at 50% 47%,rgba(30,19,8,.46),rgba(30,19,8,.1) 70%,transparent 100%),linear-gradient(180deg,rgba(30,20,10,.2),rgba(30,20,10,.48))}
.xr-cover.has-image .xr-kicker{color:#f7ecd9;opacity:.88}
.xr-cover.has-image .xr-rule{background:#f2e2c6;opacity:.62}
.xr-frame{position:absolute;inset:17px;border:2px solid currentColor;opacity:.42;border-radius:9px;pointer-events:none}
.xr-cover[data-theme="vintage"] .xr-frame{border-style:dashed}
.xr-cover-inner{position:relative;z-index:2;max-width:92%}
.xr-kicker{font-family:"Nunito",sans-serif;font-size:clamp(9px,1.05vw,12px);font-weight:900;letter-spacing:.38em;text-transform:uppercase;opacity:.7;margin-bottom:clamp(10px,1.6vh,18px);padding-left:.38em}
.xr-cover-title{font-family:Georgia,"Times New Roman",serif;font-size:clamp(24px,3.1vw,42px);font-weight:700;line-height:1.08;margin:0 0 clamp(10px,1.6vh,18px);word-break:break-word;text-wrap:balance}
.xr-cover.has-image .xr-cover-title{color:#fff8ec;text-shadow:0 3px 20px rgba(20,12,4,.7)}
.xr-rule{width:84px;height:3px;border-radius:3px;background:currentColor;opacity:.5;margin:0 auto clamp(10px,1.6vh,16px)}
.xr-cover-sub{font-family:"Nunito",sans-serif;font-size:clamp(11px,1.15vw,14.5px);font-weight:700;line-height:1.55;opacity:.8;max-width:420px;margin:0 auto;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.xr-cover.has-image .xr-cover-sub{color:#fdf3e4;opacity:.94}
.xr-cover-spine{position:absolute;left:0;top:0;bottom:0;width:20px;border-radius:7px 0 0 7px;background:linear-gradient(90deg,rgba(35,20,6,.55),rgba(255,255,255,.12) 55%,rgba(35,20,6,.28));z-index:3;pointer-events:none}
.xr-closed-book.is-opening .xr-cover{animation:xrCoverOpen 1.05s cubic-bezier(.45,.02,.24,1) forwards}
@keyframes xrCoverOpen{0%{transform:rotateY(0)}100%{transform:rotateY(-168deg)}}
.xr-cover-actions{display:flex;gap:12px;flex-wrap:wrap;justify-content:center}
.xr-btn{display:inline-flex;align-items:center;gap:8px;border-radius:999px;padding:13px 28px;font:inherit;font-size:15px;font-weight:900;cursor:pointer;border:1.5px solid transparent;transition:transform .16s ease,box-shadow .16s ease}
.xr-btn-primary{color:#fff6ee;background:linear-gradient(180deg,#d27c54,#bf603a);box-shadow:0 12px 26px -12px rgba(191,96,58,.9)}
.xr-btn-primary:hover{transform:translateY(-2px)}
.xr-hint{margin:-12px 0 0;font-size:12.5px;font-weight:700;color:rgba(246,236,221,.55)}
.xr-hint kbd{font-family:inherit;background:rgba(255,250,241,.12);border:1px solid rgba(255,250,241,.25);border-radius:6px;padding:1px 7px}
.xr-back-note{font-family:Georgia,serif;font-style:italic;font-size:17px;color:rgba(246,236,221,.72);margin:-10px 0 0;text-align:center}
.xr-book-stage{width:100%;height:100%;display:flex;align-items:center;justify-content:center;gap:14px;animation:xrFade .55s ease both}
.xr-viewport{position:relative;flex:1 1 0%;align-self:stretch;display:flex;align-items:center;justify-content:center;min-width:0;min-height:0}
.xr-scale{position:relative;flex:none}
.xr-design{position:absolute;top:0;left:0;transform-origin:top left}
.xr-book{position:absolute;inset:0;display:flex;align-items:stretch;padding:18px 22px;border-radius:12px;background:linear-gradient(90deg,rgba(30,18,6,.35),transparent 4%,transparent 96%,rgba(30,18,6,.35)),linear-gradient(180deg,#e7d3ab,#d3b783);box-shadow:0 4px 10px rgba(0,0,0,.35),0 46px 90px -28px rgba(0,0,0,.85)}
.xr-spread{position:relative;display:flex;width:100%}
.xr-slot{position:relative;width:960px;height:640px;flex:none}
.xr-slot .paper{box-shadow:0 10px 34px -12px rgba(40,24,8,.55),0 2px 6px rgba(40,24,8,.25)}
.xr-slot.xr-left .paper{border-radius:var(--t-radius,7px) 3px 3px var(--t-radius,7px)}
.xr-slot.xr-right .paper{border-radius:3px var(--t-radius,7px) var(--t-radius,7px) 3px}
.xr-slot.xr-left::after,.xr-slot.xr-right::after{content:"";position:absolute;top:0;bottom:0;width:46px;pointer-events:none;z-index:6}
.xr-slot.xr-left::after{right:0;background:linear-gradient(90deg,transparent,rgba(58,36,14,.16) 82%,rgba(40,24,8,.3))}
.xr-slot.xr-right::after{left:0;background:linear-gradient(270deg,transparent,rgba(58,36,14,.16) 82%,rgba(40,24,8,.3))}
.xr-spine{position:relative;width:26px;flex:none;align-self:stretch;z-index:5}
.xr-spine::before{content:"";position:absolute;top:-4px;bottom:-4px;left:50%;width:12px;transform:translateX(-50%);background:linear-gradient(90deg,rgba(35,20,6,.42),rgba(255,244,220,.16) 48%,rgba(35,20,6,.42));border-radius:6px}
.xr-spine::after{content:"";position:absolute;top:0;bottom:0;left:50%;width:2px;transform:translateX(-50%);background:rgba(35,20,6,.35)}
.xr-endpaper{display:grid;place-items:center;background-image:radial-gradient(ellipse at 50% 0%,rgba(255,255,255,.35),transparent 60%),linear-gradient(160deg,rgba(255,250,235,.5),rgba(190,158,108,.18))}
.xr-endpaper .xr-end-mark{font-size:52px;color:var(--t-faint,rgba(72,51,28,.35));opacity:.55}
.xr-app[data-mode="single"] .xr-spine,.xr-app[data-mode="single"] .xr-left{display:none}
.xr-app[data-mode="single"] .xr-book{padding:14px}
.xr-app[data-mode="single"] .xr-slot.xr-right .paper{border-radius:var(--t-radius,7px)}
.xr-app[data-mode="single"] .xr-slot.xr-right::after{display:none}
.xr-turn{position:absolute;inset:0;pointer-events:none;z-index:30}
.xr-leaf{position:absolute;width:960px;height:640px;transform-style:preserve-3d;will-change:transform;z-index:30}
.xr-leaf.xr-next{transform-origin:left center;animation:xrLeafNext .62s cubic-bezier(.42,.02,.22,1) forwards}
.xr-leaf.xr-prev{transform-origin:right center;animation:xrLeafPrev .62s cubic-bezier(.42,.02,.22,1) forwards}
.xr-app[data-mode="spread"] .xr-leaf.xr-next{transform-origin:-13px 50%}
.xr-app[data-mode="spread"] .xr-leaf.xr-prev{transform-origin:calc(100% + 13px) 50%}
@keyframes xrLeafNext{from{transform:rotateY(0)}to{transform:rotateY(-180deg)}}
@keyframes xrLeafPrev{from{transform:rotateY(0)}to{transform:rotateY(180deg)}}
.xr-face{position:absolute;inset:0;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;background:var(--t-paper,#f1e0b6)}
.xr-face.xr-back{transform:rotateY(180deg)}
.xr-face .paper{box-shadow:none}
.xr-shade{position:absolute;inset:0;pointer-events:none;opacity:0}
.xr-next .xr-shade-front{background:linear-gradient(90deg,rgba(30,18,6,.34),rgba(30,18,6,.05) 42%,transparent 70%);animation:xrShade .62s ease-in-out forwards}
.xr-next .xr-shade-back{background:linear-gradient(270deg,rgba(30,18,6,.3),rgba(30,18,6,.04) 45%,transparent 72%);animation:xrShadeB .62s ease-in-out forwards}
.xr-prev .xr-shade-front{background:linear-gradient(270deg,rgba(30,18,6,.34),rgba(30,18,6,.05) 42%,transparent 70%);animation:xrShade .62s ease-in-out forwards}
.xr-prev .xr-shade-back{background:linear-gradient(90deg,rgba(30,18,6,.3),rgba(30,18,6,.04) 45%,transparent 72%);animation:xrShadeB .62s ease-in-out forwards}
@keyframes xrShade{0%{opacity:0}45%{opacity:1}100%{opacity:.12}}
@keyframes xrShadeB{0%{opacity:.12}55%{opacity:1}100%{opacity:0}}
.xr-edge{flex:none;width:50px;height:50px;border-radius:50%;border:1px solid rgba(255,244,224,.28);background:rgba(255,250,241,.1);color:#f8eedd;font-size:30px;display:grid;place-items:center;cursor:pointer;z-index:20;transition:background .16s ease,transform .16s ease}
.xr-edge svg{width:26px;height:26px}
.xr-edge:hover:not(:disabled){background:rgba(255,250,241,.24);transform:scale(1.08)}
.xr-edge:disabled{opacity:.28;cursor:default}
.xr-nav{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:40;display:flex;align-items:center;gap:6px;padding:8px 10px;background:rgba(255,250,241,.96);border:1px solid rgba(233,220,198,.9);border-radius:999px;box-shadow:0 22px 50px -18px rgba(0,0,0,.75);max-width:calc(100vw - 28px)}
.xr-nav button{width:42px;height:42px;border-radius:50%;border:none;background:transparent;color:#7a5f3e;display:grid;place-items:center;cursor:pointer;flex:none;transition:background .15s ease,transform .15s ease}
.xr-nav button svg{width:19px;height:19px}
.xr-nav button:hover:not(:disabled){background:#f4e6cf;color:#9c5a26}
.xr-nav button:disabled{opacity:.3;cursor:default}
.xr-nav button.xr-step{width:48px;height:48px;background:linear-gradient(180deg,#d27c54,#bf603a);color:#fff6ee}
.xr-ind{min-width:120px;text-align:center;font-size:13px;font-weight:900;color:#4a3826;padding:0 8px;white-space:nowrap;font-variant-numeric:tabular-nums}
.xr-ind small{display:block;font-size:10.5px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#b09772}
@media (max-width:1180px){.xr-stage{padding:14px 28px 92px}.xr-edge{display:none}}
@media (max-width:760px){
.xr-top{padding:10px 10px 0}.xr-top-inner{gap:9px;padding:8px 9px 8px 12px;border-radius:15px}
.xr-brand .xr-brand-text{display:none}.xr-top-sep{display:none}.xr-title{font-size:15px}
.xr-stage{padding:10px 10px 88px}.xr-closed-book{width:min(86vw,420px)}.xr-cover-stage,.xr-back-stage{gap:22px}
.xr-nav{bottom:12px;gap:2px;padding:7px 8px}.xr-nav button{width:38px;height:38px}.xr-nav button.xr-step{width:44px;height:44px}
.xr-ind{min-width:96px;font-size:12px}.xr-hint{display:none}
}
@media (prefers-reduced-motion:reduce){.xr-closed-book,.xr-cover-stage,.xr-back-stage,.xr-book-stage{animation:none!important}.xr-leaf{animation:none!important}.xr-shade{display:none}}
`;

  /* The embedded reader controller. Keep ES5 + string concat only. */
  var readerJs = String.raw`
(function(){
  'use strict';
  var BOOK = window.__MEMENTO_BOOK__ || { title:'Memory Book', pages:[] };
  var PAGES = BOOK.pages || [];
  var N = PAGES.length;
  var STR = (BOOK && BOOK.strings) || {};
  function tr(k, d){ return STR[k] != null ? STR[k] : d; }
  function fmt(s, v){
    return String(s).replace(/\{(\w+)\}/g, function(m, k){ return (v && v[k] != null) ? v[k] : ''; });
  }
  var PW=960, PH=640, PAD_X=22, PAD_Y=18, SPINE=26;
  var SW=PW*2+SPINE+PAD_X*2, SH=PH+PAD_Y*2, MP=14, MW=PW+MP*2, MH=PH+MP*2, TURN=620;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id){ return document.getElementById(id); }
  var app=$('xrApp'), coverStage=$('xrCoverStage'), bookStage=$('xrBookStage'), backStage=$('xrBackStage');
  var closedBook=$('xrClosedBook'), coverEl=$('xrCover'), backCoverEl=$('xrBackCover');
  var viewport=$('xrViewport'), scaleEl=$('xrScale'), designEl=$('xrDesign');
  var leftSlot=$('xrLeft'), rightSlot=$('xrRight'), turnLayer=$('xrTurn');
  var ind=$('xrInd');
  var state={ phase:'cover', mode: window.matchMedia('(min-width:1100px) and (min-height:600px)').matches ? 'spread':'single', index:0, page:0, turning:false };

  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function gc(n){ return Math.floor(n/2)+1; }
  function slotIndex(side){
    if(state.mode==='single') return side==='right' ? state.index : null;
    var g=state.index;
    if(g===0) return side==='right' ? 0 : null;
    var left=2*g-1;
    if(side==='left') return left<N ? left : null;
    var right=2*g;
    return right<N ? right : null;
  }
  function primaryPage(){ var r=slotIndex('right'); if(r!=null) return r; var l=slotIndex('left'); return l==null?0:l; }
  function endpaper(side){
    return '<div class="paper xr-endpaper" data-theme="'+esc(BOOK.theme)+'"><div class="xr-end-mark">'+(side==='left'?'✦':'❀')+'</div></div>';
  }
  function renderSlot(el, idx){
    if(idx==null){ el.innerHTML=endpaper(el===leftSlot?'left':'right'); return; }
    el.innerHTML = PAGES[idx] && PAGES[idx].html ? PAGES[idx].html : '';
  }
  function renderBook(){
    turnLayer.innerHTML='';
    renderSlot(leftSlot, slotIndex('left'));
    renderSlot(rightSlot, slotIndex('right'));
    state.page=primaryPage();
  }
  function applyScale(){
    var spread=state.mode==='spread';
    var dw=spread?SW:MW, dh=spread?SH:MH;
    var vw=viewport.clientWidth||1, vh=viewport.clientHeight||1;
    var s=Math.min(vw/dw, vh/dh);
    s=Math.max(.18, Math.min(s,1.4));
    scaleEl.style.width=(dw*s)+'px';
    scaleEl.style.height=(dh*s)+'px';
    designEl.style.width=dw+'px';
    designEl.style.height=dh+'px';
    designEl.style.transform='scale('+s+')';
  }
  function setMode(m){ state.mode=m; app.setAttribute('data-mode',m); applyScale(); updateChrome(); }
  function setPhase(p){
    state.phase=p; app.setAttribute('data-phase',p);
    coverStage.hidden = !(p==='cover'||p==='opening');
    bookStage.hidden = p!=='reading';
    backStage.hidden = p!=='back';
    updateChrome();
  }
  function updateChrome(){
    var txt=tr('cover','Cover'), sub=tr('frontCover','Front cover');
    var atStart=false, atEnd=false, reading=state.phase==='reading';
    if(reading){
      if(state.mode==='single'){
        atStart=state.index<=0; atEnd=state.index>=N-1;
        txt=fmt(tr('pageN','Page {n}'),{n:state.index+1}); sub=fmt(tr('ofN','of {n}'),{n:N});
      } else {
        var li=slotIndex('left'), ri=slotIndex('right');
        var nums=[li,ri].filter(function(x){return x!=null;}).map(function(x){return x+1;});
        atStart=state.index<=0; atEnd=state.index>=gc(N)-1;
        txt=nums.length===1
          ? fmt(tr('pageN','Page {n}'),{n:nums[0]})
          : fmt(tr('pagesRange','Pages {a}–{b}'),{a:nums[0],b:nums[nums.length-1]});
        sub=fmt(tr('ofN','of {n}'),{n:N});
      }
    } else if(state.phase==='back'){ txt=tr('backCover','Back cover'); sub=tr('theEnd','The end'); }
    ind.innerHTML = esc(txt)+'<small>'+esc(sub)+'</small>';
    var onCover=state.phase==='cover'||state.phase==='opening';
    $('xrFirst').disabled = state.turning || onCover;
    $('xrPrev').disabled = state.turning || onCover;
    $('xrEdgePrev').disabled = state.turning || onCover;
    $('xrLast').disabled = state.turning || state.phase==='back' || (reading&&atEnd);
    $('xrNext').disabled = state.turning || state.phase==='back';
    $('xrEdgeNext').disabled = state.turning || state.phase==='back';
  }
  function populateCover(el, kind){
    var cover=BOOK.cover||{};
    var color=cover.color||'#e3cfa3';
    var ink=BOOK.theme==='minimal' ? '#1f2937' : (BOOK.theme==='pastel' ? '#8a4b6d' : '#48331c');
    el.style.setProperty('--cover-color', color);
    el.style.setProperty('--cover-ink', ink);
    el.setAttribute('data-theme', BOOK.theme||'vintage');
    var html='<span class="xr-frame"></span><div class="xr-cover-inner">';
    html+='<div class="xr-kicker">'+(kind==='back'?tr('backKicker','The End'):tr('coverKicker','A Memory Book'))+'</div>';
    if(kind==='back'){
      html+='<h2 class="xr-cover-title" style="font-size:clamp(22px,2.6vw,36px)">'+esc(BOOK.title||tr('backTitleFallback','Thank you for the memories'))+'</h2>';
      html+='<div class="xr-rule"></div><p class="xr-cover-sub">'+esc(BOOK.backSub||tr('backSubFallback','Created with Memento'))+'</p>';
    } else {
      html+='<h2 class="xr-cover-title">'+esc(BOOK.title||tr('untitled','Untitled album'))+'</h2>';
      html+='<div class="xr-rule"></div><p class="xr-cover-sub">'+esc(BOOK.subtitle||tr('coverSubFallback','Collected memories, kept with love.'))+'</p>';
    }
    html+='</div><span class="xr-cover-spine"></span>';
    if(kind==='front' && cover.image){
      html='<img class="xr-cover-photo" alt=""/><div class="xr-cover-scrim"></div>'+html;
      el.classList.add('has-image');
    }
    el.innerHTML=html;
    if(kind==='front' && cover.image){ el.querySelector('img.xr-cover-photo').src=cover.image; }
  }
  function openBook(){
    if(state.phase!=='cover') return;
    if(reduce){ state.index=0; setPhase('reading'); renderBook(); applyScale(); return; }
    setPhase('opening');
    closedBook.classList.add('is-opening');
    setTimeout(function(){
      closedBook.classList.remove('is-opening');
      state.index=0; setPhase('reading'); renderBook(); applyScale();
    }, 980);
  }
  function goBack(){ state.turning=false; turnLayer.innerHTML=''; setPhase('back'); }
  function goCover(){ state.turning=false; turnLayer.innerHTML=''; setPhase('cover'); }
  function enterAt(p){
    p=Math.max(0, Math.min(p, N-1));
    state.index = state.mode==='single' ? p : (p===0?0:Math.ceil(p/2));
    if(state.phase!=='reading') setPhase('reading');
    renderBook(); applyScale(); updateChrome();
  }
  function firstPage(){ if(state.phase==='cover'||state.phase==='opening'){ openBook(); return; } enterAt(0); }
  function lastPage(){ if(N) enterAt(N-1); }
  function capture(slot){ var p=slot.querySelector('.paper'); return p ? p.cloneNode(true) : null; }
  function buildLeaf(dir, frontNode, backNode){
    var leaf=document.createElement('div');
    leaf.className='xr-leaf '+(dir>0?'xr-next':'xr-prev');
    var f=document.createElement('div'); f.className='xr-face xr-front';
    if(frontNode) f.appendChild(frontNode);
    var fs=document.createElement('span'); fs.className='xr-shade xr-shade-front'; f.appendChild(fs);
    var b=document.createElement('div'); b.className='xr-face xr-back';
    if(backNode) b.appendChild(backNode);
    var bs=document.createElement('span'); bs.className='xr-shade xr-shade-back'; b.appendChild(bs);
    leaf.appendChild(f); leaf.appendChild(b);
    if(state.mode==='spread'){
      if(dir>0){ leaf.style.left=(PAD_X+PW+SPINE)+'px'; leaf.style.top=PAD_Y+'px'; }
      else { leaf.style.left=PAD_X+'px'; leaf.style.top=PAD_Y+'px'; }
    } else { leaf.style.left=MP+'px'; leaf.style.top=MP+'px'; }
    return leaf;
  }
  function turn(dir){
    if(state.turning) return;
    if(state.phase==='cover'||state.phase==='opening'){ if(dir>0) openBook(); return; }
    if(state.phase==='back'){ if(dir<0) enterAt(N-1); return; }
    if(state.phase!=='reading') return;
    var target;
    if(state.mode==='single'){
      target=state.index+dir;
      if(target>=N){ goBack(); return; }
      if(target<0){ goCover(); return; }
    } else {
      target=state.index+dir;
      if(target>=gc(N)){ goBack(); return; }
      if(target<0){ goCover(); return; }
    }
    if(reduce){ state.index=target; renderBook(); updateChrome(); return; }
    var frontNode, backNode;
    if(state.mode==='spread'){
      if(dir>0){
        frontNode=capture(rightSlot);
        var tl=2*target-1;
        backNode = (tl>=0&&tl<N) ? pageNode(tl) : null;
      } else {
        frontNode=capture(leftSlot);
        var tr = target===0 ? 0 : 2*target;
        backNode = tr<N ? pageNode(tr) : null;
      }
    } else {
      frontNode=capture(rightSlot);
      backNode=pageNode(target);
    }
    state.turning=true; state.index=target; renderBook(); updateChrome();
    var leaf=buildLeaf(dir, frontNode, backNode);
    turnLayer.appendChild(leaf);
    var done=false;
    function finish(){ if(done) return; done=true; state.turning=false; if(leaf.parentNode) leaf.parentNode.removeChild(leaf); updateChrome(); }
    leaf.addEventListener('animationend', finish, {once:true});
    setTimeout(finish, TURN+180);
  }
  function pageNode(i){ var d=document.createElement('div'); d.innerHTML=PAGES[i].html; return d.firstElementChild; }
  function toggleFs(){
    try{
      if(!document.fullscreenElement){
        var p=document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
        if(p && p.catch) p.catch(function(){});
      }
      else { var q=document.exitFullscreen && document.exitFullscreen(); if(q && q.catch) q.catch(function(){}); }
    }catch(e){}
  }
  function wire(){
    $('xrOpen').addEventListener('click', openBook);
    $('xrAgain').addEventListener('click', function(){ state.index=0; setPhase('reading'); renderBook(); applyScale(); });
    $('xrFirst').addEventListener('click', firstPage);
    $('xrLast').addEventListener('click', lastPage);
    $('xrPrev').addEventListener('click', function(){ turn(-1); });
    $('xrNext').addEventListener('click', function(){ turn(1); });
    $('xrEdgePrev').addEventListener('click', function(){ turn(-1); });
    $('xrEdgeNext').addEventListener('click', function(){ turn(1); });
    $('xrFs').addEventListener('click', toggleFs);
    document.addEventListener('fullscreenchange', function(){ setTimeout(applyScale, 60); });
    document.addEventListener('keydown', function(e){
      var tag=(e.target&&e.target.tagName)||'';
      if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT') return;
      if(e.metaKey||e.ctrlKey||e.altKey) return;
      if(e.key==='ArrowRight'||e.key==='ArrowDown'||e.key==='PageDown'){ e.preventDefault(); turn(1); }
      else if(e.key==='ArrowLeft'||e.key==='ArrowUp'||e.key==='PageUp'){ e.preventDefault(); turn(-1); }
      else if(e.key==='Home'){ e.preventDefault(); firstPage(); }
      else if(e.key==='End'){ e.preventDefault(); lastPage(); }
      else if(e.key===' ' && tag!=='BUTTON'){ e.preventDefault(); turn(1); }
      else if((e.key==='f'||e.key==='F') && tag!=='BUTTON'){ toggleFs(); }
    });
    var tx=0,ty=0,tt=0,touching=false;
    bookStage.addEventListener('touchstart', function(e){
      if(e.touches.length!==1) return;
      if(e.target.closest('.xr-edge')) return;
      touching=true; tx=e.touches[0].clientX; ty=e.touches[0].clientY; tt=Date.now();
    }, {passive:true});
    bookStage.addEventListener('touchend', function(e){
      if(!touching) return; touching=false;
      var t=e.changedTouches[0], dx=t.clientX-tx, dy=t.clientY-ty, dt=Date.now()-tt;
      if(Math.abs(dx)<44 || Math.abs(dx)<=Math.abs(dy)*1.15 || dt>900) return;
      if(dx<0) turn(1); else turn(-1);
    }, {passive:true});
    var cx=0;
    coverStage.addEventListener('touchstart', function(e){ cx=e.touches[0].clientX; }, {passive:true});
    coverStage.addEventListener('touchend', function(e){ if(e.changedTouches[0].clientX-cx < -50) openBook(); }, {passive:true});
    var raf=0;
    window.addEventListener('resize', function(){
      if(raf) cancelAnimationFrame(raf);
      raf=requestAnimationFrame(function(){
        var want=window.matchMedia('(min-width:1100px) and (min-height:600px)').matches?'spread':'single';
        if(want!==state.mode){
          if(state.phase==='reading'){ var keep=state.page; state.mode=want; app.setAttribute('data-mode',want); enterAt(keep); }
          else setMode(want);
        } else applyScale();
      });
    });
    if(window.ResizeObserver){ new ResizeObserver(function(){ applyScale(); }).observe(viewport); }
  }
  populateCover(coverEl, 'front');
  populateCover(backCoverEl, 'back');
  document.title = (BOOK.title||tr('docFallback','Memory Book'))+' · Memento';
  var titleEl=$('xrTitle'); if(titleEl) titleEl.textContent=BOOK.title||tr('docFallback','Memory Book');
  wire();
  setMode(state.mode);
  setTimeout(applyScale, 60);
  window.__xrBook = { next:function(){turn(1);}, prev:function(){turn(-1);}, first:firstPage, last:lastPage, open:openBook, goBack:goBack, goCover:goCover, goTo:enterAt, state:function(){ return { phase:state.phase, mode:state.mode, index:state.index, page:state.page+1, pageCount:N, turning:state.turning }; } };
})();
`;

  window.MementoExportTemplate = {
    readerCss: readerCss,
    readerJs: readerJs
  };
})();
