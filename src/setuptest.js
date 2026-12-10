(function(){
  const out=[]; const log=s=>out.push(s);
  const m=()=>menuDefs().map(x=>x.title).join(',');
  try{
    SETUP={n:2,chars:[],cur:0,jones:true,diff:'fair'}; S={scr:'howmany'}; render();
    log('howmany: '+m());
    startGame(); render(); log('player count chosen (avatar screen): '+m());
    render(); HOT.filter(h=>h.w===41&&h.y>PY+100)[0].fn(); render(); log('p1 goals: '+S.scr+' -> '+m());
    S={scr:'charsel'}; render(); HOT.filter(h=>h.w===41&&h.y>PY+100)[1].fn(); render(); log('p2 goals: '+S.scr+' -> '+m());
    S={scr:'challenge'}; SETUP.jones=false; render(); log('challenge: '+m());
    beginPlay(); render(); log('play begins: scr='+S.scr+' -> '+m());
  }catch(e){log('ERR '+e.stack);}
  const d=document.createElement('pre'); d.style.cssText='position:fixed;left:0;top:0;color:#0f0;background:#000;font:12px monospace;z-index:99;margin:0'; d.textContent=out.join('\n'); document.body.appendChild(d);
})();
