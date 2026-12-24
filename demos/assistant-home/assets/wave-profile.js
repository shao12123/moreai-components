// Sample once per send. All frames and the resulting rings share this layout.
window.createWaveCrests = function() {
  const random=Math.random, tau=2*Math.PI;
  const count=5+Math.floor(random()*3);
  const gaps=Array.from({length:count},()=>.55+random());
  const scale=tau/gaps.reduce((sum,gap)=>sum+gap,0);
  let angle=tau*random();
  return gaps.map(gap=>{
    const arc=gap*scale;
    const crest={angle,arc,height:.53+.47*random(),depth:.26+.48*random(),
      phase:tau*random(),rate:4+random()*4,skew:.32+.36*random()};
    angle+=arc;
    return crest;
  });
};

window.createWaveProfile = function(w,h,x0,y0,startRadius,crests=createWaveCrests()) {
  const {min,max,hypot,sin,cos}=Math;
  const smooth=x=>(x=min(1,max(0,x)),x*x*(3-2*x));
  const k=min(2.2,max(.6,Math.sqrt(w*h/(393*852))));
  const bandScale=1.18*k;
  const limit=hypot(max(x0,w-x0),max(y0,h-y0));
  const reach=limit+173*k-startRadius;
  // Sample a closed contour once per frame for the lens, ribbons and ink.
  const contour=new Float32Array(512);
  const radians=2*Math.PI/contour.length;
  function bend(angle) {
    const index=(angle+Math.PI)/radians;
    const i=Math.floor(index), f=index-i;
    return contour[i%contour.length]*(1-f)+contour[(i+1)%contour.length]*f;
  }
  // Both animations sample the same travelling crest in wave units.
  function band(d,offset,swell){
    const lobe=.95-.32*offset/max(1,swell);
    return d>0 ? smooth(1-d/78) : max(0,1+d/(180*lobe))**2.3;
  }
  function front(travel){
    const radius=startRadius+reach*travel;
    const swell=min(66*k,radius*.19)*smooth(travel/.27);
    // Move neighbouring crests independently, with drift bounded by their
    // spacing. Rounded slopes keep both ends of the polar seam continuous.
    const peaks=crests.map((c,i)=>{
      const phase=c.phase+travel*c.rate;
      const prev=crests[(i+crests.length-1)%crests.length];
      return {
        angle:c.angle+.18*min(prev.arc,c.arc)*sin(phase),
        height:c.height*(.67+.33*cos(phase)),
        depth:c.depth*(.74+.26*sin(phase+1.2)),
        skew:c.skew+.11*sin(phase*.85)
      };
    });
    const turn=2*Math.PI;
    for(let i=0;i<peaks.length;i++){
      const a=peaks[i], b=peaks[(i+1)%peaks.length];
      const end=b.angle+(i===peaks.length-1 ? turn : 0);
      const trough=a.angle+(end-a.angle)*a.skew;
      const first=Math.ceil((a.angle+Math.PI)/radians);
      const last=Math.ceil((end+Math.PI)/radians);
      for(let j=first;j<last;j++){
        const angle=j*radians-Math.PI;
        const falling=angle<trough;
        const u=falling ? (trough-angle)/(trough-a.angle) : (angle-trough)/(end-trough);
        const height=falling ? a.height : b.height;
        contour[j%contour.length]=swell*(a.depth-(height+a.depth)*smooth(u));
      }
    }

    return {radius,swell};
  }
  return {k,bandScale,bend,band,front};
};
