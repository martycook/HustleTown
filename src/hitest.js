newGame([0],true,'fair'); G.turn=0; const p=P_(); p.cash=1000; p.degrees=['trade']; p.credits=1; p.courses={jr:true}; p.progress={jr:4,etech:2}; p.time=40; S={scr:'loc',id:'hitech',sub:null}; p.loc='hitech';

setTimeout(()=>{ p.progress.jr=9; const r=doStudy(p,'jr'); if(r.degree) startDiploma('jr','Jr. College'); DIPLOMA.t=70; DIPLOMA.hold=1; },200);
