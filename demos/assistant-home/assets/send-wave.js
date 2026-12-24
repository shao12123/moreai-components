// Centre sweep timing: https://liquidglass.onemorethink.dev/docs/sweep
// The live home layer supplies the lens. Only the light is drawn as ASCII.
(() => {
  const composer = document.querySelector('#home-composer');
  const main = composer.closest('.main');
  const home = main.querySelector('.home');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const {prepareAtlas, glyphAt, ramp, letters} = AsciiLight;
  const {min,max,sin,exp,hypot} = Math;
  const smooth = x => (x=min(1,max(0,x)), x*x*(3-2*x));
  const view=createChatView(main,home,composer);
  const {chat}=view;
  let frame, layer, lens, entering=false;

  // Solve the reference travel curve cubic-bezier(.22,1,.36,1).
  function advance(x) {
    let lo=0, hi=1;
    for (let i=0;i<16;i++) {
      const t=(lo+hi)/2, s=1-t;
      if (t*(.66*s*s+1.08*t*s+t*t)<x) lo=t;
      else hi=t;
    }
    return 1-(1-lo)**3;
  }

  // R/G displace both views. Blue is signed distance from the same crest.
  // Fade the old surface out just ahead of the crest and reveal the new one
  // behind it. The narrow gap between them belongs to the ASCII wave.
  function createLens(w,h) {
    const background=main.querySelector('.home-spectrum');
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('aria-hidden','true');
    svg.style.cssText='position:absolute;width:0;height:0;pointer-events:none';
    function filter(id,incoming) {
      return `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feImage width="100%" height="100%" preserveAspectRatio="none" result="field"/>
        <feDisplacementMap in="SourceGraphic" in2="field" xChannelSelector="R" yChannelSelector="G" scale="44" result="bent"/>
        <feColorMatrix in="field" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0" result="distance"/>
        <feComponentTransfer in="distance" result="softness">
          <feFuncA type="table" tableValues="0 .04 .2 .42 .48 .13 .02 0 0"/>
        </feComponentTransfer>
        <feGaussianBlur in="bent" stdDeviation="2.5"/>
        <feComposite in2="softness" operator="in"/>
        <feComposite in2="bent" operator="over" result="surface"/>
        <feComponentTransfer in="distance" result="exposure">
          <feFuncA type="table" tableValues="${incoming?'0 0 0 0 0 .42 1 1 1':'1 1 1 .55 0 0 0 0 0'}"/>
        </feComponentTransfer>
        <feComposite in="surface" in2="exposure" operator="in"/>
      </filter>`;
    }
    svg.innerHTML=filter('send-out',false)+filter('send-in',true);
    main.append(svg);
    const images=svg.querySelectorAll('feImage');
    const map=document.createElement('canvas');
    const cols=map.width=Math.ceil(w/12), rows=map.height=Math.ceil(h/12);
    const ctx=map.getContext('2d'), field=ctx.createImageData(cols,rows);
    const saved=home.style.filter;
    return {
      update(x0,y0,radius,pull,energy,k,bandScale,bend,age) {
        let i=0;
        for(let row=0;row<rows;row++) for(let col=0;col<cols;col++) {
          const x=(col+.5)*w/cols-x0, y=(row+.5)*h/rows-y0;
          const r=max(1,hypot(x,y)), d=(r-radius+bend(Math.atan2(y,x)))/bandScale;
          const lift=energy*exp(-((d/(d>0?76:135))**2));
          const shift=(pull*exp(-r/(900*k))-lift*18)*smooth(r/48)/r;
          field.data[i++]=127.5+255*x*shift/44;
          field.data[i++]=127.5+255*y*shift/44;
          field.data[i++]=age>0 ? 255*smooth(.5-d/285) : 0;
          field.data[i++]=255;
        }
        ctx.putImageData(field,0,0);
        const src=map.toDataURL();
        for(const image of images)image.setAttribute('href',src);
        home.style.filter=background.style.filter='url(#send-out)';
        chat.style.filter='url(#send-in)';
        chat.style.visibility=age>0 ? 'visible' : 'hidden';
      },
      remove() {
        home.style.filter=saved;
        background.style.filter=chat.style.filter=chat.style.visibility='';
        svg.remove();
      }
    };
  }

  function stop() {
    cancelAnimationFrame(frame);
    lens?.remove();
    if(layer)main.dispatchEvent(new CustomEvent('send-front'));
    layer?.remove();
    layer=lens=null;
    if(entering){
      entering=false;
      view.show(true);
    }
  }

  composer.addEventListener('submit', event => {
    const button=composer.querySelector('.home-send');
    if (entering || !chat.hidden || !event.detail?.value?.trim() || !button || button.disabled) return;
    const box=button.getBoundingClientRect(), bounds=main.getBoundingClientRect();
    const x0=box.left-bounds.left+box.width/2, y0=box.top-bounds.top+box.height/2;
    const w=main.clientWidth, h=main.clientHeight;
    entering=true;
    view.prepare(event.detail);
    if(reduced.matches || !window.SVGFEDisplacementMapElement)return stop();
    const crests=createWaveCrests();
    const {k,bandScale,bend,band,front}=createWaveProfile(w,h,x0,y0,box.width/2,crests);
    const ratio=min(devicePixelRatio,2);
    const dark=document.documentElement.matches('.dark,.theme-dark');
    const atlas=document.createElement('canvas');
    const dy=max(6,AsciiLight.rowHeight(w,h)), dx=dy*.72;
    const size=prepareAtlas(atlas,dy,ratio,dark), span=size/ratio;
    layer=document.createElement('canvas');
    layer.className='send-wave';
    layer.setAttribute('aria-hidden','true');
    layer.style.cssText='position:absolute;inset:0;pointer-events:none;width:100%;height:100%';
    layer.width=Math.round(w*ratio);
    layer.height=Math.round(h*ratio);
    const ctx=layer.getContext('2d');
    ctx.scale(ratio,ratio);
    home.before(layer);
    lens=createLens(w,h);

    const grid=[];
    for(let y=dy/2;y<h;y+=dy) for(let x=dx/2;x<w;x+=dx) {
      const r=hypot(x-x0,y-y0), angle=Math.atan2(y-y0,x-x0);
      const q=Math.random();
      const cell={x,y,r,angle,q,feather:0,letter:ramp.length+Math.floor(q*letters.length)};
      grid.push(cell);
    }
    const start=performance.now();
    function draw(now) {
      const t=max(0,(now-start)/1000), age=t-.25;
      const p=max(0,age/3.43);
      if (p>=.55) return stop();
      const travel=advance(p);
      const {radius:base,swell}=front(travel);
      const radius=base+33.6*k*(1-smooth(t/.25));
      const pull=14.4*smooth(t/.25)*(1-smooth(age/.22));
      const settle=1-smooth((p-.2)/.35);
      const energy=smooth(p/.05)*settle;
      if(entering && radius-swell>hypot(max(x0,w-x0),max(y0,h-y0))+60*bandScale){
        lens.remove();
        lens=null;
        entering=false;
        view.show(true);
      }
      lens?.update(x0,y0,radius,pull,energy,k,bandScale,bend,age);
      if (age>0) {
        main.dispatchEvent(new CustomEvent('send-front',{detail:{x0,y0,radius,k,bend,crests}}));
        ctx.clearRect(0,0,w,h);
        const glow=smooth(p/.07)*settle;
        for (const c of grid) {
          const {x,y,r,angle,q}=c;
          if (r<radius-230*bandScale-swell || r>radius+100*bandScale+swell) continue;
          const offset=bend(angle);
          const d=(r-radius+offset)/bandScale;
          const intensity=glow*band(d,offset,swell)*.78;
          const spark=q>.997 && d>10 && d<100 ? sin((d-10)*Math.PI/90)*energy : 0;
          const light=min(1,(intensity+spark)*(.58+.54*q));
          if (light<.045) continue;
          const mark=glyphAt(c,light,t*7);
          ctx.globalAlpha=light*(dark ? .8 : .56);
          ctx.drawImage(atlas,mark*size,0,size,size,x-span/2,y-span/2,span,span);
        }
      }
      frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);
  });

  window.addEventListener('popstate',()=>{
    const open=location.hash==='#conversation' && history.state?.assistantChat && chat.querySelector('.user-msg');
    if(!entering && chat.hidden && !open)return;
    entering=false;
    stop();
    view.show(Boolean(open));
  });
  reduced.addEventListener('change',stop);
  // The grid and lens scale with the main area when the mobile keyboard closes.
  document.addEventListener('visibilitychange',stop);
})();
