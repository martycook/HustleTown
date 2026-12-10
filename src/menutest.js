(function(){
  const out=[]; const log=s=>out.push(s);
  function click(x,y){ MX=x; MY=y; render(); for(let i=HOT.length-1;i>=0;i--){const h=HOT[i]; if(over(h.x,h.y,h.w,h.h)){ h.fn&&h.fn(); return true;} } return false; }
  try{
    newGame([0,1],true,'fair'); beginTurn(G.players[0]); S={scr:'board'}; render();
    log('click Status: '+click(60,-5)+' MENU='+MENU);
    render(); log('click Statistics: '+click(80,5)+' scr='+S.scr);
    render(); log('click DONE: '+click(PX+PW-30,PY+PH-10)+' scr='+S.scr);
    render(); log('Statistics: '+click(110,-5)+' scr='+S.scr);
    render(); log('click Goals: '+click(80,15)+' scr='+S.scr);
    render(); log('click DONE: '+click(PX+PW-30,PY+PH-10)+' scr='+S.scr);
    render(); log('Status while on goals: '+click(60,-5)+' MENU='+MENU); render(); log('click Statistics from goals: '+click(80,5)+' scr='+S.scr+' prev='+S.prev.scr); render(); log('Options from stats: '+click(20,-5)+' scr='+S.scr);
  }catch(e){log('ERR '+e.stack);}
  const d=document.createElement('pre'); d.style.cssText='position:fixed;left:0;top:0;color:#0f0;background:#000;font:12px monospace;z-index:99;margin:0'; d.textContent=out.join('\n'); document.body.appendChild(d);
})();
