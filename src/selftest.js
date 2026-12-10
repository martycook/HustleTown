// Headless-ish self test: simulates many weeks with a simple bot. Open index.html#selftest
(function(){
  const out=[]; const log=s=>out.push(s);
  try{
    for(let run=0;run<90;run++){
      newGame([0,1,2,3],true,['easy','fair','broke'][run%3]);
      let guard=0, winners=0;
      for(let wk=1;wk<=80;wk++){
        for(const p of G.players){
          if(p.won) continue;
          beginTurn(p);
          // bot: buy food, clothes, study/work greedy
          if(p.food<1) buyFood(p,1,price('food0',58));
          if(bestClothes(p)<0 && p.cash>90) buyClothes(p,CLOTH[0]);
          if(!p.job){ const r=applyJob(p,'monolith',0); }
          else {
            // try promotion
            const e=EMP[p.job.emp]; for(let i=e.jobs.length-1;i>p.job.idx;i--){ if(applyJob(p,p.job.emp,i).ok) break; }
          }
          let n=0;
          while(p.time>=6 && n++<30){
            if(p.cash>150 && canBuyEnrollment(p) && p.cash>enrollFee(p)+100){ p.cash-=enrollFee(p); p.credits++; }
            availableDegrees(p).forEach(a=>{ if(p.credits>0&&!p.courses[a.d.k]) enrollCourse(p,a.d.k); });
            const en=availableDegrees(p).filter(a=>p.courses[a.d.k]); if(en.length && Math.random()<0.5){ const rr=doStudy(p,en[0].d.k); if(rr.degree) finishDegree(p,rr.k); continue; }
            if(p.job){ const r=doWork(p); if(!r.ok){ doRelax(p); } } else doRelax(p);
            if(p.cash>900 && !p.items.fridge) buyItem(p,'socket','fridge',928);
          }
          if(p.cash<0||isNaN(p.cash)||isNaN(p.hap)) throw new Error('bad state '+JSON.stringify(p));
          if(p.rentDue-G.week<=0) { if(p.cash>=p.rentAmt){p.cash-=p.rentAmt;p.rentDue+=4;p.grace=false;} }
          processWeekend(p);
          if(goalsMet(p)){p.won=true;p.wonWeek=G.week;winners++;}
        }
        jonesWeek();
        G.week++; updateEconomy(); G.news=makeNews();
        if(G.players.every(q=>q.won)||G.jones.won) {break;}
      }
      const v=pts(G.players[0]);
      log('run '+run+' wk '+G.week+' jonesWon='+G.jones.won+' (wk'+G.jones.wonWeek+') humanWins='+winners+' p0 pts '+JSON.stringify(v)+' cash '+G.players[0].cash+' job '+(curJob(G.players[0])||{}).title);
    }
  }catch(e){log('ERR '+e.stack);}
  const by={0:[],1:[],2:[]}; out.forEach(l=>{const m=/^run (\d+) wk \d+ jonesWon=true \(wk(\d+)\)/.exec(l); if(m) by[m[1]%3].push(+m[2]);});
  ['easy','fair','broke'].forEach((n,i)=>{const a=by[i].sort((x,y)=>x-y); out.push('SMITH '+n+': finishes week '+a[0]+' to '+a[a.length-1]+', median '+a[a.length>>1]+' ('+a.length+' games)');});
  const d=document.createElement('pre'); d.style.cssText='position:fixed;left:0;top:0;color:#0f0;background:#000;font:11px monospace;z-index:99;margin:0'; d.textContent=out.join('\n'); document.body.appendChild(d);
})();
