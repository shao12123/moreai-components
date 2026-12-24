// Grow from the two ribbon contacts, then carry a single beam around the rim.
window.createEdgeLight = function(mount,reduced) {
  const canvas=document.createElement('canvas');
  canvas.className='edge-light';
  canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d');
  const spreadMs=1030, growMs=300, fallSpace=36, period=5000;
  // Border Beam's colorful palette, ordered for a continuous sweep.
  const palette=[[255,50,100],[255,120,40],[240,50,180],[180,40,240],
    [100,70,255],[40,140,255],[30,185,170],[50,200,80],[30,185,170],
    [40,140,255],[100,70,255],[240,50,180]];
  const paletteSteps=Array.from({length:512},(_,i)=>{
    const t=i*palette.length/512,j=Math.floor(t);
    const next=palette[(j+1)%palette.length];
    return palette[j].map((v,k)=>v+(next[k]-v)*(t-j));
  });
  const smooth=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
  function beamLevel(distance){
    const behind=(distance+1.07)%1;
    return smooth(behind/.07)*(1-smooth((behind-.07)/.30));
  }
  let panel,lineWidth,ink,colors,peakOpacity,path,startedAt,width,height,points,controls,origin;
  let frame=0,running=false,scattering=false;

  function layout(){
    const box=panel.getBoundingClientRect();
    width=box.width;
    height=box.height;
    const ratio=Math.min(devicePixelRatio,2);
    canvas.width=Math.round(width*ratio);
    canvas.height=Math.round((height+fallSpace)*ratio);
    canvas.style.height='calc(100% + '+fallSpace+'px)';
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const dark=document.documentElement.matches('.dark,.theme-dark');
    peakOpacity=dark ? .80 : .84;
    ink=AsciiLight.ribbonInk(dark).rgb;
    const neutral=dark ? 190 : 104;
    colors=paletteSteps.map(rgb=>rgb.map(v=>Math.round(neutral+.58*(v-neutral))));
    controls=Array.from(panel.querySelectorAll('.home-plus,.home-credits,.home-speed,.home-send'),
      el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height).map(r=>({
        left:r.left-box.left-3,right:r.right-box.left+3,top:r.top-box.top-3,bottom:r.bottom-box.top+3
      }));
    const style=getComputedStyle(panel);
    lineWidth=parseFloat(style.getPropertyValue('--home-rim-width'))||1;
    const inset=lineWidth/2;
    const r=Math.min(parseFloat(style.borderTopLeftRadius)||20,width/2,height/2);
    const a=width-2*r,b=height-2*r,corner=r-inset;
    const arc=corner*Math.PI/2,length=2*(a+b)+4*arc;
    origin=a/(2*length);
    path=new Path2D();
    path.roundRect(inset,inset,width-2*inset,height-2*inset,corner);
    const count=Math.ceil(length/3.6);
    points=Array.from({length:count},(_,i)=>{
      const p=i/count;
      let d=p*length;
      const half=d>=length/2;
      if(half)d-=length/2;
      let x,y;
      if(d<a){x=r+d;y=inset;}
      else if(d<a+arc){
        const angle=(d-a)/corner;
        x=width-r+corner*Math.sin(angle);y=r-corner*Math.cos(angle);
      }else if(d<a+arc+b){x=width-inset;y=r+d-a-arc;}
      else{
        const angle=(d-a-arc-b)/corner;
        x=width-r+corner*Math.cos(angle);y=height-r+corner*Math.sin(angle);
      }
      if(half){x=width-x;y=height-y;}
      const size=1.55+.65*((i*.41421356)%1);
      const angle=Math.atan2(y-height/2,x-width/2)/(2*Math.PI)+.5;
      // The nearest of the top and bottom midpoints is at most a quarter lap away.
      const distance=Math.abs(((p-origin+1.25)%.5)-.25);
      return {x,y,p,angle,size,arrival:distance*4*spreadMs,seed:(i*.618033989)%1,alpha:0,drop:null};
    });
  }

  function release(point,now,delay){
    point.drop={at:now+delay,alpha:point.alpha,life:.34+.18*point.seed};
  }
  function drawDrop(point,now){
    const drop=point.drop,age=Math.max(0,(now-drop.at)/1000);
    if(age>=drop.life){
      point.drop=null;
      return;
    }
    const x=point.x,y=point.y+230*age*age;
    if(controls.some(r=>x>r.left&&x<r.right&&y>r.top&&y<r.bottom))return;
    ctx.globalAlpha=drop.alpha*(1-smooth(age/drop.life))*smooth((height+fallSpace-y)/fallSpace);
    ctx.fillStyle='rgb('+point.rgb+')';
    drawPoint(point,y);
  }
  function drawPoint({x,size},y){
    ctx.fillRect(x-size/2,y-size/2,size,size);
  }
  function paint(now){
    frame=0;
    if(!running || document.hidden)return;
    ctx.clearRect(0,0,width,height+fallSpace);
    if(scattering){
      for(const point of points)if(point.drop)drawDrop(point,now);
      if(!points.some(p=>p.drop))return hide();
    }else{
      const elapsed=Math.max(0,now-startedAt);
      // A quarter lap from each contact is the midpoint of a short side.
      // Follow both closing fronts, then let the right one carry the single beam.
      const sinceJoin=elapsed-spreadMs-growMs;
      const orbit=reduced.matches ? 1 : smooth((sinceJoin+180)/520);
      const echo=reduced.matches ? 0 : 1-smooth(sinceJoin/650);
      const join=origin+.25;
      const travel=reduced.matches ? 0 : (sinceJoin%period)/period;
      // Pick up the incoming ribbon ink before introducing the softer spectrum.
      const tint=reduced.matches ? 1 : smooth((elapsed-70)/850);
      const intensity=reduced.matches ? 1 : .48+.52*smooth(elapsed/640);
      // Let the highlight overtake the palette so every hue passes through it.
      const colorTravel=reduced.matches ? 0 : (elapsed%(period*3))/(period*3);
      const gradient=ctx.createConicGradient(-Math.PI,width/2,height/2);
      for(const point of points){
        const grown=reduced.matches ? 1 : smooth((elapsed-point.arrival)/growMs);
        const distance=join+travel-point.p;
        const level=Math.max(beamLevel(distance),echo*beamLevel(distance+.5));
        point.alpha=peakOpacity*intensity*grown*((1-orbit)*.78+orbit*level);
        const hue=(point.p-colorTravel+1)%1;
        const color=colors[Math.floor(hue*colors.length)];
        point.rgb=tint===1 ? color : color.map((v,k)=>Math.round(ink[k]+(v-ink[k])*tint));
        gradient.addColorStop(point.angle,'rgba('+point.rgb+','+point.alpha+')');
      }
      ctx.globalAlpha=1;
      ctx.strokeStyle=gradient;
      ctx.lineWidth=lineWidth;
      ctx.stroke(path);
    }
    if(!reduced.matches)frame=requestAnimationFrame(paint);
  }

  function refresh(){
    if(!running || scattering)return;
    cancelAnimationFrame(frame);
    layout();
    paint(performance.now());
  }
  const resize=new ResizeObserver(refresh);
  new MutationObserver(refresh).observe(document.documentElement,{attributeFilter:['class']});
  document.addEventListener('visibilitychange',()=>{if(running&&!frame)paint(performance.now());});
  reduced.addEventListener('change',()=>scattering?hide():refresh());
  function hide(){
    running=scattering=false;
    resize.disconnect();
    cancelAnimationFrame(frame);
    frame=0;points=null;
    canvas.remove();
    mount.classList.remove('edge-lit');
  }
  return {
    resume(){
      if(running&&!scattering)return;
      hide();
      panel=mount.querySelector('.home-panel');
      panel.append(canvas);
      startedAt=performance.now();
      running=true;
      mount.classList.add('edge-lit');
      refresh();
      resize.observe(panel);
    },
    disperse(){
      if(!running||scattering)return;
      if(reduced.matches)return hide();
      scattering=true;
      const now=performance.now();
      for(const point of points){
        if(!point.drop && point.alpha>.01)release(point,now,120*point.seed);
      }
    },
    hide
  };
};
