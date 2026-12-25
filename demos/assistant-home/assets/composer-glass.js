// The scene canvases publish their finished frames before the WebGL buffer is cleared.
(() => {
  const shell = document.querySelector('.home-composer');
  const main = document.querySelector('.main');
  const lens = document.createElement('canvas');
  lens.className = 'composer-lens';
  lens.setAttribute('aria-hidden', 'true');
  const gl = lens.getContext('webgl2', { alpha: true, antialias: false });
  if (!shell || !gl) return;
  const vertex = `#version 300 es
    out vec2 uv;
    void main(){
      vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
      gl_Position = vec4(p*2.-1., 0., 1.);
      uv = vec2(p.x, 1.-p.y);
    }`;
  const fragment = `#version 300 es
    precision highp float;
    in vec2 uv;
    uniform sampler2D scene, covers;
    uniform vec2 size;
    uniform float radius, dark, pad, wallMix;
    uniform vec2 origin, extent;
    uniform vec4 panelBox;
    uniform float panelRadius;
    uniform bool pill, galaxy, flow, returnButton;
    out vec4 color;
    void main(){
      vec2 p = (uv-.5)*size;
      vec2 q = abs(p)-size*.5+radius;
      vec2 corner = max(q,0.);
      float distanceInside = radius-length(corner)-min(max(q.x,q.y),0.);
      float coverage = clamp(.5+distanceInside/max(.001,fwidth(distanceInside)),0.,1.);
      if (distanceInside <= 0. && coverage == 0.) discard;
      float d = max(0.,distanceInside);
      vec2 n = sign(p)*(length(corner)>.001 ? normalize(corner) :
                         (q.x>q.y ? vec2(1,0) : vec2(0,1)));
      // Uniform tint, with live scene detail transmitted across the whole lens.
      vec3 base = vec3(dark > .5 ? 19./255. : .98);
      // Rounded bevel with a bounded angle at the lip. Trace toward
      // the outside so the sampling order stays monotone across the rim.
      float width = pill ? 6.5 : min(21.,radius*.9);
      float t = clamp(1.-d/width,0.,1.);
      float sinA = .92*t*t*(2.-t);
      vec3 normal = vec3(n*sinA,sqrt(1.-sinA*sinA));
      vec3 ray = refract(vec3(0.,0.,-1.),normal,1./1.46);
      vec2 offset = ray.xy*((pill ? 12. : 32.)/-ray.z);
      float bevel = t*t*(3.-2.*t);
      float lip = bevel/(1.+.027*d*d);
      vec2 center = (origin+size*.5+pad)/extent;
      vec2 coord = center+(p*.992-offset)/extent;
      float lod = pill ? mix(2.55,.92,bevel) : mix(2.13,1.08,bevel);
      // Soften the background under the mode labels without clipping the curved rim.
      float labelZone = pill ? 0. : (1.-smoothstep(10.,24.,abs(uv.y*size.y-21.)))*(1.-bevel);
      lod += .98*labelZone;
      if (galaxy && !pill) lod = mix(1.35 + .38*labelZone,1.08,bevel);
      vec3 dispersion = vec3(0.);
      vec3 field = textureLod(scene,coord,lod).rgb;
      vec3 outside = textureLod(scene,center+(p+n*(5.+3.*lip))/extent,1.6).rgb;
      vec3 frost = textureLod(scene,center+p/extent,4.).rgb;
      // Resolve RGB before frosting. Keep the shorter capsule bevel clear of text.
      float bandWidth = pill ? 6.5 : 12.;
      if ((flow || (galaxy && !pill)) && d < bandWidth) {
        float weight = 1.-smoothstep(bandWidth/3.,bandWidth,d);
        vec2 split = n*(2.+1.1*lip)/extent;
        vec3 luma = vec3(.2126,.7152,.0722);
        float red = dot(textureLod(scene,coord+split,.48).rgb,luma);
        float green = dot(textureLod(scene,coord,.48).rgb,luma);
        float blue = dot(textureLod(scene,coord-split,.48).rgb,luma);
        vec3 rays = vec3(red,green,blue);
        vec3 delta = dark>.5 ? rays-min(red,min(green,blue)) : max(red,max(green,blue))-rays;
        vec3 spectral = 1.-exp(-max(delta-.002,vec3(0.))*5.);
        dispersion = mix(-.23,.29,dark)*weight*spectral;
        // Ignore faint background noise and keep flat glass achromatic.
        if (flow) dispersion *= .72*smoothstep(.045,.19,max(red,max(green,blue))-min(red,min(green,blue)));
      }
      // Split the refracted light from the actual covers along the rounded lip.
      if (!pill && wallMix > 0. && d < 9.) {
        vec2 dir = n + .48*vec2(-n.y,n.x);
        vec2 gap = dir*(2.3+1.8*lip)/extent;
        vec2 uvLens = center+(p-.68*offset)/extent;
        vec3 rays = vec3(textureLod(covers,uvLens+gap,.75).r,
                         textureLod(covers,uvLens,.75).r,
                         textureLod(covers,uvLens-gap,.75).r);
        float lo = min(rays.r,min(rays.g,rays.b));
        float hi = max(rays.r,max(rays.g,rays.b));
        vec3 splitLight = dark>.5 ? rays-lo : hi-rays;
        float weight = wallMix*(1.-smoothstep(2.,9.,d));
        dispersion += mix(-.49,.65,dark)*weight*(1.-exp(-3.6*splitLight));
        // Two fine spectral highlights only where the bevel transmits light.
        float light = dark>.5 ? hi : 1.-lo;
        vec3 fringe = vec3(.16,.53,1.)*exp(-pow(abs(d-1.4)/.8,2.))
                    + vec3(1.,.37,.1)*exp(-pow(abs(d-3.1)/1.05,2.));
        dispersion += mix(-.22,.29,dark)*weight*light*fringe;
      }
      // The return button already blurs the wall via CSS. Give its entire
      // face one opacity and limit the optical accents to the narrow rim.
      if (returnButton) {
        float alpha = mix(.60,.55,dark)*coverage;
        float rim = 1.-smoothstep(.25,1.6,d);
        vec3 surface = base + dispersion + vec3(mix(.04,.09,dark)*rim);
        color = vec4(surface*alpha,alpha);
        return;
      }
      if (galaxy && !pill) {
        // Retain moving starlight and a small amount of diffuse light behind the tabs.
        vec3 sky = textureLod(scene,coord,4.).rgb;
        vec3 nearby = textureLod(scene,center+(p+n*(5.+3.*lip))/extent,4.).rgb;
        vec3 polarity = vec3(dark > .5 ? 1. : -1.);
        vec3 neutral = vec3(dark > .5 ? .035 : 1.);
        vec3 stars = max((field-sky)*polarity-.003,0.);
        vec3 haze = max((sky-neutral)*polarity-.025,0.);
        field = neutral + polarity * (stars + .21*haze*(1.-bevel));
        outside = neutral + polarity * max((outside-nearby)*polarity-.009,0.);
        frost = neutral;
      }
      // Keep the same input glass throughout scrolling. Sample the softened
      // cover luminance through it instead of opening an extra alpha channel.
      float panel = 0.;
      if (!pill && panelRadius > 0. && wallMix > 0.) {
        vec2 qPanel = abs(uv*size-panelBox.xy)-panelBox.zw+panelRadius;
        float dist = length(max(qPanel,0.))+min(max(qPanel.x,qPanel.y),0.)-panelRadius;
        panel = 1.-smoothstep(-.5,.5,dist);
        float cover = textureLod(covers,coord,4.).r;
        float shade = (cover - (1.-dark)) * wallMix * panel;
        // Light mode uses the same transmission for the scene and the wall.
        float coverSignal = shade * mix(1., .42, dark);
        field += vec3(coverSignal);
        frost += vec3(coverSignal);
      }
      vec3 transmission = mix(frost,field,.6+.4*bevel);
      // Suppress broad haze, not the moving detail. Ease into the curved edge.
      float edgeWeight = smoothstep(0.,.78,bevel);
      vec3 detail = field-frost;
      if (flow && pill) {
        // Premultiplied alpha lets the actual moving glyphs show through the face.
        float alpha = mix(.76,.96,bevel)*coverage;
        float rim = 1.-smoothstep(.1,1.35,d);
        vec3 tint = vec3(mix(1.,.115,dark));
        vec3 surface = mix(tint,transmission,.14+.46*bevel);
        surface += mix(-.035,.085,dark)*rim;
        color = vec4((surface+dispersion)*alpha,alpha);
        return;
      }
      // Expose the CSS-filtered DOM backdrop through the premultiplied lens.
      if (!pill) {
          coverage *= 1. - wallMix * (1.-panel) * (mix(.31,.36,dark) + .19*bevel);
        float highlight = pow(abs(dot(n,normalize(vec2(.72,.95)))),4.);
        dispersion += vec3(mix(-.13,.36,dark) * wallMix * (.42+.58*highlight)
                           * (1.-smoothstep(.25,1.6,d)));
      }
      if (dark > .5) {
        // Keep a flat base. Concentrate scene light near the curved lip without an inner shadow.
        float lightLevel = dot(mix(transmission,outside,.09*bevel),vec3(.2126,.7152,.0722));
        float signal = max(lightLevel-.035,0.);
        float refracted = (.60+.67*bevel+.13*lip)*signal/(1.+(2.2+.42*lip)*signal);
        float glint = pow(abs(dot(n,normalize(vec2(.7,.9)))),4.);
        float rim = (1.-smoothstep(.15,1.15,d))*(.026+.065*glint);
        float transmitted = max(0.,.30*signal + .30*dot(detail,vec3(.2126,.7152,.0722)));
        float face = base.r+transmitted;
        float surface = pill ? .096 + refracted*(.45+.55*bevel) + rim*1.35
                             : mix(face,base.r+refracted,edgeWeight) + rim;
        color = vec4((vec3(surface)+dispersion)*coverage,coverage);
        return;
      }
      if (pill) {
        // Leave the center white and confine the optical effect to the curved lip.
        vec3 edge = mix(transmission,outside,.19*bevel);
        vec3 surface = mix(vec3(1.),edge,.72*bevel);
        color = vec4((surface+dispersion)*coverage,coverage);
        return;
      }
      vec3 glass = mix(vec3(.95),transmission,.375+.525*bevel);
      glass = mix(glass,outside,.19*bevel);
      // Fixed studio lighting. Only the scene underneath changes the refraction.
      vec2 light = normalize(vec2(-.84,-.97));
      float facing = dot(light,n);
      float key = pow(max(facing,0.),4.)+.76*pow(max(-facing,0.),6.);
      float diagonal = uv.x+.25*uv.y;
      float strip = exp(-pow(abs(diagonal-.16)/.155,2.))
                  + .88*exp(-pow(abs(diagonal-1.1)/.18,2.));
      key = clamp(key*(.3+.7*strip)+strip*.58,0.,1.);
      float band = exp(-pow(abs(d-.78)/.53,2.));
      float fresnel = .4*bevel*bevel;
      float reflection = (.03+.31*key)*band
                       + (.032+.105*key)*fresnel
                       + (.009+.066*key)*bevel;
      glass += (.022+.035*strip)*pow(1.-uv.y,3.);
      glass = mix(glass,vec3(1.),clamp(reflection,0.,.94));
      vec3 face = base - max(vec3(0.),.26*(1.-transmission)-.35*detail);
      color = vec4((mix(face,glass,edgeWeight)+dispersion)*coverage,coverage);
    }`;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.warn(gl.getShaderInfoLog(shader));
      return;
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const uniform = Object.fromEntries(['size','radius','panelBox','panelRadius','dark','pad','wallMix','origin','extent','pill','galaxy','flow','returnButton']
    .map(name => [name,gl.getUniformLocation(program,name)]));
  const crop = document.createElement('canvas');
  const ctx = crop.getContext('2d',{alpha:false});
  const pad = 44;
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.uniform1f(uniform.pad,pad);
  shell.prepend(lens);
  const mount=shell.closest('.home-composer-mount');
  const back=main.querySelector('.home-return');
  const backLens=document.createElement('canvas');
  backLens.setAttribute('aria-hidden','true');
  const backCtx=backLens.getContext('2d');
  if(back) back.prepend(backLens);
  // file:// images cannot be uploaded directly to WebGL in standard Chrome.
  const wall=main.querySelector('.wall');
  const maps=new Map();
  for(const [name,encoded] of Object.entries(window.coverLuma || {})){
    const map=document.createElement('canvas');
    map.width=192; map.height=108;
    const c=map.getContext('2d'), pixels=c.createImageData(192,108);
    const bytes=atob(encoded);
    for(let i=0;i<bytes.length;i++){
      pixels.data[4*i]=bytes.charCodeAt(i);
      pixels.data[4*i+3]=255;
    }
    c.putImageData(pixels,0,0);
    maps.set(name,map);
  }
  const covers=document.createElement('canvas'), paint=covers.getContext('2d');
  const tiles=wall ? Array.from(wall.querySelectorAll('.tile img'),img=>({
    img, map:maps.get(img.getAttribute('src'))
  })) : [];
  function coverTexture(){
    const texture=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    return {texture,key:''};
  }
  gl.activeTexture(gl.TEXTURE1);
  const shellView=coverTexture(), backView=coverTexture();
  gl.uniform1i(gl.getUniformLocation(program,'covers'),1);
  gl.activeTexture(gl.TEXTURE0);
  // Still scenes may not publish another frame when only the wall moves.
  let pending=0;
  function requestLens(){
    if(pending)return;
    pending=requestAnimationFrame(()=>{
      pending=0;
      const active=main.querySelector('.home-galaxy:not([hidden])');
      if(active)render(active);
    });
  }
  wall?.addEventListener('wall-pan',()=>{shellView.key=backView.key='';requestLens();});
  main.querySelector('.home').addEventListener('scroll',requestLens,{passive:true});
  function updateCovers(view,box,dark,mix,width,height){
    if(!wall) return false;
    const bounds=wall.getBoundingClientRect();
    const key=[box.x,box.y,bounds.y,bounds.width,width,height,dark,devicePixelRatio].join('/');
    if(view.key===key)return false;
    view.key=key;
    covers.width=width; covers.height=height;
    paint.fillStyle=dark?'black':'white';
    paint.fillRect(0,0,covers.width,covers.height);
    if(mix && bounds.top<box.bottom+pad){
      for(const {img,map} of tiles){
        if(!map)continue;
        const r=img.getBoundingClientRect();
        if(!r.width || !r.height)continue;
        const x=r.left-box.left+pad,y=r.top-box.top+pad;
        if(x>=covers.width||y>=covers.height||x+r.width<0||y+r.height<0)continue;
        paint.save();
        paint.beginPath();paint.roundRect(x,y,r.width,r.height,Math.min(r.width,r.height)*.12);paint.clip();
        // Match the cover crop of the edge cards as they grow into view.
        const scale=Math.max(r.width/map.width,r.height/map.height);
        const w=map.width*scale,h=map.height*scale;
        paint.drawImage(map,x+(r.width-w)/2,y+(r.height-h)/2,w,h);
        paint.restore();
      }
    }
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D,view.texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,covers);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.activeTexture(gl.TEXTURE0);
    return true;
  }
  // One scene texture and one drawing buffer for the shell and all visible suggestions.
  function render(source){
    if(source.hidden||gl.isContextLost())return;
    if(pending){cancelAnimationFrame(pending);pending=0;}
    const b=shell.getBoundingClientRect(), bg=source.getBoundingClientRect();
    const pills=Array.from(mount.querySelectorAll('.home-suggest button'),button=>button.getBoundingClientRect())
      .filter(box=>box.width && box.height);
    const bottom=Math.max(b.bottom,...pills.map(box=>box.bottom));
    if(!bg.width||!bg.height||bottom<bg.top||b.top>bg.bottom)return;
    const w=Math.round(b.width),h=Math.ceil(bottom-b.top);
    const ratio=Math.min(2,devicePixelRatio);
    if(crop.width!==w+2*pad||crop.height!==h+2*pad||lens.width!==Math.round(w*ratio)){
      crop.width=w+2*pad;crop.height=h+2*pad;
      lens.width=Math.round(w*ratio);lens.height=Math.round(h*ratio);
      lens.style.height=h+'px';
      gl.uniform2f(uniform.extent,crop.width,crop.height);
    }
    ctx.fillStyle=getComputedStyle(main).backgroundColor;
    ctx.fillRect(0,0,crop.width,crop.height);
    ctx.globalAlpha=Number(getComputedStyle(source).opacity);
    const sx=source.width/bg.width,sy=source.height/bg.height;
    ctx.drawImage(source,(b.left-bg.left-pad)*sx,(b.top-bg.top-pad)*sy,
      crop.width*sx,crop.height*sy,0,0,crop.width,crop.height);
    ctx.globalAlpha=1;
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,crop);
    gl.generateMipmap(gl.TEXTURE_2D);
    const dark=document.documentElement.matches('.dark,.theme-dark');
    const mix=Math.min(1,Number(getComputedStyle(mount).getPropertyValue('--progress'))*3);
    updateCovers(shellView,b,dark,mix,crop.width,crop.height);
    gl.uniform1f(uniform.dark,dark?1:0);
    gl.uniform1f(uniform.wallMix,mix);
    gl.uniform1i(uniform.galaxy,main.dataset.scheme==='2');
    gl.uniform1i(uniform.flow,['1','3','4','5'].includes(main.dataset.scheme));
    // Reuse the same shader and drawing buffer. The return button samples
    // its own patch of the wall and only needs a new frame when that changes.
    gl.uniform1f(uniform.panelRadius,0);
    if(back && !back.hidden){
      const box=back.getBoundingClientRect();
      const tw=Math.ceil(box.width)+2*pad, th=Math.ceil(box.height)+2*pad;
      if(box.width && updateCovers(backView,box,dark,mix,tw,th)){
        const bw=Math.round(box.width*ratio), bh=Math.round(box.height*ratio);
        if(backLens.width!==bw || backLens.height!==bh){
          backLens.width=bw;backLens.height=bh;
        }
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.viewport(0,0,bw,bh);
        gl.uniform2f(uniform.extent,tw,th);
        gl.uniform2f(uniform.size,box.width,box.height);
        gl.uniform2f(uniform.origin,0,0);
        gl.uniform1f(uniform.radius,box.height/2);
        gl.uniform1i(uniform.pill,false);
        gl.uniform1i(uniform.returnButton,true);
        gl.drawArrays(gl.TRIANGLES,0,3);
        gl.uniform1i(uniform.returnButton,false);
        backCtx.clearRect(0,0,bw,bh);
        backCtx.drawImage(lens,0,lens.height-bh,bw,bh,0,0,bw,bh);
        back.classList.add('has-glass');
        gl.uniform2f(uniform.extent,crop.width,crop.height);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D,shellView.texture);
        gl.activeTexture(gl.TEXTURE0);
      }
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
    function drawLens(box,radius,pill){
      const x=box.left-b.left,y=box.top-b.top;
      gl.viewport(Math.round(x*ratio),lens.height-Math.round((y+box.height)*ratio),
        Math.round(box.width*ratio),Math.round(box.height*ratio));
      gl.uniform2f(uniform.size,box.width,box.height);
      gl.uniform2f(uniform.origin,x,y);
      gl.uniform1f(uniform.radius,radius);
      gl.uniform1i(uniform.pill,pill);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
    const panel=mix && shell.querySelector('.home-panel');
    if(panel){
      const box=panel.getBoundingClientRect();
      gl.uniform4f(uniform.panelBox,box.left-b.left+box.width/2,box.top-b.top+box.height/2,
        box.width/2,box.height/2);
      gl.uniform1f(uniform.panelRadius,parseFloat(getComputedStyle(panel).borderTopLeftRadius)||0);
    }
    drawLens(b,parseFloat(getComputedStyle(shell).borderTopLeftRadius),false);
    for(const box of pills)drawLens(box,box.height/2,true);
    if (!shell.classList.contains('has-lens')) shell.classList.add('has-lens');
  }
  lens.addEventListener('webglcontextlost',()=>{
    shell.classList.remove('has-lens');
    back?.classList.remove('has-glass');
  });
  window.renderComposerLens=render;
  const layer=main.querySelector('.home-galaxy:not([hidden])');
  if(layer)render(layer);
})();
