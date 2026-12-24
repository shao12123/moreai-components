// Scheme 5 — ASCII light flow.
(() => {
  let dispersion;
  const main=document.querySelector('.main'),home=main.querySelector('.home');
  const layer=()=>document.createElement('canvas');
  const canvas=layer();
  canvas.className='home-galaxy home-flow';
  canvas.hidden=true;
  canvas.setAttribute('aria-hidden','true');
  main.insertBefore(canvas,home);
  const ctx=canvas.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const {min,max,cos,exp}=Math;
  const smooth=x=>(x=min(1,max(0,x)),x*x*(3-2*x));
  let active=false,raf=0,last=0,time=0,w,h,scale,dark;
  const ramp=' .:;i S SXX88##';
  const letters='MOREAI';
  const glyphs=ramp+letters;
  // Stable pseudo-random letter per grid cell or moving particle.
  function glyph(level,id){
    if(level!==5&&level!==7)return level;
    let h=Math.imul(id+1,0x9e3779b1);
    h=Math.imul(h^(h>>>16),0x85ebca6b);
    return ramp.length+(((h^(h>>>13))>>>0)%letters.length);
  }
  const halo=layer(),source=layer(),fog=source.getContext('2d');
  const haze=layer();
  const atlas=layer(),pen=atlas.getContext('2d');
  const {abs,sin,ceil,round}=Math;
  const period=11.5;
  const bell=x=>exp(-x*x);
  let cells=[],echoes=[],size,span;
  const tau=2*Math.PI;
  // Head and tail sweep the same arc-length coordinate. The edges trail
  // the centreline slightly, leaving a narrow tip on each departing ribbon.
  function exposure(t,k,f,edge){
    const enter=(k?0:.57)+2.58*f+.25*edge;
    const leave=(k?6.76:7.22)+3.25*f-.38*edge;
    return smooth((t-enter)/.52)*smooth((leave+.56-t)/.56);
  }
  const tones=atob(window.homeFlowData);
  function sample(u,v){
    const x=u*367,y=v*206,i=Math.floor(x)+368*Math.floor(y);
    const a=x%1,b=y%1;
    const row=k=>tones.charCodeAt(k)*(1-a)+tones.charCodeAt(k+1)*a;
    return ((1-b)*row(i)+b*row(i+368))/255;
  }
  // Cubic paths in main-canvas coordinates. Keep these independent of
  // the reference silhouette, including where the two returns overlap.
  function route(start,...curves){
    let [x,y]=start,length=0;
    const points=[{x,y,length}];
    for(const [ax,ay,bx,by,ex,ey] of curves){
      const sx=x,sy=y;
      for(let i=1;i<=64;i++){
        const t=i/64,k=1-t;
        const u=sx*k**3+3*ax*t*k*k+3*bx*t*t*k+ex*t**3;
        const v=sy*k**3+3*ay*t*k*k+3*by*t*t*k+ey*t**3;
        length+=Math.hypot(u-x,(v-y)/1.78);
        points.push({x:u,y:v,length});
        x=u;y=v;
      }
    }
    // Uniform travel distance along the curve.
    let j=1;
    return Array.from({length:257},(_,i)=>{
      const distance=i*length/256;
      while(j<points.length-1&&points[j].length<distance)j++;
      const a=points[j-1],b=points[j],f=(distance-a.length)/(b.length-a.length);
      return {u:a.x+f*(b.x-a.x),v:a.y+f*(b.y-a.y)};
    });
  }
  // Both splines pass through the same point, but keep separate exits.
  const paths=[
    route([.84,.93],[.78,.83,.72,.708,.636,.646],
      [.49,.54,.23,.536,0,.519]),
    route([1,.459],[.875,.5,.53,.514,.636,.646],
      [.713,.742,.84,.764,1,.837])
  ];
  // Upper margin centreline in the direction of travel.
  const crown=route([-.04,.026],[.09,.032,.144,.101,.244,.094],
    [.346,.087,.462,.031,.557,-.022]);
  function project(path,u,v){
    let best=Infinity,f=0,lane=0;
    for(let i=0;i<256;i+=4){
      const a=path[i],b=path[i+4],dx=b.u-a.u,dy=(b.v-a.v)/1.78;
      const x=u-a.u,y=(v-a.v)/1.78;
      const p=max(0,min(1,(x*dx+y*dy)/(dx*dx+dy*dy)));
      const d=(x-p*dx)**2+(y-p*dy)**2;
      if(d<best){
        best=d;f=(i+4*p)/256;
        lane=(dx*y-dy*x)/Math.hypot(dx,dy);
      }
    }
    return {f,d:Math.sqrt(best),edge:smooth(Math.sqrt(best)/.105),
      phase:-tau*2*f+.54*sin(38*lane),grain:2*sin(127*lane)};
  }
  function current(t,k,path,clock,pull){
    const visible=exposure(t,k,path.f,path.edge);
    if(!visible)return 0;
    const phi=path.phase+clock;
    const wave=.5+.5*cos(phi);
    const streak=.5+.5*cos(phi*2+path.grain);
    return visible*(.63+.42*wave+.23*streak**3+.09*pull);
  }
  function build(){
    if(!active)return;
    w=main.clientWidth;h=main.clientHeight;
    if(!w||!h)return;
    dark=document.documentElement.matches('.dark,.theme-dark');
    scale=min(2,devicePixelRatio);
    canvas.width=w*scale;canvas.height=h*scale;
    ctx.scale(scale,scale);
    const dy=max(4.8,min(8,w/184,h/146)),dx=.7*dy;
    size=ceil(1.5*dy*scale);span=size/scale;
    atlas.width=size*glyphs.length;atlas.height=size;
    pen.font='500 '+dy*scale+'px Menlo,monospace';
    const ink=AsciiLight.ribbonInk(dark);
    pen.fillStyle=ink.css;
    pen.textAlign='center';pen.textBaseline='middle';
    for(let i=1;i<glyphs.length;i++)pen.fillText(glyphs[i],size*(i+.5),size*.52);
    let seed=731;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    source.width=ceil(w/dx);source.height=ceil(h/dy);
    const field=fog.createImageData(source.width,source.height);
    const tint=fog.createImageData(source.width,source.height);
    cells=[];echoes=[];
    for(let y=dy/2;y<h;y+=dy)for(let x=dx/2;x<w;x+=dx){
      const u=x/w,v=y/h,q=rand();
      // One wide, softly feathered cross section with no secondary ridges.
      if(v<.19&&u<.61){
        const {f,d}=project(crown,u,v);
        const width=.025+.006*cos(4*f);
        const z=d/(width*1.16);
        const taper=smooth((1-f)/.22);
        const strength=.91*taper*bell(z)*(.9+.1*cos(tau*f));
        const index=4*(Math.floor(y/dy)*source.width+Math.floor(x/dx));
        tint.data.set(ink.rgb,index);
        tint.data[index+3]=round(255*min(1,strength));
        // Stable gaps become more frequent towards the feathered edges.
        const scatter=Math.abs(sin(x*12.9898+y*78.233)*43758.5453)%1;
        if(strength>.075&&scatter<.14+.61*strength)echoes.push({x,y,strength:strength*(.73+.48*q),
          offset:tau*f+.23*z});
      }
      // Only the reference determines where the main flow may appear.
      const tone=max(0,(sample(u,v)-.04)/.96);
      const upper=smooth((.54-v)/.10);
      const power=min(1.12,(1.12+.35*upper)*tone**(1.09-.31*upper));
      if(power<.034)continue;
      // Fade the title mask out before the shortcut row. The glass handles text contrast.
      const guard=.32+.68*smooth(max((abs(u-.5)-.29)*14,(v-.36)*10,(.205-v)*17));
      // The glow uses the same curved ridges as the glyphs, at grid resolution.
      const energy=power**2*(.45+.49*bell((u-.68)/.146));
      const i=4*(Math.floor(y/dy)*source.width+Math.floor(x/dx));
      field.data.set(ink.rgb,i);
      field.data[i+3]=round(255*min(1,energy)*guard);
      const left=project(paths[0],u,v),right=project(paths[1],u,v);
      const mix=smooth(.5+(right.d-left.d)/.095);
      const crossing=bell(left.d/.046)*bell(right.d/.046);
      cells.push({x,y,q,guard,power,left,right,mix,crossing});
    }
    dispersion=dark?null:AsciiLight.phaseMap(w,h,cells,
      p=>p.mix>.5?-p.left.phase:-p.right.phase-.8,p=>p.power);
    // Cache diffuse light separately so the outer edges lose glyph definition.
    fog.putImageData(tint,0,0);
    haze.width=ceil(w/3);haze.height=ceil(h/3);
    const soft=haze.getContext('2d');
    for(const [radius,gain] of [[.023,.066],[.008,.085]]){
      soft.filter='blur('+haze.height*radius+'px)';
      soft.globalAlpha=gain;
      soft.drawImage(source,0,0,haze.width,haze.height);
    }
    fog.putImageData(field,0,0);
    // Precompute both blur radii once per layout, including on high-DPI screens.
    halo.width=ceil(w/3);halo.height=ceil(h/3);
    const glow=halo.getContext('2d');
    for(const [blur,gain] of [[.032,.18],[.006,.28]]){
      glow.filter='blur('+halo.height*blur+'px)';
      glow.globalAlpha=gain;
      glow.drawImage(source,0,0,halo.width,halo.height);
    }
    paint(reduce.matches?4.8:time);request();
  }
  function paint(t){
    ctx.clearRect(0,0,w,h);
    const phase=t*tau/period;
    const pull=.5-.5*cos(phase*2);
    const accentOpacity=.49;
    ctx.globalAlpha=accentOpacity*.82*(.85+.12*sin(phase*2))*(dark?1:.59);
    ctx.drawImage(haze,0,0,w,h);
    for(const {x,y,strength,offset} of echoes){
      const light=strength*(.79+.21*cos(offset-phase*3));
      const level=min(9,round(1+7*light));
      ctx.globalAlpha=accentOpacity*min(.29,light*.30)*smooth(light/.48)*(dark?1:.66);
      ctx.drawImage(atlas,glyph(level,(x*16|0)+65536*(y*16|0))*size,0,size,size,x-span/2,y-span/2,span,span);
    }
    const glow=smooth((t-2.44)/.82)*smooth((7.1-t)/.85);
    ctx.globalAlpha=glow*(.66+.33*pull)*(dark?1:.46);
    ctx.drawImage(halo,0,0,w,h);
    const release=smooth((t-7.05)/3.8);
    const clock=phase*7-1.1*sin(phase*2)+release*9;
    for(const {x,y,q,guard,power,left,right,mix,crossing} of cells){
      const a=current(t,0,left,clock,pull),b=current(t,1,right,clock+.8,pull);
      const light=min(1,power*(a*mix+b*(1-mix)+.27*crossing*min(a,b))*(.94+.12*q));
      if(light<.055)continue;
      const level=min(14,max(1,round(1+light*13+(q-.5)*1.65)));
      ctx.globalAlpha=(.045+.92*light)*guard*(dark?1:.84);
      ctx.drawImage(atlas,glyph(level,(x*16|0)+65536*(y*16|0))*size,0,size,size,x-span/2,y-span/2,span,span);
    }
    // The broad foreground current runs left. The upper current
    // enters from the right, bends down and exits at the lower right.
    for(let i=0;i<1900;i++){
      const f=(i*.754877666+t/period*3-.044*sin(phase*2)+release*.43)%1;
      const k=i%2;
      const path=paths[k],n=Math.floor(256*f),mix=256*f-n;
      const a=path[n],b=path[n+1],dx=b.u-a.u,dy=(b.v-a.v)/1.78;
      const u=a.u+dx*mix,v=a.v+(b.v-a.v)*mix;
      const spread=k===0?.012+.115*u:.042;
      const lane=spread*sin(i*i*.2791+1.9*i);
      const offset=lane/Math.hypot(dx,dy);
      const px=u-offset*dy,py=v+offset*dx*1.78;
      if(px<=0||px>=1||py<=0||py>=1)continue;
      const density=sample(px,py);
      if(density<.12)continue;
      ctx.globalAlpha=exposure(t,k,f,smooth(abs(lane)/.105))*.55*density*smooth(f*8)*smooth((1-f)*9)*(dark?1:.62);
      ctx.drawImage(atlas,glyph(6+i%9,i)*size,0,size,size,px*w-span/2,py*h-span/2,span,span);
    }
    if(!dark)AsciiLight.edges(ctx,w,h,1.03,dispersion,clock);
    ctx.globalAlpha=1;
    window.renderComposerLens?.(canvas);
  }
  function request(){
    if(active&&!raf&&!document.hidden&&!reduce.matches)raf=requestAnimationFrame(draw);
  }
  function draw(now){
    raf=0;
    if(!active)return;
    if(now-last>=15){
      time=(time+min(.08,(now-last)/1000))%period;
      last=now;paint(time);
    }
    request();
  }
  new ResizeObserver(build).observe(main);
  new MutationObserver(build).observe(document.documentElement,{attributeFilter:['class']});
  document.addEventListener('visibilitychange',()=>{last=performance.now();request()});
  reduce.addEventListener('change',()=>{cancelAnimationFrame(raf);raf=0;build()});
  window.homeFlow={setActive(on){
    active=on;canvas.hidden=!on;
    cancelAnimationFrame(raf);raf=0;
    if(!on){dispersion=null;cells=[];echoes=[];canvas.width=canvas.height=0;return;}
    time=0;last=performance.now();build();
  }};
})();
