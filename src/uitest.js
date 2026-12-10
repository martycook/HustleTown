// Drives the real UI with synthetic clicks. Open index.html#uitest
(async function(){
  const out=[]; const pre=document.createElement('pre'); pre.style.cssText='position:fixed;left:0;top:0;color:#0f0;background:#000d;font:11px monospace;z-index:99;margin:0'; document.body.appendChild(pre); const log=s=>{out.push(s); pre.textContent=out.join('\n');};
  const sleep=async ms=>{ const n=Math.max(2,Math.round(ms/16)); for(let i=0;i<n;i++){ await new Promise(r=>setTimeout(r,16)); render(); } };
  function click(x,y){ const r=cv.getBoundingClientRect(); const cx=r.left+x*r.width/W, cy=r.top+y*r.height/H;
    cv.dispatchEvent(new PointerEvent('pointermove',{clientX:cx,clientY:cy,bubbles:true}));
    cv.dispatchEvent(new PointerEvent('pointerdown',{clientX:cx,clientY:cy,bubbles:true}));
    window.dispatchEvent(new PointerEvent('pointerup',{clientX:cx,clientY:cy,bubbles:true})); }
  // click a hot rect by predicate on its position
  async function clickHot(fnFind, label){ await sleep(60); const h=HOT.filter(fnFind)[0]; if(!h){ log('MISSING hot: '+label+' scr='+S.scr+' D='+(D?D.kind+':'+(D.text||D.title):'-')); return false;} click(h.x+h.w/2,h.y+h.h/2); await sleep(60); return true; }
  const at=(x,y)=>(h=>x>=h.x&&x<h.x+h.w&&y>=h.y&&y<h.y+h.h);
  try{
    await sleep(200);
    log('start scr='+S.scr);
    click(PX+90,PY+54); await sleep(100); log('after PLAY: '+S.scr);          // PLAY GAME
    click(PX+22+20+52,PY+80); await sleep(100); log('howmany->2 players: '+S.scr+' n='+SETUP.n);
    click(PX+22,PY+130); await sleep(100); click(PX+46+22,PY+130); await sleep(100); log('chars '+JSON.stringify(SETUP.chars)+' scr='+S.scr);
    log('after chars -> '+S.scr+' who='+S.who);
    // goals: drag slider 0 up
    const tr=HOT.find(h=>h.drag); log('goals hot drag found='+!!tr+' jones='+G.jones);
    click(PX+28,PY+60); await sleep(80); log('after drag click goal='+JSON.stringify(G.players[0].goal)+' sum='+Object.values(G.players[0].goal).reduce((a,b)=>a+b,0));
    await clickHot(h=>h.w===46&&h.y>PY+110,'DONE goals'); log('p2 goals scr='+S.scr+' who='+S.who);
    await clickHot(h=>h.w===46&&h.y>PY+110,'DONE goals2'); log('after p2 goals scr='+S.scr);
    click(PX+84+40,PY+78); await sleep(100); log('challenge yes -> '+S.scr);
    click(PX+120,PY+76); await sleep(100); log('difficulty fair -> '+S.scr+' who='+S.who+' jones='+!!G.jones+' diff='+(G.jones&&G.jones.diff));
    await clickHot(h=>h.w===46&&h.y>PY+110,'DONE rival goals'); log('after rival goals scr='+S.scr+' turn='+G.turn);
  }catch(e){ log('ERR '+e.stack); }
})();
