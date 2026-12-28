(function(){
  // Создаём ПК-скроллер справа от контента
  const pcScroller=document.createElement('div');
  pcScroller.className='pc-scroller';
  pcScroller.innerHTML=`
    <button type="button" class="pc-scroll-btn" id="pcScrollTop" aria-label="Up"><svg viewBox="0 0 16 16"><path d="M8 4l6 7H2z"/></svg></button>
    <div class="pc-scroll-track" id="pcScrollTrack"><div class="pc-scroll-thumb" id="pcScrollThumb"></div></div>
    <button type="button" class="pc-scroll-btn" id="pcScrollBottom" aria-label="Down"><svg viewBox="0 0 16 16"><path d="M8 12L2 5h12z"/></svg></button>
  `;
  document.body.appendChild(pcScroller);

  // Создаём мобильные кнопки вверх/вниз
  const mobBtns=document.createElement('div');
  mobBtns.className='mob-scroll-btns';
  mobBtns.innerHTML=`
    <button type="button" class="mob-scroll-btn" id="mobScrollTop" aria-label="Up"><svg viewBox="0 0 24 24"><polyline points="18 15 12 9 6 15"/></svg></button>
    <button type="button" class="mob-scroll-btn" id="mobScrollBottom" aria-label="Down"><svg viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg></button>
  `;
  document.body.appendChild(mobBtns);

  const track=document.getElementById('pcScrollTrack');
  const thumb=document.getElementById('pcScrollThumb');

  const scrollToTop=()=>window.scrollTo({top:0,behavior:'smooth'});
  const scrollToBottom=()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'smooth'});

  document.getElementById('pcScrollTop').addEventListener('click',scrollToTop);
  document.getElementById('pcScrollBottom').addEventListener('click',scrollToBottom);
  document.getElementById('mobScrollTop').addEventListener('click',scrollToTop);
  document.getElementById('mobScrollBottom').addEventListener('click',scrollToBottom);

  function syncThumb(){
    if(!track||!thumb)return;
    const docH=document.documentElement.scrollHeight;
    const winH=window.innerHeight;
    const trackH=track.clientHeight;
    if(docH<=winH+5){
      pcScroller.style.opacity='0.35';
      thumb.style.height=trackH+'px';
      thumb.style.top='0px';
      return;
    }
    pcScroller.style.opacity='1';
    const thumbH=Math.max(36,Math.round((winH/docH)*trackH));
    const maxScroll=docH-winH;
    const maxTop=trackH-thumbH;
    const top=Math.round((window.scrollY/maxScroll)*maxTop);
    thumb.style.height=thumbH+'px';
    thumb.style.top=top+'px';
  }

  let isDragging=false,dragStartY=0,dragStartScroll=0;

  thumb.addEventListener('mousedown',e=>{
    e.preventDefault();
    e.stopPropagation();
    isDragging=true;
    dragStartY=e.clientY;
    dragStartScroll=window.scrollY;
    thumb.classList.add('dragging');
  });

  window.addEventListener('mousemove',e=>{
    if(!isDragging)return;
    const docH=document.documentElement.scrollHeight;
    const winH=window.innerHeight;
    const trackH=track.clientHeight;
    const thumbH=thumb.offsetHeight;
    const maxTop=Math.max(1,trackH-thumbH);
    const maxScroll=docH-winH;
    const dy=e.clientY-dragStartY;
    window.scrollTo(0,dragStartScroll+(dy/maxTop)*maxScroll);
  });

  window.addEventListener('mouseup',()=>{
    if(!isDragging)return;
    isDragging=false;
    thumb.classList.remove('dragging');
  });

  track.addEventListener('click',e=>{
    if(e.target===thumb)return;
    const rect=track.getBoundingClientRect();
    const clickRatio=(e.clientY-rect.top)/rect.height;
    const maxScroll=document.documentElement.scrollHeight-window.innerHeight;
    window.scrollTo({top:clickRatio*maxScroll,behavior:'smooth'});
  });

  window.addEventListener('scroll',syncThumb,{passive:true});
  window.addEventListener('resize',syncThumb);
  if(window.ResizeObserver)new ResizeObserver(syncThumb).observe(document.body);
  syncThumb();
})();
