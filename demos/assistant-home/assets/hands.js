// Reconstruct both hands from the reference character intensities.
(() => {
  const main = document.querySelector('.main'), home = main.querySelector('.home');
  const canvas = document.createElement('canvas');
  canvas.className = 'home-galaxy home-hands';
  canvas.setAttribute('aria-hidden','true');
  const breakupOnly=document.currentScript.hasAttribute("data-breakup-only");
  if(!breakupOnly)main.insertBefore(canvas, home);
  const ctx = canvas.getContext('2d'), reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = x => Math.min(1,Math.max(0,x));
  const ease = x => (x=clamp(x), x*x*(3-2*x));
  const count=86*46, scatterSize=86*56, scatterStart=81*2*count;
  const approach=7.94, vanish=10.5, returnAt=vanish+.25, duration=returnAt+.75;
  let phase=0,poseAtBreak=1;
  let grid,active=false,frame=0,last=0,time=0;
  let width,height,dx,dy,cols,rows,noise,atlas,dark,ratio,title,composer;
  const ramp = " .:;i$S$SXX88##";
  function init(){
    const bytes=atob(window.homeHandData);
    grid=new Uint8Array(scatterStart+63*2*scatterSize);
    let cursor=0;
    for(let i=0;i<bytes.length;i++){
      const b=bytes.charCodeAt(i);
      if(!b){cursor+=2*bytes.charCodeAt(++i);continue;}
      grid[cursor++]=b>>4;
      grid[cursor++]=b&15;
    }
  }
  function layout(){
    const base=main.getBoundingClientRect();
    const region=selector=>{
      const r=home.querySelector(selector).getBoundingClientRect();
      return [r.left-base.left,r.top-base.top,r.right-base.left,r.bottom-base.top];
    };
    title=region('.home-title'); composer=region('.home-composer-mount');
  }
  function resize(){
    if(!active)return;
    width=main.clientWidth; height=main.clientHeight; ratio=Math.min(devicePixelRatio,2);
    canvas.width=width*ratio;canvas.height=height*ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    dy=Math.max(7,Math.min(12,width/120,height/90)); dx=dy*.70;
    cols=Math.ceil(width/dx);rows=Math.ceil(height/dy);

    let seed=7821;
    noise=Float32Array.from({length:cols*rows},()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296));
    layout();palette();
  }
  function palette(){
    if(!active)return;
    dark=document.documentElement.matches('.dark,.theme-dark');
    atlas=document.createElement('canvas');
    const size=Math.ceil(dy*1.5*ratio);
    atlas.width=size*ramp.length;atlas.height=size;
    const pen=atlas.getContext('2d');
    pen.font='500 '+(dy*ratio)+'px Menlo,monospace';
    pen.textAlign='center';pen.textBaseline='middle';pen.fillStyle=AsciiLight.ink(dark).css;
    for(let i=0;i<ramp.length;i++) pen.fillText(ramp[i],size*(i+.5),size*.52);
    request();
  }
  function sample(j,a,b){
    return (grid[j]*(1-a)+grid[j+1]*a)*(1-b)+(grid[j+86]*(1-a)+grid[j+87]*a)*b;
  }
  // Both scenes sample the same 24 fps breakup, including the transition
  // from interpolated brightness to individual, sharply separated cells.
  function scatterAt(elapsed){
    if(!grid)init();
    const frame=Math.min(61.999,(approach+elapsed)*24-190);
    const start=scatterStart+Math.floor(frame)*2*scatterSize;
    const sharpness=ease(elapsed/.58);
    function read(right,col,row){
      if(row<0||row>=55||col<0||col>=85)return 0;
      const base=start+(right?scatterSize:0);
      const j=base+Math.floor(row)*86+Math.floor(col);
      const a=sample(j,col%1,row%1),b=sample(j+2*scatterSize,col%1,row%1);
      const smooth=a+(b-a)*(frame%1);
      const sharp=grid[base+Math.round(row)*86+Math.round(col)];
      return (smooth+(sharp-smooth)*sharpness)/15;
    }
    return {read,blend:ease(elapsed/.22),opacity:1-ease((elapsed-1.66)/.9)};
  }
  window.asciiBreakup={scatterAt,duration:Math.round((vanish-approach)*1000)/1000};
  if(breakupOnly)return;
  function paint(t,amount,opacity){
    ctx.clearRect(0,0,width,height);
    const hasLens=!!mount.querySelector(".has-lens");
    const size=atlas.height,span=size/ratio,mid=width/2;
    const frame=amount*80,start=Math.floor(frame)*2*count,end=Math.min(80,Math.floor(frame)+1)*2*count;
    const mix=frame%1,tick=Math.floor(t*4);
    const sx=width/980,sy=Math.max(.1,Math.min((height-134)/668,sx*1.12));
    const stretch=Math.max(0,1-sy/sx),offset=Math.max(0,(height-134-sy*668)*.36);
    const breaking=phase>=approach&&phase<vanish;
    const breakup=breaking?scatterAt(phase-approach):null;
    const blend=breakup?breakup.blend:0;
    // Keep the breakup aligned to the current pose when clicking mid-approach.
    const retreat=1-ease((amount-.16)/.76);
    for(let i=0;i<noise.length;i++){
      const q=noise[i],r=noise[(i*37+123)%noise.length];
      const x=(i%cols)*dx,y=Math.floor(i/cols)*dy;
      const right=x>mid,edge=Math.min(x,width-x)/width;
      const sourceX=x/sx+(right?-1:1)*stretch*430*edge*(1-2*edge);
      const u=Math.max(0,Math.min(84.999,sourceX/5.736-.685-(right?85:0)));
      const v=(y-offset)/sy/8.188-.86-(right?40:0);
      const textFade=ease((Math.abs(x-mid)-131)/40)+ease((Math.abs(y-(title[1]+title[3])/2)-16)/18);
      let contrast=(.24+.76*clamp(textFade))*(dark?1:.96);
      if(!hasLens&&x>composer[0]&&x<composer[2]&&y>composer[1]&&y<composer[3])contrast*=.42;
      // Decorations have an independent clock and are never faded with the hands.
      if(q<=.009){
        ctx.globalAlpha=(.18+.09*Math.sin(r*45+t))*contrast;
        ctx.drawImage(atlas,(1+Math.floor(r*5))*size,0,size,size,x-span/2,y-span/2,span,span);
      }
      if(!opacity)continue;
      let value=0;
      if(blend<1&&v>=0&&v<45){
        const p=(right?count:0)+Math.floor(v)*86+Math.floor(u);
        value=(sample(start+p,u%1,v%1)*(1-mix)+sample(end+p,u%1,v%1)*mix)/15;
      }
      if(breaking){
        const col=u+(right?-1:1)*retreat*23;
        const row=v+(right?7:0)+(right?-13:11)*retreat;
        const scatter=breakup.read(right,col,row);
        value+=(scatter-value)*blend;
      }
      if(value<.055)continue;
      if(!dark) value=Math.pow(value,.86);
      const flicker=noise[(i+tick*13)%noise.length];
      const level=Math.min(14,Math.max(1,Math.round(1+value*13+(q-.5)*(1.65-.8*blend))+(flicker<.04&&!breaking?1:0)));
      ctx.globalAlpha=clamp((.045+(.92-.04*blend)*value)*opacity*contrast);
      ctx.drawImage(atlas,level*size,0,size,size,x-span/2,y-span/2,span,span);
    }
    if(!dark)AsciiLight.edges(ctx,width,height,.23);
    ctx.globalAlpha=1;
    window.renderComposerLens?.(canvas);
  }
  function request(){
    if(active&&!frame&&!document.hidden)frame=requestAnimationFrame(draw);
  }
  function draw(now){
    frame=0;
    const dt=Math.min(.1,(now-last)/1000);
    if(!reduce.matches&&dt<.031){request();return;}
    last=now;
    if(reduce.matches){phase=0;time=0;}
    else{
      time+=dt;
      phase=(phase+dt)%duration;
    }
    if(phase<approach)poseAtBreak=1;
    const amount=phase<approach?clamp(phase/7.92):phase<vanish?poseAtBreak:0;
    const opacity=phase<vanish?1-ease((phase-9.6)/.9):ease((phase-returnAt)/.75);
    paint(time,amount,opacity);
    if(!reduce.matches)request();
  }
  const mount=home.querySelector('.home-composer-mount');
  mount.addEventListener('click',e=>{
    if(!active||reduce.matches||phase>=approach||!e.target.closest('.home-panel')||
       e.target.closest('button,a,[role="button"]'))return;
    poseAtBreak=clamp(phase/7.92);
    phase=approach;
    request();
  });
  home.addEventListener('scroll',()=>{if(active){layout();request();}},{passive:true});
  new ResizeObserver(resize).observe(main);
  new ResizeObserver(()=>{if(active){layout();request();}}).observe(mount);
  new MutationObserver(palette).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  reduce.addEventListener('change',request);
  document.addEventListener('visibilitychange',request);
  window.homeHands={setActive(on){
    active=on;canvas.hidden=!on;
    cancelAnimationFrame(frame);frame=0;
    if(!on){canvas.width=canvas.height=0;return;}
    if(!grid)init();
    phase=time=0;poseAtBreak=1;last=performance.now();resize();
  }};
})();
