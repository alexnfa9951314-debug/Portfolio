(function(){
  const tabs=Array.from(document.querySelectorAll('.nav-tab'));
  const panels=Array.from(document.querySelectorAll('.tab-panel'));
  const indicator=document.getElementById('navIndicator');
  const track=document.getElementById('tabsTrack');
  const viewport=document.getElementById('tabsViewport');
  const prevBtn=document.getElementById('prevTabBtn');
  const nextBtn=document.getElementById('nextTabBtn');
  const contactsTitle=document.querySelector('main > .section-title');
  const contactsGrid=document.querySelector('main > .contacts-grid');
  let currentIdx=0;
  let scrollAnimId=null;

  function smoothScrollToTop(duration=800){
    if(scrollAnimId)cancelAnimationFrame(scrollAnimId);
    const startY=window.scrollY;
    if(startY<=0)return;
    const startTime=performance.now();
    function step(now){
      const elapsed=now-startTime;
      const t=Math.min(1,elapsed/duration);
      const ease=1-Math.pow(1-t,3);
      window.scrollTo(0,Math.round(startY*(1-ease)));
      if(t<1)scrollAnimId=requestAnimationFrame(step);
      else scrollAnimId=null;
    }
    scrollAnimId=requestAnimationFrame(step);
  }

  function setContactsShift(px,smooth){
    [contactsTitle,contactsGrid].forEach(el=>{
      if(!el)return;
      el.style.transition=smooth?'transform .34s cubic-bezier(.22,1,.36,1)':'none';
      el.style.transform=`translate3d(${px}px,0,0)`;
    });
  }

  function updateHeight(idx){
    if(!viewport||!panels[idx])return;
    viewport.style.height=panels[idx].offsetHeight+'px';
  }

  function updateIndicator(progress){
    if(!indicator||!tabs.length)return;
    const idx=Math.max(0,Math.min(tabs.length-1,progress));
    const i0=Math.floor(idx);
    const i1=Math.min(tabs.length-1,i0+1);
    const frac=idx-i0;
    const t0=tabs[i0],t1=tabs[i1];
    indicator.style.width=(t0.offsetWidth+(t1.offsetWidth-t0.offsetWidth)*frac)+'px';
    indicator.style.transform=`translateX(${t0.offsetLeft+(t1.offsetLeft-t0.offsetLeft)*frac}px)`;
  }

  function updateArrows(){
    if(prevBtn)prevBtn.classList.toggle('is-hidden',currentIdx===0);
    if(nextBtn)nextBtn.classList.toggle('is-hidden',currentIdx===tabs.length-1);
  }

  function goToTab(idx,smooth=true,scrollTopNow=true){
    idx=Math.max(0,Math.min(tabs.length-1,idx));
    const changed=idx!==currentIdx;
    currentIdx=idx;

    if(changed&&scrollTopNow&&window.scrollY>0){
      smoothScrollToTop(800);
    }

    tabs.forEach((t,i)=>t.classList.toggle('active',i===idx));
    panels.forEach((p,i)=>p.classList.toggle('active',i===idx));
    if(track){
      track.classList.toggle('is-dragging',!smooth);
      track.style.transform=`translate3d(-${idx*100}%,0,0)`;
    }
    setContactsShift(0,smooth);
    updateIndicator(idx);
    updateArrows();
    updateHeight(idx);

    const activePanel=panels[idx];
    const mainVid=document.getElementById('player');
    if(activePanel&&activePanel.id!=='tab-showreel'&&mainVid&&!mainVid.paused)mainVid.pause();
    if(activePanel){
      activePanel.querySelectorAll('.reel-card video').forEach(v=>{
        v.muted=true;
        v.play().catch(()=>{});
      });
    }
  }

  tabs.forEach((btn,i)=>btn.addEventListener('click',()=>{
    if(i===currentIdx){
      smoothScrollToTop(800);
    }else{
      goToTab(i,true,true);
    }
  }));
  if(prevBtn)prevBtn.addEventListener('click',()=>goToTab(currentIdx-1,true,true));
  if(nextBtn)nextBtn.addEventListener('click',()=>goToTab(currentIdx+1,true,true));

  window.addEventListener('resize',()=>{updateIndicator(currentIdx);updateHeight(currentIdx);});
  requestAnimationFrame(()=>goToTab(0,false,false));
  setTimeout(()=>updateHeight(currentIdx),300);

  let startX=0,startY=0,lastDx=0,isSwiping=false,lockAxis=null;

  document.addEventListener('touchstart',e=>{
    if(e.touches.length!==1)return;
    if(document.fullscreenElement||document.webkitFullscreenElement||e.target.closest('[data-ba]')||e.target.closest('.plyr__controls')||e.target.closest('.mob-vol-popup')){
      lockAxis='ignore';
      return;
    }
    lockAxis=null;
    isSwiping=false;
    lastDx=0;
    startX=e.touches[0].clientX;
    startY=e.touches[0].clientY;
  },{passive:true});

  document.addEventListener('touchmove',e=>{
    if(lockAxis==='ignore'||e.touches.length!==1)return;
    const dx=e.touches[0].clientX-startX;
    const dy=e.touches[0].clientY-startY;

    if(!lockAxis){
      if(Math.abs(dx)<8&&Math.abs(dy)<8)return;
      lockAxis=Math.abs(dx)>Math.abs(dy)*1.15?'x':'y';
    }
    if(lockAxis!=='x')return;

    isSwiping=true;
    lastDx=dx;
    const width=viewport?viewport.offsetWidth:window.innerWidth;
    let offsetPct=(dx/width)*100;

    if((currentIdx===0&&offsetPct>0)||(currentIdx===tabs.length-1&&offsetPct<0)){
      offsetPct*=0.28;
      setContactsShift(dx*0.28,false);
    }else{
      setContactsShift(0,false);
    }

    if(track){
      track.classList.add('is-dragging');
      track.style.transform=`translate3d(${-currentIdx*100+offsetPct}%,0,0)`;
    }
    updateIndicator(currentIdx-offsetPct/100);
  },{passive:true});

  document.addEventListener('touchend',()=>{
    if(!isSwiping)return;
    isSwiping=false;
    const width=viewport?viewport.offsetWidth:window.innerWidth;
    const threshold=width*0.22;
    let nextIdx=currentIdx;
    if(lastDx<-threshold&&currentIdx<tabs.length-1)nextIdx=currentIdx+1;
    else if(lastDx>threshold&&currentIdx>0)nextIdx=currentIdx-1;
    goToTab(nextIdx,true,true);
  },{passive:true});

  const emailCard=document.getElementById('emailCard');
  const emailBadge=document.getElementById('emailBadge');
  function copyTextFallback(text){
    const ta=document.createElement('textarea');
    ta.value=text;
    ta.style.position='fixed';
    ta.style.opacity='0';
    document.body.appendChild(ta);
    ta.select();
    try{document.execCommand('copy');}catch(e){}
    document.body.removeChild(ta);
  }
  if(emailCard&&emailBadge){
    emailCard.addEventListener('click',()=>{
      const email=emailCard.dataset.email;
      if(navigator.clipboard&&window.isSecureContext){
        navigator.clipboard.writeText(email).catch(()=>copyTextFallback(email));
      }else{
        copyTextFallback(email);
      }
      emailBadge.textContent='Copied ✓';
      setTimeout(()=>{emailBadge.textContent='Mail ↗';},1800);
    });
  }
})();
