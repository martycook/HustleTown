// Finds any text drawn outside the centre panel on every screen / building / dialog.
(function(){
  const out=[]; let CASE='', ON=false, seen={};
  const _T=T;
  T=function(s,x,y,col,o){
    if(ON){ o=o||{}; const sc=o.sc||1, w=tw(String(s),sc); let x0=x; if(o.align==='c')x0=x-Math.floor(w/2); else if(o.align==='r')x0=x-w;
      const x1=x0+w, y1=y+7*sc;
      if(x0<PX||x1>PX+PW||y<PY||y1>PY+PH){ const k=CASE+'|'+s; if(!seen[k]){seen[k]=1; out.push(CASE+': "'+s+'" x '+Math.round(x0-PX)+'..'+Math.round(x1-PX)+' (panel 0..'+PW+') y '+Math.round(y-PY)+'..'+Math.round(y1-PY)+' (panel 0..'+PH+')');} } }
    return _T(s,x,y,col,o);
  };
  const _db=drawBoard; drawBoard=function(){ const o=ON; ON=false; _db(); ON=o; };
  const _fig=figure, _dt=drawToken; // art text-free
  function run(name){ CASE=name; ON=true; HOT=[]; ctx.setTransform(1,0,0,1,0,BAR); try{ if(D) drawDialog(); else SCR[S.scr](); }catch(e){ out.push(name+' ERR '+e.message); } ON=false; }
  try{
    newGame([0,1,2,3],true,'fair'); const p=G.players[0];
    p.cash=123456; p.bank=98765; p.loan=54321; p.shares=[100,200,300]; p.degrees=DEGREES.map(d=>d.k).slice(0,6); p.exp=999; p.hap=88;
    Object.keys(ITEMS).forEach(k=>p.items[k]={q:2,paid:1694});
    p.pawned=Object.keys(ITEMS).slice(0,8).map(k=>({k,q:2,paid:1694,deadline:12,cost:847}));
    G.pawnStock=Object.keys(ITEMS).map(k=>({k,q:2,price:1330}));
    p.clothes={casual:8,dress:16,business:20}; p.food=5; p.rentAmt=1325; p.rentDue=44;
    G.turn=0; p.time=60; beginTurn(p); p.time=60; p.loc='security';
    G.week=88; G.players.forEach(q=>{q.name='Player '+(q.id+1)});
    ['title','howmany','charsel','challenge','difficulty','help','board','game','options','winning'].forEach(id=>{ SETUP={n:4,chars:[],cur:0,jones:true,diff:'fair'}; S={scr:id,page:0,prev:{scr:'board'}}; run(id); });
    for(let pg=0;pg<12;pg++){ S={scr:'help',page:pg}; run('help'+pg); }
    [0,1,2,3].forEach(i=>{ S={scr:'stats',who:i,prev:{scr:'board'}}; run('stats'+i); });
    [0,4].forEach(i=>{ S={scr:'goals',who:i}; run('goals'+i); });
    S={scr:'winner',text:'Player 1 wins in Week 88!',ch:0,jones:false,t:0}; run('winner');
    // every building, every sub screen
    const subs={employ:[null,...EMP_ORDER], bank:[null,'broker','loan','save','invest','stocks','deposit','withdraw'], pawn:[null,'pawn','redeem','buy'], rent:[null,'pay'], market:[null,'food'], hitech:[null]};
    RING.forEach(id=>{ (subs[id]||[null]).forEach(sub=>{ ['rich','poor'].forEach(mode=>{
      if(mode==='poor'){ p.items={}; p.pawned=[]; G.pawnStock=[]; p.cash=3; p.degrees=[]; p.job=null; } else { p.cash=123456; }
      p.loc=id; S={scr:'loc',id,sub}; run(id+'/'+sub+'/'+mode); }); });
      Object.keys(ITEMS).forEach(k=>p.items[k]={q:2,paid:1694});
    });
    // jobs held at each employer
    EMP_ORDER.forEach(e=>EMP[e].jobs.forEach((j,i)=>{ p.job={emp:e,idx:i}; p.loc=e==='rent'?'rent':e; S={scr:'loc',id:e,sub:null}; run('job '+e+' '+j[0]); }));
    // dialogs
    WEEKENDS.forEach((w,i)=>{ D={kind:'card',title:'Oh What a Weekend!',text:p.name+'\n\n'+w.t+' Cost $'+w.c[1],buttons:[{label:'DONE'}]}; run('weekend'+i); });
    EVENTS.forEach((e,i)=>{ D={kind:'card',title:e.title,text:e.t+'\n\nIt cost you $123456.\n\nYou lose '+(e.lose||0)+' time units next week.',buttons:[{label:'DONE'}]}; run('event'+i); });
    DOCTOR_LINES.concat(CLINIC_LINES).forEach((l,i)=>{ D={kind:'card',title:'Food Poisoning!',text:'Spoiled food made you sick. '+l+'\n\nBill: $90 (all you had). You lose 16 time units next week.\nA fridge keeps food fresh.',buttons:[{label:'DONE'}]}; run('doctor'+i); });
    Object.keys(STOCK_NEWS).forEach(k=>['up','down'].forEach(d=>STOCK_NEWS[k][d].forEach((h,i)=>{ D={kind:'news',head:h,lines:['Economy index: 145.','Stocks: TECHCO $40 up, RETAIL $25 down, GOLDEX $60 up.'],fn:null}; run('tip '+k+d+i); })));
    D=null; S={scr:'about',prev:{scr:'board'}}; run('about');
    HEADLINES.forEach((h,i)=>{ D={kind:'news',head:h,lines:['Wages are up 5 percent this month.','Rents go up'],fn:null}; run('news'+i); });
    D=null; S={scr:'board'};
    RING.forEach(id=>{ p.loc='security'; ANIM={path:[id],i:0,t:5,from:'security',cb:()=>{}}; CASE='walk '+id; ON=true; HOT=[]; try{ drawWalk(); }catch(e){ out.push('walk ERR '+e.message); } ON=false; }); ANIM=null;
    TOAST=null;
  }catch(e){ out.push('ERR '+e.stack); }
  const d=document.createElement('pre'); d.style.cssText='position:fixed;left:0;top:0;color:#0f0;background:#000;font:11px monospace;z-index:99;margin:0;max-width:100%;white-space:pre-wrap'; d.textContent=(out.length?out.join('\n'):'NO OVERFLOWS'); document.body.appendChild(d);
})();
