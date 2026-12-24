// Scheme 1: the reference steers the light field and character distribution.
// The camera and particle trajectories are shared with the star field.
window.asciiBurst=(()=>{
  const cols=440,rows=320,step=2,width=cols*step,height=rows*step;
  // This is a brightness mask for the character grid, never a visible bitmap.
  const mask=document.createElement('canvas');
  let ready=false;
  function prepare(stars,dust){
    if(ready)return;
    const data=Uint8Array.from(atob(window.burstData),c=>c.charCodeAt(0));
    mask.width=cols;mask.height=rows;
    const ctx=mask.getContext('2d'),image=ctx.createImageData(cols,rows);
    const mass=new Float64Array(cols*rows);
    let total=0,state=5075;
    const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
    // The reference supplies both the four-point silhouette and its scattered edge.
    for(let i=0;i<mass.length;i++){
      const signal=data[i]/255;
      image.data[i*4+3]=data[i];
      total+=signal**1.45;
      mass[i]=total;
    }
    ctx.putImageData(image,0,0);
    for(const p of [...stars,...dust]){
      if(p.foreground)continue;
      const target=random()*total;
      let lo=0,hi=mass.length-1;
      while(lo<hi){
        const mid=(lo+hi)>>>1;
        if(mass[mid]<=target)lo=mid+1;
        else hi=mid;
      }
      p.burstX=(lo%cols+random())*step-width/2;
      p.burstY=(Math.floor(lo/cols)+random())*step-height/2;
    }
    ready=true;
  }
  function paint(ctx,x,y,scale,amount){
    if(!amount)return;
    ctx.save();
    ctx.globalAlpha=.64*amount;
    ctx.drawImage(mask,x-width*scale/2,y-height*scale/2,width*scale,height*scale);
    ctx.restore();
  }

  // Keep comparable stars in the same brightness group, then favour
  // nearby destinations without giving the whole galaxy one turning axis.
  function pair(grid,w,h,burst){
    const from=[],to=[];
    for(const c of grid){
      if(c.start>.012)from.push(c);
      if(c.end>.012)to.push(c);
    }
    if(!from.length||!to.length)return [];
    from.sort((a,b)=>b.start-a.start);
    to.sort((a,b)=>b.end-a.end);
    const paths=[],count=Math.max(from.length,to.length);
    const group=Math.ceil(Math.min(from.length,to.length)/12);
    const rank=(a,b)=>a.x-b.x+w*(burst ? .095 : .36)*(a.q-b.q);
    for(let i=0;i<Math.min(from.length,to.length);i+=group){
      const limit=Math.min(i+group,from.length,to.length);
      const sources=from.slice(i,limit).sort(rank);
      const ends=to.slice(i,limit).sort(rank);
      // Match vertical neighbours within each column so nearby stars travel together.
      if(burst){
        const byHeight=(a,b)=>a.y-b.y+h*.065*(a.q-b.q);
        const size=Math.ceil(group/12);
        for(let k=0;k<sources.length;k+=size){
          for(const list of [sources,ends]){
            const slice=list.slice(k,k+size).sort(byHeight);
            for(let n=0;n<slice.length;n++)list[k+n]=slice[n];
          }
        }
      }
      for(let j=i;j<limit;j++){
        from[j]=sources[j-i];
        to[j]=ends[j-i];
      }
    }
    for(let i=0;i<count;i++){
      const a=from[i%from.length],b=to[i%to.length];
      const dx=b.x-a.x,dy=b.y-a.y;
      const distance=Math.hypot(dx,dy);
      const reach=Math.min(1,distance/Math.min(w,h));
      const seed=(a.q*57+b.q*13)%1;
      const local=Math.sin(a.x*.014+a.y*.009)*Math.cos(a.y*.022);
      // Longer journeys start sooner. Stagger the landing independently,
      // avoiding a single frame in which the last group locks into place.
      const delay=(.14+.065*local+.15*(seed-.5))*(1-.70*reach);
      const finish=1-(.015+.20*((b.q*29+a.q*7)%1))*(1-.8*reach);
      const bend=(local*.6+(seed-.5)*.8)*Math.min(42,distance*.12);
      const normal=bend/Math.max(1,distance);
      paths.push({a,b,dx,dy,delay,duration:finish-delay,
        bendX:-dy*normal,bendY:dx*normal,skew:(b.q-.5)*(burst ? .34 : .72),
        source:i<from.length?a.start:0,target:i<to.length?b.end:0});
    }
    return paths;
  }
  return {prepare,pair,paint,width,height};
})();
