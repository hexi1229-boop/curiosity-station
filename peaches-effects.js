/* Optional, gesture-started companion effects. Mathematical text is supplied by the lesson. */
(function(root){
  'use strict';
  function create(host){
    const key='curiosity-peaches-effects-v1',doc=root.document,reduce=root.matchMedia?.('(prefers-reduced-motion: reduce)');
    let prefs={sound:false,motion:true};
    try{const saved=JSON.parse(root.localStorage.getItem(key));prefs={sound:saved?.sound===true,motion:saved?.motion!==false};}catch(_){}
    let context=null,epoch=0,lastTone=-Infinity,animationTimer=null,audioFailed=false;
    const active=new Set();
    const save=()=>{try{root.localStorage.setItem(key,JSON.stringify(prefs));}catch(_){}};
    function clearAnimation(){if(animationTimer!==null)root.clearTimeout(animationTimer);animationTimer=null;host.querySelector('.companion')?.classList.remove('is-responding');host.querySelector('.workbench')?.classList.remove('is-responding');}
    function quiet(){epoch++;for(const item of active){try{item.osc.stop();}catch(_){}try{item.osc.disconnect();item.gain.disconnect();}catch(_){}}active.clear();}
    function sync(){
      doc.body.classList.toggle('peach-still',!prefs.motion||reduce?.matches===true);
      const sound=host.querySelector('[data-sound]'),motion=host.querySelector('[data-motion]'),status=host.querySelector('[data-effects-status]');
      if(sound){sound.textContent='轻音效：'+(prefs.sound?'开':'关');sound.setAttribute('aria-pressed',String(prefs.sound));}
      if(motion){motion.textContent=reduce?.matches?'角色动作：随系统减弱':'角色动作：'+(prefs.motion?'开':'关');motion.disabled=reduce?.matches===true;motion.setAttribute('aria-pressed',String(prefs.motion&&!reduce?.matches));}
      if(status)status.textContent=audioFailed?'音效暂不可用，文字、图形和学习不受影响。':'轻音效只提示操作发生，不表示答案对错；关闭后仍可完整学习。';
    }
    async function tone(){
      if(!prefs.sound||doc.hidden)return;
      const ticket=epoch;
      try{
        const Audio=root.AudioContext||root.webkitAudioContext;
        if(!Audio)throw Error('unsupported');
        if(!context||context.state==='closed')context=new Audio({latencyHint:'interactive'});
        if(context.state!=='running'){
          let timeout;
          try{await Promise.race([context.resume(),new Promise((_,reject)=>{timeout=root.setTimeout(()=>reject(Error('resume timeout')),1500);})]);}finally{if(timeout!==undefined)root.clearTimeout(timeout);}
        }
        if(ticket!==epoch||!prefs.sound||doc.hidden)return;
        if(context.state!=='running')throw Error('not running');
        if(Date.now()-lastTone<180)return;
        lastTone=Date.now();const now=context.currentTime,osc=context.createOscillator(),gain=context.createGain(),item={osc,gain};
        osc.type='sine';osc.frequency.value=660;
        gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.035,now+.008);gain.gain.linearRampToValueAtTime(0,now+.085);
        osc.connect(gain);gain.connect(context.destination);active.add(item);
        osc.onended=()=>{active.delete(item);osc.disconnect();gain.disconnect();};osc.start(now);osc.stop(now+.09);
      }catch(_){if(ticket!==epoch)return;prefs.sound=false;audioFailed=true;quiet();save();sync();}
    }
    function observe(line){const target=host.querySelector('[data-dialogue]');if(target)target.textContent=line;}
    function react(line){
      observe(line);
      if(prefs.motion&&!reduce?.matches){host.querySelector('.companion')?.classList.add('is-responding');host.querySelector('.workbench')?.classList.add('is-responding');if(animationTimer!==null)root.clearTimeout(animationTimer);animationTimer=root.setTimeout(clearAnimation,500);}
      void tone();
    }
    function bind(){
      sync();const sound=host.querySelector('[data-sound]'),motion=host.querySelector('[data-motion]');
      if(sound)sound.onclick=()=>{prefs.sound=!prefs.sound;audioFailed=false;save();sync();if(prefs.sound)void tone();else quiet();};
      if(motion)motion.onclick=()=>{if(reduce?.matches)return;prefs.motion=!prefs.motion;if(!prefs.motion)clearAnimation();save();sync();};
    }
    reduce?.addEventListener?.('change',()=>{if(reduce.matches)clearAnimation();sync();});
    doc.addEventListener('visibilitychange',()=>{if(doc.hidden){quiet();clearAnimation();}});
    root.addEventListener('pagehide',()=>{quiet();clearAnimation();});
    sync();return {bind,observe,react};
  }
  root.PeachesEffects={create};
})(typeof window!=='undefined'?window:globalThis);
