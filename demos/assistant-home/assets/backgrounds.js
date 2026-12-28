(() => {
  const key = 'moreai.assistant.background';
  const choices = [1, 2, 3, 4];
  const schemeLabels = ['ASCII 四角星','星河与创生之柱','ASCII 创生之柱','ASCII 光谱'];
  let scheme = 2;
  try {
    const saved = Number(localStorage.getItem(key));
    if (choices.includes(saved)) scheme = saved;
  } catch {}

  const preview = Number(new URLSearchParams(location.search).get("scheme"));
  if (choices.includes(preview)) scheme = preview;

  // 在组件库挂载工具栏前复用外观子菜单，沿用原来的开合与按键处理。
  const source = document.createElement('template');
  source.innerHTML = window.MoreAIPartialSources.toolbar;
  const appearance = source.content.querySelector('[data-menu-value="浅色模式"]').closest('[data-user-submenu]');
  const row = appearance.cloneNode(true);
  row.dataset.backgroundMenu = '';
  row.querySelector(':scope > span').textContent = '背景方案';
  row.querySelector('[data-menu-label]').textContent = '方案 '+scheme;
  const options = [...row.querySelectorAll('[data-menu-value]')];
  while(options.length<choices.length){
    const extra=options[options.length-1].cloneNode(true);
    options[options.length-1].after(extra);
    options.push(extra);
  }
  options.slice(choices.length).forEach(item=>item.remove());
  const check = options[0].querySelector('svg');
  choices.forEach((id, i) => {
    options[i].dataset.menuValue = '方案 '+id;
    options[i].textContent = '方案 '+id+' · '+schemeLabels[i];
    options[i].classList.toggle('is-on', id === scheme);
  });
  options[choices.indexOf(scheme)].append(check);
  appearance.after(row);
  window.MoreAIPartialSources.toolbar = source.innerHTML;

  const main = document.querySelector('.main');
  const stage = main.querySelector('.home-stage');
  const canvas = main.querySelector('.home-galaxy');
  const isAsciiGalaxy=()=>scheme===1||scheme===3;
  const isGalaxy=()=>isAsciiGalaxy()||scheme===2;
  const output=canvas.getContext('2d');
  let ctx=output;
  // Project the same particles into a low-resolution light buffer for both ASCII galaxies.
  // Only the glyphs reach the visible canvas and the composer lens.
  const field=document.createElement('canvas');
  const sample=field.getContext('2d',{willReadFrequently:true});
  const atlas=document.createElement('canvas');
  const cloudLetters='ertencoeedne';
  let coverage,flightLight;
  let grid=[],paths=null,dy,atlasDark,previousLight;
  function buildGrid(){
    dy=AsciiLight.rowHeight(w,h);
    const dx=dy*.7;
    field.width=Math.ceil(w/dx);field.height=Math.ceil(h/dy);
    sample.setTransform(1/dx,0,0,1/dy,0,0);
    grid=[];atlasDark=undefined;
    paths=null;
    previousLight=new Float32Array(field.width*field.height);
    flightLight=scheme===1 ? new Float32Array(previousLight.length) : null;
    const heading=main.querySelector(".home-title");
    const titleY=parseFloat(getComputedStyle(heading).top)+heading.offsetHeight/2;
    let state=871;
    const noise=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
    for(let row=0;row<field.height;row++)for(let col=0;col<field.width;col++){
      const x=(col+.5)*dx,y=(row+.5)*dy;
      const guard=.5+.5*smooth(Math.max((Math.abs(x-cx)-132)/32,(Math.abs(y-titleY)-10)/22));
      grid.push({x,y,burstLight:0,start:0,end:0,guard,q:noise(),letter:AsciiLight.ramp.length+Math.floor(noise()*AsciiLight.letters.length),feather:0});
    }
  }
  function sampleField(dark,dt,burst=false){
    const pixels=sample.getImageData(0,0,field.width,field.height).data;
    const response=reduce.matches||!dt?1:1-Math.exp(-dt*18);
    const brightness=1.15*(dark ? 1.08 : 1.12);
    for(let i=0;i<grid.length;i++){
      const c=grid[i];
      const target=pixels[i*4+3]/255;
      const previous=burst && dt ? c.burstLight : previousLight[i];
      const value=previous+response*(target-previous);
      if(burst)c.burstLight=value;
      else previousLight[i]=value;
      const k=i*4+3,stride=field.width*4;
      const neighbors=(pixels[k-stride]||0)+(pixels[k+stride]||0)
        +(i%field.width ? pixels[k-4] : 0)+((i+1)%field.width ? pixels[k+4] : 0);
      if(burst){
        // Separate thin ridges from broad luminous areas before compressing highlights.
        const local=neighbors/1020;
        if(!dark)c.ridge=smooth((local-.14)/.34);
        const detail=Math.max(0,value+1.05*(value-local));
        const tone=detail*(dark ? .89 : 1.065)/(1+.70*detail);
        c.end=tone*c.guard*(.68+.52*c.q);
      }else{
        c.start=clamp(value*brightness*c.guard*(1.32+.78*smooth(neighbors/105))*(.68+.52*c.q));
      }
    }
  }
  // Fix the exposure once per flight. A wide viewport can contain many more
  // cloud glyphs than galaxy glyphs, even at the same per-cell brightness.
  let burstGain=1;
  function matchBurstExposure(phase){
    let start=0,end=0;
    for(const c of grid){
      if(c.start>.012)start+=coverage[AsciiLight.glyphAt(c,c.start,phase)]*clamp(c.start*1.17);
      if(c.end>.012)end+=coverage[AsciiLight.glyphAt(c,c.end,phase)]*clamp(c.end*1.17);
    }
    return end ? Math.min(1,start/end) : 1;
  }
  function samplePillars(phase){
    const pixels=sample.getImageData(0,0,field.width,field.height).data;
    let galaxyInk=0,cloudInk=0;
    for(let i=0;i<grid.length;i++){
      const c=grid[i];
      if(c.start>.012)galaxyInk+=coverage[AsciiLight.glyphAt(c,c.start,phase)]*clamp(c.start*1.17);
      // Keep the reference's dark gaps between rays. Let only a few stray stars through.
      c.rx=(c.x-cloudX)/scale;
      c.ry=(c.y-cloudY)/scale;
      const radius=Math.hypot(c.rx,c.ry);
      c.wave=.081*radius+2.4*Math.sin(7*Math.atan2(c.ry,c.rx));
      const signal=cloudIntensity(c.rx,c.ry);
      const star=pixels[i*4+3]/255;
      c.base=Math.pow(signal,1.46);
      c.texture=.55+.9*c.q;
      c.end=(c.base*c.texture+.78*star*star)*c.guard;
      c.cloudGlyph=AsciiLight.chars.length+Math.floor((c.q*37%1)*cloudLetters.length);
      cloudInk+=coverage[c.cloudGlyph]*c.end*1.17;
    }
    // Match the departure frame even when the font rasterizer or viewport changes.
    const gain=cloudInk ? 1.045*galaxyInk/cloudInk : 0;
    for(const c of grid){
      c.end=clamp(c.end*gain);
      c.flowGain=gain*c.texture*c.guard;
    }
  }
  function drawCharacters(dark,dt,galaxyWeight){
    const phase=clock*2*Math.PI*10/7.5;
    if(atlasDark!==dark){
      const glyphs=scheme===1 ? AsciiLight.chars : AsciiLight.chars+cloudLetters;
      const tile=AsciiLight.prepareAtlas(atlas,dy,ratio,dark,glyphs);
      const rgba=atlas.getContext('2d').getImageData(0,0,atlas.width,tile).data;
      coverage=new Float32Array(glyphs.length);
      for(let i=3;i<rgba.length;i+=4)coverage[Math.floor(((i-3)/4%atlas.width)/tile)]+=rgba[i];
      atlasDark=dark;
      paths=null;
    }
    // Keep the paths fixed, but start sampling the flowing galaxy before landing.
    if(galaxyWeight>0 || (!paths && !grid.some(c=>c.start>.012))){
      renderScene(dark,0,0);
      sampleField(dark,galaxyWeight>0 ? dt : 0);
    }
    if(progress===0){
      paths=null;
    }else if(!paths || scheme===1){
      renderScene(dark,0,1);
      if(scheme===1){
        // Keep the original burst live while retaining the current flight paths.
        asciiBurst.paint(sample,cloudX,cloudY,scale,1);
        sampleField(dark,paths ? dt : 0,true);
        if(!paths)burstGain=matchBurstExposure(phase);
      }else samplePillars(phase);
      if(!paths)paths=asciiBurst.pair(grid,w,h,scheme===1);
    }
    const size=atlas.height,span=size/ratio;
    output.clearRect(0,0,w,h);
    // Both ASCII scenes use ribbonInk. Match the spectrum's stroke contrast
    // as the galaxy spreads across more cells during the transition.
    const lightBurst=scheme===1 && !dark;
    const contrast=lightBurst ? 1.11+.21*smooth(progress)+.56*progress*(1-progress) : 1;
    // Use the heavier end of the spectrum ramp along the settled nebula's ridges.
    const settled=lightBurst ? smooth((progress-.60)/.40) : 0;
    function stamp(c,x,y,light,letter,opacity=1){
      if(light<=.012)return;
      const ridge=settled ? settled*c.ridge*smooth((light-.10)/.28) : 0;
      const glyph=letter??AsciiLight.glyphAt(c,light*(1+.89*ridge),phase);
      const alpha=clamp(light*1.17)*(dark?1:.88)*opacity;
      output.globalAlpha=lightBurst ? Math.min(.88,alpha*contrast*(1+.22*smooth((light-.28)/.33)+.64*ridge)) : alpha;
      output.drawImage(atlas,glyph*size,0,size,size,x-span/2,y-span/2,span,span);
    }
    // Keep the boost confined to settled ridges, away from crossing glyphs.
    function peak(light){
      return 1+.22*smooth((light-.28)/.26);
    }
    if(!paths){
      for(const c of grid)stamp(c,c.x,c.y,c.start);
    }else if(scheme===1 && progress===1){
      for(const c of grid)stamp(c,c.x,c.y,c.end,undefined,burstGain*peak(c.end));
    }else{
      const moving={q:0,letter:0,feather:0};
      const cols=field.width,rows=field.height;
      if(flightLight)flightLight.fill(0);
      for(const p of paths){
        const {a,b}=p;
        const u=clamp((progress-p.delay)/p.duration);
        const t=smooth(u+p.skew*u*(1-u));
        const lift=4*t*(1-t);
        const x=a.x+p.dx*t+p.bendX*lift;
        const y=a.y+p.dy*t+p.bendY*lift;
        moving.q=a.q+(b.q-a.q)*t;
        moving.letter=t<a.q?a.letter:b.letter;
        const target=flightLight && p.target ? b.end : p.target;
        let light=p.source+(target-p.source)*t;
        if(light<=.012)continue;
        let glyph;
        if(scheme===3 && t>.25+.65*b.q){
          // Advect detail along the reference rays without moving their outlines.
          if(!reduce.matches && p.target){
            const wave=b.wave-clock*1.4;
            const factor=1+.015*Math.sin(.48*clock-b.wave*.24);
            const sample=cloudIntensity(b.rx*factor,b.ry*factor);
            const drift=(Math.pow(sample,1.46)-b.base)*b.flowGain;
            light+=t*t*(.32*drift+.23*p.target*Math.sin(wave));
          }
          // Use the galaxy's phase and glyph selection with the reference alphabet.
          const level=AsciiLight.glyphAt(moving,light,phase);
          glyph=AsciiLight.chars.length+(b.cloudGlyph-AsciiLight.chars.length+level)%cloudLetters.length;
        }
        if(!flightLight){
          stamp(moving,x,y,light,glyph);
          continue;
        }
        // Carry the light along each path, then draw one character per grid cell.
        // This keeps neighbouring symbols legible even where paths intersect.
        const gx=x/(dy*.7)-.5,gy=y/dy-.5;
        const col=Math.floor(gx),row=Math.floor(gy);
        const fx=gx-col,fy=gy-row;
        for(let j=0;j<2;j++){
          if(row+j<0||row+j>=rows)continue;
          const k=(row+j)*cols+col;
          const v=light*(j?fy:1-fy);
          if(col>=0 && col<cols)flightLight[k]+=v*(1-fx);
          if(col>=-1 && col+1<cols)flightLight[k+1]+=v*fx;
        }
      }
      if(flightLight){
        const settle=smooth((progress-.78)/.22);
        const overlap=4*progress*(1-progress);
        const gain=1+(burstGain-1)*smooth(progress);
        // Let nearby glyphs drift together. Ease to zero at both ends of the flight.
        const motion=reduce.matches ? 0 : overlap*overlap;
        const radius=dy*.16*motion;
        for(let i=0;i<grid.length;i++){
          const c=grid[i],value=flightLight[i];
          const flight=value/(1+.44*overlap*value);
          const light=flight+(c.start-flight)*galaxyWeight;
          if(light<=.012)continue;
          const wave=c.x*.021+c.y*.015+c.q*.8;
          const x=c.x+radius*.8*Math.sin(clock*1.23+wave);
          const y=c.y+radius*Math.cos(clock*1.06+wave-c.y*.028);
          const breath=1+.09*motion*Math.sin(clock*1.65+wave+c.q*1.7);
          stamp(c,x,y,light,undefined,gain*(1+settle*(peak(light)-1))*breath);
        }
      }
    }
    output.globalAlpha=1;
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = v => Math.max(0, Math.min(1, v));
  const smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  let seed;
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  const normal = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(6.283 * rand());

  const bandY=x=>.69-.59*x+.075*Math.sin(6*x);

  let flowTime=0;
  function moveGalaxy(point,speed){
    const x=(point.x+flowTime*speed)%1;
    const ripple=.006*Math.sin(16*x-flowTime*.57)+.003*Math.sin(27*x-flowTime*.73);
    point.flowX=x;
    point.flowY=point.y+bandY(x)-bandY(point.x)+ripple;
  }
  function advanceGalaxy(dt){
    flowTime+=dt;
    for(const s of stars){
      if(s.band)moveGalaxy(s,.0016+.0024*s.rate);
    }
    for(const g of dust){
      if(g.cloud){
        // Keep broad mist patches near their original lanes, even at the screen edges.
        const wave=flowTime*.39-14*g.x+g.bend*3;
        g.flowX=g.x+.012*Math.sin(wave);
        g.flowY=g.y+bandY(g.flowX)-bandY(g.x)+.009*Math.cos(wave);
      }else moveGalaxy(g,.003+.004*g.along);
    }
  }
  const dust=[];
  const mist=document.createElement('canvas');
  mist.width=mist.height=96;
  function paintMist(ink){
    const g=mist.getContext('2d');
    const gradient=g.createRadialGradient(48,48,0,48,48,48);
    const fade=getComputedStyle(canvas).getPropertyValue('--galaxy-fade').trim();
    for(let i=0;i<=16;i++){
      const r=i/16, strength=i===16?0:Math.exp(-4.5*r*r);
      gradient.addColorStop(r,`color-mix(in srgb, ${ink} ${strength*100}%, ${fade})`);
    }
    g.clearRect(0,0,96,96);
    g.fillStyle=gradient;
    g.fillRect(0,0,96,96);
  }

  // Preserve the opening star field and give foreground stars a nearer depth.
  const stars=[];
  let cachedInk;
  const centerU=736/2,centerV=1308/2;
  function populate(){
    seed=4287067980;
    for(let i=0;i<5424;i++){
      const x=rand(),band=rand()<.56 && i<4574;
      const y=band ? bandY(x)+normal()*(.038+rand()*.12) : rand();
      stars.push({x,y,band,alternate:i%2===0,flowX:x,flowY:y,phase:rand()*6.283,rate:.4+rand()*.9,
        size:.26+Math.pow(rand(),3.4)*1.23,alpha:.18+rand()*.82,delay:rand()*.32,
        bend:normal()*.09,beacon:rand()<.012});
    }
    seed=644437578;
    for(let i=0;i<7800;i++){
      const cloud=i<1250,depth=rand(),delay=rand()*.32,x=rand();
      const lane=rand()<.54 ? -.028 : .034;
      const y=bandY(x)+(cloud ? lane+.009*Math.sin(48*x)+normal()*.027 : normal()*(.012+rand()*.066));
      dust.push({x,y,flowX:x,flowY:y,depth,delay,along:rand(),cloud,
        size:cloud ? 5+rand()**3*86 : .5+rand()*.84,
        bend:normal()*.065,alpha:cloud ? .011 : .055+rand()*.32});
    }
    for(const s of stars){
      s.homeDepth=(rand()-.5)*(s.band?260:360);
      s.foreground=!s.band && (s.homeDepth>30 || s.homeDepth< -66);
      s.depth=s.homeDepth< -66 ? 4.5+rand()*4 : s.foreground ? .25+rand()*.89 : 1.42+rand()*2.9;
    }
    // Use the reference for destinations only. All visible light comes
    // from the same stars, fine grains and mist as the opening galaxy.
    const points=atob(window.nebulaPoints);
    const gasCount=2200;
    let i=0,gasIndex=points.length-4*gasCount;
    // The outer gas follows the same curved flights as the sharper rim grains.
    for(let j=0;j<gasCount;j++){
      const source=dust[j];
      dust.push({...source,cloud:true,outer:true,alpha:.014,size:rand()*54});
    }
    // Bright guide stars retain their positions relative to the three pillars.
    const guides=[[545,229],[269,514],[243,482],[303,102],[398,116],[440,504],[590,72],[499,1001]];
    for(const p of [...stars,...dust]){
      if(p.foreground)continue;
      const offset=p.outer?gasIndex:i;
      const high=points.charCodeAt(offset+2);
      p.power=points.charCodeAt(offset+3)/255;
      const spread=.6+4*(1-p.power)**2;
      p.u=points.charCodeAt(offset)+(high&3)*256-centerU+normal()*spread;
      p.v=points.charCodeAt(offset+1)+(high>>2)*256-centerV+normal()*spread;
      p.z=normal()*.08;
      if(p.beacon && guides.length){
        const [x,y]=guides.shift();
        p.u=x-centerU;p.v=y-centerV;p.power=1;p.z=0;p.guide=true;
      }
      if(p.outer)gasIndex+=4;
      else i+=4;
    }
  }

  let bandWidth=1;
  function fly(p,depth,progress){
    // A short forward dolly followed by staggered curved paths into the cloud.
    const zoom=depth/Math.max(.025,depth-progress*(p.foreground?1:.62));
    const burst=scheme===1 && progress===1;
    const t=p.foreground ? 0 : burst ? smooth((progress-.6*p.delay)/.81) : smooth((progress-p.delay)/.68);
    let startY=p.flowY;
    if(isAsciiGalaxy() && (p.band || p.cloud!==undefined)){
      const axis=bandY(p.flowX);
      startY=axis+(startY-axis)*(burst ? 1.22 : bandWidth);
    }
    let startX=p.flowX;
    // Let a small group of peripheral stars drift in from the upper left.
    if(isAsciiGalaxy() && !p.band && p.phase<1.45){
      startX*=.35;
      startY=.39*startY-.22*startX;
    }
    const x=cx+(startX*w-cx)*zoom,y=cy+(startY*h-cy)*zoom;
    if(!t){p.px=x;p.py=y;p.t=0;return zoom;}
    const arc=4*t*(1-t)*p.bend;
    const parallax=scale/(1+p.z*(1-progress));
    const dx=cloudX+(scheme===1?p.burstX:p.u)*parallax-x;
    const dy=cloudY+(scheme===1?p.burstY:p.v)*parallax-y;
    p.px=x+t*dx-arc*dy+driftX*p.z*t;
    p.py=y+t*dy+arc*dx+driftY*p.z*t;

    p.t=t;
    return zoom;
  }
  // Cache the faintest stars in reference space, using the galaxy palette.
  const grains=document.createElement('canvas');
  const grainData=atob(window.nebulaGrain);
  function grainAt(i){
    const pair=grainData.charCodeAt(i>>1);
    return (i%2?pair&15:pair>>4)/15;
  }
  // Sample the same two-pixel grain map as scheme 2, before its random jitter.
  function cloudIntensity(x,y){
    const u=(x+centerU)/2-.5,v=(y+centerV)/2-.5;
    if(u<0||u>=367||v<0||v>=653)return 0;
    const col=Math.floor(u),row=Math.floor(v),i=row*368+col;
    const a=u-col,b=v-row;
    const top=grainAt(i)*(1-a)+grainAt(i+1)*a;
    const bottom=grainAt(i+368)*(1-a)+grainAt(i+369)*a;
    return .64*(top*(1-b)+bottom*b);
  }
  function paintGrains(ink){
    grains.width=736;grains.height=1308;
    const g=grains.getContext('2d');
    g.fillStyle=ink;
    let state=854;
    const noise=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<grainData.length*2;i++){
      const brightness=grainAt(i);
      if(!brightness)continue;
      const x=(i%368)*2,y=Math.floor(i/368)*2;
      g.globalAlpha=brightness*(.4+.6*noise());
      g.fillRect(x+noise()*2,y+noise()*2,1.55,1.55);
    }
  }

  function drawDust(dark,progress){
    if(scheme!==1 && progress>.5){
      ctx.globalAlpha=smooth((progress-.5)/.5)*(dark ? .46 : .30);
      ctx.drawImage(grains,cloudX-centerU*scale,cloudY-centerV*scale,736*scale,1308*scale);
    }
    const unit=Math.min(w/1280,h/840);
    for(const g of dust){
      if(g.outer && !progress)continue;
      // Scale the number of grains with the projected area to preserve the narrow tips.
      if(scheme===1 && progress && (g.cloud || g.along>scale*scale*.28))continue;
      const zoom=fly(g,1.53+g.depth*2.6,progress);
      const {px:x,py:y,t}=g;
      if(g.cloud){
        const radius=g.size*unit*zoom*(1-t)+(9+g.size*.68)*scale*t;
        const outerOpacity=scheme===3 ? t : t*t;
        ctx.globalAlpha=g.outer ? (dark ? .016 : .009)*outerOpacity : g.alpha*(dark?1.72:1.96-.55*t)*(1+t*(g.power-.32));
        ctx.drawImage(mist,x-radius,y-radius,2*radius,2*radius);
      }else{
        const r=g.size*(zoom*(1-t)+1.06*t);
        ctx.globalAlpha=g.alpha*(dark?1:1.24)*(1+t*(g.power-.35));
        ctx.fillRect(x,y,r,r);
      }
    }
  }
  let w=0,h=0,ratio=1,goal=0,progress=0,frame=0,last=0,clock=0;
  let camera=0;
  function request() {
    if (!frame && isGalaxy() && !document.hidden) frame=requestAnimationFrame(draw);
  }
  function resize() {
    if (!isGalaxy()) return;
    w=main.clientWidth; h=main.clientHeight;
    ratio=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(w*ratio); canvas.height=Math.round(h*ratio);
    measure();
    output.setTransform(ratio,0,0,ratio,0,0);
    ctx=isAsciiGalaxy()?sample:output;
    if(isAsciiGalaxy()){
      if(scheme===1)asciiBurst.prepare(stars,dust);
      buildGrid();
    }
    request();
  }
  // The halo is drawn once per theme and shared by all luminous stars.
  const dot=document.createElement('canvas');
  dot.width=dot.height=16;
  // A soft circle of confusion for out-of-focus star cores, separate from bloom.
  const bokeh=document.createElement('canvas');
  bokeh.width=bokeh.height=64;
  const glow = document.createElement('canvas');
  glow.width=glow.height=64;
  function paintGlow(ink){
    const core=dot.getContext('2d');
    core.clearRect(0,0,16,16);
    core.fillStyle=ink;
    core.beginPath();core.arc(8,8,8,0,Math.PI*2);core.fill();
    const g=glow.getContext('2d');
    g.clearRect(0,0,64,64);
    const clear=getComputedStyle(canvas).getPropertyValue('--galaxy-fade').trim();
    const lens=bokeh.getContext('2d');
    lens.clearRect(0,0,64,64);
    const spot=lens.createRadialGradient(32,32,0,32,32,32);
    spot.addColorStop(0,ink);
    spot.addColorStop(.24,ink);
    spot.addColorStop(1,clear);
    lens.fillStyle=spot;
    lens.fillRect(0,0,64,64);
    // Concentric radial falloffs share a center and reach zero at each rim.
    for(const [radius,opacity] of [[32,.13],[19,.22],[10,.44],[6,.64]]){
      const gradient=g.createRadialGradient(32,32,0,32,32,radius);
      gradient.addColorStop(0,ink);
      gradient.addColorStop(1,clear);
      g.fillStyle=gradient;
      g.globalAlpha=opacity;
      g.fillRect(0,0,64,64);
    }
  }

  let sectionRect;
  let cx=0, cy=0, scale=1,finalScale=1,cloudX=0,cloudY=0,driftX=0,driftY=0;
  function measure(){
    const bounds=main.getBoundingClientRect();
    // Keep the nebula intact behind the page title.
    const section=main.querySelector('.home-section');
    if(section){
      const range=document.createRange();
      range.selectNodeContents(section);
      const r=range.getBoundingClientRect();
      sectionRect=[r.left-bounds.left-12,r.top-bounds.top-8,r.width+24,r.height+16];
    }else{
      sectionRect=null;
    }
    cx=bounds.width/2;
    cy=h*.49;
    // Keep the cloud horizontally centred on the glass shell.
    const composer=main.querySelector('.home-composer')?.getBoundingClientRect();
    cloudX=composer ? composer.left-bounds.left+composer.width/2 : cx;
    if(scheme===1){
      const restingCenter=parseFloat(stage.style.getPropertyValue('--scene-center-y'));
      cloudY=(Number.isFinite(restingCenter) ? restingCenter : cy)+32;
      // Include the outer feather above the uppermost tip.
      finalScale=1.12*Math.min(w/545,h/500,Math.max(1,cloudY)/243,1.9);
      return;
    }
    // The tallest pillar starts at row 225 of the reference, below scattered stars.
    finalScale=Math.min(w/815,h/950);
    cloudY=60+(centerV-225)*finalScale;
  }
  function draw(now) {
    frame=0;
    if(!isGalaxy() || document.hidden || !w || !h) return;
    const dt=Math.min(.15,(now-last)/1000);
    if(!reduce.matches && dt<(isAsciiGalaxy() ? .015 : .023)){request();return;}
    last=now;
    if(!reduce.matches) clock+=dt;
    const previous=progress;
    if(isAsciiGalaxy() && !reduce.matches){
      // Critically damped follow with continuous velocity on pointer reversal.
      const rate=4.2,decay=Math.exp(-rate*dt);
      progress=goal+((progress-goal)+(camera-goal)*rate*dt)*decay;
      camera=goal+(camera-goal)*decay;
      if(Math.abs(goal-progress)+Math.abs(camera-goal)<.001)camera=progress=goal;
    }else{
      progress+=(goal-progress)*(reduce.matches?1:1-Math.exp(-dt*3.2));
      if(Math.abs(progress-goal)<.002)progress=goal;
      camera=progress;
    }

    const galaxyWeight=scheme===1 ? 1-smooth(progress/.34) : Number(progress===0);
    if(!reduce.matches && galaxyWeight>0)advanceGalaxy(dt*galaxyWeight);
    driftX=reduce.matches?0:34*Math.sin(clock*.32);
    driftY=reduce.matches?0:21*Math.cos(clock*.41);
    const dark=document.documentElement.classList.contains('dark');
    bandWidth=dark ? 1.40 : 1.49;
    scale=isAsciiGalaxy() ? finalScale : finalScale/(1+.38*(1-progress));
    const tokens=getComputedStyle(document.documentElement);
    ctx.fillStyle=tokens.getPropertyValue(dark?'--color-white-1':'--color-brand-dark-10').trim();
    if(cachedInk!==ctx.fillStyle){
      cachedInk=ctx.fillStyle;
      paintMist(cachedInk);
      paintGrains(cachedInk);
      paintGlow(cachedInk);
    }
    if(isAsciiGalaxy())drawCharacters(dark,dt,galaxyWeight);
    else renderScene(dark,reduce.matches?0:progress-previous,progress);
    window.renderComposerLens?.(canvas);
    if(!reduce.matches)request();
  }
  function renderScene(dark,travel,progress){
    ctx.clearRect(0,0,w+8,h+8);
    drawDust(dark,progress);
    for(const s of stars){
      if(s.foreground && s.depth<=progress)continue;
      if(scheme===1 && progress && !s.foreground && s.delay>.32*scale*scale*.48)continue;
      const zoom=fly(s,s.depth,progress);
      const {px:x,py:y,t}=s;
      if(x<0||y<0||x>w||y>h)continue;
      // Thin only stationary decorations outside the opening galaxy, consistently across frames.
      if(scheme===1 && progress===0 && !s.band && s.alternate &&
          Math.abs(y/h-bandY(x/w))>.18)continue;
      const phase=clock*s.rate+s.phase;
      const flash=Math.pow(.5+.5*Math.sin(phase*2.6),9);
      const twinkle=.74+.19*Math.sin(phase*1.7)+.25*flash;
      const magnitude=s.alpha*s.alpha;
      const intensity=s.beacon ? .47+.48*magnitude : .13+.64*magnitude;
      const luminance=s.power||0;
      const alpha=clamp(twinkle*intensity*(.82+t*(luminance-.20))*(dark?1:1.48));
      const size=s.size*(dark?1:1.22-.14*t);
      const base=s.beacon ? .78+size*.78 : size*.92;
      const r=base*(1+.28*flash)*(Math.min(zoom,2.25)*(1-t)+t*(.74+.54*luminance));
      const blur=smooth((-s.homeDepth-10)/119)*(1-progress)*2.8;
      // Short shutter trails follow only the camera motion, never the idle twinkle.
      if(s.foreground && Math.abs(travel)>.0002){
        const shutter=Math.sign(travel)*Math.min(.065,Math.abs(travel)*.36*zoom/s.depth);
        ctx.globalAlpha=alpha*.42;
        ctx.strokeStyle=cachedInk;
        ctx.lineWidth=Math.min(1.4,r);
        ctx.beginPath();
        ctx.moveTo(x,y);
        ctx.lineTo(x-(x-cx)*shutter,y-(y-cy)*shutter);
        ctx.stroke();
      }
      if(scheme!==1 && s.guide && t>0){
        const extent=(6+5*s.size)*scale*t;
        ctx.globalAlpha=.56*t*twinkle;
        ctx.strokeStyle=cachedInk;
        ctx.lineWidth=.7;
        ctx.beginPath();
        ctx.moveTo(x-extent,y-extent);ctx.lineTo(x+extent,y+extent);
        ctx.moveTo(x-extent,y+extent);ctx.lineTo(x+extent,y-extent);
        ctx.stroke();
        ctx.drawImage(glow,x-2*extent,y-2*extent,4*extent,4*extent);
      }
      if(s.beacon || r>.85){
        const halo=r*(s.beacon?5.8:3.8)*(1+.14*flash)+blur*.7;
        ctx.globalAlpha=alpha*(.4+.6*magnitude)*(dark ? .74 : .61);
        ctx.drawImage(glow,x-halo,y-halo,halo*2,halo*2);
      }
      const soft=smooth(blur*.93);
      if(soft<1){
        ctx.globalAlpha=alpha*(1-soft);
        ctx.drawImage(dot,x-r,y-r,2*r,2*r);
      }
      if(soft>0){
        const spread=r*1.55+blur;
        ctx.globalAlpha=alpha*soft*Math.pow(1.55*r/spread,1.6);
        ctx.drawImage(bokeh,x-spread,y-spread,2*spread,2*spread);
      }
    }
    if(progress && sectionRect){
      ctx.save();
      ctx.globalCompositeOperation='destination-out';
      ctx.filter='blur(9px)';
      ctx.globalAlpha=.83*smooth(progress);
      ctx.fillRect(...sectionRect);
      ctx.restore();
    }
    ctx.globalAlpha=1;

  }
  function activate(){
    main.dataset.scheme=scheme;
    window.homeHands.setActive(false); // Its breakup helper is still used by scheme 4.
    canvas.hidden=!isGalaxy();
    window.homeSpectrum.setActive(scheme===4);
    window.homeFlow.setActive(scheme===5);
    cancelAnimationFrame(frame); frame=0;
    if(isGalaxy()){
      if(!stars.length) populate();
      goal=camera=progress=0;
      resize();
    }
  }
  document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-background-menu] [data-menu-value]');
    if(!btn) return;
    const next=Number(btn.dataset.menuValue.split(' ')[1]);
    btn.append(btn.closest('[data-background-menu]').querySelector('[data-menu-value] svg'));
    if(scheme===next) return;
    scheme=next;
    if(preview){
      const url=new URL(location.href);
      url.searchParams.set('scheme',scheme);
      history.replaceState(null,'',url);
    }
    try {localStorage.setItem(key,String(scheme));}catch{}
    activate();
  },true);
  // Give the full galaxy room to flow before the pointer reaches the sidebar.
  document.addEventListener('pointermove',e=>{
    if(!isGalaxy()) return;
    const box=main.getBoundingClientRect();
    const position=(e.clientX-box.left)/box.width;
    if(scheme===1 && !main.contains(e.target))return;
    const start=scheme===1 ? .18 : .05;
    const finish=scheme===1 ? .78 : scheme===3 ? .85 : .95;
    goal=clamp((position-start)/(finish-start));
    request();
  },{passive:true});
  new ResizeObserver(resize).observe(main);
  function align(){
    if(isGalaxy()){ measure(); request(); }
  }
  // The stage sets the editor's offset after its own resize observer runs.
  new MutationObserver(()=>{
    if(scheme===1)align();
  }).observe(stage,{attributes:true,attributeFilter:['style']});
  const home=main.querySelector('.home');
  home.addEventListener('scroll',align,{passive:true});
  new ResizeObserver(align).observe(home.querySelector('.home-composer-mount'));
  new MutationObserver(request).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',request);
  reduce.addEventListener('change',request);
  activate();
})();
