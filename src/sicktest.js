(function(){
  const out=[]; const log=s=>out.push(s);
  try{
    const n=4000; let st=0,sp=0,rl=0,none=0,bad=0;
    for(let i=0;i<n;i++){
      newGame([0],false); const p=G.players[0]; p.cash=[0,20,40,300,900][i%5]; p.hap=10; p.items={};
      p.hungry=(i%4===0); p.spoilNoFridge=(i%4===1); p.relax=(i%4===2)?CFG.relaxMin:30; p.time=60;
      const c=p.cash, pg=doctorVisit(p);
      if(pg.length){ if(p.cash<0||c<1||p.time!==50||p.hap!==6) bad++; if(i%4===0)st++; else if(i%4===1)sp++; else rl++; } else none++;
    }
    log('starve '+(100*st/(n/4)).toFixed(0)+'% (want ~20: 25% of 4/5 with cash), spoiled '+(100*sp/(n/4)).toFixed(0)+'% (~40), relax '+(100*rl/(n/4)).toFixed(0)+'% (~16); bad '+bad);
  }catch(e){log('ERR '+e.stack);}
  const d=document.createElement('pre'); d.id='playout'; d.style.cssText='position:fixed;left:0;top:0;color:#0f0;background:#000;font:12px monospace;z-index:99;margin:0;white-space:pre-wrap'; d.textContent=out.join(String.fromCharCode(10)); document.body.appendChild(d);
})();
