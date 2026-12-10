(function(){
  const out=[]; const log=s=>out.push(s);
  try{
    let sp=0,sk=0,n=4000,spN=0, cardsSeen={};
    for(let i=0;i<n;i++){
      newGame([0],false); const p=G.players[0]; p.cash=500; p.hap=10; p.food=(i%2)?3:1;
      const wasSpoil=p.food>foodCap(p); const pages=processWeekend(p);
      pages.forEach(pg=>cardsSeen[pg.title]=(cardsSeen[pg.title]||0)+1);
      const sick=pages.some(pg=>pg.title==='Food Poisoning!'||pg.title==='Under the Weather');
      if(wasSpoil){spN++; if(sick)sp++;} else if(sick)sk++;
      beginTurn(p); if(sick && p.time>=60) log('sick but full time!'); if(p.cash<0) log('negative cash');
    }
    log('spoiled weekends: '+spN+' -> sick '+(100*sp/spN).toFixed(0)+'%;  fresh-food weekends: '+(n-spN)+' -> sick '+(100*sk/(n-spN)).toFixed(1)+'%');
    log('cards: '+JSON.stringify(cardsSeen));
    newGame([0],false); const p=G.players[0]; let sample=null;
    for(let i=0;i<60&&!sample;i++){ p.cash=10; p.food=3; p.hap=10; const pg=processWeekend(p).find(x=>x.title==='Food Poisoning!'); if(pg) sample=pg; }
    log('broke sample: '+(sample?sample.text.split(String.fromCharCode(10)).join(' / '):'none')); beginTurn(p); log('time next week: '+p.time+' (cash '+p.cash+')');
  }catch(e){log('ERR '+e.stack);}
  const d=document.createElement('pre'); d.id='playout'; d.style.cssText='position:fixed;left:0;top:0;color:#0f0;background:#000;font:12px monospace;z-index:99;margin:0;white-space:pre-wrap'; d.textContent=out.join(String.fromCharCode(10)); document.body.appendChild(d);
})();
