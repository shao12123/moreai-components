// The live monochrome backdrop supplies both the silhouette and the light
// that separates into RGB at its edges. The type shares the product’s deep blue-black ink.
window.AsciiLight = (() => {
  // Resolve the product token once per render setup, never per glyph.
  function ink(dark,lightInk){
    const token=dark?'--color-white-1':'--color-brand-dark-10';
    const css=!dark && lightInk ? lightInk : getComputedStyle(document.documentElement).getPropertyValue(token).trim();
    const rgb=css.slice(1).match(/../g).map(channel=>parseInt(channel,16));
    return {css,rgb};
  }
  const mask = document.createElement('canvas').getContext('2d', {willReadFrequently:true});
  let fringe;
  // Rotate the sample directions smoothly across the curved edge. Tabulate
  // by density to avoid evaluating trig functions for every pixel every frame.
  const rays = Array.from({length:256}, (_,density) => {
    const tilt = -.34 + 3.15 * (1 - Math.exp(-density / 40));
    return [0, 2*Math.PI/3, 4*Math.PI/3].map(angle => {
      const x=2.7*Math.cos(tilt+angle), y=2.7*Math.sin(tilt+angle);
      const dx=Math.floor(x), dy=Math.floor(y);
      return {dx,dy,fx:x-dx,fy:y-dy};
    });
  });

  // Cache phase as unit vectors, so averaging across a 2π boundary stays
  // continuous. Nearby colour samples follow the same crest as the glyphs.
  function phaseMap(w,h,points,phaseOf,weightOf){
    const step=16,cols=Math.ceil(w/step)+2,rows=Math.ceil(h/step)+2;
    const real=new Float32Array(cols*rows),imag=new Float32Array(cols*rows);
    for(const p of points){
      const x=p.x/step,y=p.y/step,k=Math.floor(y)*cols+Math.floor(x);
      const a=phaseOf(p),weight=weightOf(p);
      const u=Math.cos(a)*weight,v=Math.sin(a)*weight;
      for(let j=0;j<2;j++)for(let i=0;i<2;i++){
        const f=(1-Math.abs(i-x%1))*(1-Math.abs(j-y%1));
        const id=k+j*cols+i;
        real[id]+=u*f;imag[id]+=v*f;
      }
    }
    for(let i=0;i<real.length;i++){
      const norm=Math.max(.01,Math.hypot(real[i],imag[i]));
      real[i]/=norm;imag[i]/=norm;
    }
    return {real,imag,cols,step};
  }
  function samplePhase(grid,cols,x,y){
    const i=Math.floor(y)*cols+Math.floor(x);
    const u=x%1,v=y%1;
    return (1-v)*((1-u)*grid[i]+u*grid[i+1])+v*((1-u)*grid[i+cols]+u*grid[i+cols+1]);
  }

  function edges(ctx, w, h, gain, flow, clock=0) {
    const c=Math.cos(clock),s=Math.sin(clock);
    const width = Math.ceil(w / 3), height = Math.ceil(h / 3);
    if (mask.canvas.width !== width || mask.canvas.height !== height) {
      mask.canvas.width = width;
      mask.canvas.height = height;
      fringe = mask.createImageData(width, height);
    }
    mask.globalCompositeOperation = 'copy';
    mask.filter = flow ? 'blur(3.3px)' : 'blur(2.2px)';
    mask.drawImage(ctx.canvas, 0, 0, width, height);
    const data = mask.getImageData(0, 0, width, height).data;
    const out = fringe.data;
    const stride = width * 4;
    out.fill(0);
    for (let y=0; y<height; y++) {
      const above = Math.max(0,y-2)*stride;
      const below = Math.min(height-1,y+2)*stride;
      for (let x=0; x<width; x++) {
        const i = y*stride+x*4;
        const density = data[i+3];
        if (!density) continue;
        const left = Math.max(0,x-2)*4+3, right = Math.min(width-1,x+2)*4+3;
        const dx = data[y*stride+right]-data[y*stride+left];
        const dy = data[below+x*4+3]-data[above+x*4+3];
        // Compensate for the wider sampling footprint on ribbon edges only.
        const gradient = Math.sqrt(dx*dx+dy*dy);
        const contrast = flow ? gradient*1.34 : gradient;
        let opacity = gain*(density*.545+.43*contrast);
        if(flow){
          const u=x*3/flow.step,v=y*3/flow.step;
          const re=samplePhase(flow.real,flow.cols,u,v);
          const im=samplePhase(flow.imag,flow.cols,u,v);
          const slope=im*c-re*s,crest=re*c+im*s;
          // Approximate the changing angle of incidence on the moving
          // surface. Blue bends farther than red. Separate the three
          // projected highlights across the soft edge, never in flat ink.
          const normal=(dy-.5*dx)/(gradient+1);
          const bend=.78*normal+.98*slope;
          const spread=.43+.24*crest+.16*Math.abs(bend);
          const depth=(density-.48*contrast)/(contrast+15);
          const mid=1.25*depth+.92*bend-.30*crest;
          const split=Math.min(1,contrast/17)*Math.min(1,contrast/(density+5));
          // Deepen the separated colours without expanding the blur or darkening flat ink.
          opacity *= 1 + .22*split;
          const red=mid-spread,blue=mid+spread*1.28;
          out[i]=10+split*242/(1+5*red*red);
          out[i+1]=10+split*224/(1+6*mid*mid);
          out[i+2]=10+split*245/(1+5*blue*blue);
        }else{
          // Compare three offset rays as in the composer glass. A flat patch
          // transmits equally on all channels and remains neutral.
          const directions = rays[density];
          let lo=255,hi=0;
          for (let k=0;k<3;k++) {
            const {dx,dy,fx,fy}=directions[k];
            const sx=Math.max(0,Math.min(width-2,x+dx));
            const sy=Math.max(0,Math.min(height-2,y+dy));
            const j=sy*stride+sx*4+3;
            const value=Math.round((1-fy)*((1-fx)*data[j]+fx*data[j+4])
              +fy*((1-fx)*data[j+stride]+fx*data[j+stride+4]));
            out[i+k]=value;
            lo=Math.min(lo,value);
            hi=Math.max(hi,value);
          }
          const split = Math.min(1,(hi-lo)/(density+10))*Math.min(1,contrast/11);
          for(let k=0;k<3;k++){
            out[i+k]=10+split*(245*(out[i+k]-lo)/Math.max(1,hi-lo)-4);
          }
        }
        out[i+3] = opacity;
      }
    }
    mask.putImageData(fringe,0,0);
    ctx.save();
    ctx.globalCompositeOperation='destination-over';
    ctx.globalAlpha=1;
    ctx.drawImage(mask.canvas,0,0,w,h);
    ctx.restore();
  }
  // A slightly bluer navy for the two ribbon scenes, at similar luminance.
  const lightRibbonOpacity=.88;
  const ribbonInk=dark=>ink(dark,'#011d4b');
  // Schemes 1 and 4 use the same fixed glyph grid and luminance ramp.
  const ramp=' .:;i S SXX88##',letters='MOREAI',chars=ramp+letters+'$';
  const rowHeight=(w,h)=>Math.max(4.8,Math.min(8,w/184,h/146));
  function prepareAtlas(atlas,dy,ratio,dark,glyphs=chars){
    const size=Math.ceil(dy*ratio*1.5);
    atlas.width=size*glyphs.length;atlas.height=size;
    const pen=atlas.getContext('2d');
    pen.font='500 '+dy*ratio+'px Menlo,monospace';
    pen.textAlign='center';pen.textBaseline='middle';
    pen.fillStyle=ribbonInk(dark).css;
    for(let i=1;i<glyphs.length;i++)pen.fillText(glyphs[i],(i+.5)*size,size*.52);
    return size;
  }
  function glyphAt(c,light,phase){
    const offset=(c.q-.5)*1.65+.82*Math.sin(phase+c.q*2*Math.PI)*(1-.75*c.feather);
    const level=Math.min(ramp.length-1,Math.max(1,Math.round(1+light*13+offset)));
    return level===5||level===7?c.letter:level;
  }
  return {edges,phaseMap,ink,ribbonInk,lightRibbonOpacity,ramp,letters,chars,rowHeight,prepareAtlas,glyphAt};
})();
