// How fast can a competent human reach the goals?  index.html#strongtest  -> finish-week statistics for a planning bot.
(function(){
  const out=[]; const log=s=>out.push(s);
  const ring=RING, wc=(a,b)=>{const n=ring.length,i=ring.indexOf(a),j=ring.indexOf(b);return Math.min((i-j+n)%n,(j-i+n)%n)*CFG.stepCost;};
  function bot(opts){
    newGame([0],false); const p=G.players[0]; p.goal={w:opts.g,h:opts.g,e:opts.g,c:opts.g};
    for(let wk=1;wk<=150;wk++){
      beginTurn(p);
      const mv=id=>{ const c=wc(p.loc,id); if(c>p.time) return false; p.time-=c; p.loc=id; return true; };
      const j0=()=>curJob(p);
      // rent
      if(p.rentDue-G.week<=1 && p.cash>=p.rentAmt && mv('rent')){ p.cash-=p.rentAmt; p.rentDue+=4; p.grace=false; }
      // food
      if(p.food<1 && p.cash>70 && mv('market')) buyFood(p,1,price('food0',58));
      // job: best qualifying that we can dress for
      if(j0()&&jobWage(j0().emp,j0().idx)>j0().wage&&mv('employ')) askRaise(p);   // wage cuts from crashes only heal by asking
      let best=null; EMP_ORDER.forEach(e=>EMP[e].jobs.forEach((j,i)=>{ const q=jobReq(e,i); if(!hasDegrees(p,q.degs)||p.exp<q.exp||p.dep<q.dep) return;
        const cost=q.cloth<0?0:price('qt'+CLOTH[q.cloth].k,CLOTH[q.cloth].base); if(q.cloth>bestClothes(p)&&p.cash<cost+60) return; if(!best||j[1]>best.w) best={e,i,w:jobWage(e,i),cl:q.cloth}; }));
      const cur=j0();
      if(best&&(!cur||best.w>cur.wage)){ if(best.cl>bestClothes(p)){ if(mv('qt')) buyClothes(p,CLOTH[best.cl]); } if(mv('employ')) applyJob(p,best.e,best.i); }
      // keep clothes up
      { const j=j0(); if(j){ const q=jobReq(j.emp,j.idx); if(q.cloth>bestClothes(p)){ if(p.cash>=price('qt'+CLOTH[q.cloth].k,CLOTH[q.cloth].base)&&mv('qt')) buyClothes(p,CLOTH[q.cloth]); else if(mv('employ')) applyJob(p,'monolith',0); } } }
      // study
      const wantDeg = opts.deg;
      let sess = (p.degrees.length<wantDeg || pts(p).e<p.goal.e) ? opts.study : 0;   // keep studying until the education goal is met
      if(sess && p.cash>120 && mv('hitech')){
        let n=0; while(n++<sess && p.time>=5){ let c=Object.keys(p.courses)[0];
          if(!c){ const av=availableDegrees(p); if(!av.length) break; if(p.credits<1){ const f=enrollFee(p); if(p.cash<f) break; p.cash-=f; p.credits++; } enrollCourse(p,av[0].d.k); continue; }
          const r=doStudy(p,c); if(r.degree) finishDegree(p,c); } }
      // happiness from things (cheapest hap per dollar first), once there is spare cash
      const shop=[['zmart','bwtv',135],['zmart','stereo',390],['socket','vcr',352],['socket','micro',349],['socket','ctv',556],['socket','stove',604],['socket','fridge',928],['socket','hottub',1330],['socket','computer',1599]];
      if(p.cash>opts.buyAt){ for(const s of shop){ const have=p.items[s[1]]; if(have) continue; const cost=price(s[0]+s[1],s[2]); if(p.cash>cost+opts.keep && mv(s[0])){ buyItem(p,s[0],s[1],s[2]); break; } } }
      // relax a bit if happiness is lagging, then work
      const v=pts(p); let rel= v.h < p.goal.h ? (opts.relax || (G.week>40 ? 2 : 0)) : 0;   // never leave a lagging happiness goal unattended for long
      for(let k=0;k<rel && p.time>=6;k++){ if(p.loc!==p.home && !mv(p.home)) break; doRelax(p); }
      const j=j0(); if(j){ mv(j.emp==='rent'?'rent':j.emp); let n=0; while(p.time>=6&&n++<12){ const r=doWork(p); if(!r.ok) break; } }
      while(p.time>=6){ if(p.loc!==p.home) mv(p.home); if(p.loc===p.home) doRelax(p); else break; }
      if(p.rentDue-G.week<=0 && p.cash>=p.rentAmt){ p.cash-=p.rentAmt; p.rentDue+=4; p.grace=false; }
      processWeekend(p);
      if(goalsMet(p)) return G.week;
      G.week++; updateEconomy(); G.news=makeNews();
    }
    bot.fails=(bot.fails||[]); if(bot.fails.length<3) bot.fails.push(JSON.stringify({pts:pts(p),goal:p.goal,cash:p.cash,bank:p.bank,loan:p.loan,job:(curJob(p)||{}).title,deg:p.degrees.length,items:Object.keys(p.items),home:p.home,hap:p.hap,rentDue:p.rentDue,courses:p.courses,credits:p.credits,progress:p.progress,avail:availableDegrees(p).map(a=>a.d.k),degrees:p.degrees,fee:enrollFee(p),grace:p.grace,wk:G.week,exp:p.exp,dep:p.dep,food:p.food,hungry:p.hungry,time:p.time,loc:p.loc,clothes:p.clothes}));
    return 999;
  }
  try{
    const N=+(location.search.match(/runs=(\d+)/)||[0,25])[1], goal=+(location.search.match(/g=(\d+)/)||[0,50])[1];
    const grid=[];
    [3,5,8].forEach(study=>[3,4].forEach(deg=>[0,2].forEach(relax=>[800,1500].forEach(buyAt=>grid.push({study,deg,relax,buyAt,keep:200,g:goal})))));
    const res=grid.map(o=>{ const w=[]; for(let i=0;i<N;i++) w.push(bot(o)); w.sort((a,b)=>a-b); return {o,med:w[N>>1],best:w[0],worst:w[N-1],avg:Math.round(w.reduce((a,b)=>a+b,0)/N)}; });
    res.sort((a,b)=>a.med-b.med);
    log('goal '+goal+' each; '+N+' runs per setting. best settings first:');
    res.slice(0,8).forEach(r=>log(JSON.stringify(r.o)+' median '+r.med+' best '+r.best+' worst '+r.worst+' avg '+r.avg));
    (bot.fails||[]).forEach(f=>log('STUCK '+f));
    res.filter(r=>r.worst===999).forEach(r=>log('UNFINISHED '+JSON.stringify(r.o)+' (median '+r.med+')'));
    log('...worst: '+JSON.stringify(res[res.length-1].o)+' median '+res[res.length-1].med);
  }catch(e){log('ERR '+e.stack);}
  const d=document.createElement('pre'); d.id='playout'; d.style.cssText='position:fixed;left:0;top:0;color:#0f0;background:#000;font:11px monospace;z-index:99;margin:0;white-space:pre-wrap'; d.textContent=out.join('\n'); document.body.appendChild(d);
})();
