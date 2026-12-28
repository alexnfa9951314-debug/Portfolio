const fsIcon='<svg viewBox="0 0 18 18"><path d="M10 3h5v5h-2V5h-3V3zM3 3h5v2H5v3H3V3zm10 10v-3h2v5h-5v-2h3zM5 10v3h3v2H3v-5h2z"/></svg>';
const volOnIcon='<svg viewBox="0 0 18 18"><path d="M15.6 3.3c-.4-.4-1-.4-1.4 0-.4.4-.4 1 0 1.4C15.4 5.9 16 7.4 16 9s-.6 3.1-1.8 4.3c-.4.4-.4 1 0 1.4.2.2.5.3.7.3.3 0 .5-.1.7-.3C17.1 13.2 18 11.2 18 9s-.9-4.2-2.4-5.7z"/><path d="M11.282 5.282a.909.909 0 000 1.316c.735.735.995 1.458.995 2.402 0 .936-.425 1.917-.995 2.487a.909.909 0 000 1.316c.145.145.636.262 1.018.156a.725.725 0 00.298-.156C13.773 11.733 14.13 10.16 14.13 9c0-.17-.002-.34-.011-.51-.053-.992-.319-2.005-1.522-3.208a.909.909 0 00-1.316 0zm-7.496.726H.714C.286 6.008 0 6.31 0 6.76v4.512c0 .452.286.752.714.752h3.072l4.071 3.858c.5.3 1.143 0 1.143-.602V2.752c0-.601-.643-.977-1.143-.601L3.786 6.008z"/></svg>';
const volOffIcon='<svg viewBox="0 0 18 18"><path d="M12.4 12.5l2.1-2.1 2.1 2.1 1.4-1.4L15.9 9 18 6.9l-1.4-1.4-2.1 2.1-2.1-2.1L11 6.9 13.1 9 11 11.1zM3.786 6.008H.714C.286 6.008 0 6.31 0 6.76v4.512c0 .452.286.752.714.752h3.072l4.071 3.858c.5.3 1.143 0 1.143-.602V2.752c0-.601-.643-.977-1.143-.601L3.786 6.008z"/></svg>';

document.querySelectorAll('.ba-card, .ba-single').forEach(card=>{
  const btn=document.createElement('button');
  btn.type='button';
  btn.className='fs-card-btn';
  btn.innerHTML=fsIcon;
  card.appendChild(btn);

  btn.addEventListener('click',e=>{
    e.stopPropagation();
    if(document.fullscreenElement===card){
      document.exitFullscreen().catch(()=>{});
    }else if(card.requestFullscreen){
      card.requestFullscreen().catch(()=>{});
    }else if(card.webkitRequestFullscreen){
      card.webkitRequestFullscreen();
    }
  });
});

let sfxVolBox=null,sfxMuteBtn=null,sfxSlider=null,sfxPct=null,sfxVideo=null;
const sfxCard=document.querySelector('[data-sfx-card]');
if(sfxCard){
  sfxVideo=sfxCard.querySelector('video');
  sfxVolBox=document.createElement('div');
  sfxVolBox.className='sfx-vol-box';
  sfxVolBox.innerHTML=`<button type="button" class="sfx-mute-btn">${volOnIcon}</button><input type="range" class="sfx-vol-slider" min="0" max="1" step="0.01" value="1"><span class="sfx-vol-pct">100%</span>`;
  sfxCard.appendChild(sfxVolBox);
  sfxMuteBtn=sfxVolBox.querySelector('.sfx-mute-btn');
  sfxSlider=sfxVolBox.querySelector('.sfx-vol-slider');
  sfxPct=sfxVolBox.querySelector('.sfx-vol-pct');

  const updateSfxUI=()=>{
    if(!sfxVideo)return;
    const val=sfxVideo.muted?0:sfxVideo.volume;
    sfxSlider.value=val;
    sfxPct.textContent=Math.round(val*100)+'%';
    sfxMuteBtn.innerHTML=val===0?volOffIcon:volOnIcon;
  };

  sfxVolBox.addEventListener('click',e=>e.stopPropagation());
  sfxVolBox.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});

  sfxMuteBtn.addEventListener('click',()=>{
    if(!sfxVideo)return;
    sfxVideo.muted=!sfxVideo.muted;
    if(!sfxVideo.muted&&sfxVideo.volume===0)sfxVideo.volume=1;
    updateSfxUI();
  });

  sfxSlider.addEventListener('input',()=>{
    if(!sfxVideo)return;
    const val=parseFloat(sfxSlider.value);
    sfxVideo.volume=val;
    sfxVideo.muted=val===0;
    updateSfxUI();
  });

  document.addEventListener('keydown',e=>{
    if(document.fullscreenElement===sfxCard&&e.code==='KeyM'){
      e.preventDefault();
      e.stopImmediatePropagation();
      sfxMuteBtn.click();
    }
  },true);

  sfxCard._updateVol=updateSfxUI;
}

document.addEventListener('fullscreenchange',()=>{
  const fsEl=document.fullscreenElement;
  const mainVid=document.getElementById('player');
  if(fsEl&&(fsEl.classList.contains('ba-card')||fsEl.classList.contains('ba-single'))){
    if(mainVid&&!mainVid.paused)mainVid.pause();
  }
  if(sfxVideo){
    if(fsEl===sfxCard){
      sfxVideo.muted=false;
      if(sfxVideo.volume===0)sfxVideo.volume=1;
      if(sfxCard._updateVol)sfxCard._updateVol();
    }else{
      sfxVideo.muted=true;
    }
  }
});

document.querySelectorAll('[data-ba]').forEach(card=>{
  const bWrap=card.querySelector('.ba-before-wrap'),div=card.querySelector('.ba-divider'),tB=card.querySelector('.ba-tag.before'),tA=card.querySelector('.ba-tag.after'),vB=card.querySelector('.ba-before'),vA=card.querySelector('.ba-after');
  let drag=false;
  const setPos=x=>{
    const r=card.getBoundingClientRect(),p=Math.max(0,Math.min(100,((x-r.left)/r.width)*100));
    bWrap.style.clipPath=`inset(0 ${100-p}% 0 0)`;div.style.left=p+'%';
    if(tB)tB.style.opacity=p<14?'0':'1';if(tA)tA.style.opacity=p>86?'0':'1';
  };
  card.addEventListener('mousedown',e=>{if(e.target.closest('.fs-card-btn'))return;drag=true;setPos(e.clientX)});
  window.addEventListener('mousemove',e=>{if(drag)setPos(e.clientX)});
  window.addEventListener('mouseup',()=>{drag=false});
  card.addEventListener('touchstart',e=>{if(e.target.closest('.fs-card-btn'))return;drag=true;setPos(e.touches[0].clientX)},{passive:true});
  card.addEventListener('touchmove',e=>{if(drag)setPos(e.touches[0].clientX)},{passive:true});
  card.addEventListener('touchend',()=>{drag=false});
  if(vB&&vA){
    vB.play().catch(()=>{});vA.play().catch(()=>{});
    setInterval(()=>{if(!vA.paused&&Math.abs(vB.currentTime-vA.currentTime)>0.04)vB.currentTime=vA.currentTime},250);
  }
});
