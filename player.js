const isTouch='ontouchstart' in window||navigator.maxTouchPoints>0;
if(isTouch)document.body.classList.add('is-touch');
window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')document.body.classList.add('has-mouse')},{once:true});
const cdnBase='https://'+'cdn.plyr.io/3.7.8/';
const l=document.createElement('link');l.rel='stylesheet';l.href=cdnBase+'plyr.css';document.head.appendChild(l);
const s=document.createElement('script');s.src=cdnBase+'plyr.js';
s.onload=function(){
const v=document.getElementById('player'),sL=document.getElementById('seekLeft'),sR=document.getElementById('seekRight'),vF=document.getElementById('volumeFeedback');
v.muted=false;
v.volume=1;
const p=new Plyr(v,{
  controls:['play-large','rewind','play','fast-forward','progress','current-time','duration','mute','volume','settings','fullscreen'],
  seekTime:5,
  clickToPlay:true,
  resetOnEnd:false,
  hideControls:true,
  storage:{enabled:false},
  muted:false,
  volume:1,
  keyboard:{focused:false,global:false},
  tooltips:{controls:false,seek:true}
});
v.loop=true;
const flash=(el,ms=450)=>{el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),ms)};
const rew=()=>{p.rewind(5);flash(sL)};const fwd=()=>{p.forward(5);flash(sR)};
let syncVolUI=()=>{};
document.addEventListener('keydown',e=>{
if(['INPUT','TEXTAREA'].includes(document.activeElement.tagName))return;
if(e.code==='ArrowLeft'){e.preventDefault();rew()}
else if(e.code==='ArrowRight'){e.preventDefault();fwd()}
else if(e.code==='Space'){e.preventDefault();if(document.activeElement?.tagName==='BUTTON')document.activeElement.blur();p.togglePlay()}
else if(e.code==='KeyF'){e.preventDefault();p.fullscreen.toggle()}
else if(e.code==='KeyM'){e.preventDefault();p.muted=!p.muted;syncVolUI(true)}
});
p.on('ready',()=>{
p.muted=false;
p.volume=1;
const c=p.elements.container,w=p.elements.wrapper,ctrl=p.elements.controls,q=sel=>c.querySelector(sel);
c.appendChild(sL);c.appendChild(sR);
const rB=q('[data-plyr="rewind"]'),fB=q('[data-plyr="fast-forward"]'),pB=q('.plyr__controls [data-plyr="play"]'),mB=q('[data-plyr="mute"]'),fsB=q('[data-plyr="fullscreen"]'),vW=q('.plyr__volume'),vI=q('[data-plyr="volume"]');
const mobPopup=document.createElement('div');mobPopup.className='mob-vol-popup';
mobPopup.innerHTML='<div class="mob-vol-track"><div class="mob-vol-fill"></div><div class="mob-vol-thumb"></div></div>';
const mobTrack=mobPopup.querySelector('.mob-vol-track'),mobFill=mobPopup.querySelector('.mob-vol-fill'),mobThumb=mobPopup.querySelector('.mob-vol-thumb');
if(vW){vW.appendChild(mobPopup);vW.appendChild(vF)}
syncVolUI=(showPct=true)=>{
const val=p.muted?0:p.volume,pct=Math.round(val*100);
mobFill.style.height=pct+'%';mobThumb.style.bottom=pct+'%';
if(showPct){vF.textContent=pct+'%';flash(vF,750)}
};
syncVolUI(false);
let vT=null;
const openVol=()=>{if(!vW)return;vW.classList.add('vol-open');clearTimeout(vT);vT=setTimeout(()=>vW.classList.remove('vol-open'),2200)};
const handleTouchVol=e=>{
e.preventDefault();e.stopPropagation();openVol();showCtrl();
const touch=e.touches[0]||e.changedTouches[0],rect=mobTrack.getBoundingClientRect();
let ratio=Math.max(0,Math.min(1,(rect.bottom-touch.clientY)/rect.height));
p.muted=ratio===0;p.volume=ratio;syncVolUI(true);
};
mobPopup.addEventListener('touchstart',handleTouchVol,{passive:false});
mobPopup.addEventListener('touchmove',handleTouchVol,{passive:false});
if(rB){rB.setAttribute('data-custom-tooltip','-5');rB.onclick=()=>flash(sL)}
if(fB){fB.setAttribute('data-custom-tooltip','+5');fB.onclick=()=>flash(sR)}
if(pB)pB.setAttribute('data-custom-tooltip','play/stop');
if(mB){mB.setAttribute('data-custom-tooltip','m');mB.onclick=()=>{openVol();setTimeout(()=>syncVolUI(true),10)}}
if(fsB)fsB.setAttribute('data-custom-tooltip','f');
if(vI)vI.addEventListener('input',()=>syncVolUI(true));
let hT=null,lTap=0,tT=null;
const isHid=()=>c.classList.contains('mobile-hide-controls')||c.classList.contains('plyr--hide-controls');
const showCtrl=()=>{c.classList.remove('mobile-hide-controls','plyr--hide-controls');clearTimeout(hT);hT=setTimeout(()=>{if(vW)vW.classList.remove('vol-open');c.classList.add('mobile-hide-controls','plyr--hide-controls')},2200)};
const hideCtrl=()=>{clearTimeout(hT);if(vW)vW.classList.remove('vol-open');c.classList.add('mobile-hide-controls','plyr--hide-controls')};
if(ctrl)ctrl.addEventListener('touchstart',showCtrl,{passive:true});
p.on('play',showCtrl);p.on('pause',showCtrl);
w.addEventListener('touchend',e=>{
if(e.target.closest('.plyr__controls')||e.target.closest('.plyr__control--overlaid'))return;
e.preventDefault();const now=Date.now(),r=w.getBoundingClientRect(),t=e.changedTouches[0],x=t.clientX-r.left,y=t.clientY-r.top;
if(now-lTap<260){clearTimeout(tT);x<r.width*.5?rew():fwd()}
else{tT=setTimeout(()=>{if(isHid())showCtrl();else{(x>=r.width*.28&&x<=r.width*.72&&y>=r.height*.25&&y<=r.height*.75)?p.togglePlay():hideCtrl()}},260)}
lTap=now;
});
});
};
document.body.appendChild(s);
