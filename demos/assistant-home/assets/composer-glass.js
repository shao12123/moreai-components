// The scene canvases publish their finished frames before the WebGL buffer is cleared.
(() => {
  const shell = document.querySelector('.home-composer');
  const main = document.querySelector('.main');
  if (!shell) return;

  // Displace the rendered backdrop itself. Uniform regions retain their exact color.
  function refractBackdrop(element, id) {
    if (!element) return;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.position = 'absolute';
    svg.innerHTML = `<filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" color-interpolation-filters="sRGB">
      <feImage x="0" y="0" preserveAspectRatio="none" result="map"/>
      ${[14, 15, 16].map((scale, channel) => `
        <feDisplacementMap in="SourceGraphic" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/>
        <feComponentTransfer result="channel${channel}">
          <feFuncR type="linear" slope="${channel === 0 ? 1 : 0}"/>
          <feFuncG type="linear" slope="${channel === 1 ? 1 : 0}"/>
          <feFuncB type="linear" slope="${channel === 2 ? 1 : 0}"/>
        </feComponentTransfer>`).join('')}
      <feBlend in="channel0" in2="channel1" mode="screen" result="rg"/>
      <feBlend in="rg" in2="channel2" mode="screen"/>
    </filter>`;
    document.body.append(svg);
    const image = svg.querySelector('feImage');
    const map = document.createElement('canvas');
    const ctx = map.getContext('2d');
    // Reuse the same displacement map as the template wall scrolls.
    map.width = map.height = 0;
    const observer = new ResizeObserver(() => {
      const w = element.offsetWidth, h = element.offsetHeight;
      if (!w || !h || (w === map.width && h === map.height)) return;
      map.width = w;
      map.height = h;
      // Use element pixels: percentage sizes resolve against the SVG viewport.
      for (const node of [image, image.parentElement]) {
        node.setAttribute("width", w);
        node.setAttribute("height", h);
      }
      const r = Math.min(parseFloat(getComputedStyle(element).borderTopLeftRadius), w/2, h/2);
      // Neutral red/green means no displacement beyond the outer 8px.
      const pixels = ctx.createImageData(w, h);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const px = x + .5 - w/2, py = y + .5 - h/2;
          const nx = Math.max(0, Math.abs(px) - w/2 + r);
          const ny = Math.max(0, Math.abs(py) - h/2 + r);
          const len = Math.hypot(nx, ny);
          const depth = Math.max(0, r - len);
          const bend = 112 * Math.max(0, 1 - depth / 8) ** 2 / (len || 1);
          const i = 4 * (y*w + x);
          pixels.data[i] = 128 - Math.sign(px) * nx * bend;
          pixels.data[i+1] = 128 - Math.sign(py) * ny * bend;
          pixels.data[i+3] = 255;
        }
      }
      ctx.putImageData(pixels, 0, 0);
      image.setAttribute('href', map.toDataURL());
      element.style.backdropFilter = `url(#${id})`;
    });
    observer.observe(element, {box: 'border-box'});
  }
  refractBackdrop(document.querySelector('.home-return'), 'home-return-refraction');
  refractBackdrop(shell, 'home-shell-refraction');

  // Only the suggestion pills use the scene canvas.
  const lens = document.createElement('canvas');
  lens.className = 'composer-lens';
  lens.setAttribute('aria-hidden', 'true');
  const gl = lens.getContext('webgl2', { alpha: true, antialias: false });
  if (!gl) return;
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
    uniform sampler2D scene;
    uniform vec2 size;
    uniform float radius, dark, pad;
    uniform vec2 origin, extent;
    uniform bool flow;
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
      float width = 6.5;
      float t = clamp(1.-d/width,0.,1.);
      float sinA = .92*t*t*(2.-t);
      vec3 normal = vec3(n*sinA,sqrt(1.-sinA*sinA));
      vec3 ray = refract(vec3(0.,0.,-1.),normal,1./1.46);
      vec2 offset = ray.xy*(12./-ray.z);
      float bevel = t*t*(3.-2.*t);
      float lip = bevel/(1.+.027*d*d);
      vec2 center = (origin+size*.5+pad)/extent;
      vec2 coord = center+(p*.992-offset)/extent;
      float lod = mix(2.55,.92,bevel);
      vec3 dispersion = vec3(0.);
      vec3 field = textureLod(scene,coord,lod).rgb;
      vec3 outside = textureLod(scene,center+(p+n*(5.+3.*lip))/extent,1.6).rgb;
      vec3 frost = textureLod(scene,center+p/extent,4.).rgb;
      // Resolve RGB before frosting. Keep the shorter capsule bevel clear of text.
      float bandWidth = 6.5;
      if (flow && d < bandWidth) {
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
        dispersion *= .72*smoothstep(.045,.19,max(red,max(green,blue))-min(red,min(green,blue)));
      }
      vec3 transmission = mix(frost,field,.6+.4*bevel);
      if (flow) {
        // Premultiplied alpha lets the actual moving glyphs show through the face.
        float alpha = mix(.76,.96,bevel)*coverage;
        float rim = 1.-smoothstep(.1,1.35,d);
        vec3 tint = vec3(mix(1.,.115,dark));
        vec3 surface = mix(tint,transmission,.14+.46*bevel);
        surface += mix(-.035,.085,dark)*rim;
        color = vec4((surface+dispersion)*alpha,alpha);
        return;
      }
      if (dark > .5) {
        // Keep a flat base. Concentrate scene light near the curved lip without an inner shadow.
        float lightLevel = dot(mix(transmission,outside,.09*bevel),vec3(.2126,.7152,.0722));
        float signal = max(lightLevel-.035,0.);
        float refracted = (.60+.67*bevel+.13*lip)*signal/(1.+(2.2+.42*lip)*signal);
        float glint = pow(abs(dot(n,normalize(vec2(.7,.9)))),4.);
        float rim = (1.-smoothstep(.15,1.15,d))*(.026+.065*glint);
        float surface = .096 + refracted*(.45+.55*bevel) + rim*1.35;
        color = vec4((vec3(surface)+dispersion)*coverage,coverage);
        return;
      }
      vec3 edge = mix(transmission,outside,.19*bevel);
      vec3 surface = mix(vec3(1.),edge,.72*bevel);
      color = vec4((surface+dispersion)*coverage,coverage);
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
  const uniform = Object.fromEntries(['size','radius','dark','pad','origin','extent','flow']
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
  let pending=0;
  function requestLens(){
    if(pending)return;
    pending=requestAnimationFrame(()=>{
      pending=0;
      const active=main.querySelector('.home-galaxy:not([hidden])');
      if(active)render(active);
    });
  }
  main.querySelector('.home').addEventListener('scroll',requestLens,{passive:true});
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
    gl.uniform1f(uniform.dark,dark?1:0);
    gl.uniform1i(uniform.flow,['1','3','4','5'].includes(main.dataset.scheme));
    gl.clear(gl.COLOR_BUFFER_BIT);
    function drawLens(box,radius){
      const x=box.left-b.left,y=box.top-b.top;
      gl.viewport(Math.round(x*ratio),lens.height-Math.round((y+box.height)*ratio),
        Math.round(box.width*ratio),Math.round(box.height*ratio));
      gl.uniform2f(uniform.size,box.width,box.height);
      gl.uniform2f(uniform.origin,x,y);
      gl.uniform1f(uniform.radius,radius);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
    for(const box of pills)drawLens(box,box.height/2);
    if (!shell.classList.contains('has-lens')) shell.classList.add('has-lens');
  }
  lens.addEventListener('webglcontextlost',()=>{
    shell.classList.remove('has-lens');
  });
  window.renderComposerLens=render;
  const layer=main.querySelector('.home-galaxy:not([hidden])');
  if(layer)render(layer);
})();
