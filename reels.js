(function(){
  let hoveredCard=null;
  const allItems=[];

  function formatDur(sec){
    if(!sec||isNaN(sec))return '0:00';
    const m=Math.floor(sec/60);
    const s=Math.floor(sec%60);
    return m+':'+(s<10?'0':'')+s;
  }

  function exitFull(){
    if(document.exitFullscreen)document.exitFullscreen().catch(()=>{});
    else if(document.webkitExitFullscreen)document.webkitExitFullscreen();
  }

  function playGroup(grid){
    allItems.forEach(item=>{
      if(!grid||item.grid===grid){
        item.card.classList.remove('is-frozen');
        item.video.muted=true;
        item.video.play().catch(()=>{});
      }
    });
  }

  function initGridCards(){
    if(typeof Plyr==='undefined'){setTimeout(initGridCards,100);return;}

    document.querySelectorAll('.reel-card').forEach(card=>{
      const video=card.querySelector('video');
      const durBadge=card.querySelector('.reel-duration');
      const grid=card.closest('.reels-grid, .works-grid');
      if(!video)return;

      const updateDur=()=>{if(durBadge&&video.duration)durBadge.textContent=formatDur(video.duration);};
      if(video.readyState>=1)updateDur();
      else video.addEventListener('loadedmetadata',updateDur);

      const player=new Plyr(video,{
        controls:['play-large','rewind','play','fast-forward','progress','current-time','duration','mute','volume','settings','fullscreen'],
        seekTime:5,
        clickToPlay:true,
        resetOnEnd:false,
        hideControls:true,
        keyboard:{focused:false,global:false},
        tooltips:{controls:false,seek:true},
        fullscreen:{enabled:true,fallback:true,iosNative:false}
      });

      video.loop=true;
      video.muted=true;
      video.autoplay=true;
      const itemObj={card,video,player,grid};
      allItems.push(itemObj);

      function openFull(){
        const mainVid=document.getElementById('player');
        if(mainVid&&!mainVid.paused)mainVid.pause();
        if(card.requestFullscreen)card.requestFullscreen().catch(()=>{});
        else if(card.webkitRequestFullscreen)card.webkitRequestFullscreen();
      }
      itemObj.openFull=openFull;

      card.addEventListener('click',e=>{
        const fsBtn=e.target.closest('[data-plyr="fullscreen"]');
        if(fsBtn){
          e.preventDefault();
          e.stopImmediatePropagation();
          const fsEl=document.fullscreenElement||document.webkitFullscreenElement;
          if(fsEl)exitFull();
          else openFull();
        }
      },true);

      card.addEventListener('mouseenter',()=>{
        hoveredCard=itemObj;
        const fsEl=document.fullscreenElement||document.webkitFullscreenElement;
        if(fsEl)return;

        allItems.forEach(other=>{
          if(other.grid!==grid)return;
          if(other.card===card){
            other.card.classList.remove('is-frozen');
            other.video.muted=true;
            other.video.play().catch(()=>{});
          }else{
            other.card.classList.add('is-frozen');
            other.video.pause();
          }
        });
      });

      card.addEventListener('mouseleave',()=>{
        if(hoveredCard&&hoveredCard.card===card)hoveredCard=null;
        const fsEl=document.fullscreenElement||document.webkitFullscreenElement;
        if(fsEl)return;
        playGroup(grid);
      });

      card.addEventListener('click',e=>{
        if(document.fullscreenElement===card||document.webkitFullscreenElement===card)return;
        e.preventDefault();
        openFull();
      });
    });

    playGroup(null);
    document.querySelectorAll('.nav-tab').forEach(tab=>{
      tab.addEventListener('click',()=>{
        const panel=document.getElementById(tab.dataset.tab);
        const grid=panel?panel.querySelector('.reels-grid, .works-grid'):null;
        if(grid)playGroup(grid);
      });
    });

    document.addEventListener('keydown',e=>{
      if(['INPUT','TEXTAREA'].includes(document.activeElement.tagName))return;
      const fsEl=document.fullscreenElement||document.webkitFullscreenElement;
      const activeItem=allItems.find(item=>item.card===fsEl);

      if(activeItem){
        e.stopImmediatePropagation();
        const{player,video}=activeItem;
        if(e.code==='ArrowLeft'){e.preventDefault();player.rewind(5);}
        else if(e.code==='ArrowRight'){e.preventDefault();player.forward(5);}
        else if(e.code==='Space'){e.preventDefault();player.togglePlay();}
        else if(e.code==='KeyM'){e.preventDefault();video.muted=!video.muted;}
        else if(e.code==='KeyF'){e.preventDefault();exitFull();}
      }else if(!fsEl&&hoveredCard&&e.code==='KeyF'){
        e.preventDefault();
        e.stopImmediatePropagation();
        hoveredCard.openFull();
      }
    },true);

    const onFsChange=()=>{
      const fsEl=document.fullscreenElement||document.webkitFullscreenElement;
      if(fsEl){
        allItems.forEach(({card,video})=>{
          if(fsEl===card){
            card.classList.remove('is-frozen');
            video.muted=false;
            if(video.volume===0)video.volume=1;
            video.play().catch(()=>{});
          }else{
            video.pause();
          }
        });
      }else{
        playGroup(null);
      }
    };

    document.addEventListener('fullscreenchange',onFsChange);
    document.addEventListener('webkitfullscreenchange',onFsChange);
  }

  initGridCards();
})();
