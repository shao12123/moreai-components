// Scheme 4: animate light travelling through a fixed grid of characters.
(() => {
  const main=document.querySelector('.main');
  const layer=()=>document.createElement('canvas');
  const canvas=main.querySelector('.home-spectrum'),atlas=layer();
  const field={width:664,height:374};
  const ctx=canvas.getContext('2d');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const {min,max,sin,cos,round,abs}=Math;
  const {ramp,letters,chars,rowHeight,prepareAtlas,glyphAt}=AsciiLight;
  const cycle=3.9, glyphPeriod=7.5;
  const waveDensity=.5,flowSpeed=.7;
  let frame=0,last=0,time=0,finished=false;
  let contactY,ribbonLanded=false;
  let w,h,dark,starX,starY,size,span,starClip,cells=[];
  const smooth=x=>(x=min(1,max(0,x)),x*x*(3-2*x));
  const origin=182,travel=2.65,hold=1.2,softness=.27;
  const retreatStart=2, retreatFeather=72;
  let retreatLength=0,openingCells=[];
  let powerMap,progress,trough,coreScale;
  // Widen the density field, not the glyphs. Each shoulder follows the
  // same travel clock as the point that supplied its ink.
  const shoulderTaps=Array.from({length:10},(_,i)=>{
    const d=3*(i+1);
    return {offset:d*field.width,weight:Math.exp(-.5*(d/12)**2)};
  });
  // The reference only supplies colour and silhouette. Motion remains
  // parameterized by the existing pair of elliptical trajectories.
  const emission=new Uint8Array(480*270*3);
  const encoded=atob(window.spectrumLight);
  for(let i=0,j=0;i<encoded.length;){
    const red=encoded.charCodeAt(i++);
    if(!red){j+=3*encoded.charCodeAt(i++);continue;}
    emission[j++]=red-1;
    emission[j++]=encoded.charCodeAt(i++);
    emission[j++]=encoded.charCodeAt(i++);
  }
  // Remove the fixed -60° spike from the source once. Interpolate between
  // its two sides so the bands crossing underneath keep their own timing.
  const planeAngle=Math.PI/6;
  for(let y=0;y<270;y++){
    const center=239.2-(y-135)*Math.tan(planeAngle);
    const left=Math.floor(center-2),right=Math.ceil(center+2);
    for(let x=left+1;x<right;x++){
      const t=(x-left)/(right-left);
      for(let k=0;k<3;k++){
        const base=y*480*3+k,i=base+3*x;
        const fill=emission[base+3*left]*(1-t)+emission[base+3*right]*t;
        emission[i]=min(emission[i],round(fill));
      }
    }
  }
  // Suppress the two shallow rays baked into the source, too.
  const crossRays=[[.18,155,1.2],[-.32,113,.85]];
  for(const [angle,length] of crossRays){
    const reach=Math.ceil(length*.56*cos(angle));
    for(let dx=-reach;dx<=reach;dx++){
      const center=134.6+dx*Math.tan(angle);
      const top=Math.floor(center-1.6),bottom=Math.ceil(center+1.6);
      for(let y=top+1;y<bottom;y++){
        const t=(y-top)/(bottom-top);
        for(let k=0;k<3;k++){
          const x=3*(240+dx)+k,i=y*1440+x;
          const fill=emission[top*1440+x]*(1-t)+emission[bottom*1440+x]*t;
          emission[i]=min(emission[i],round(fill));
        }
      }
    }
  }
  function sample(x,y,k){
    const u=Math.floor(x),v=Math.floor(y),dx=x-u,dy=y-v;
    const i=3*(v*480+u)+k;
    return (1-dy)*((1-dx)*emission[i]+dx*emission[i+3])
          +dy*((1-dx)*emission[i+1440]+dx*emission[i+1443]);
  }
  function startWeight(u,v){
    const reach=abs(u)+(u*v<0 ? .66 : .38)*abs(v);
    // Let the width change along the sweep, well before it reaches the turn.
    return smooth((reach-100)/158);
  }
  // Normalize one half of the symmetric kernel for each ribbon shoulder.
  function falloff(sigma){
    const weights=Array.from({length:17},(_,i)=>Math.exp(-.5*(2*i/sigma)**2));
    const total=2*weights.reduce((a,b)=>a+b)-weights[0];
    return weights.map(w=>w/total);
  }
  const innerWeights=falloff(6),outerWeights=falloff(14);
  function prepareFlow(){
    const width=field.width,r=width/2;
    coreScale=r/240;
    powerMap=new Float32Array(width*field.height);
    progress=new Float32Array(powerMap.length);
    trough=new Float32Array(powerMap.length);
    const sy=min(coreScale,1.015);
    // Trace each turn in poster coordinates. Store one arc-length clock per
    // pixel for both the entering and trailing edges, including the reflections.
    const distances=new Float32Array(powerMap.length).fill(Infinity);
    function curve(knots,sx,sy,steps){
      let [x,y]=knots[0],length=0;
      const points=[];
      for(const [ax,ay,bx,by,ex,ey] of knots.slice(1)){
        const ox=x,oy=y;
        for(let k=1;k<=steps;k++){
          const t=k/steps,s=1-t;
          const u=ox*s**3+3*ax*s*s*t+3*bx*s*t*t+ex*t**3;
          const v=oy*s**3+3*ay*s*s*t+3*by*s*t*t+ey*t**3;
          length+=Math.hypot((u-x)*sx,(v-y)*sy);
          points.push({x:u*sx,y:v*sy,length});
          x=u;y=v;
        }
      }
      return {points,length};
    }
    function trace(begin,end,knots){
      const {points,length}=curve(knots,coreScale,sy,180);
      for(const p of points){
        const f=begin+(end-begin)*p.length/length;
        for(let y=max(-135,round(p.y)-35);y<=min(135,round(p.y)+35);y++){
          for(let x=max(1-r,round(p.x)-42);x<=min(r-1,round(p.x)+42);x++){
            const id=(origin+y)*width+r+x;
            const d=((x-p.x)/coreScale)**2+((y-p.y)/sy)**2;
            if(d>=distances[id])continue;
            const opposite=(origin-y)*width+r-x;
            distances[id]=distances[opposite]=d;
            progress[id]=progress[opposite]=f;
          }
        }
      }
    }
    trace(0,.23,[[-80,143],[-150,98,-203,52,-251,-9]]);
    trace(.20,.59,[[-241,-130],[-159,-134,25,-37,93,24],[110,40,114,60,99,64]]);
    trace(.59,.84,[[99,64],[60,71,-69,-7,-66,-39]]);
    trace(.84,1,[[-66,-39],[-61,-64,15,-3,24,8],[31,18,8,6,0,0]]);
    trace(.42,.67,[[138,79],[141,43,74,-19,8,-51],[-81,-96,-141,-75,-134,-45]]);
    trace(.67,.92,[[-134,-45],[-117,-9,-46,35,12,52],[67,69,73,20,0,0]]);
    for(let j=0;j<field.height;j++)for(let i=0;i<width;i++){
      const id=j*width+i,u=(i-r)/coreScale,v=(j-origin)/sy;
      if(v<=-135||v>=178)continue;
      // Continue the ribbon beyond the bottom of the source texture.
      // Follow its local tangent and reuse the upstream motion coordinates.
      const tail=u<0&&v>117;
      const offset=tail?v-117:0;
      const x=min(478.999,u+240-1.36*offset-.004*offset*offset);
      const y=tail?252:min(268.999,v+135);
      if(x<0)continue;
      if(tail||v>132){
        const upstream=(origin+round((tail?117:132)*sy))*width+round(r+(x-240)*coreScale);
        distances[id]=distances[upstream];
        progress[id]=tail?max(0,progress[upstream]-.0012*offset):progress[upstream];
      }
      const red=sample(x,y,0),green=sample(x,y,1),blue=sample(x,y,2);
      const peak=max(red,green,blue);
      if(peak<5&&progress[id]>.45)continue;
      // Feather the four outer starts without widening the central turns.
      const feather=startWeight(u,v);
      const edge=v<0?smooth((135+v)/(u>0?21:3+2*feather)):
        tail?smooth((178-v)/36)*smooth((-u-10)/40):
        smooth((135+26*smooth((u-150)/60)-v)/(3+29*smooth((u-150)/60)));
      // Preserve bright magenta highlights while keeping the blue rear arcs dim.
      const light=.52*red+.36*green+.12*blue;
      powerMap[id]=min(1.08,light/155)*edge*smooth((peak-7)/22);
      // The main sweep passes close to a returning reflection. Keep its
      // original path coordinate through that overlap.
      if(u*v>0){
        const a=abs(u),b=abs(v);
        const center=40+.61*a-.00099*a*a;
        const fade=8+5*smooth((a-24)/36);
        const blend=smooth(a/16)*smooth((8+fade-abs(b-center))/fade);
        progress[id]+=blend*(.20+.35*(240-a)/340-progress[id]);
      }
      const f=progress[id];
      const outer=1-smooth((f-.28)/.17);
      if(distances[id]===Infinity){
        powerMap[id]=0;continue;
      }
      if(outer||feather){
        // Widen the luminous shoulders as a crest passes. In the trough,
        // the edges recede first while the centreline stays visible.
        const normal=u*v<0?[-.66,.75]:[-.33,.94];
        const shoulder=offset=>{
          const sx=max(0,min(478.99,x+offset*normal[0]));
          const sy=max(0,min(268.99,y+offset*normal[1]));
          return (.52*sample(sx,sy,0)+.36*sample(sx,sy,1)+.12*sample(sx,sy,2))/155;
        };
        const local=powerMap[id];
        const near=max(shoulder(-2.6),shoulder(2.6));
        const wide=near*edge;
        let profile=local+outer*(.16*local+.32*max(0,wide-local));
        if(feather){
          // Two falloff scales like scheme 5, applied to glyph values only.
          // Sample symmetrically across the ribbon, keeping its core in place.
          // Contract the sampling footprint itself, keeping the ridge in place.
          const spread=.32+.68*feather;
          let mid=0,fringe=0;
          for(let tap=0;tap<innerWeights.length;tap++){
            const k=tap*2*spread;
            const value=k ? shoulder(-k)+shoulder(k) : shoulder(0);
            mid+=value*innerWeights[tap];
            fringe+=value*outerWeights[tap];
          }
          const gradient=.48*local+edge*(.78*mid+.65*fringe);
          profile+=feather*(2-feather)*(gradient-profile);
        }
        powerMap[id]=min(1.2,profile);
        const side=smooth((Math.sqrt(distances[id])-1.8)/(u*v<0?14:5));
        const floor=(.46-outer*(.08+.18*side))*local/max(.001,powerMap[id]);
        trough[id]=floor+feather*(.56-floor);
      }else trough[id]=.46;
      if(Math.hypot(u,v)<4)progress[id]=1;
    }
    // Average along the curved outer ridges so local changes in the source
    // width do not show up as steps. Leave the central turns untouched.
    const profileMap=distances;
    profileMap.set(powerMap);
    for(let j=0;j<field.height;j++)for(let i=0;i<width;i++){
      const u=(i-r)/coreScale,v=(j-origin)/sy;
      const weight=startWeight(u,v);
      if(!weight||v<=-135||v>=178)continue;
      const id=j*width+i;
      const slope=u*v<0 ? -.82 : .61-.00198*abs(u);
      const curvature=u*v<0 ? 0 : -.00099*Math.sign(u);
      let sum=0,total=0;
      for(let k=-32;k<=32;k+=4){
        const x=i+round(k*coreScale);
        const y=j+round(k*sy*(slope+curvature*k));
        if(x<0||x>=width||y<0||y>=field.height)continue;
        const w=outerWeights[abs(k)/2];
        sum+=w*profileMap[y*width+x];
        total+=w;
      }
      powerMap[id]+=.8*smooth(weight*3)*(sum/total-profileMap[id]);
    }
    // The lower-right sweep narrows along its centreline. Set the width
    // independently of the travelling highlights so its shoulders taper together.
    for(let i=round(r+88*coreScale);i<width;i++){
      const u=(i-r)/coreScale;
      const blend=smooth((u-88)/32)*smooth((238-u)/38);
      const t=smooth((u-72)/166);
      const center=117+.32*(u-160)-.0011*(u-160)**2;
      const sigma=3.6+7*t;
      for(let j=round(72*sy);j<=round(162*sy);j++){
        const id=(origin+j)*width+i;
        const v=j/sy,d=(v-center)/sigma;
        const weight=blend*smooth((v-72)/15);
        const profile=(.78*Math.exp(-.5*d*d)+.32*Math.exp(-.16*d*d))*smooth((162-v)/15);
        powerMap[id]+=.88*weight*(profile-powerMap[id]);
        progress[id]+=weight*(.20+.35*(240-u)/340-progress[id]);
        trough[id]+=weight*(.38+.18*t-trough[id]);
      }
    }
    // Keep the centre clear of the innermost ellipse.
    for(let y=-26;y<=26;y++)for(let x=-57;x<=57;x++){
      const u=x/coreScale,v=y/sy;
      const radius=Math.hypot(u/30,(v-.39*u)/9.4);
      powerMap[(origin+y)*width+r+x]*=smooth((radius-1)/.23);
    }
    // Remove only the outer filament of the right-hand pair. The gap
    // widens at the bend, so taper the cut on the side facing the inner arc.
    for(let x=0;x<=145*coreScale;x++){
      const u=x/coreScale;
      const ridge=-63+.473*u+.00253*u*u;
      const extent=smooth((u-1)/15)*smooth((145-u)/16);
      const inside=min(15,3.4+.055*u+.21*max(0,u-85));
      for(let y=Math.floor((ridge-16)*sy);y<=(ridge+inside)*sy;y++){
        const d=y/sy-ridge;
        const weight=smooth((d+16)/7)*smooth((inside-d)/(inside*.53));
        powerMap[(origin+y)*width+r+x]*=1-extent*weight;
      }
    }
    // Clear the two faint rear arcs in the source before drawing the
    // foreground turns. Feather the cut where it meets the diagonal sweep.
    const rearRadius=22;
    function clearRearArc(knots){
      const {points}=curve(knots,1,1,100);
      for(const {x,y} of points){
        const left=round((x-rearRadius)*coreScale),right=round((x+rearRadius)*coreScale);
        for(let j=round((y-rearRadius)*sy);j<=round((y+rearRadius)*sy);j++){
          const dy2=(j/sy-y)**2;
          for(let i=left;i<=right;i++){
            const id=(origin+j)*width+r+i;
            if(!powerMap[id])continue;
            const u=i/coreScale,d2=(u-x)**2+dy2;
            if(d2>=rearRadius**2)continue;
            const gap=40+.61*abs(u)-.00099*u*u-Math.sign(x)*j/sy;
            const keep=1-smooth((rearRadius-Math.sqrt(d2))/5)*smooth((gap-6)/11);
            powerMap[id]=min(powerMap[id],keep*rearSource[id]);
          }
        }
      }
    }
    // Reuse the projection buffer so overlapping samples apply the cut only once.
    const rearSource=distances;
    rearSource.set(powerMap);
    clearRearArc([[-117,-95],[-139,-92,-148,-68,-148,-39],
      [-148,16,-92,61,-8,99]]);
    clearRearArc([[8,-99],[90,-60,146,-26,146,33],
      [142,63,132,89,115,95]]);
    // The source texture still contains both returning strands. Remove the
    // ring in tilted poster coordinates, protecting the diagonal main ridges.
    for(let j=-105;j<=105;j++)for(let i=-210;i<=210;i++){
      const u=abs(i)/coreScale, v=(i<0?-j:j)/sy;
      const ridge=40+.61*u-.00099*u*u;
      const radius=Math.hypot(u/120,(v-.49*u)/40);
      const cut=smooth((radius-.49)/.21)*smooth((2.08-radius)/.37)*smooth((151-u)/20);
      const gap=1-smooth(u/34)*smooth((v-ridge+17)/11);
      powerMap[(origin+j)*width+r+i]*=1-cut*gap;
    }
    // Smooth small changes in projection at turns while respecting the
    // dark gaps between separate strands.
    const original=progress.slice();
    for(let id=0;id<progress.length;id++){
      if(!powerMap[id]||original[id]===1)continue;
      let value=0,weight=0;
      for(let dy=-6;dy<=6;dy+=2)for(let dx=-8;dx<=8;dx+=2){
        const n=id+dx+width*dy;
        if(!powerMap[n]||original[n]===1||abs(original[n]-original[id])>.28)continue;
        const w=powerMap[n]/(1+.03*(dx*dx+dy*dy));
        value+=w*original[n];weight+=w;
      }
      if(weight)progress[id]=value/weight;
    }
  }
  function timing(id,u,v,f=progress[id],floor=trough[id]){
    const phase=waveDensity*(31*f+26*max(0,f-.55)**2)+2.7*min(1,f/.39);
    // Skip the time previously spent travelling around the deleted bends.
    const arrive=travel*(min(f,.395)+.18*max(0,f-.395));
    // One distance axis for both ends of the main ribbon. The former
    // turn coordinates are used only for the texture and the entrance.
    const along=abs(.91*u+.415*v);
    const outer=smooth((abs(.415*u-.91*v)-64)/50);
    // Let the first crest through, then retire it from the ends inward
    // before the periodic wave can brighten the same stretch again.
    const fadeAt=1.52+.0028*max(0,320-along);
    return {phase,arrive,along,outer,fadeAt,leave:travel*f,floor};
  }
  function bezier(u,a,b){
    const v=1-u;
    return 3*u*v*(a*v+b*u)+u*u*u;
  }
  // Cubic Bézier (.12, .015, .75, .60) keeps the initial slope with a gentler finish.
  function easeIn(t){
    if(t<=0||t>=1)return min(1,max(0,t));
    // Solve x(u) for elapsed time before sampling y(u).
    let lo=0,hi=1;
    for(let i=0;i<20;i++){
      const u=(lo+hi)/2;
      const x=bezier(u,.12,.75);
      if(x<t)lo=u;
      else hi=u;
    }
    const u=(lo+hi)/2;
    return bezier(u,.015,.60);
  }
  const sweepDuration=travel+softness;
  function sweep(t){
    return sweepDuration*easeIn(t/sweepDuration);
  }
  function coverage(head,tail,distance,{arrive:at,leave:exit,feather,edge,outer}){
    const width=softness+.14*(1-smooth((at/travel-.22)/.14));

    // As in scheme 5, the softer edges arrive later and withdraw first.
    const enter=smooth((head-at-.25*edge)/(width+(.52-width)*feather));
    const duration=width+(.56-width)*feather;
    const end=min(sweepDuration,exit+duration-.38*edge*min(1,at/.38));
    const leave=smooth((tail-end+duration)/duration);
    const ribbon=smooth(distance);
    return enter*(ribbon*(1-outer)+(1-leave)*outer);
  }
  // The upper half of a four-point star. The two side tips follow the
  // composer corners, and the vertical tip fades only above the heading.
  const revealSeconds=1.8, revealStart=retreatStart+.22;
  // Cycle distinct atlas glyphs independently of brightness. Adjacent entries
  // in the opening's luminance ramp can represent the same character.
  const starGlyphs=Array.from('MX8OS#ER$AIX',ch=>chars.indexOf(ch));
  function buildStar(cx,base,rx,titleTop,dx,dy){
    const extra=min(titleTop,rx*.32);
    const height=base-titleTop+extra;
    // Shorten only the fade above the heading, keeping the star geometry intact.
    const fadeHeight=max(1,extra*.54);
    const power=.60;
    starClip=new Path2D();
    starClip.rect(cx-rx,base-height,2*rx,height);
    for(let j=0;(j+.5)*dy<height;j++){
      const rise=(j+.5)*dy;
      const v=rise/height;
      const halfWidth=rx*(1-v**power)**(1/power);
      const tipFade=1-smooth((rise-(base-titleTop))/fadeHeight);
      if(!tipFade)break;
      for(let i=0;(i+.5)*dx<halfWidth;i++){
        const offset=(i+.5)*dx;
        const radius=((offset/rx)**power+v**power)**(1/power);
        // Let the lateral tips stay visible longer without lifting the centre.
        const wing=smooth((offset/rx-.36)/.4);
        const edge=1-smooth((offset/halfWidth)**1.35);
        const fade=tipFade*edge**(1-.42*wing);
        const q=((i*131+j*379+i*j*29)%997)/997;
        // Vary ink by position, independently of the changing glyphs.
        const shade=.52+.48*((i*73+j*109+i*j*31+47)%211)/210;
        cells.push({x:cx-offset,y:base-rise,q,radius,feather:0,fade,shade});
      }
    }
  }

  function build(){
    // Compacting the editor can fire resize events every scroll frame.
    // Rebuild once on return instead of re-sampling a hidden background.
    if(finished && (away || inChat) && !reduce.matches)return;
    if(!main.querySelector('.home-composer'))return;
    w=main.clientWidth;h=main.clientHeight;
    if(!w||!h)return;
    dark=document.documentElement.matches('.dark,.theme-dark');
    const ratio=min(devicePixelRatio,2);
    canvas.width=round(w*ratio);canvas.height=round(h*ratio);
    ctx.scale(ratio,ratio);
    if(reduce.matches){
      finish();
      resumeIfIdle();
      return;
    }
    const dy=rowHeight(w,h),dx=dy*.7;
    rowStep=dy;
    fragments=null;
    size=prepareAtlas(atlas,dy,ratio,dark);span=size/ratio;

    let seed=871;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    cells=[];
    openingCells=[];
    const title=main.querySelector('.home-title');
    const heading=document.createRange();
    heading.selectNodeContents(title);
    const titleHalf=heading.getBoundingClientRect().width/2;
    // Use the same home position as the scroll controller, excluding suggestions.
    const shell=main.querySelector('.home-composer');
    const dock=main.querySelector('.home-composer-mount');
    const {start:top,heading:titleTop,compact}=homeLayout(w,h,dock.offsetHeight);
    const titleY=titleTop+20;
    contactY=top;
    starX=w/2;
    const shellHalf=shell.offsetWidth/2;
    buildStar(starX,top,shellHalf,titleTop,dx,dy);
    if(finished){
      if(canShowStar())paintStar();
      else clearScene();
      request();
      return;
    }
    const panel=shell.querySelector('.home-panel').getBoundingClientRect();
    starY=top+(panel.top-shell.getBoundingClientRect().top)+panel.height/2;
    const rowY=top+shell.offsetHeight+27;
    // Preserve the desktop field and stroke profile up to both stage edges.
    // On shallow stages pivot the front strand at the contact instead of
    // squeezing its cross-section. Fit the return strand uniformly in its own space.
    const scale=w/field.width;
    // Keep the original opening composition independent of the template preview.
    // The preview can expose more rows without bending or shrinking the ribbons.
    const reserve=max(80,min(330,window.innerHeight*.38-135));
    const lowerBound=max(h-reserve-48,top+dock.offsetHeight+8);
    const room=max(1,min(starY,h-starY,lowerBound-starY)-dy);
    const frontRoom=room-(starY-top);
    const angle=compact*max(-.24,min(0,(frontRoom/scale-110)/235));
    const cs=cos(angle),sn=sin(angle);
    const returnScale=scale-compact*max(0,scale-room/187);
    const returnY=starY+compact*max(0,room-187*returnScale);
    const panelInset=starY-top-panel.height/2;
    if(!powerMap)prepareFlow();
    // Light ink needs a slightly wider shoulder on the pale background.
    const radius=dark?1:2;
    retreatLength=0;
    const rows=Math.ceil(h/dy);
    function sampleArm(rear){
      const startRow=rear ? max(0,Math.floor(returnY/dy)) : 0;
      const endRow=rear ? rows : Math.ceil(starY/dy);
      const run=(2.31*cs-sn)/(cs+2.31*sn);
      for(let j=startRow;j<endRow;j++)for(let i=0;i*dx<starX+60*scale;i++){
        const y=(j+.5)*dy;
        const q=rand(),letter=ramp.length+Math.floor(rand()*letters.length);
        // Extend the contact cross-section under the tabs along the incoming
        // diagonal. Its reflected tip must reach the lower rim on narrow screens.
        const past=rear ? 0 : max(0,y-top);
        if(past>panelInset+12)continue;
        const x=(i+.5+round(past*run/dx))*dx;
        const tx=(x-starX-past*run)/scale,ty=(y-top-past)/scale;
        const u=rear ? x/returnScale-field.width/2 : tx*cs+ty*sn;
        const v=rear ? (y-returnY)/returnScale : ty*cs-tx*sn-36;
        if(rear ? (u>=0 || v<0) : (u>60 || v>=0))continue;
        // Widen the diagonal ends around their existing ridges. Sample the
        // same profile for brightness and motion, leaving the glyph grid fixed.
        const along=abs(u)/coreScale;
        let sampleY=v;
        if(u*v>0 && along>100){
          const ridge=Math.sign(v)*(117+.32*(along-160)-.0011*(along-160)**2)*min(coreScale,1.015);
          const width=1+.16*smooth((along-100)/65)*smooth((abs(v)-70)/22);
          sampleY=ridge+(v-ridge)/width;
        }
        // The source ends at -135. Continue the last intact rows with a
        // smooth falloff so the reflected edge never shows a horizontal cut.
        const overhang=rear ? 0 : max(0,-sampleY-121);
        if(overhang)sampleY+=compact*(overhang-7*Math.tanh(overhang/7));
        const col=Math.floor(u+field.width/2),row=Math.floor(sampleY+origin);
        if(col<0||col>=field.width||row<0||row>=field.height)continue;
        const index=row*field.width+col;
        const center=powerMap[index];
        let power=center,source=index;
        for(let oy=-radius;oy<=radius;oy++)for(let ox=-radius;ox<=radius;ox++){
          if((!ox&&!oy) || col+ox<0 || col+ox>=field.width || row+oy<0 || row+oy>=field.height)continue;
          const n=index+oy*field.width+ox;
          const weight=dark ? (ox&&oy ? .71 : 1) : min(1,1.4/Math.sqrt(ox*ox+oy*oy));
          const candidate=center+(powerMap[n]-center)*weight;
          if(candidate>power){
            power=candidate;
            source=n;
          }
        }
        if(compact){
          const widen=compact*(rear ? .80 : .59*smooth((along-44)/76));
          for(const {offset,weight} of shoulderTaps){
            for(let n=index-offset;n<=index+offset;n+=2*offset){
              if(n<0 || n>=powerMap.length)continue;
              const candidate=powerMap[n]*weight*widen;
              if(candidate>power){ power=candidate; source=n; }
            }
          }
        }
        // Continue the main diagonal through the title to the panel. Replace
        // the reflected strands here so contact detection sees the visible path.
        const depth=abs(v);
        // Limit the bridge to the centre so it never cuts the outer ribbons.
        const join=smooth((79-depth)/20)*smooth((175-abs(u))/60);
        if(join){
          // Taper only the width, keeping the centreline straight.
          const taper=.72+.28*smooth(-ty/24);
          const spread=max(3.5/scale,15*taper*(1+.25*compact*smooth(-ty/22)));
          const offset=(Math.sign(v)*u-2.31*(depth-36))/spread;
          const bridge=rear ? 0 : .76*Math.exp(-.5*offset*offset)*smooth((depth-20)/14);
          power+=join*(bridge-power);
        }
        const feather=startWeight(u/coreScale,v/min(coreScale,1.015));
        if(power<.065-.031*feather)continue;
        const edge=feather*(1-smooth(power/.82));
        // Keep the intermediate characters visible before fading to punctuation.
        power+=feather*(power**.81-power);
        const clear=smooth(Math.hypot(max(0,abs(x-starX)-titleHalf+3)/20,max(0,abs(y-titleY)-10)/13));
        const controls=smooth(max((abs(x-starX)-300)/50,(abs(y-rowY)-13)/20));
        const seam=rear ? smooth(depth/18) : smooth((60-u)/32);
        const tip=rear ? 1 : 1-smooth(past/(panelInset+12));
        // Both ends need room for the extended fringe before the mirrored
        // viewport or the inspiration heading cuts through it.
        const space=room-abs(y-starY);
        const rim=smooth((space+dy)/min(48,room*.16));
        const compactFalloff=rim*Math.exp(-.5*(overhang/15)**2)*(rear ? 1 : .5+.5*smooth(x/(60*scale)));
        const falloff=1+compact*(compactFalloff-1);
        const backdrop=(.36+.64*clear)*(.55+.45*controls);
        const strength=falloff*seam*tip*power*(.68+.52*q+feather*(.26-.4*q))*(backdrop+compact*(1-backdrop));
        if(!strength)continue;
        const id=center<.065 ? source : index;
        const motion=timing(id,u,v,progress[id]*(1-join)+join*(.39+.0022*(79-depth)),
          trough[id]*(1-join)+join*.62);
        const cell={x,y,letter,strength,q,feather,edge,...motion};
        openingCells.push(cell,{...cell,x:2*starX-x,y:2*starY-y});
        if(motion.outer<1)retreatLength=max(retreatLength,motion.along+retreatFeather);
      }
    }
    sampleArm(false);
    sampleArm(true);
    paint(time);
    request();
  }
  function stamp(c,light,phase,body,opacity=1,x=c.x,y=c.y,idle=false){
    // Fade to punctuation as well as lowering alpha. No heavy glyphs in the tail.
    const glyph=idle ? c.letter : glyphAt(c,light,phase);
    const mark=body<.10+.16*c.q ? min(glyph,1+Math.floor(3*c.q)) : glyph;
    const alpha=min(1,light*1.17);
    const softAlpha=(.045+.92*light)*smooth(light/.085);
    const coverage=idle ? light*opacity : (alpha+c.feather*(softAlpha-alpha))*opacity;
    ctx.globalAlpha=coverage*(dark?1:AsciiLight.lightRibbonOpacity);
    ctx.drawImage(atlas,mark*size,0,size,size,x-span/2,y-span/2,span,span);
  }
  function wave(c,clock){
    const crest=.5+.5*cos(c.phase-clock*16);
    return c.floor+(1-c.floor)*crest*crest;
  }
  let glyphTime=0, impact=null;
  let starOffset=0, starVisibility=1, starMoved=false;
  // The wave owns the render clock while it pushes the visible ribbons away.
  main.addEventListener('send-front',event=>{
    if(!finished)return;
    if(event.detail){
      if(!canShowStar())return;
      impact=event.detail;
      paintStar();
    }else if(impact){
      impact=null;
      last=glyphTime=0;
      clearScene();
      request();
    }
  });
  function clearScene(){
    ctx.clearRect(0,0,w,h);
    window.renderComposerLens?.(canvas);
  }
  function canShowStar(){
    return cells.length && !reduce.matches && !away && !inChat;
  }
  function paintStar(){
    ctx.clearRect(0,0,w,h);
    drawStar();
    window.renderComposerLens?.(canvas);
  }
  function drawStar(){
    starMoved=false;
    const gain=(dark ? .38 : .42)*starVisibility;
    const progress=min(1,glyphTime/revealSeconds);
    const softness=.30;
    const front=(1+softness)*progress;
    ctx.save();
    ctx.translate(0,starOffset);
    if(!impact)ctx.clip(starClip);
    for(const c of cells){
      const reveal=progress===1 ? 1 : smooth((front-c.radius)/softness);
      if(!reveal)continue;
      const level=.42+.38*c.fade;
      const phase=glyphTime*(1.3+1.2*c.q);
      const tick=Math.floor(phase+c.q*starGlyphs.length);
      c.letter=starGlyphs[tick%starGlyphs.length];
      const opacity=gain*c.fade*c.shade*reveal;
      paintStarGlyph(c,level,phase,opacity,c.x,c.y);
      paintStarGlyph(c,level,phase,opacity,2*starX-c.x,c.y);
    }
    ctx.restore();
  }

  // The send wave still hits each glyph at its actual on-screen position.
  function paintStarGlyph(c,level,phase,opacity,x,y){
    if(impact){
      const {x0,y0,radius,k,bend}=impact;
      const dx=x-x0,dy=y+starOffset-y0,r=Math.hypot(dx,dy);
      const passed=radius-r-bend(Math.atan2(dy,dx));
      // Keep neighbouring rows separated. Matching the full front speed
      // collapses every overtaken row onto the same bright contour.
      const lead=108*k;
      if(passed > -lead){
        const progress=(passed+lead)/(lead+40*k);
        if(progress>=1 || !r)return;
        const shift=46*k*smooth(progress)/r;
        x+=dx*shift;
        y+=dy*shift;
        opacity*=1-smooth(progress);
      }
    }
    stamp(c,level,phase,1,opacity,x,y,true);
  }

  const mount=main.querySelector('.home-composer-mount');
  const editor='.home-panel [data-composer-rich-editor], .home-panel textarea';
  const composer=mount.querySelector('mai-composer');
  function canShowRim(){
    const field=mount.querySelector(editor);
    return !away && !inChat && field && !field.matches(':focus') && !(field.value ?? field.textContent).trim() && !composer.value.trim() && !composer.attachments.length;
  }

  const edgeLight=window.createEdgeLight(mount,reduce);
  const home=main.querySelector('.home');
  let away=false, inChat=false;
  main.addEventListener('chat-view',event=>{
    inChat=event.detail;
    if(inChat){
      edgeLight.hide();
      impact=null;
      finish();
    }else{
      build();
      resumeIfIdle();
    }
  });
  home.addEventListener('composer-motion',({detail})=>{
    starOffset=detail.offsetY;
    starVisibility=detail.visibility;
    // Follow scrolling at display refresh rate even between glyph updates.
    starMoved=true;
  });
  home.addEventListener('cards-over-input',event=>{
    away=event.detail;
    if(away){
      edgeLight.disperse();
      if(finished)clearScene();
    }else{
      if(finished && !reduce.matches)build();
      resumeIfIdle();
    }
  });

  const {scatterAt,duration:scatterDuration}=window.asciiBreakup;
  let rowStep, scatterTime=null, fragments=null;
  // Give each visible glyph its own source in the two original scatter
  // fields. Keep the clicked frame's shape without tracing its centreline.
  function breakupSources(){
    const first=scatterAt(0);
    return [false,true].map(right=>{
      const sources=[];
      for(let y=0;y<55;y++)for(let x=0;x<85;x++){
        const light=first.read(right,x,y);
        if(light>.32)sources.push({x,y,light});
      }
      return sources;
    });
  }
  function paintBreakup(frame){
    const spread=1-Math.exp(-scatterTime*1.75);
    const step=max(7,min(12,w/120,h/90));
    for(const part of fragments){
      const {cell,source,right,brightness,vx,vy}=part;
      const sx=vx*spread,sy=vy*spread;
      const sample=frame.read(right,source.x+sx,source.y+sy);
      let value=brightness*min(1,sample/source.light);
      if(value<.055)continue;
      if(!dark)value=value**.86;
      const level=min(14,max(1,round(1+value*13+(cell.q-.5)*(1.65-.8*frame.blend))));
      const glyph=level===5||level===7?chars.length-1:level;
      const x=cell.x+round(sx*step/rowStep)*rowStep*.7;
      const y=cell.y+round(sy*step/rowStep)*rowStep;
      ctx.globalAlpha=(.045+.88*value)*frame.opacity*frame.blend*(dark?1:.96);
      ctx.drawImage(atlas,glyph*size,0,size,size,x-span/2,y-span/2,span,span);
    }
  }
  function paint(t){
    ctx.clearRect(0,0,w,h);
    const head=sweep(t);
    // Lift only the pale opening shoulders.
    const opening=dark ? 0 : 1-smooth((t-.90)/.65);
    const elapsed=max(0,(t-hold)/(cycle-hold));
    const tail=sweepDuration*easeIn(elapsed);
    // Constant projected speed through the join, including the last visible pixels.
    const remaining=retreatLength*min(1,max(0,(cycle-t)/(cycle-retreatStart)));
    const clock=flowSpeed*waveDensity*t*2*Math.PI/glyphPeriod;
    const glyphPhase=t*2*Math.PI*10/glyphPeriod;
    const breakup=scatterTime===null ? null : scatterAt(scatterTime);
    const sources=breakup && !fragments ? breakupSources() : null;
    if(sources)fragments=[];
    const visible=breakup && !sources && breakup.blend===1 ? [] : openingCells;
    let hasRibbon=false;
    for(const c of visible){
      const distance=(remaining-c.along)/retreatFeather;
      const envelope=coverage(head,tail,distance,c);
      if(!envelope)continue;
      const retired=smooth((t-c.fadeAt)/.46);
      const body=c.outer+(1-c.outer)*(1-retired)*smooth((distance-.6)/.85);
      if (!body) continue;
      const light=min(1,envelope*body*c.strength*wave(c,clock));
      if (light < .016) continue;
      hasRibbon=true;
      const contrast=light+opening*c.feather*light*(1-light)*1.45;
      // The upper ribbon first reaches the visible shell above the mode tabs.
      // Both tips share one clock, so this contact launches both growth fronts.
      if(!ribbonLanded && !breakup && contrast>=.14 &&
          abs(c.x-starX)<24 && abs(c.y-contactY)<=rowStep){
        ribbonLanded=true;
        resumeIfIdle();
      }
      if(sources && contrast>=.055){
        const right=c.x>starX;
        const pool=sources[Number(right)];
        const source=pool[Math.floor(c.q*pool.length)];
        const angle=(c.q*157%1)*2*Math.PI;
        const speed=3+12*(c.q*37%1);
        const vx=(right?1:-1)*(5+source.x/18)+cos(angle)*speed;
        const vy=(right?6:-7)+sin(angle)*speed;
        fragments.push({cell:c,source,right,brightness:min(1,contrast),vx,vy});
      }
      stamp(c,min(1,contrast),glyphPhase,body,breakup ? 1-breakup.blend : 1);
    }
    if(breakup)paintBreakup(breakup);
    // Keep the outgoing glyphs on top while the centre expands underneath.
    if(glyphTime>0 && canShowStar()){
      ctx.save();
      ctx.globalCompositeOperation='destination-over';
      drawStar();
      ctx.restore();
    }
    ctx.globalAlpha=1;
    window.renderComposerLens?.(canvas);
    return hasRibbon;
  }

  function finish(){
    openingCells=[];
    scatterTime=fragments=null;
    finished=true;
    cancelAnimationFrame(frame);
    frame=0;
    last=0;
    if(inChat || reduce.matches)glyphTime=0;
    if(canShowStar())paintStar();
    else clearScene();
    request();
  }
  function request(){
    if(!document.hidden&&!frame&&!impact&&(!finished||canShowStar()))frame=requestAnimationFrame(draw);
  }
  function draw(now){
    frame=0;
    if(finished){
      if(impact || !canShowStar()){last=0;return;}
      if(!last)last=now;
      if(starMoved || glyphTime<revealSeconds || now-last>=40){
        glyphTime+=min(.1,(now-last)/1000);
        last=now;
        paintStar();
      }
      request();
      return;
    }
    if(!last)last=now;
    if(now-last>=16){
      const dt=(now-last)/1000;
      last=now;
      if(scatterTime!==null){
        scatterTime+=dt;
        if(glyphTime>0)glyphTime+=dt;
        if(scatterTime>=scatterDuration || (fragments?.length===0 && scatterTime>=.22)){
          finish();resumeIfIdle();return;
        }
      }else{
        time+=dt;
        glyphTime=max(0,time-revealStart);
        if(time>=cycle){finish();resumeIfIdle();return;}
      }
      // Retire the opening grid without restarting the star animation.
      if(!paint(time) && time>=retreatStart && scatterTime===null){
        finish();resumeIfIdle();return;
      }
    }
    request();
  }
  function stopForInput(){
    if(finished && !mount.classList.contains('edge-lit'))return;
    edgeLight.hide();
    // Focus can interrupt the opening sweep, but never reset the idle glyphs.
    if(!finished && scatterTime===null){
      scatterTime=0;
      last=performance.now();
      request();
    }
  }
  mount.addEventListener('focusin',event=>{
    if(event.target.matches(editor))stopForInput();
  });
  mount.addEventListener('pointerdown',event=>{
    if(event.target.closest('.home-panel') && !event.target.closest('button, a')){
      stopForInput();
      // A click on empty padding may leave focus outside the textarea.
      requestAnimationFrame(resumeIfIdle);
    }
  });
  function resumeIfIdle(){
    if((finished || (ribbonLanded && scatterTime===null)) && canShowRim())edgeLight.resume();
  }
  // Suggestions set the component value before the textarea renders.
  composer.addEventListener('input',event=>{
    if(event.target!==composer && !event.target.matches(editor))return;
    if(composer.value || event.target.value)edgeLight.hide();
    else queueMicrotask(resumeIfIdle);
  });
  // Only an empty editor gets the rim back on blur.
  mount.addEventListener('focusout',event=>{
    if(!event.target.matches(editor))return;
    queueMicrotask(resumeIfIdle);
  });

  const resize=new ResizeObserver(build);
  resize.observe(main);
  customElements.whenDefined('mai-composer').then(()=>{
    const shell=mount.querySelector('.home-composer');
    if(shell)resize.observe(shell);
    resize.observe(mount);
  });
  new MutationObserver(build).observe(document.documentElement,{attributeFilter:['class']});
  reduce.addEventListener('change',build);
  document.addEventListener('visibilitychange',()=>{last=0;request();});
})();
