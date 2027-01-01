import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import shots
E2=sys.argv[1]; SEC=sys.argv[2]
def go(pg):
    r=pg.evaluate("""()=>{PF.hold=true;%s;const seen={},err={};const T=Date.now();let f=0;
      while(Date.now()-T<%s000){f++;try{tick(1/20);if(f%%3===0)draw();
        if(Math.random()<.3){let x=Math.random()*216,y=Math.random()*PF.H;if(HOT.length&&Math.random()<.5){const h=HOT[Math.floor(Math.random()*HOT.length)];if(h.id!=='mute'){x=h.x+h.w/2;y=h.y+h.h/2}}
          onDown(x,y);if(SCR==='fly'){onMove(x+(Math.random()-.5)*160,y);onUp(x,y)}else if(Math.random()<.5&&SCR==='shop'){for(let i=0;i<4;i++){onMove(Math.random()*150,Math.random()*200);if(Math.random()<.2)onKey('r',true);draw()}onUp(D.x||x,D.y||y)}else onUp(x,y)}
        seen[SCR]=(seen[SCR]||0)+1;if(SCR==='fly'){seen['m'+V.mode]=(seen['m'+V.mode]||0)+1;if(V.bo)seen.boost=(seen.boost||0)+1}
        if(R0&&!DEMO){let n=0;for(const r of R0.cells)for(const c of r)if(c)n++;if(n!==R0.nCells)throw new Error('cells');if(R0.store.length>R0.storeMax)throw new Error('store over');if(R0.money<0||!(V.P>=0)||isNaN(R0.money)||isNaN(V.x)||V.x<0||V.x>432)throw new Error('num '+R0.money+' '+V.P+' '+V.x)}
      }catch(e){const k=(e.stack||e+'').split('\\n').slice(0,3).join(' | ');err[k]=(err[k]||0)+1;if(Object.keys(err).length>6)break}}
      return {f,seen,err,RUNS,CLEARS,BEST,missed:Object.keys(PF.missed)}}"""%(E2,SEC))
    print(r)
shots.open_game(go)
