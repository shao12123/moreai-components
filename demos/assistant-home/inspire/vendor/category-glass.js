/*! Adapted from Liquid Glass UI (MIT), Bilal Abdullah Gürşen. See liquid-glass.LICENSE.txt. Source https://liquidglass.onemorethink.dev/r/tabs.json */
var CategoryGlass=(()=>{var xn=Object.defineProperty;var Oo=Object.getOwnPropertyDescriptor;var Io=Object.getOwnPropertyNames;var zo=Object.prototype.hasOwnProperty;var Uo=(n,e)=>{for(var u in e)xn(n,u,{get:e[u],enumerable:!0})},Xo=(n,e,u,s)=>{if(e&&typeof e=="object"||typeof e=="function")for(let l of Io(e))!zo.call(n,l)&&l!==u&&xn(n,l,{get:()=>e[l],enumerable:!(s=Oo(e,l))||s.enumerable});return n};var Wo=n=>Xo(xn({},"__esModule",{value:!0}),n);var wa={};Uo(wa,{attach:()=>ba});var _o=["TopLeft","TopRight","BottomRight","BottomLeft"];function to(n,e,u){let s=n.borderRadius;if(s&&!s.includes("%")&&!s.includes(" ")&&!s.includes("/"))return Math.min(parseFloat(s)||0,e/2,u/2);let l=n.borderTopLeftRadius;return!l.includes("%")&&!l.includes(" ")&&l===n.borderTopRightRadius&&l===n.borderBottomRightRadius&&l===n.borderBottomLeftRadius?Math.min(parseFloat(l)||0,e/2,u/2):_o.map(h=>{let[T="0",p=T]=n[`border${h}Radius`].split(" ");return{x:Math.max(0,St(T,e)),y:Math.max(0,St(p,u))}})}var co=n=>typeof n=="number"?n>0:n.some(e=>e.x>0&&e.y>0),Ho=(n,e)=>typeof n=="number"?Math.max(0,n-e):n.map(u=>({x:Math.max(0,u.x-e),y:Math.max(0,u.y-e)})),Wt=n=>!!n&&n!=="transparent"&&!/rgba\(.*,\s*0\)$/.test(n)&&!/\/\s*0\)$/.test(n);function dt(n,e){let u=[],s=0,l=0;for(let h=0;h<n.length;h++){let T=n[h];T==="("?s++:T===")"?s--:T===e&&s===0&&(u.push(n.slice(l,h)),l=h+1)}return u.push(n.slice(l)),u.map(h=>h.trim()).filter(Boolean)}var St=(n,e)=>n.endsWith("%")?e*parseFloat(n)/100:parseFloat(n)||0;function Bt(n,e){if(!n)return e/2;let u=/^calc\(([-\d.]+)% ([+-]) ([\d.]+)px\)$/.exec(n);return u?e*Number(u[1])/100+(u[2]==="-"?-1:1)*Number(u[3]):/^-?[\d.]/.test(n)?St(n,e):n==="left"||n==="top"?0:n==="right"||n==="bottom"?e:e/2}function Sn(n,e,u){let[s,l,h,T]=dt(n," ");return T?[s==="right"?e-Bt(l,e):Bt(l,e),h==="bottom"?u-Bt(T,u):Bt(T,u)]:((s==="top"||s==="bottom"||l==="left"||l==="right")&&([s,l]=[l,s]),[Bt(s,e),Bt(l,u)])}var no=new WeakMap;function At(n,e=""){let u=no.get(n);if(u&&u.key===e)return u.ok;let s=!1;try{let l=document.createElement("canvas");l.width=l.height=1;let h=l.getContext("2d",{willReadFrequently:!0});h&&(h.drawImage(n,0,0,1,1),h.getImageData(0,0,1,1),s=!0)}catch{}return no.set(n,{key:e,ok:s}),s}var vn=new WeakMap;function En(n,e){if(n.complete)return n.naturalWidth>0;if(!e)return!1;let u=vn.get(n);if(!u){let s=u=new Set;vn.set(n,s),n.addEventListener("load",()=>{vn.delete(n),s.forEach(l=>l())},{once:!0})}return u.add(e),!1}var Vo=n=>{try{let e=new URL(n,location.href);return e.protocol==="data:"||e.protocol==="blob:"||e.origin===location.origin}catch{return!1}},an=new Map;function ho(n){let e=an.get(n);return e||(an.size>200&&an.clear(),e=new Image,Vo(n)||(e.crossOrigin="anonymous"),e.decoding="async",e.src=n,an.set(n,e)),e}function oo(n,e,u,s,l,h,T){let p=T.objectFit,v=l.w,b=l.h;if(p!=="fill"){let k=Math.min(l.w/u,l.h/s),L=p==="cover"?Math.max(l.w/u,l.h/s):p==="none"?1:p==="scale-down"?Math.min(1,k):k;v=u*L,b=s*L}let[d,g]=Sn(T.objectPosition,l.w-v,l.h-b),R=co(h)||v>l.w+.5||b>l.h+.5;R&&(n.save(),n.beginPath(),n.roundRect(l.x,l.y,l.w,l.h,h),n.clip()),n.drawImage(e,l.x+d,l.y+g,v,b),R&&n.restore()}var ao=new WeakMap,ro=!1;function $o(n,e,u,s,l,h){if(ro)return;let T=`${u}|${h}|${Math.round(s.w)}x${Math.round(s.h)}`,p=ao.get(e);if(!p||p.key!==T){let v=e.cloneNode(!0),b=[e,...e.querySelectorAll("*")],d=[v,...v.querySelectorAll("*")];b.forEach((R,k)=>{let L=getComputedStyle(R),G=d[k];G.removeAttribute("class"),G.style.fill=L.fill,G.style.stroke=L.stroke,G.style.animation="none"}),v.setAttribute("xmlns","http://www.w3.org/2000/svg"),v.setAttribute("width",String(s.w)),v.setAttribute("height",String(s.h)),v.style.color=u;let g=new Image;g.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(v))}`,p={key:T,image:g},ao.set(e,p)}En(p.image,l)&&(At(p.image)?n.drawImage(p.image,s.x,s.y,s.w,s.h):ro=!0)}function so(n,e){let u=[];for(let s of n){let l=dt(s," "),h=[];for(;l.length&&/^-?[\d.]+(%|px)$/.test(l[l.length-1]);)h.unshift(l.pop());if(!l.length)continue;let T=l.join(" ").replace(/currentcolor/gi,e);h.length||u.push({color:T,at:null,px:!1});for(let p of h)u.push({color:T,at:parseFloat(p),px:p.endsWith("px")})}return u.length>1?u:null}function fo(n,e){let u=/^url\((['"]?)(.*)\1\)$/.exec(n);if(u)return{kind:"url",src:u[2]};let s=/^(repeating-)?(linear|radial)-gradient\(([\s\S]*)\)$/.exec(n);if(!s)return null;let l=!!s[1],h=dt(s[3],","),T=h[0]??"",p=T.replace(/\bin\s+[\w-]+(\s+\w+\s+hue)?/i,"").trim(),v=p===""&&T!=="";if(s[2]==="linear"){let L=Math.PI,G="",W=v;if(/^to\s/.test(p)){let H=/top/.test(p)?"t":/bottom/.test(p)?"b":"",x=/left/.test(p)?"l":/right/.test(p)?"r":"";H&&x?G=H+x:L={t:0,r:Math.PI/2,b:Math.PI,l:Math.PI*1.5}[H||x]??Math.PI,W=!0}else if(/^-?[\d.]+(deg|grad|rad|turn)$/.test(p)){let H=parseFloat(p);L=p.endsWith("turn")?H*Math.PI*2:p.endsWith("grad")?H*Math.PI/200:p.endsWith("rad")?H:H*Math.PI/180,W=!0}let j=so(W?h.slice(1):h,e);return j&&{kind:"linear",repeating:l,stops:j,angle:L,corner:G}}let b=v||/^(circle|ellipse|closest-|farthest-|at\s|-?[\d.]+(px|%))/.test(p),[d="",g="center"]=b?p.split(/\s*\bat\s+/):[],R=d.match(/-?[\d.]+(px|%)/g)??[],k=so(b?h.slice(1):h,e);return k&&{kind:"radial",repeating:l,stops:k,circle:/circle/.test(d)||R.length===1,extent:/(closest|farthest)-(side|corner)/.exec(d)?.[0]??"farthest-corner",size:R,at:g}}var rn=new Map;function Yo(n){let e=n.backgroundImage,u=/currentcolor/i.test(e)?`${e}|${n.color}`:e,s=rn.get(u);return s||(rn.size>300&&rn.clear(),s=dt(e,",").map(l=>fo(l,n.color)),rn.set(u,s)),s}function io(n){let e=/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(n);if(e)return`rgba(${e[1]}, ${e[2]}, ${e[3]}, 0)`;let u=/^([a-z-]+\([^/)]+?)\s*(\/[^)]*)?\)$/.exec(n);return u?`${u[1]} / 0)`:n}function lo(n,e,u,s=1){let l=n.map(d=>d.at===null?null:d.px?d.at/Math.max(e,1e-6):d.at/100);l[0]===null&&(l[0]=0),l[l.length-1]===null&&(l[l.length-1]=1);for(let d=1;d<l.length;d++){if(l[d]===null){let g=d;for(;l[g]===null;)g++;let R=l[d-1],k=Math.max(l[g],R);for(let L=d;L<g;L++)l[L]=R+(k-R)*(L-d+1)/(g-d+1)}l[d]=Math.max(l[d],l[d-1])}let h=[];n.forEach((d,g)=>{let R=l[g],k=n[g-1],L=n[g+1],G=!Wt(d.color),W=G&&!!k&&Wt(k.color),j=G&&!!L&&Wt(L.color);W&&h.push([R,io(k.color)]),j&&h.push([R,io(L.color)]),!W&&!j&&h.push([R,d.color])});let T=h[0][0],p=h[h.length-1][0],v=p-T;if(u&&v>1e-4){let d=Math.floor(-T/v),g=Math.ceil((s-T)/v)-d;if(g>200)return null;let R=h;h=[];for(let k=d;k<d+g;k++)for(let[L,G]of R)h.push([L+k*v,G]);T+=d*v,p=T+g*v}let b=Math.max(p-T,.02/Math.max(e,1e-6));return{from:T,to:T+b,stops:h.map(([d,g])=>[Math.min(1,Math.max(0,(d-T)/b)),g])}}function mo(n,e,u,s){if(e.kind==="linear"){let L=e.angle;if(e.corner){let A=Math.atan2(s,u);L={tr:A,br:Math.PI-A,bl:Math.PI+A,tl:-A}[e.corner]??A}let G=Math.sin(L),W=Math.cos(L),j=Math.abs(u*G)+Math.abs(s*W),H=lo(e.stops,j,e.repeating);if(!H)return;let x=A=>u/2+G*j*(A-.5),y=A=>s/2-W*j*(A-.5),K=n.createLinearGradient(x(H.from),y(H.from),x(H.to),y(H.to));for(let[A,ie]of H.stops)K.addColorStop(A,ie);n.fillStyle=K,n.fillRect(0,0,u,s);return}let[l,h]=Sn(e.at,u,s),T=[Math.abs(l),Math.abs(u-l)],p=[Math.abs(h),Math.abs(s-h)],v=e.extent.startsWith("closest")?Math.min:Math.max,b=v(...T),d=v(...p);if(e.size.length?(b=St(e.size[0],u),d=e.size[1]?St(e.size[1],s):b):e.circle?b=d=e.extent.endsWith("corner")?Math.hypot(b,d):v(b,d):e.extent.endsWith("corner")&&(b*=Math.SQRT2,d*=Math.SQRT2),b<.01||d<.01)return;let g=lo(e.stops,b,e.repeating,Math.hypot(Math.max(...T)/b,Math.max(...p)/d));if(!g)return;let R=Math.max(0,b*g.from),k=n.createRadialGradient(0,0,R,0,0,Math.max(b*g.to,R+.001));for(let[L,G]of g.stops)k.addColorStop(L,G);n.save(),n.translate(l,h),n.scale(1,d/b),n.fillStyle=k,n.fillRect(-l,-h*b/d,u,s*b/d),n.restore()}function qo(n,e,u,s,l){let h=Yo(e),T=dt(e.backgroundSize,","),p=dt(e.backgroundPosition,","),v=dt(e.backgroundRepeat,",");for(let b=h.length-1;b>=0;b--){let d=h[b];if(!d)continue;let g=null,R=u.w,k=u.h;if(d.kind==="url"){if(g=ho(d.src),!En(g,l)||!At(g))continue;R=g.naturalWidth,k=g.naturalHeight}let L=T[b%T.length]??"auto";if(L==="cover"||L==="contain"){let V=(L==="cover"?Math.max:Math.min)(u.w/R,u.h/k);R*=V,k*=V}else{let[V="auto",ae="auto"]=dt(L," "),le=R/k;V!=="auto"&&(R=St(V,u.w)),ae!=="auto"&&(k=St(ae,u.h)),g&&V!=="auto"&&ae==="auto"&&(k=R/le),g&&V==="auto"&&ae!=="auto"&&(R=k*le)}if(!(R>=.5&&k>=.5))continue;let[G,W]=Sn(p[b%p.length]??"0% 0%",u.w-R,u.h-k),j=v[b%v.length]??"repeat",[H,x=H]=j.split(" "),y=j!=="repeat-y"&&H!=="no-repeat",K=j!=="repeat-x"&&x!=="no-repeat",A=u.x+G,ie=u.y+W,Z=y?Math.floor((s.x-A)/R):0,oe=y?Math.floor((s.x+s.w-A-.01)/R):0,de=K?Math.floor((s.y-ie)/k):0,te=K?Math.floor((s.y+s.h-ie-.01)/k):0;if(!((oe-Z+1)*(te-de+1)>400))try{for(let V=de;V<=te;V++)for(let ae=Z;ae<=oe;ae++)n.save(),n.translate(A+ae*R,ie+V*k),g?n.drawImage(g,0,0,R,k):mo(n,d,R,k),n.restore()}catch{n.restore()}}}function jo(n,e,u,s,l,h,T,p){let v=e.textContent??"",b=v.replace(/\s+/g," ").trim();if(!b)return;p.selectNodeContents(e);let d=[...p.getClientRects()].filter(x=>x.width>.5);if(!d.some(T))return;let g=u.textTransform;g==="uppercase"?b=b.toLocaleUpperCase(h):g==="lowercase"?b=b.toLocaleLowerCase(h):g==="capitalize"&&(b=b.replace(/(^|\s)(\S)/g,(x,y,K)=>y+K.toUpperCase()));let R=u.direction==="rtl";n.font=`${u.fontStyle} ${u.fontWeight} ${u.fontSize} ${u.fontFamily}`,"letterSpacing"in n&&(n.letterSpacing=u.letterSpacing==="normal"?"0px":u.letterSpacing),n.direction=R?"rtl":"ltr",n.textAlign="left",n.fillStyle=u.color,n.textBaseline="alphabetic";let k=n.measureText("Hg\u0130\u015F"),L=k.fontBoundingBoxAscent,G=k.fontBoundingBoxDescent,W=n.measureText(" ").width,j=b.split(" "),H=0;d.forEach((x,y)=>{let K="";if(y===d.length-1)K=j.slice(H).join(" ");else for(;H<j.length;){let Z=K?`${K} ${j[H]}`:j[H];if(K&&n.measureText(Z).width>x.width+1)break;K=Z,H++}if(!K||!T(x))return;let A=y===0&&!R&&/^\s/.test(v)&&x.width-n.measureText(K).width>W*.5?W:0,ie=x.top-l+(x.height-(L+G))/2+L;n.fillText(K,x.left-s+A,ie)})}var rt;function Ko(n,e,u,s){let l=n.getTransform(),h=l.a,T=l.d,p=Math.max(0,Math.floor(e.x*h+l.e)),v=Math.max(0,Math.floor(e.y*T+l.f)),b=Math.min(n.canvas.width,Math.ceil((e.x+e.w)*h+l.e))-p,d=Math.min(n.canvas.height,Math.ceil((e.y+e.h)*T+l.f))-v;if(b<1||d<1)return;let g=Math.ceil(s*h*3);rt??(rt=document.createElement("canvas")),rt.width=b+2*g,rt.height=d+2*g;let R=rt.getContext("2d");R&&(R.imageSmoothingEnabled=!1,R.drawImage(n.canvas,p,v,b,d,g,g,b,d),R.drawImage(rt,g,g,1,d,0,g,g,d),R.drawImage(rt,g+b-1,g,1,d,g+b,g,g,d),R.drawImage(rt,0,g,b+2*g,1,0,0,b+2*g,g),R.drawImage(rt,0,g+d-1,b+2*g,1,0,g+d,b+2*g,g),n.save(),n.beginPath(),n.roundRect(e.x,e.y,e.w,e.h,u),n.clip(),n.setTransform(1,0,0,1,0,0),n.globalAlpha=1,n.clearRect(p,v,b,d),n.filter=`blur(${s*h}px)`,n.drawImage(rt,p-g,v-g),n.restore())}function Jo(n,e){let u=n.maskImage||n.webkitMaskImage;if(!u||u==="none"||!u.includes("gradient(")||dt(u,",").length!==1)return null;let s=n.maskSize||"auto",l=n.maskPosition||"0% 0%";if(s!=="auto"&&s!=="auto auto"||!/^(0%|0px) (0%|0px)$/.test(l))return null;let T=/gradient\(\s*(to\s+(left|right)\s*,|(90|270|-90)deg)/.test(u)?e.w:e.h,p=u.replace(/calc\(\s*(-?[\d.]+)%\s*([+-])\s*([\d.]+)px\s*\)/g,(b,d,g,R)=>`${T*Number(d)/100+(g==="-"?-1:1)*Number(R)}px`);if(p.includes("calc("))return null;let v=fo(p,n.color);return v&&v.kind!=="url"?v:null}var yn=[],Xt=0;function Qo(n,e,u,s){let l=n.getTransform(),h=Math.max(0,Math.floor(e.x*l.a+l.e)),T=Math.max(0,Math.floor(e.y*l.d+l.f)),p=Math.min(n.canvas.width,Math.ceil((e.x+e.w)*l.a+l.e))-h,v=Math.min(n.canvas.height,Math.ceil((e.y+e.h)*l.d+l.f))-T;if(p<1||v<1)return;let b=yn[Xt]??(yn[Xt]=[document.createElement("canvas"),document.createElement("canvas")]),d=b.map(k=>(k.width=p,k.height=v,k.getContext("2d"))),[g,R]=d;if(!g||!R)return void s();g.drawImage(n.canvas,h,T,p,v,0,0,p,v),n.save(),n.beginPath(),n.rect(e.x,e.y,e.w,e.h),n.clip(),Xt++;try{s()}finally{Xt--,n.restore()}R.drawImage(n.canvas,h,T,p,v,0,0,p,v);try{for(let[k,L]of[[g,"destination-out"],[R,"destination-in"]])k.globalCompositeOperation=L,k.setTransform(l.a,0,0,l.d,l.e-h+e.x*l.a,l.f-T+e.y*l.d),mo(k,u,e.w,e.h),k.setTransform(1,0,0,1,0,0),k.globalCompositeOperation="source-over"}catch{return}n.save(),n.setTransform(1,0,0,1,0,0),n.globalAlpha=1,n.filter="none",n.clearRect(h,T,p,v),n.drawImage(b[0],h,T),n.globalCompositeOperation="lighter",n.drawImage(b[1],h,T),n.restore()}function Zo(n,e){let u=n.position!=="static",s=(u||e)&&n.zIndex!=="auto"&&parseInt(n.zIndex,10)||0;return s?[s<0?0:3,s]:[u||n.opacity!=="1"||n.transform!=="none"||n.filter!=="none"||n.isolation==="isolate"||(n.backdropFilter||"none")!=="none"?2:1,0]}function ea(n,e){if(!n||n==="none")return null;let u=/^path\((?:[a-z-]+\s*,\s*)?["'](.*)["']\)$/s.exec(n);if(u){let G=new Path2D;return G.addPath(new Path2D(u[1]),new DOMMatrix().translate(e.x,e.y)),G}let s=/^inset\((.*)\)$/s.exec(n);if(!s)return null;let[l,h=""]=s[1].split(/\s+round\s+/),T=(G,W)=>G.endsWith("%")?parseFloat(G)/100*W:parseFloat(G)||0,p=l.trim().split(/\s+/),v=T(p[0],e.h),b=T(p[1]??p[0],e.w),d=T(p[2]??p[0],e.h),g=T(p[3]??p[1]??p[0],e.w),R=Math.max(0,e.w-g-b),k=Math.max(0,e.h-v-d),L=new Path2D;return L.roundRect(e.x+g,e.y+v,R,k,Math.min(h?T(h.trim().split(/\s+/)[0],Math.min(R,k)):0,R/2,k/2)),L}var ta=["Top","Right","Bottom","Left"],Lt=(n,e)=>[2*n[0]-e[0],2*n[1]-e[1]],uo=n=>n.width<=0||n.height<=0||n.width<=1&&n.height<=1,Mn;function na(n){if(Mn?.of===n)return Mn.is;let e;try{e=Intl.getCanonicalLocales(n)[0]}catch{}return Mn={of:n,is:e},e}function oa(n,e,u){let{origin:s,region:l,pinnedIn:h,skip:T,onStale:p,cacheKey:v=document.documentElement.className,found:b}=u,d=s.left,g=s.top,R=[],k=x=>!l||x.right>l.left&&x.left<l.right&&x.bottom>l.top&&x.top<l.bottom,L=na(document.documentElement.lang),G=document.createRange(),W=(x,y,K=!1,A=getComputedStyle(x),ie)=>{if(T?.(x))return;let Z=A.display;if(Z==="none"||A.visibility==="hidden")return;let oe=y*Number(A.opacity);if(oe<.01)return;let de=K||x===e?"":A.position;if(de==="fixed"||de==="sticky"){R.push({element:x,opacity:y}),b?.pinned.push(x);return}let te=()=>{let ne=/flex|grid/.test(Z),$=[];if(A.contentVisibility==="hidden")return;let ve=x instanceof HTMLDetailsElement&&!x.open?x.querySelector(":scope > summary"):void 0;for(let re of x.childNodes){if(ve!==void 0&&re!==ve)continue;if(!(re instanceof Element)){$.push({node:re,childStyle:null,layer:1,z:0});continue}let ee=getComputedStyle(re),se,ke=ee.position;if(ke!=="fixed"&&ke!=="sticky"&&ee.display!=="contents"&&(se=re.getBoundingClientRect(),uo(se)||!k(se)))continue;let[ze,Ve]=Zo(ee,ne);$.push({node:re,childStyle:ee,layer:ze,z:Ve,rect:se})}$.sort((re,ee)=>re.layer-ee.layer||re.z-ee.z);for(let{node:re,childStyle:ee,rect:se}of $)ee?W(re,oe,!1,ee,se):re.nodeType===Node.TEXT_NODE&&(n.globalAlpha=oe,jo(n,re,A,d,g,L,k,G))};if(Z==="contents"){te();return}let V=ie??x.getBoundingClientRect();if(uo(V)||!k(V))return;if(b){if(K)b.touched=!0;else if(!b.loose){let ne=x.style;b.loose=A.animationName!=="none"||A.backgroundImage!=="none"&&A.backgroundAttachment.includes("fixed")||!!ne&&!!(ne.transform||ne.translate||ne.rotate||ne.scale)}}let ae={x:V.left-d,y:V.top-g,w:V.width,h:V.height},le=ea(A.clipPath,ae);le&&(n.save(),n.clip(le));try{let ne=Jo(A,ae);ne?Qo(n,ae,ne,()=>H(x,A,V,ae,oe,te,Z==="inline")):H(x,A,V,ae,oe,te,Z==="inline")}finally{le&&n.restore()}},j=(x,y,K)=>{let A=x.backgroundClip!=="text",ie=A?x.backgroundColor:"";if(A&&Wt(ie)&&(n.beginPath(),n.roundRect(y.x,y.y,y.w,y.h,K()),n.fillStyle=ie,n.fill()),A&&x.backgroundImage!=="none"){let Z={...y};l&&(Z.x=Math.max(y.x,l.left-d),Z.y=Math.max(y.y,l.top-g),Z.w=Math.min(y.x+y.w,l.right-d)-Z.x,Z.h=Math.min(y.y+y.h,l.bottom-g)-Z.y);let oe=x.backgroundAttachment.includes("fixed")?{x:-d,y:-g,w:innerWidth,h:innerHeight}:y;n.save(),n.beginPath(),n.roundRect(y.x,y.y,y.w,y.h,K()),n.clip(),qo(n,x,oe,Z,p),n.restore()}if(x.borderWidth!=="0px"){let Z=ta.map($=>({width:parseFloat(x[`border${$}Width`])||0,line:x[`border${$}Style`],color:x[`border${$}Color`]})),[oe,de,te,V]=Z.map($=>$.width),ae=Z.every($=>$.width===oe&&$.line===Z[0].line&&$.color===Z[0].color),le=[[y.x,y.y],[y.x+y.w,y.y],[y.x+y.w,y.y+y.h],[y.x,y.y+y.h]],ne=[[y.x+V,y.y+oe],[y.x+y.w-de,y.y+oe],[y.x+y.w-de,y.y+y.h-te],[y.x+V,y.y+y.h-te]];Z.forEach(({width:$,line:ve,color:re},ee)=>{if(!(!($>0)||ve==="none"||!Wt(re)||ae&&ee>0)){if(n.save(),n.beginPath(),ae)n.roundRect(y.x+$/2,y.y+$/2,y.w-$,y.h-$,Ho(K(),$/2));else{let[se,ke,ze,Ve]=[le[ee],le[(ee+1)%4],ne[(ee+1)%4],ne[ee]];co(K())&&(n.roundRect(y.x,y.y,y.w,y.h,K()),n.clip(),n.beginPath());for(let[et,Fe]of[Lt(se,Ve),Lt(ke,ze),Lt(ze,ke),Lt(Ve,se)])n.lineTo(et,Fe);n.clip(),n.beginPath();let Oe=[(se[0]+Ve[0])/2,(se[1]+Ve[1])/2],ht=[(ke[0]+ze[0])/2,(ke[1]+ze[1])/2];n.moveTo(...Lt(Oe,ht)),n.lineTo(...Lt(ht,Oe))}n.lineWidth=$,n.strokeStyle=re,n.setLineDash(ve==="dashed"?[4,3]:[]),n.stroke(),n.restore()}})}},H=(x,y,K,A,ie,Z,oe)=>{let de,te=()=>de??(de=to(y,K.width,K.height)),V=/blur\(([\d.]+)px\)/.exec(y.backdropFilter);V&&Ko(n,A,te(),Number(V[1])),n.globalAlpha=ie;let ae=oe?x.getClientRects():void 0;if(ae&&ae.length>1){let ne=(y.boxDecorationBreak||y.getPropertyValue("-webkit-box-decoration-break"))==="clone",$=y.direction==="rtl",ve=0;for(let ee of ae)ve+=ee.width;let re=0;for(let ee of ae){let se={x:ee.left-d,y:ee.top-g,w:ee.width,h:ee.height};n.save(),n.beginPath(),n.rect(se.x,se.y,se.w,se.h),n.clip(),ne||(se.x-=$?ve-re-ee.width:re,se.w=ve),re+=ee.width;let ke;j(y,se,()=>ke??(ke=to(y,se.w,se.h))),n.restore()}}else j(y,A,te);if(x instanceof SVGSVGElement){$o(n,x,y.color,A,p,v);return}if(x instanceof HTMLCanvasElement){x.width&&x.height&&At(x)&&n.drawImage(x,A.x,A.y,A.w,A.h);return}if(x instanceof HTMLImageElement){let ne=x.currentSrc||x.src;if(!ne)return;let $=x.complete&&x.naturalWidth&&At(x,ne)?x:ho(ne);En($,p)&&At($,ne)&&oo(n,$,$.naturalWidth,$.naturalHeight,A,te(),y);return}if(x instanceof HTMLVideoElement){x.readyState>=2&&x.videoWidth&&At(x,x.currentSrc)&&oo(n,x,x.videoWidth,x.videoHeight,A,te(),y);return}let le=x!==e&&y.overflow!=="visible"&&x!==document.body&&x!==document.documentElement;le&&(n.save(),n.beginPath(),n.roundRect(A.x,A.y,A.w,A.h,te()),n.clip()),Z(),le&&n.restore()};W(e,1);for(let x=0;x<R.length;x++){if(h){let y=R[x].element.getBoundingClientRect();if(!(y.right>h.left&&y.left<h.right&&y.bottom>h.top&&y.top<h.bottom))continue}W(R[x].element,R[x].opacity,!0)}n.globalAlpha=1}function go(n,e,u,s,l){oa(n,e,{...l,origin:u,region:{left:u.left-s,top:u.top-s,right:u.left+u.width+s,bottom:u.top+u.height+s}})}function He(n,e,{omega:u,zeta:s},l){let h=n.x-e;if(s>.9995){let v=n.v+u*h,b=Math.exp(-u*l);n.x=e+(h+v*l)*b,n.v=(n.v-u*v*l)*b}else{let v=u*Math.sqrt(1-s*s),b=(n.v+s*u*h)/v,d=Math.exp(-s*u*l),g=Math.cos(v*l),R=Math.sin(v*l),k=(h*g+b*R)*d;n.x=e+k,n.v=d*v*(b*g-h*R)-s*u*k}let T=Math.max(1,Math.abs(e)),p=Math.abs(n.x-e)<5e-4*T&&Math.abs(n.v)<.005*T;return p&&(n.x=e,n.v=0),!p}var _t={amount:3.55,stack:3,select:.45,selectReach:1.6,selectSpread:1.2,selectLeave:.5,reach:1.65,spread:3,hold:.2,riseSpeed:60,fadeSpeed:5.5,spreadSpeed:5,cover:.9,coverUntil:.1,coverFadeSpeed:10,halo:.35},Q={line:1,band:.7,depth:.58,fall:1,soft:1,gain:1.8,dim:.65,under:.08,underFull:.24,reach:.55,reachMin:24,reachMax:96,near:.25,mid:.35,far:.4,bounce:.6,tint:1,fade:600},Rn={..._t,reach:.7,spread:.7,riseSpeed:24,coverUntil:.5},aa={hold:.05,riseSpeed:90,fadeSpeed:11,spreadSpeed:10},po={..._t,stack:3.5,hold:.5},ya={...Rn,stack:po.stack,hold:po.hold},Ae={on:!0,strength:.3,strengthDark:.16,press:1,size:.9,sizeMin:36,sizeMax:180,rise:.24,riseBounce:.2,fade:.42},Ht={press:{omega:16,zeta:.6},hoverX:{omega:17,zeta:.42},hoverY:{omega:12,zeta:.34},dropletOut:{omega:5,zeta:.72},dropletIn:{omega:13,zeta:.7},budBody:{omega:9,zeta:.6},budOut:{omega:10.8,zeta:.75},budIn:{omega:31.46,zeta:1},slide:{omega:14,zeta:.75},drag:{omega:40,zeta:.999}},pe={on:!0,smallUntil:72,smallReach:4,smallReachPerPx:.15,reach:3,reachPerPx:.04,reachMax:10,resistance:.55,follow:.18,followPerPx:5e-4,release:.5,releaseBounce:.42,stretch:.5,stretchPerSpeed:7e-5,stretchPerDrift:5e-5,smallStretchMax:.2,stretchMax:.12,driftIn:12,driftOut:10},st={on:!0,reach:1.2,reachMin:2,reachMax:6,light:.07,lightFade:1};function ra(n){return st.on?Math.min(Math.max(st.reach*n,st.reachMin),Math.max(st.reachMin,st.reachMax)):0}var Tn=new WeakSet;function bo(n,e,u=.55){return e>0?Math.sign(n)*e*(1-1/(Math.abs(n)*u/e+1)):0}var Ge=(n,e,u)=>n+(e-n)*u,_=(n,e=0,u=1)=>Math.max(e,Math.min(u,n)),sn=(n,e,u)=>{let s=_((u-n)/(e-n));return s*s*(3-2*s)};var sa=n=>!!n&&n!=="transparent"&&!/rgba\(.*,\s*0\)$/.test(n)&&!/\/\s*0\)$/.test(n);function xo(n){for(let e=n;e;e=e.parentElement){let u=getComputedStyle(e).backgroundColor;if(sa(u))return u}return getComputedStyle(document.documentElement).colorScheme.includes("dark")?"black":"white"}var ia=120,wo=["uDrops[0]","uDrops[1]","uDrops[2]","uDrops[3]"],la=`#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`,ua=`#version 300 es
precision highp float;
uniform sampler2D uWas, uNext;
uniform vec4 uMix;
out vec4 o;
void main() {
  vec2 st = gl_FragCoord.xy / vec2(textureSize(uNext, 0)) + uMix.xy;
  o = mix(textureLod(uWas, st, 0.0), texelFetch(uNext, ivec2(gl_FragCoord.xy), 0), uMix.z);
}
`,ca=`#version 300 es
precision highp float;
uniform vec2 uSize, uCenter, uHalf, uLightDir, uRoom;
uniform float uUnit, uDevicePx, uRadius, uBevel, uBodyX, uBand, uFieldRadius;
// The body's four corners, where they differ (GlassLens.corners): top left, top right, bottom
// right, bottom left. uCorners is their radius, uFieldCorners the radius the bend follows at each
// (as uRadius and uFieldRadius, which all four equal on every other glass).
uniform vec4 uCorners, uFieldCorners;
uniform vec3 uDrop;
// More droplets (GlassLens.droplets), four at most: centre, radius, bridge softness.
uniform vec4 uDrops[4];
uniform float uDropCount;
uniform vec4 uBlob;
uniform vec2 uBlobShape, uBlobNeck, uBlobFade;
uniform float uRim, uCaustic, uInner, uTopRefl, uTopBase, uRimWidth, uFresnel;
uniform float uShadow, uShadowSoft, uShadowOffset, uShadowFlush;
uniform float uLightMix, uEdgeClear;
uniform vec3 uSurface, uColor, uBorder;
uniform float uBorderWidth, uBorderAlpha;
// An outline (GlassLens.outline): its colour and opacity, and its width.
uniform vec4 uOutline;
uniform float uOutlineWidth;
uniform sampler2D uBack, uFront;
uniform float uTextured, uRefract, uMag, uDisp, uBlurCenter, uBlurEdge, uBlurShift, uFrost, uFrostBlur, uFrostMix;
uniform float uFrostEdge, uSaturation, uBendCurve, uEdgeBand;
uniform vec2 uRadial;
uniform vec4 uBezel;
uniform float uBezelShine;
uniform vec4 uGlow;
uniform vec2 uGlowHalo;
uniform float uGlowBlob;
uniform vec4 uLight;
uniform vec4 uBlobMat;
uniform vec4 uBlobLine;
uniform vec4 uBlobLook;
// The frost of large glass, worked out beforehand at a fraction of the size (FROST_PASS in the
// engine). uFrostPass.x: 0 = no such picture, the frost is worked out here as ever; 1 = this draw
// is that picture; 2 = this draw reads it. Then how many pixels one of its texels covers each
// way, and 1 / (that x the picture's size), to find a pixel in it.
uniform sampler2D uFrostPic;
uniform vec4 uFrostPass;
// How many halvings smaller the picture of the page was painted (BACK_SKIP in the engine): its
// mip levels are read that many lower.
uniform float uBackSkip;
uniform float uCssPx;
uniform sampler2D uAround;
uniform vec4 uAroundBox;
uniform float uAroundScale, uReach;
uniform vec4 uMirror, uSeen;
uniform vec2 uBounce;
uniform float uFall, uSoft;
uniform vec2 uUnder;
// The glass this one melts into (COHESION), up to four, in this glass's design units. uNear: centre
// (from the lens centre) and half size. uNearShape: corner radius, the radius its bend follows (as
// uFieldRadius), the bridge's softness, bevel. What the two share across the bridge: uNearTint
// (tint colour and how much of it covers clear glass, or the colour of tinted glass), uNearLine
// (rim line colour and opacity), uNearLook (bend, 1 = clear, rim line width, cursor light angle),
// uNearShade (shadow, its softness and offset, its design unit in this glass's), uNearMirror (as
// uMirror.z, uReach and uSoft, and how much it mirrors, \xD7 this glass's) and the light of a press,
// uNearGlow and uNearLight (as uGlow and uLight).
// uNearPair: 1 = that glass's canvas lies over this one's; how joined the two are (0 = apart, 1 =
// the bridge between them has some body: the light of a press on either fills both).
uniform float uNearCount;
uniform vec4 uNear[4], uNearShape[4], uNearTint[4], uNearLine[4], uNearLook[4], uNearShade[4], uNearMirror[4], uNearGlow[4], uNearLight[4];
uniform vec2 uNearPair[4];
// How far the light of a press runs into the glass it reaches before it has faded (\xD7 its half height).
uniform float uNearFade;
out vec4 outColor;

// design units -> texture uv (textures are uploaded flipped: top row at v = 1)
vec2 toUv(vec2 d) {
  vec2 q = d * uUnit;
  return clamp(vec2(q.x / uSize.x, 1.0 - q.y / uSize.y), vec2(0.0005), vec2(0.9995));
}
vec3 backdrop(vec2 st, float lod) {
  vec4 c = textureLod(uBack, st, max(lod - uBackSkip, 0.0));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// What surrounds the glass (GlassLens.reflection), at a point of the canvas in design units and
// blurred over spread. Where the picture is empty, or there is none, it is the surface colour.
vec3 around(vec2 d, float spread) {
  vec2 st = clamp((d - uAroundBox.xy) / uAroundBox.zw, vec2(0.002), vec2(0.998));
  vec4 c = textureLod(uAround, vec2(st.x, 1.0 - st.y), log2(max(spread * uAroundScale, 1.0)));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// Frosted glass: the backdrop under a gaussian blur of deviation sigma (design units),
// gathered from 32 taps on a golden-angle spiral out to 2.5 deviations. Each tap reads a
// mip about as wide as the gap between taps, so the frost stays smooth while the backdrop moves.
vec3 frosted(vec2 p, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    float w = exp(-0.5 * r * r / (sigma * sigma));
    sum += backdrop(toUv(p + r * vec2(cos(a), sin(a))), lod) * w;
    total += w;
  }
  return sum / total;
}
// The sharp bend: the backdrop at p pushed by bend, its colours split slightly.
vec3 bent(vec2 p, vec2 bend, float split, float lod) {
  return vec3(
    backdrop(toUv(p + bend * (1.0 + split)), lod).r,
    backdrop(toUv(p + bend), lod).g,
    backdrop(toUv(p + bend * (1.0 - split)), lod).b);
}
float roundRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
// The body: a rounded box with a radius of its own in each corner. (The four distances agree
// where the quadrants meet: away from a corner, a rounded box does not depend on its radius.)
float bodyRect(vec2 p, vec4 r) {
  return roundRect(p, uHalf, p.x < 0.0 ? (p.y < 0.0 ? r.x : r.w) : (p.y < 0.0 ? r.y : r.z));
}
float melt(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (a - b) / k, 0.0, 1.0);
  return mix(a, b, h) - k * h * (1.0 - h);
}
// The glass shape: a pill body, smoothly unioned with a separating droplet.
float bodyShape(vec2 p) {
  float body = bodyRect(p - vec2(uBodyX, 0.0), uCorners);
  if (uDrop.y > 0.0) {
    float d = length(p - vec2(uDrop.x, 0.0)) - uDrop.y;
    float k = max(uDrop.z, 1e-3);
    float h = clamp(0.5 + 0.5 * (d - body) / k, 0.0, 1.0);
    body = mix(d, body, h) - k * h * (1.0 - h);
  }
  // A row of droplets: each melts into the body and the droplets before it, so they leave as a chain.
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uDropCount) break;
    body = melt(length(p - uDrops[i].xy) - uDrops[i].z, body, max(uDrops[i].w, 1e-3));
  }
  return body;
}
// ...and with the optional second box (uBlobShape.y = its bridge softness, 0 = none).
float blobSoft(vec2 p) {
  float k = uBlobShape.y;
  if (uBlobNeck.y > 0.0) {
    float n = (p.x - uBlobNeck.x) / uBlobNeck.y;
    // A peaked falloff: as the softness drops, the bridge thins into a thread before it breaks.
    k *= exp(0.2 - sqrt(n * n + 0.04));
  }
  // On a small body the bridge belongs to the side that faces the second box: towards the far
  // edge the softness fades out (uBlobFade: how much, and how far in), or it raises a ridge there.
  if (uBlobFade.x > 0.0) {
    float back = smoothstep(-uHalf.y, -uHalf.y + 2.0 * uHalf.y * max(uBlobFade.y, 0.01), p.y * sign(uBlob.y));
    k *= mix(1.0, back, uBlobFade.x);
  }
  return max(k, 1e-3);
}
// The glass's own shape: the body, its droplet and its blob.
float selfShape(vec2 p) {
  float s = bodyShape(p);
  if (uBlobShape.y <= 0.0) return s;
  return melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), s, blobSoft(p));
}
// A glass this one melts into (COHESION): a rounded box.
float nearBox(int i, vec2 p) {
  return roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].x);
}
// The shape: its own, melted into every glass within reach.
float shape(vec2 p) {
  float s = selfShape(p);
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    s = melt(nearBox(i, p), s, max(uNearShape[i].z, 1e-3));
  }
  return s;
}
// What casts the drop shadow: the body alone once a blob has a glass of its own.
float caster(vec2 p) {
  return uBlobShape.y > 0.0 && uBlobLine.z > 0.5 ? bodyShape(p) : shape(p);
}
// The body with corners at least as round as the bend is deep (see uBand in main).
float field(vec2 p) {
  float f = bodyRect(p - vec2(uBodyX, 0.0), uFieldCorners);
  if (uBlobShape.y > 0.0) f = melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), f, blobSoft(p));
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    f = melt(roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].y), f, max(uNearShape[i].z, 1e-3));
  }
  return f;
}
// The reference darkens linear colour; on sRGB values the same factor is k^(1/2.2).
float dim(float k) { return pow(clamp(k, 0.0, 1.0), 1.0 / 2.2); }
vec3 dim(vec3 k) { return pow(clamp(k, 0.0, 1.0), vec3(1.0 / 2.2)); }
float height(vec2 p, float bevel) {
  float t = pow(clamp(-shape(p) / bevel, 0.0, 1.0), 1.0 / 1.4);
  return sqrt(1.0 - (1.0 - t) * (1.0 - t));
}
// Radial bend (the SVG card's): towards the centre, strongest at the rim, fading over the
// half size. uRadial is the full bend per axis (design units); uEdgeBand / 0.35 = bendDepth.
float radialRatio(float d) {
  return clamp(1.0 - abs(d) / (min(uHalf.x, uHalf.y) * uEdgeBand / 0.35), 0.0, 1.0);
}
// d = shape(q): the caller has it already.
vec2 radialBend(vec2 q, float d) {
  vec2 c = q - vec2(uBodyX, 0.0);
  float k = pow(radialRatio(d), uBendCurve) * smoothstep(1.5 * uCssPx, -0.5 * uCssPx, d);
  return -c / max(length(c), 1e-4) * k * uRadial;
}
// Frost after the bend: every tap is bent on its own, and taps outside the glass are left
// out (the SVG filter saw nothing beyond the card), so the rim keeps its colour.
vec3 frostedRadial(vec2 q, float dq, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    vec2 t = q + r * vec2(cos(a), sin(a));
    // One shape per tap: it masks the tap and bends it.
    float dt = shape(t);
    float w = exp(-0.5 * r * r / (sigma * sigma)) * step(dt, 0.0);
    sum += backdrop(toUv(uCenter + t + radialBend(t, dt)), lod) * w;
    total += w;
  }
  return total > 1e-4 ? sum / total : backdrop(toUv(uCenter + q + radialBend(q, dq)), lod);
}
// How much of the frost this deep in the glass is read from the picture (0 = worked out here).
// Within four of the picture's texels of the rim it is worked out in full: it changes too fast
// there for a smaller picture. The picture fades in over the inner half of that band.
float frostDeep(float d) {
  if (uFrostPass.x < 1.5) return 0.0;
  float band = 4.0 * uFrostPass.y * uDevicePx;
  return 1.0 - smoothstep(-band, -0.5 * band, d);
}
vec3 frostPicture() {
  return texture(uFrostPic, gl_FragCoord.xy * uFrostPass.zw).rgb;
}

void main() {
  // The frost's own pass draws one texel for every uFrostPass.y pixels each way, and a little
  // past the rim, so that a pixel on the rim finds its neighbours in the picture.
  bool pre = uFrostPass.x > 0.5 && uFrostPass.x < 1.5;
  vec2 fc = pre ? gl_FragCoord.xy * uFrostPass.y : gl_FragCoord.xy;
  float frostReach = pre ? 1.0 + 2.0 * uFrostPass.y * uDevicePx : 1.0;
  vec2 px = vec2(fc.x, uSize.y - fc.y);
  vec2 local = px / uUnit - uCenter;
  float dist = shape(local);

  // Melted into other glass (COHESION), both canvases draw one body: each its own side of the line
  // where the two glasses are as near (side: how much nearer the nearest neighbour is here). What
  // the look depends on is shared across the bridge: a neighbour takes r / (1 + \u03A3 r) of it, none
  // deep in this glass, half on that line, all of it deep in its own glass. Both canvases work out
  // the same values on the line, so it does not show. Without neighbours, each is this glass's own.
  float side = -1.0;
  float share = 1.0;
  float mine = dist;
  float nearTotal = 1.0;
  float nearT[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float nearD[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float scale = 1.0;
  float bevel = uBevel;
  float refract = uRefract;
  float blurShift = uBlurShift;
  float shadowAmount = uShadow;
  float shadowSoft = uShadowSoft;
  float shadowOffset = uShadowOffset;
  float ny = local.y / uHalf.y;
  float nx = (local.x - uBodyX) / uHalf.x;
  float ly = local.y;
  vec2 lightDir = uLightDir;
  vec3 lineColor = uBorder;
  float lineAlpha = step(1e-4, uBorderWidth) * uBorderAlpha;
  float lineWidth = uBorderWidth;
  vec3 mirrorShape = vec3(uMirror.z, uReach, uSoft);
  float glowNear = 0.0;
  float lightNear = 0.0;
  float ownLight = 1.0;
  if (uNearCount > 0.0) {
    mine = selfShape(local);
    float nearest = 1e9;
    float sumScale = 1.0;
    float sumBevel = uBevel;
    float sumRefract = uRefract;
    vec3 sumShadow = vec3(uShadow, uShadowSoft, uShadowOffset);
    vec3 sumPlace = vec3(ny, nx, ly);
    vec2 sumDir = uLightDir;
    vec3 sumLine = uBorder * lineAlpha;
    float sumAlpha = lineAlpha;
    float sumWidth = uBorderWidth * lineAlpha;
    vec3 sumMirror = mirrorShape;
    float apartAll = 0.0;
    float glowJoined = 0.0;
    float lightJoined = 0.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float d = nearBox(i, local);
      nearD[i] = d;
      nearest = min(nearest, d);
      // How far this point has gone over to the neighbour: 0 to 1 across the bridge's softness.
      float t = clamp(0.5 + (mine - d) / max(uNearShape[i].z, 1e-3), 0.0, 1.0);
      nearT[i] = t;
      float r = t / max(1.0 - t, 1e-4);
      nearTotal += r;
      vec4 n = uNear[i];
      sumScale += r * uNearShade[i].w;
      sumBevel += r * uNearShape[i].w;
      sumRefract += r * uNearLook[i].x;
      sumShadow += r * uNearShade[i].xyz;
      sumPlace += r * vec3((local.y - n.y) / n.w, (local.x - n.x) / n.z, local.y - n.y);
      sumDir += r * vec2(cos(uNearLook[i].w), sin(uNearLook[i].w));
      float a = uNearLine[i].w;
      sumLine += r * a * uNearLine[i].rgb;
      sumAlpha += r * a;
      sumWidth += r * a * uNearLook[i].z;
      sumMirror += r * uNearMirror[i].xyz;
      // The light of a press on either glass: shared like the rest while they are apart, and all of
      // it everywhere once they are joined, so it runs on through the whole body.
      // ...fading as it goes deeper into this glass from the line between them, as a reflection would.
      float join = uNearPair[i].y * exp(-max(d - mine, 0.0) / max(uHalf.y * uNearFade, 0.5));
      float apart = r * (1.0 - join);
      apartAll += apart;
      vec2 gd = (local - uNearGlow[i].xy) / max(uNearGlow[i].z, 1.0);
      float glow = uNearGlow[i].w * exp(-dot(gd, gd));
      float light = uNearLight[i].w * max(1.0 - length(local - uNearLight[i].xy) / max(uNearLight[i].z, 1e-3), 0.0);
      glowNear += apart * glow;
      lightNear += apart * light;
      glowJoined += join * glow;
      lightJoined += join * light;
    }
    side = mine - nearest;
    share = clamp(0.5 - side / (4.0 * uDevicePx), 0.0, 1.0);
    // Lengths built into the look (in design units) follow the shared design unit.
    scale = sumScale / nearTotal;
    bevel = sumBevel / nearTotal;
    refract = sumRefract / nearTotal;
    blurShift = uBlurShift + log2(max(scale, 1e-3));
    shadowAmount = sumShadow.x / nearTotal;
    shadowSoft = sumShadow.y / nearTotal;
    shadowOffset = sumShadow.z / nearTotal;
    ny = sumPlace.x / nearTotal;
    nx = sumPlace.y / nearTotal;
    ly = sumPlace.z / nearTotal;
    if (dot(sumDir, sumDir) > 1e-6) lightDir = normalize(sumDir);
    lineAlpha = sumAlpha / nearTotal;
    if (sumAlpha > 1e-4) {
      lineColor = sumLine / sumAlpha;
      lineWidth = sumWidth / sumAlpha;
    }
    mirrorShape = sumMirror / nearTotal;
    glowNear = glowNear / nearTotal + glowJoined;
    lightNear = lightNear / nearTotal + lightJoined;
    ownLight = 1.0 - apartAll / nearTotal;
  }

  // Drop shadow: tight + ambient, kept near the glass, faded before the canvas edge.
  float vFade = smoothstep(-0.1, 0.9, ny) * 0.92 + 0.08;
  // (uShadowFlush: the shadow is whole from the edge on, with no lighter band between it and the glass.)
  float outside = mix(smoothstep(-4.0 * scale, 14.0 * scale, dist), 1.0, uShadowFlush);
  float near = 1.0 - smoothstep(-6.0 * scale, shadowSoft, caster(local - vec2(0.0, shadowOffset)));
  float far = 1.0 - smoothstep(-10.0 * scale, shadowSoft * 1.5, caster(local - vec2(0.0, shadowOffset * 1.6)));
  // (uRoom: what the canvas keeps at its sides and top for the glass alone. The shadow ends before it.)
  float border = min(min(px.x - uRoom.x, px.y - uRoom.y), min(uSize.x - px.x - uRoom.x, uSize.y - px.y));
  float sh = clamp((near + far) * shadowAmount * vFade * outside, 0.0, 0.85) * smoothstep(0.0, 14.0, border);
  // One glass over the other, the upper one's shadow falls across the line between the two, onto
  // the lower one's side, and the shared place (ny) there says "above my middle: no shadow": the
  // shadow would stop at the line. So stacked glasses each cast their own shadow whole, on both
  // sides of the line, as two that have not melted do (see share below). stacked: 0 for glasses
  // side by side, where nothing of this is done, to 1 for one right over the other.
  float stacked = 0.0;
  if (uNearCount > 0.0) {
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      vec4 n = uNear[i];
      float gapX = abs(n.x - uBodyX) - uHalf.x - n.z;
      float gapY = abs(n.y) - uHalf.y - n.w;
      stacked = max(stacked, smoothstep(0.0, 1.0, (gapY - gapX) / max(min(uHalf.y, n.w), 1e-3)));
    }
    if (stacked > 0.0) {
      bool alone = uBlobShape.y > 0.0 && uBlobLine.z > 0.5;
      vec2 nearAt = local - vec2(0.0, uShadowOffset);
      vec2 farAt = local - vec2(0.0, uShadowOffset * 1.6);
      float ownNear = 1.0 - smoothstep(-6.0, uShadowSoft, alone ? bodyShape(nearAt) : selfShape(nearAt));
      float ownFar = 1.0 - smoothstep(-10.0, uShadowSoft * 1.5, alone ? bodyShape(farAt) : selfShape(farAt));
      float ownFade = smoothstep(-0.1, 0.9, local.y / uHalf.y) * 0.92 + 0.08;
      float ownOutside = mix(smoothstep(-4.0, 14.0, mine), 1.0, uShadowFlush);
      float own = clamp((ownNear + ownFar) * uShadow * ownFade * ownOutside, 0.0, 0.85) * smoothstep(0.0, 14.0, border);
      sh = mix(sh, own, stacked);
    }
  }
  vec4 outsideCol = vec4(0.0, 0.0, 0.0, 1.0 - dim(1.0 - sh));

  // Glow (see below): its strength here. It stays inside the glass unless a halo is asked for
  // (uGlowHalo: 1 = around the body, 2 = around the blob; and how much).
  float glowAt = 0.0;
  if (uGlow.w > 0.0) {
    vec2 gd = (local - uGlow.xy) / max(uGlow.z, 1.0);
    glowAt = uGlow.w * exp(-dot(gd, gd));
    if (uGlowHalo.x > 0.5) {
      // Past that edge it brightens the page the same way: the page's own colour at its
      // brightest, laid over just thick enough to lift the surface colour to L^(1 / (1 + halo)).
      float edgeDist = uGlowHalo.x > 1.5 ? roundRect(local - uBlob.xy, uBlob.zw, uBlobShape.x) : bodyRect(local - vec2(uBodyX, 0.0), uCorners);
      float halo = glowAt * uGlowHalo.y * exp(-max(edgeDist, 0.0) / 28.0) * smoothstep(0.0, 14.0, border);
      float pageL = max(dot(uSurface, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
      float pageMax = max(max(uSurface.r, uSurface.g), uSurface.b);
      float cover = clamp((pow(pageL, 1.0 / (1.0 + halo)) / pageL - 1.0) * pageMax / max(1.0 - pageMax, 1e-3), 0.0, 1.0);
      outsideCol = vec4(uSurface / max(pageMax, 1e-3) * cover, cover + outsideCol.a * (1.0 - cover));
    }
  }

  // Outside the glass the shadow (and the halo) is the whole pixel: about half of every canvas
  // stops here, before the bevel, the bend and the light are worked out.
  float aa = max(fwidth(dist), 1e-4);
  float mask = 1.0 - smoothstep(-aa, aa, dist);
  // Past the line, the neighbour's own canvas draws the body: here only this glass's share of the
  // shadow the two cast together. Along the line the two canvases cross-fade over a few px: the
  // one beneath draws its glass a little past the line, and the one above fades in over it, so
  // what little the two pictures differ by (each blurs its own picture of the page) does not show
  // as a line. cover: how much of the glass this canvas draws here.
  float cover = 1.0;
  if (uNearCount > 0.0) {
    // (Stacked, each casts its own shadow on both sides: see stacked above.)
    outsideCol *= stacked > 0.0 ? mix(share, 1.0, stacked) : share;
    float fade = 4.0 * uCssPx;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float s = mine - nearD[i];
      if (uNearPair[i].x > 0.5) cover *= step(s, fade + 2.0 * uDevicePx);
      else cover *= smoothstep(fade, -fade, s);
    }
    if (cover <= 0.0 && !pre) {
      outColor = outsideCol * (1.0 - mask);
      return;
    }
  }
  if (mask <= 0.0 && !pre) {
    outColor = outsideCol;
    return;
  }

  // The lighting belongs to the body. A melted blob takes none of it (no reflection, inner
  // shading, rim light or caustic): its face stays flat, and the light fades out where it begins.
  float lit = 1.0;
  if (uBlobShape.y > 0.0) lit = 1.0 - smoothstep(-2.0, 8.0, bodyRect(local - vec2(uBodyX, 0.0), uCorners));
  // A blob with a glass of its own: its tint, frost and bend take over where the light leaves.
  float own = (1.0 - lit) * uBlobLine.z;
  float frostCover = mix(uFrost, uBlobMat.x, own);
  float frostBlur = mix(uFrostBlur, uBlobMat.y, own);
  float bendCurve = mix(uBendCurve, uBlobMat.z, own);
  float edgeBand = mix(uEdgeBand, uBlobMat.w, own);

  // Surface normal from the bevel height field.
  float e = 1.25 * scale;
  float h = height(local, bevel);
  vec2 grad = vec2(height(local + vec2(e, 0.0), bevel) - h, height(local + vec2(0.0, e), bevel) - h) / e;
  vec3 normal = normalize(vec3(-grad * 42.0 * scale, 1.0));
  float depth = clamp(1.0 - h, 0.0, 1.0);
  float edge = 1.0 - smoothstep(0.0, bevel * edgeBand, -dist);
  vec2 dir = normalize(vec2(shape(local + vec2(e, 0.0)) - dist, shape(local + vec2(0.0, e)) - dist) + 1e-6);

  vec3 glass;
  if (uTextured > 0.5 && uBezel.x > 0.0) {
    // Bezel bend (Glisse's optics, MIT). uBezel: the bevel's width, the pull at the very edge
    // (design units), the zoom, and how far apart the colours are read along the pull.
    // The way in from the rim turns smoothly round each corner: that of a shape whose corners
    // are at least as round as the bevel is wide (the field; see uFieldRadius).
    float fd = field(local);
    vec2 way = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
    float x = clamp(-dist / uBezel.x, 0.0, 1.0);
    float pull = uBezel.y * (1.0 - sqrt((2.0 - x) * x));
    vec2 middle = uCenter + vec2(uBodyX, 0.0);
    vec2 base = middle + (local - vec2(uBodyX, 0.0)) / uBezel.z - way * pull;
    vec2 spread = way * pull * uBezel.w;
    // (Read apart by under a fifth of a device px, the colours are one reading.)
    bool split = dot(spread, spread) * uUnit * uUnit >= 0.04;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted: each colour gathers its own patch, where the weight of its readings lies.
      // (Deep in large glass it is read from the frost's own picture, as on every other bend.)
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) {
        vec3 here = split
          ? vec3(frosted(base + spread * 0.7778, frostBlur).r, frosted(base, frostBlur).g, frosted(base - spread * 0.7778, frostBlur).b)
          : frosted(base, frostBlur);
        frost = mix(here, frost, deep);
      }
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = frost;
    } else if (split) {
      // Seven readings along the bend: red weighted to the far end, blue to the near, green
      // between, each as soft as the readings are apart, so the colours run into each other.
      float wide = max(log2(max(length(spread) * uUnit / 3.0, 1.0)), 0.0);
      vec3 a = backdrop(toUv(base + spread), wide);
      vec3 b = backdrop(toUv(base + spread * 0.6667), wide);
      vec3 c = backdrop(toUv(base + spread * 0.3333), wide);
      vec3 d = backdrop(toUv(base), wide);
      vec3 f = backdrop(toUv(base - spread * 0.3333), wide);
      vec3 g = backdrop(toUv(base - spread * 0.6667), wide);
      vec3 k = backdrop(toUv(base - spread), wide);
      glass = vec3(
        (a.r + b.r * 0.6667 + c.r * 0.3333) * 0.5,
        (b.g * 0.3333 + c.g * 0.6667 + d.g + f.g * 0.6667 + g.g * 0.3333) / 3.0,
        (f.b * 0.3333 + g.b * 0.6667 + k.b) * 0.5);
    } else {
      glass = backdrop(toUv(base), 0.0);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5 && (uRadial.x > 0.0 || uRadial.y > 0.0)) {
    // Radial bend, then frost: the old SVG card's rim.
    float ratio = radialRatio(dist);
    float sharpLod = max(uBlurShift, 0.0);
    if (uFrostBlur > 0.0 && dist < frostReach) {
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frostedRadial(local, dist, uFrostBlur * mix(1.0, uFrostEdge, pow(ratio, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod), frost, uFrostMix) : frost;
    } else {
      glass = bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5) {
    // Refraction: magnify the middle, bend inwards at the rim, split colours slightly.
    // A lens with square corners (uBand > 0) bends deeper than its corner radius. The
    // bend then follows a shape whose corners are at least that round: on the real
    // shape its direction would break along the diagonals. Mask and light keep the real shape.
    float bendEdge = edge;
    vec2 bendDir = dir;
    if (uBand > 0.0) {
      float fd = field(local);
      bendDir = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
      bendEdge = 1.0 - smoothstep(0.0, uBand, -fd);
    }
    vec2 magnified = local / (uMag * h + 1.0);
    vec2 bend = -bendDir * refract * pow(bendEdge, bendCurve);
    float split = uDisp * 0.35 * (1.0 - own);
    float lod = max(mix(uBlurCenter, uBlurEdge, pow(bendEdge, 1.3)) + blurShift, 0.0);
    vec2 at = uCenter + magnified;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted (inside the glass only: outside, nothing of it shows). The frost hides the
      // colour split, so one bent point is enough; uFrostMix lets the sharp bend show through.
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frosted(at + bend, frostBlur * mix(1.0, uFrostEdge, pow(bendEdge, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(at, bend, split, lod), frost, uFrostMix) : frost;
    } else {
      glass = bent(at, bend, split, lod);
    }
    // Vibrancy: what shows through, more (or less) saturated; a blob's own glass has its own.
    float vivid = mix(uSaturation, uBlobLook.w, own);
    if (vivid != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, vivid), 0.0);
  } else {
    // Tinted glass: its own colour in the middle, thinning towards the rim.
    glass = mix(uSurface, uColor, 1.0 - edge * uEdgeClear);
  }

  // (The frost's own pass ends here: where there is no frost, its picture is empty.)
  if (pre) {
    outColor = vec4(0.0);
    return;
  }

  // Top reflection.
  float top = ((1.0 - smoothstep(-0.05, 0.75, ny)) * (1.0 - nx * 0.12) * uTopRefl * 0.6 + uTopBase) * lit;
  vec3 topDim = dim(1.0 - vec3(1.0, 1.0, 0.72) * top);
  glass *= topDim;
  vec3 seenThrough = glass;

  // Frosted resting state: a still lens is the flat highlight colour.
  glass = mix(glass, mix(uColor, uBlobLook.rgb, own), frostCover * step(0.5, uTextured));
  // Melted into a neighbour (COHESION), the glass turns into that one's tint or colour across the
  // bridge. Clear glass beside tinted turns all the way by the line, for the tinted side cannot
  // draw what lies behind: that one keeps its own look, and the clear side meets it there.
  float mirrorShare = 1.0;
  if (uNearCount > 0.0) {
    vec3 sumLook = glass;
    float sumW = 1.0;
    float sumMirrors = 1.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      bool clearNear = uNearLook[i].y > 0.5;
      float t = clearNear == (uTextured > 0.5) ? nearT[i] : (clearNear ? 0.0 : min(1.0, 2.0 * nearT[i]));
      float w = t / max(1.0 - t, 1e-4);
      vec3 look = clearNear ? mix(seenThrough, uNearTint[i].rgb, uNearTint[i].a) : mix(uSurface, uNearTint[i].rgb, 1.0 - edge * uEdgeClear) * topDim;
      sumLook += w * look;
      sumW += w;
      sumMirrors += w * uNearMirror[i].w;
    }
    glass = sumLook / sumW;
    // What it mirrors is shared the same way: towards tinted glass, which mirrors nothing, it fades
    // out. Each canvas mirrors its own picture of the surroundings, so the mirror fades out across
    // the bridge too, to nothing on the line: the middle of one body mirrors nothing anyway.
    mirrorShare = sumMirrors / sumW;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      mirrorShare *= 1.0 - 4.0 * nearT[i] * (1.0 - nearT[i]);
    }
  }

  // Inner shading: just inside the rim, a wide band on the left, a deep ring.
  float up = clamp(-dir.y, 0.0, 1.0);
  float right = clamp(dir.x, 0.0, 1.0);
  float left = clamp(-dir.x, 0.0, 1.0);
  float down = clamp(dir.y, 0.0, 1.0);
  float inner = uInner * lit;
  float innerBand = smoothstep(bevel * -0.19, bevel * -0.024, dist);
  glass *= dim(1.0 - innerBand * (up + left * 0.6 + right * 0.3 + down * 0.15) * inner * 2.2);
  float deepBand = smoothstep(bevel * -0.73, bevel * -0.13, dist);
  glass *= dim(1.0 - deepBand * left * inner * 2.0);
  float hx = (dist + bevel * 0.45) / (bevel * 0.26);
  float ring = exp(-hx * hx);
  glass *= dim(1.0 - ring * (right * 0.9 + up * 0.5 + left * 0.4 + down * 0.3) * inner * 1.5);

  // Rim light + fresnel; leans a little towards the cursor when there is one.
  float fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 6.0);
  float rimW = max(uDevicePx * 1.1, scale) * uRimWidth;
  float rimLine = 1.0 - smoothstep(0.0, rimW * 1.6, abs(dist + rimW * 1.8));
  float fall = exp(-(ly / (30.0 * scale)) * (ly / (30.0 * scale)));
  float studio = right * right * fall * 0.9 + down * down * 0.2 + left * left * 0.55;
  float lightCos = dot(dir, lightDir);
  float facing = clamp(lightCos, 0.0, 1.0);
  float away = clamp(-lightCos, 0.0, 1.0);
  float aimed = facing * facing * 0.9 + away * away * 0.55;
  float lean = uLightMix * 0.4;
  float rimDir = mix(studio, aimed, lean);
  float front = mix(right, facing, lean);
  float back = mix(left, away, lean);
  // What this point of the glass mirrors. The bevel is a curved mirror: its very edge looks far
  // out, the way the rim faces there, and the look shortens with depth, down to nothing at the
  // band's inner end (uMirror.z). So a neighbour's picture is squeezed into the rim, deepest
  // where it is nearest and thinner as the rim turns away from it: a crescent on a round glass,
  // on a pill a band that tapers round the ends. Each point gathers a soft patch of the
  // surroundings (uSoft wide) at three places along its look, so the picture has no hard edge.
  // What the glass lies on is gathered the same way on the rim's inner side, as far in as the
  // look goes out (no further than the glass's shorter half): the mirror shows what differs from
  // that, so a picture the glass lies on is not taken for a neighbour. It counts once it differs
  // from the page's surface by more than a neighbour's colour can reach in through those soft
  // patches (uUnder: from where, and where in full): on a plain page it is the surface itself.
  float into = clamp(-dist / mirrorShape.x, 0.0, 1.0);
  float look = mirrorShape.y * (1.0 - into);
  vec2 rimAt = uCenter + local - dir * dist;
  vec2 across = vec2(-dir.y, dir.x) * mirrorShape.z * 0.7;
  bool mirrors = uMirror.x + uMirror.y > 0.0 && into < 1.0;
  float inside = min(uHalf.x, uHalf.y);
  vec3 seen = vec3(0.0);
  vec3 under = mirrors ? vec3(0.0) : uSurface;
  for (int i = 0; i < 3; i++) {
    float ahead = look * (0.4 + 0.3 * float(i));
    vec2 at = rimAt + dir * ahead;
    seen += (around(at, mirrorShape.z) * 0.4 + around(at + across, mirrorShape.z) * 0.3 + around(at - across, mirrorShape.z) * 0.3) * uSeen[i];
    if (mirrors) {
      vec2 below = rimAt - dir * min(ahead, inside);
      under += (around(below, mirrorShape.z) * 0.4 + around(below + across, mirrorShape.z) * 0.3 + around(below - across, mirrorShape.z) * 0.3) * uSeen[i];
    }
  }
  vec3 lies = abs(under - uSurface);
  under = mix(uSurface, under, smoothstep(uUnder.x, uUnder.y, max(max(lies.r, lies.g), lies.b)));
  // The light is white where it lands; the far side and the bottom are lit by what bounces back
  // from the surroundings, and take their colour (white from anything dark or grey).
  float seenMax = max(max(seen.r, seen.g), seen.b);
  vec3 bounce = mix(vec3(1.0), seen / max(seenMax, 1e-3), smoothstep(0.08, 0.5, seenMax) * uBounce.y);
  vec3 rimCol = mix(vec3(1.0), bounce, down * 0.6);
  rimCol = mix(rimCol, bounce * uBounce.x, back * 0.85);
  glass += rimCol * (rimLine * rimDir * uRim + fresnel * front * uFresnel * step(0.001, uRim)) * lit;

  // Reflection: the rim mirrors what differs from what the glass lies on (the page's surface, or
  // the picture under it). A neighbour of another colour shows on the rim that faces it; a darker
  // one dims it a little. What lies under the glass itself shows through it and is mirrored
  // nowhere: the tint covers the glass to its edge.
  // (uMirror: on the line, in the band inside it, that band's depth, the dimming. uSeen.w: the gain.)
  // much: how far what is seen differs from what is under; hue: that difference at full strength.
  vec3 differs = (seen - under) * uSeen.w;
  float much = max(max(abs(differs.r), abs(differs.g)), abs(differs.b));
  vec3 hue = differs / max(much, 1e-4);
  much = min(much, 1.0);
  // On the rim it is the rim light's own line, no thicker; the band begins inside that line.
  float band = pow(1.0 - into, uFall) * uMirror.y * smoothstep(0.0, rimW * 1.8, -dist);
  float mirror = min(lit * max(rimLine * uMirror.x, band), 1.0) * much * mirrorShare;
  // What it lacks of the colour under the glass is taken out of the glass; then the glass is
  // lifted towards the neighbour's colour: dark glass mirrors it on any page.
  glass *= 1.0 - max(-hue, 0.0) * mirror * uMirror.w;
  glass += max(clamp(under + hue, 0.0, 1.0) - glass, 0.0) * mirror;

  // Glow: light let in at one point, fading smoothly with distance. It brightens whatever glass
  // is near, evenly from the middle to the rim, a melted blob included (the halo is above),
  // unless the light is kept to the body (uGlowBlob: how much of it the blob takes).
  // Melted, the light of a press on a neighbour runs on into this side of the bridge.
  float glassL = max(dot(glass, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
  float glowHere = glowAt * mix(uGlowBlob, 1.0, lit);
  if (uNearCount > 0.0) glowHere = glowHere * ownLight + glowNear;
  glass *= pow(glassL, 1.0 / (1.0 + glowHere)) / glassL;

  // Pointer light (LIGHT): white laid over the glass, strongest where the press landed and falling
  // off evenly to nothing at its radius. (uLight: its centre, its radius, how white.)
  float white = uLight.w > 0.0 ? uLight.w * max(1.0 - length(local - uLight.xy) / max(uLight.z, 1e-3), 0.0) : 0.0;
  if (uNearCount > 0.0) white = white * ownLight + lightNear;
  if (white > 0.0) glass = mix(glass, vec3(1.0), min(white, 1.0));

  // Caustic: warm light gathering inside the bottom edge.
  glass += vec3(1.0, 0.92, 0.86) * smoothstep(0.72, 0.98, depth) * down * uCaustic * lit;

  // Bordered body (outline buttons): a flat line just inside the edge.
  glass = mix(glass, lineColor, smoothstep(-lineWidth - aa, -lineWidth + aa, dist) * lineAlpha);
  // An outline on the very edge, over that line: what is left of the line shows just inside it.
  if (uOutlineWidth > 0.0) glass = mix(glass, uOutline.rgb, smoothstep(-uOutlineWidth - aa, -uOutlineWidth + aa, dist) * uOutline.a);
  // The light on a bezel's rim (Glisse's, as iOS draws it): a line brightest at the very edge
  // and gone 1.22px in, slightly bowed. A light from the upper left lights the left side and the
  // top, its echo the right side and the bottom; it fades out over the corners between and is a
  // little wider on the two it faces.
  if (uBezelShine > 0.0) {
    float toLight = abs(dir.x + dir.y);
    float along = max(-dist, 0.0) / (1.22 * uCssPx * sqrt(max(1.0, toLight)));
    if (along < 1.0) glass = mix(glass, vec3(1.0), uBezelShine * pow(min(1.0, toLight), 1.5) * (1.0 - pow(along, 1.5)));
  }
  // ...and the line of a blob with its own glass, in its own shade.
  glass = mix(glass, vec3(uBlobLine.w), smoothstep(-uBlobLine.x - aa, -uBlobLine.x + aa, dist) * uBlobLine.y * own);
  vec4 col = mix(outsideCol, vec4(clamp(glass, 0.0, 1.0), 1.0), mask * cover);
  // Front layer (selected labels) sits on the frosted pill and fades as the lens clears.
  vec4 fg = texture(uFront, gl_FragCoord.xy / uSize) * mask * cover * uFrost * step(0.5, uTextured);
  outColor = fg + col * (1.0 - fg.a);
}
`;function da(){let n=document.createElement("canvas"),e=n.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!e)return null;let u=(t,o)=>{let r=e.createShader(t);return r?(e.shaderSource(r,o),e.compileShader(r),r):null},s=u(e.VERTEX_SHADER,la),l=u(e.FRAGMENT_SHADER,ca),h=e.createProgram();if(!s||!l||!h)return null;if(e.attachShader(h,s),e.attachShader(h,l),e.linkProgram(h),!e.getProgramParameter(h,e.LINK_STATUS)){for(let t of[s,l])e.getShaderParameter(t,e.COMPILE_STATUS)||console.warn("[liquid-glass] shader failed to compile",e.getShaderInfoLog(t));return null}e.useProgram(h),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let T=e.getAttribLocation(h,"a");e.enableVertexAttribArray(T),e.vertexAttribPointer(T,2,e.FLOAT,!1,0,0);let p=()=>{let t=document.createElement("canvas");return{canvas:t,ctx:t.getContext("2d")}},v=t=>{e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,t?e.LINEAR_MIPMAP_LINEAR:e.LINEAR)},b=t=>{let o=e.createTexture();return e.bindTexture(e.TEXTURE_2D,o),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(4)),v(t),t&&e.generateMipmap(e.TEXTURE_2D),o},d=p(),g=(t,o,r,i)=>t.tex&&t.w===o&&t.h===r?(e.bindTexture(e.TEXTURE_2D,t.tex),!1):(t.tex&&e.deleteTexture(t.tex),t.tex=e.createTexture(),e.bindTexture(e.TEXTURE_2D,t.tex),v(i),e.texStorage2D(e.TEXTURE_2D,i?Math.floor(Math.log2(Math.max(o,r)))+1:1,e.RGBA8,o,r),t.w=o,t.h=r,!0),R=(t,o,r,i)=>{let m=o.width,c=o.height;if(g(t,m,c,r)&&(i=null),i&&d.ctx){let a=Math.min(m,Math.max(d.canvas.width,i.w)),E=Math.min(c,Math.max(d.canvas.height,i.h));(d.canvas.width!==a||d.canvas.height!==E)&&(d.canvas.width=a,d.canvas.height=E),i={x:Math.min(i.x,m-a),y:Math.min(i.y,c-E),w:a,h:E};let C=d.ctx;C.globalCompositeOperation="copy",C.imageSmoothingEnabled=!1,C.drawImage(o,i.x,i.y,i.w,i.h,0,0,i.w,i.h),e.texSubImage2D(e.TEXTURE_2D,0,i.x,c-i.y-i.h,e.RGBA,e.UNSIGNED_BYTE,d.canvas)}else i=null,e.texSubImage2D(e.TEXTURE_2D,0,0,0,e.RGBA,e.UNSIGNED_BYTE,o);return r&&e.generateMipmap(e.TEXTURE_2D),i??null},k=p(),L=p();if(!k.ctx||!L.ctx)return null;let G=12,W=new Map,j=0,H=(t,o)=>{let r=p();return r.canvas.width=t,r.canvas.height=o,r},x=(t,o,r,i)=>{let m=`${t}x${o}|${r}x${i}`,c=W.get(m);if(!c){if(W.size>=G){let a="",E=1/0;for(let[F,z]of W)z.used<E&&([a,E]=[F,z.used]);let C=W.get(a);for(let F of C?[C.back,C.front]:[])F&&(F.canvas.width=F.canvas.height=0);W.delete(a)}W.set(m,c={back:H(t,o),front:null,used:0})}return r&&!c.front&&(c.front=H(r,i)),c.used=++j,c},y={most:2},K=(t,o)=>{let r=t.refraction;if(!r||t.blob?.material||_(r.blurMix??1)<1)return 0;let i=Math.max(0,r.blur??0)*Math.min(1,Math.max(.05,t.tune?.frostEdge??1))*o;return i>0?_(Math.floor(Math.log2(i*.8)-.5),0,y.most):0},A=new Map,ie=p();if(!ie.ctx)return null;let Z=[],oe=new Map,de=.5,te=new Set,V=.25,ae=2,le=document.createElement("canvas"),ne=le.getContext("2d",{willReadFrequently:!0}),$=t=>{if(!ne)return null;let o=Math.max(1,Math.round(t.width*V)),r=Math.max(1,Math.round(t.height*V));return(le.width<o||le.height<r)&&(le.width=Math.max(le.width,o),le.height=Math.max(le.height,r)),ne.globalCompositeOperation="copy",ne.imageSmoothingQuality="high",ne.drawImage(t,0,0,t.width,t.height,0,0,o,r),ne.getImageData(0,0,o,r).data},ve=(t,o)=>{if(t.length!==o.length)return!0;for(let r=0;r<t.length;r++)if(Math.abs(t[r]-o[r])>ae)return!0;return!1},re,ee=()=>{if(re!==void 0)return re;re=null;let t=u(e.FRAGMENT_SHADER,ua),o=e.createProgram(),r=e.createFramebuffer();return!t||!o||!r||(e.attachShader(o,s),e.attachShader(o,t),e.bindAttribLocation(o,T,"a"),e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))?null:(e.useProgram(o),e.uniform1i(e.getUniformLocation(o,"uWas"),4),e.uniform1i(e.getUniformLocation(o,"uNext"),5),e.useProgram(h),re={program:o,at:e.getUniformLocation(o,"uMix"),fbo:r,sure:!1})},se=t=>{[t.pic,t.next]=[t.next,t.pic],t.since=0},ke=(t,o,r,i)=>{let m=ee();if(!m)return se(t);if(e.activeTexture(e.TEXTURE4),e.bindTexture(e.TEXTURE_2D,t.was.tex),e.activeTexture(e.TEXTURE5),e.bindTexture(e.TEXTURE_2D,t.next.tex),e.activeTexture(e.TEXTURE2),g(t.pic,t.w,t.h,!0),e.bindFramebuffer(e.FRAMEBUFFER,m.fbo),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t.pic.tex,0),!m.sure&&(m.sure=!0,e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))return e.bindFramebuffer(e.FRAMEBUFFER,null),re=null,se(t);e.viewport(0,0,t.w,t.h),e.useProgram(m.program),e.uniform4f(m.at,t.dx,t.dy,o,0),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,null),e.useProgram(h),e.viewport(0,0,r,i),e.generateMipmap(e.TEXTURE_2D)},ze=400,Ve=2e3,Oe=!1,ht=!1,et={back:b(!0),front:b(!1)};e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,et.front),e.activeTexture(e.TEXTURE0);let Fe=120,Ft={reach:48,after:600};e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),e.uniform1i(e.getUniformLocation(h,"uBack"),0),e.uniform1i(e.getUniformLocation(h,"uFront"),1),e.uniform1i(e.getUniformLocation(h,"uAround"),2);let ft={area:15e4,sigma:5,texel:2.5,most:3};e.uniform1i(e.getUniformLocation(h,"uFrostPic"),3);let pt=e.getUniformLocation(h,"uFrostPass"),bt=0,ue={tex:null,fbo:null,w:0,h:0,broken:!1},Vt=(t,o)=>{if(ue.broken)return!1;if(ue.tex&&ue.w>=t&&ue.h>=o)return!0;let r=Math.max(ue.w,t),i=Math.max(ue.h,o);return ue.tex&&e.deleteTexture(ue.tex),ue.tex=e.createTexture(),e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,ue.tex),v(!1),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA8,r,i),ue.fbo??(ue.fbo=e.createFramebuffer()),e.bindFramebuffer(e.FRAMEBUFFER,ue.fbo),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,ue.tex,0),ue.broken=e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE,e.bindFramebuffer(e.FRAMEBUFFER,null),ue.w=r,ue.h=i,!ue.broken},Et=new Map,$t=t=>(Et.has(t)||Et.set(t,e.getUniformLocation(h,t)),Et.get(t)??null),$e=[],tt=[],Ye=[],M=(t,o,r,i,m)=>{tt.push(t),Ye.push(r===void 0?1:i===void 0?2:m===void 0?3:4),$e.push(o,r??0,i??0,m??0)},Pt=new Map,Yt=()=>{for(let t=0;t<tt.length;t++){let o=t*4,r=$e[o],i=$e[o+1],m=$e[o+2],c=$e[o+3],a=Pt.get(tt[t]);if(a&&a[0]===r&&a[1]===i&&a[2]===m&&a[3]===c)continue;a?[a[0],a[1],a[2],a[3]]=[r,i,m,c]:Pt.set(tt[t],a=[r,i,m,c]);let E=$t(tt[t]);Ye[t]===1?e.uniform1f(E,r):Ye[t]===2?e.uniform2f(E,r,i):Ye[t]===3?e.uniform3f(E,r,i,m):e.uniform4f(E,r,i,m,c)}},qt=new WeakMap,Ue=new Set,Dt=window.matchMedia("(prefers-reduced-motion: reduce)"),wt=!1,S=document.createElement("canvas");S.width=S.height=1;let D=S.getContext("2d",{willReadFrequently:!0}),P=/^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|black|white|transparent)$/i,O=new Map,J=t=>{if(!D)return[1,1,1,1];let o=P.test(t)&&!/currentcolor/i.test(t),r=o?O.get(t):void 0;if(r)return[r[0],r[1],r[2],r[3]];let i=document.createElement("span");i.style.color=t,document.body.appendChild(i);let m=getComputedStyle(i).color;i.remove(),D.clearRect(0,0,1,1),D.fillStyle=m,D.fillRect(0,0,1,1);let[c,a,E,C]=D.getImageData(0,0,1,1).data;return o&&(O.size>400&&O.clear(),O.set(t,[c/255,a/255,E/255,C/255])),[c/255,a/255,E/255,C/255]},X={x:0,y:0,active:!1,moved:!1,mix:0},I={x:0,y:0,over:null,id:-1},he=new Map,Pe=!1,be=t=>t.canvas.parentElement,Xe=t=>!!t.blob&&Math.abs(I.x-(t.sx-t.bodyX+t.blob.x))<=t.blob.hx&&Math.abs(I.y-(t.sy+t.blob.y))<=t.blob.hy,nt=(t,o)=>{if((Math.abs(I.x-o.sx)>o.hx||Math.abs(I.y-o.sy)>o.hy)&&!Xe(o))return!1;if(o.free)return!0;let r=be(t);return!!r&&I.over instanceof Node&&r.contains(I.over)&&!r.matches(':disabled, [data-disabled], [aria-disabled="true"]')},mt=t=>{let o=be(t);for(let[r,i]of he){let m=be(r);if(r!==t&&!i.free&&r.visible&&o&&m&&m!==o&&o.contains(m)&&nt(r,i))return!1}return!0},xt=(t,o,r)=>{let i=he.get(t);if(!i)return!1;let m=i.press||i.key,c=Ae.on&&m?Ae.press:0;if(r){let a=i.glow.x!==c;return i.glow.x=c,i.glow.v=0,a}return He(i.glow,c,m?{omega:2*Math.PI/Math.max(Ae.rise,.01),zeta:_(1-Ae.riseBounce,.05,1)}:{omega:2*Math.PI/Math.max(Ae.fade,.01),zeta:1},o)},it=":is([role=option],[role=menuitem],[data-glass-item],[data-glass-pick])",Be=new Map,qe=(t,o=!1)=>{if(o)return{...qe(t),...aa};if(t<=0)return _t;if(t>=1)return Rn;let r={..._t};for(let i of Object.keys(r))r[i]=Ge(_t[i],Rn[i],t);return r},We=(t,o,r,i,m,c=!1,a=!1)=>{let E=be(t);if(!E)return null;let C=Be.get(t);C||Be.set(t,C={glow:{x:0,v:0},spread:{x:0,v:0},x:0,y:0,hold:0,level:0,small:0,height:0,by:-1,key:!1,choice:!1,halo:!1,brief:!1});let F=E.getBoundingClientRect();C.glow.x<.08&&(C.spread.x=C.spread.v=0),C.x=o===void 0?0:_(o-(F.left+F.width/2),-F.width/2,F.width/2),C.y=r===void 0?0:_(r-(F.top+F.height/2),-F.height/2,F.height/2),C.choice=!!i,C.halo=c,C.brief=a,C.height=(i??m??E).offsetHeight,C.small=i?0:1-sn(2,2.4,(m??E).offsetWidth/Math.max(C.height,1));let z=qe(C.small,C.brief);return C.level=Math.min(Math.max(C.glow.x,0)+(i?z.select:1),z.stack),C.hold=z.hold,ge(),C},vt=(t,o,r)=>{let i=Be.get(t);if(!i)return!1;if(r){let F=i.glow.x!==0;return i.glow.x=i.glow.v=i.spread.x=i.spread.v=i.hold=0,F}let m=i.by!==-1||i.key||i.hold>0,c=i.hold>0;i.hold=Math.max(0,i.hold-o);let a=qe(i.small,i.brief),E=He(i.glow,m?i.level:0,{omega:m?a.riseSpeed:a.fadeSpeed,zeta:1},o),C=He(i.spread,m||i.glow.x>.004?1:0,{omega:a.spreadSpeed,zeta:1},o);return c||E||C&&i.glow.x>.004},Cn=t=>{let o=Be.get(t);if(!o||o.glow.x<=.004)return;let r=qe(o.small,o.brief),i=Math.max(.5,t.grow??1),m=_(o.spread.x),c=o.choice?r.selectReach+r.selectSpread*m:r.reach+r.spread*m;return{x:o.x/i,y:o.y/i,r:o.height*c,amount:Math.max(0,o.glow.x)*r.amount,blob:1,halo:o.halo?{around:"body",amount:r.halo}:void 0}},ot=new Map,Bn=t=>{let o=ot.get(t);return o||ot.set(t,o={x:{x:0,v:0},y:{x:0,v:0},by:null,driftX:0,driftY:0,own:null,moved:"",scaled:""}),o},Ln=(t,o)=>{let r=t.getBoundingClientRect();return{x:r.left+r.width/2-o.x.x,y:r.top+r.height/2-o.y.x}},An=(t,o)=>{o.by=null,t.held=!1},To=(t,o,r)=>{let i=ot.get(t);if(!i&&t.grow===void 0)return!1;let m=be(t);if(!m)return!1;let c=i??Bn(t);c.by&&(t.pull!==!0||!pe.on)&&An(t,c);let a=1,E=1,C=!1;if(r)c.x.x=c.x.v=c.y.x=c.y.v=c.driftX=c.driftY=0;else if(c.by||c.x.x!==0||c.y.x!==0||c.x.v!==0||c.y.v!==0||c.driftX!==0||c.driftY!==0){let ye=Math.max(m.offsetWidth,1),ce=Math.max(m.offsetHeight,1),Se=Math.max(ye,ce),Ee=Se<=pe.smallUntil,Te=0,we=0,q=c.by;if(q){let Me=Ln(m,c),Rt=Ee?q.nowX-q.x-(Me.x-q.cx):q.nowX-_(q.nowX,Me.x-ye/2,Me.x+ye/2),kt=Ee?q.nowY-q.y-(Me.y-q.cy):q.nowY-_(q.nowY,Me.y-ce/2,Me.y+ce/2),zt=Ee?pe.smallReach+pe.smallReachPerPx*Se:Math.min(pe.reachMax,pe.reach+pe.reachPerPx*Se);Te=bo(Rt,zt,pe.resistance),we=bo(kt,zt,pe.resistance),o>0&&(c.driftX+=((Me.x-q.lastX)/o-c.driftX)*Math.min(1,o*pe.driftIn),c.driftY+=((Me.y-q.lastY)/o-c.driftY)*Math.min(1,o*pe.driftIn)),q.lastX=Me.x,q.lastY=Me.y}else c.driftX=Math.abs(c.driftX)<1?0:c.driftX*Math.exp(-o*pe.driftOut),c.driftY=Math.abs(c.driftY)<1?0:c.driftY*Math.exp(-o*pe.driftOut);let Je=q?{omega:2*Math.PI/(pe.follow+pe.followPerPx*q.size),zeta:1}:{omega:2*Math.PI/pe.release,zeta:1-pe.releaseBounce},yt=He(c.x,Te,Je,o),Ot=He(c.y,we,Je,o),nn=Ee?pe.smallStretchMax:pe.stretchMax,De=(Me,Rt,kt)=>Math.min(nn,pe.stretch*Math.abs(Me.x)/Rt+pe.stretchPerSpeed*Math.abs(Me.v)+pe.stretchPerDrift*Math.abs(kt)),lt=De(c.x,ye,c.driftX),It=De(c.y,ce,c.driftY);a=(1+lt)/Math.sqrt(1+It),E=(1+It)/Math.sqrt(1+lt),C=!!q||yt||Ot||c.driftX!==0||c.driftY!==0}let F=Math.abs(c.x.x)>.01||Math.abs(c.y.x)>.01,z=`${c.x.x.toFixed(3)}px`,U=`${c.y.x.toFixed(3)}px`,f=F?c.own?`calc(${c.own[0]} + ${z}) calc(${c.own[1]??"0px"} + ${U})`:`${z} ${U}`:"",N=t.grow??1,Y=Math.abs(a-1)<1e-4&&Math.abs(E-1)<1e-4,B=Y?N===1?"":N.toFixed(4):`${(N*a).toFixed(5)} ${(N*E).toFixed(5)}`;(f!==c.moved||B!==c.scaled)&&(C=!0),f!==c.moved&&(m.style.translate=c.moved=f),B!==c.scaled&&(m.style.scale=c.scaled=B);let fe=t.pulled??(t.pulled={x:0,y:0,sx:1,sy:1});return fe.x=F?c.x.x:0,fe.y=F?c.y.x:0,fe.sx=Y?1:a,fe.sy=Y?1:E,C},Fn=t=>{let o=X.x-t.screenX,r=X.y-t.screenY,i=Math.hypot(o,r),m=t.cursorLight?X.mix:0;return{aim:m>0&&i>.5?Math.round(Math.atan2(r,o)*(360/Math.PI))*Math.PI/360:-Math.PI/2,mix:m}},Pn=(t,o)=>{let r=Ae.on&&o.pointerLight!==!1?_(t.glow.x):0;if(r<=0)return null;let i=.2126*o.surface[0]+.7152*o.surface[1]+.0722*o.surface[2],m=t.onBlob&&t.blob?Math.max(t.blob.hx,t.blob.hy):Math.max(o.hx,o.hy),c=_(Ae.size*2*m,Ae.sizeMin,Math.max(Ae.sizeMin,Ae.sizeMax));return[t.x,t.y,c,r*_(Ge(Ae.strengthDark,Ae.strength,sn(.25,.6,i)))]},jt=4,Dn=Array.from({length:jt},(t,o)=>["uNear","uNearShape","uNearTint","uNearLine","uNearLook","uNearShade","uNearMirror","uNearGlow","uNearLight"].map(r=>`${r}[${o}]`)),Ro=Array.from({length:jt},(t,o)=>`uNearPair[${o}]`),Tt=Dn[0].length*4+2,cn=t=>t.refraction?t.strength*Math.max(0,t.tune?.mirror??1)*_((1-t.refraction.frost)/.4):0,ko=t=>{let o=t.reflection?_(t.reflection.height*Q.reach,Q.reachMin,Math.max(Q.reachMin,Q.reachMax)):0;return{deep:Math.max(.01,Q.depth)*Math.max(1,Math.min(t.hx,t.hy,o||1/0)),reach:cn(t)>0&&t.reflection?o:0,soft:Math.max(0,Q.soft)*o}},Ke=new Map,dn=new Set,Kt=!1,Co=(t,o)=>{let r=be(t);if(!r||!o||o.width<2||o.height<2)return null;let i=o.scale&&o.scale>0?o.scale:1,m=Math.max(0,Math.min(o.radius,o.hx-.5,o.hy-.5)),c=o.refraction?(o.band??0)*o.unit:0;return{v:t,m:o,host:r,g:i,sx:o.screenX,sy:o.screenY,x:o.screenX+o.bodyX*i,y:o.screenY,hx:Math.max(o.hx,.5*o.unit)*i,hy:Math.max(o.hy,.5*o.unit)*i,r:m*i,fr:Math.min(Math.max(m,c),Math.max(0,Math.min(o.hx,o.hy)-.5))*i,rest:ia*o.unit*i,du:o.unit*i}},Nn=t=>Number.parseInt(getComputedStyle(t).zIndex)||0,Bo=(t,o,r,i,m)=>{let c=1/t.du,a=o.m,E=a.refraction,C=a.border?Math.max(0,a.borderWidth??1):0,F=a.border??a.color;m.push((o.x-t.sx)*c,(o.y-t.sy)*c,o.hx*c,o.hy*c),m.push(o.r*c,o.fr*c,Math.max(r*c,.001),Math.max(a.bevel,2)*o.du*c),m.push(a.color[0],a.color[1],a.color[2],E?_(E.frost):0),m.push(F[0],F[1],F[2],C>0?_(a.borderAlpha??1):0),m.push((E?.refract??0)*o.du*c,E?1:0,C*o.g*c,Fn(a).aim),m.push(a.shadow*a.strength,a.shadowSoftness*o.du*c,a.shadowOffset*o.du*c,o.du*c);let z=ko(a),U=cn(t.m);m.push(z.deep*o.g*c,z.reach*o.g*c,z.soft*o.g*c,U>0?cn(a)/U:0);let f=a.glow??Cn(o.v);f?m.push((o.sx+f.x*o.g-t.sx)*c,(o.sy+f.y*o.g-t.sy)*c,f.r*o.g*c,Math.max(0,f.amount)):m.push(0,0,1,0);let N=he.get(o.v),Y=N?Pn(N,a):null;Y?m.push((o.sx+Y[0]*o.g-t.sx)*c,(o.sy+Y[1]*o.g-t.sy)*c,Y[2]*o.g*c,Y[3]):m.push(0,0,1,0);let[B,fe]=[Nn(t.host),Nn(o.host)];m.push((B!==fe?fe>B:t.host.compareDocumentPosition(o.host)&Node.DOCUMENT_POSITION_FOLLOWING)?1:0,i)},Lo=t=>{let o=[],r=new Set;for(let a of Ue){if(a.button!==!0||!a.visible)continue;r.add(a);let E=t.get(a);E===void 0&&t.set(a,E=a.lens(!1));let C=Co(a,E);C&&o.push(C)}dn=r;let i=new Set,m=new Set,c=new Set;for(let a of o){let E=[];for(let f of o){if(f===a||a.host.contains(f.host)||f.host.contains(a.host))continue;let N=ra(Math.min(a.rest,f.rest));if(N<=0)continue;let Y=Math.max(Math.abs(f.x-a.x)-a.hx-f.hx,Math.abs(f.y-a.y)-a.hy-f.hy),B=N*(1-sn(.5,1,Y/N));B>.05&&E.push({b:f,gap:Y,k:B,join:(1-sn(N/4,N/2,Y))*_(st.light)})}E.sort((f,N)=>f.gap-N.gap);let C=[],F=[];for(let{b:f,k:N,join:Y}of E.slice(0,jt))Bo(a,f,N,Y,C),F.push(f.host);let z=Ke.get(a.v);((z?.length??0)!==C.length||C.some((f,N)=>f!==z[N]))&&i.add(a.v),C.length?(Ke.set(a.v,C),c.add(a.v)):Ke.delete(a.v);let U=a.v.near??[];(U.length!==F.length||F.some(f=>!U.includes(f)))&&(a.v.near=F.length?F:void 0,m.add(a.v))}for(let a of[...Ke.keys()])c.has(a)||(Ke.delete(a),i.add(a));return{changed:i,regrouped:m}},hn={grain:32,most:.85},Ao=(t,o,r,i,m,c)=>{let a=o.refraction;if(!a?.part||c||(a.blur??0)>0||(a.radial??0)>0||a.bezel&&a.bezel.depth>0||a.magnify<=-1||o.blob||o.droplet&&o.droplet.r>0||o.droplets?.length||t.button===!0&&st.on&&Ke.get(t)?.length)return null;let E=o.unit,C=a.magnify>=0?1:1/(1+a.magnify),F=Math.max(o.hx,E/2)+2,z=Math.max(o.hy,E/2)+2,U=Math.abs(a.refract)*(1+.35*Math.abs(a.dispersion))*E,f=Math.max(a.blurCenter,a.blurEdge)+Math.log2(Math.max(E*r/2.27,.001)),N=2**(Math.ceil(Math.max(f,0))+2)+4,Y=(Se,Ee,Te)=>{let we=Math.max(0,Math.floor(_(Se*r,0,Te)-N)),q=Math.min(Te,Math.ceil(_(Ee*r,0,Te)+N)),Je=Math.min(Te,Math.ceil((q-we)/hn.grain)*hn.grain);return[Math.max(0,Math.min(we,Te-Je)),Je]},[B,fe]=Y(o.cx+Math.min(0,C*(o.bodyX-F))-U,o.cx+Math.max(0,C*(o.bodyX+F))+U,i),[ye,ce]=Y(o.cy-C*z-U,o.cy+C*z+U,m);return fe*ce<hn.most*i*m?{x:B,y:ye,w:fe,h:ce}:null},Fo=(t,o)=>!t||!!o&&t.x<=o.x&&t.y<=o.y&&t.x+t.w>=o.x+o.w&&t.y+t.h>=o.y+o.h,Nt={pad:3,most:.85},Po=(t,o,r,i,m,c)=>{if(m||c||t.blob||t.droplet&&t.droplet.r>0||t.droplets?.length)return null;let a=t.unit,E=Math.max(t.hx/a,.5),C=Math.max(t.hy/a,.5),F=E,z=C,U=C;if(t.shadow*t.strength>0){let Se=t.shadowSoftness,Ee=t.shadowOffset;if(!(Se>0)||!Number.isFinite(Ee))return null;F=E+1.5*Se,z=C+Math.max(0,Se-Ee,1.5*Se-1.6*Ee),U=C+Math.max(0,Se+Ee,1.5*Se+1.6*Ee)}let f=a*o,N=(t.cx+t.bodyX)/a,Y=t.cy/a,B=Math.max(0,Math.floor((N-F)*f)-Nt.pad),fe=Math.min(r,Math.ceil((N+F)*f)+Nt.pad),ye=Math.max(0,Math.floor((Y-z)*f)-Nt.pad),ce=Math.min(i,Math.ceil((Y+U)*f)+Nt.pad);return fe>B&&ce>ye&&(fe-B)*(ce-ye)<Nt.most*r*i?{x:B,y:ye,w:fe-B,h:ce-ye}:null},fn=(t,o,r,i,m=!1,c=!1)=>{let a=i!==void 0?i:t.lens(o),E=qt.get(t);if(E||qt.set(t,E={sent:[],box:""}),!a||a.width<2||a.height<2){t.ctx.clearRect(0,0,t.canvas.width,t.canvas.height),E.sent.length=0;return}let C=`${a.left}|${a.top}|${a.width}|${a.height}`;if(C!==E.box){E.box=C;let w=t.canvas.style;w.left=`${a.left}px`,w.top=`${a.top}px`,w.width=`${a.width}px`,w.height=`${a.height}px`}let F=Math.min(window.devicePixelRatio||1,2),z=Math.max(2,Math.round(a.width*F)),U=Math.max(2,Math.round(a.height*F));(t.canvas.width!==z||t.canvas.height!==U)&&(t.canvas.width=z,t.canvas.height=U,E.sent.length=0);let f=a.unit,N=a.refraction,Y=!0,B,fe,ye=!!N&&N.paint.length>1,ce=K(a,F),Se=N?.part?Ao(t,a,F,z,U,ce):null;if(N){B=A.get(t),B||A.set(t,B={back:{tex:null,w:0,h:0},front:{tex:null,w:0,h:0},w:0,h:0,skip:0,at:0,held:null,near:-1/0});let w=performance.now(),Le=B.w===z&&B.h===U&&B.skip===ce,Ce=Fo(B.held,Se);X.active&&Math.abs(X.x-a.screenX)<=a.width/2+Ft.reach&&Math.abs(X.y-a.screenY)<=a.height/2+Ft.reach&&(B.near=w);let Ie=c&&w-B.near>Ft.after;if(Y=!r&&Le&&Ce&&(m||Ie||w-B.at<Fe),!Y){let Qe=ce?Math.max(2,Math.ceil(z/2**ce)):z,Ze=ce?Math.max(2,Math.ceil(U/2**ce)):U,xe=x(Qe,Ze,ye?z:0,ye?U:0);xe.back.ctx.setTransform(1,0,0,1,0,0),xe.back.ctx.clearRect(0,0,Qe,Ze),ce?xe.back.ctx.setTransform(Qe/a.width,0,0,Ze/a.height,0,0):xe.back.ctx.setTransform(F,0,0,F,0,0),ye&&xe.front&&(xe.front.ctx.setTransform(1,0,0,1,0,0),xe.front.ctx.clearRect(0,0,z,U),xe.front.ctx.setTransform(F,0,0,F,0,0)),Y=N.paint(xe.back.ctx,(xe.front??L).ctx)===!1&&Le&&Ce,Y||(fe=xe,B.w=z,B.h=U,B.skip=ce,B.at=w)}}$e.length=tt.length=Ye.length=0;let Ee=N?_((1-N.frost)/.4):0,Te=a.strength*Math.max(0,a.tune?.mirror??1)*Ee,we=Te>.001?a.reflection:void 0;if(o&&a.reflection&&!we){let w=oe.get(t);w&&(w.due=!0)}let q,Je=!1,yt,Ot=-1;if(we){let w=oe.get(t);w||(Q.fade>0&&ee(),oe.set(t,w={pic:{tex:null,w:0,h:0},was:{tex:null,w:0,h:0},next:{tex:null,w:0,h:0},since:0,over:0,even:!1,dx:0,dy:0,glance:null,w:0,h:0,at:0,left:0,top:0,reach:0,due:!0,timer:0,busy:!1})),yt=w;let Le=w,Ce=_(we.height*Q.reach,Q.reachMin,Math.max(Q.reachMin,Q.reachMax)),Ie=Math.max(2,Math.ceil((a.width+2*Ce)*de)),Qe=Math.max(2,Math.ceil((a.height+2*Ce)*de)),Ze=performance.now();if((o||we.live&&r||w.w!==Ie||w.h!==Qe||w.reach!==Ce)&&(w.due=!0),!(w.due&&w.w&&t.around==="moving"&&!we.live)){if(w.due&&w.w&&Oe&&!we.live&&Ze-w.at<Ve)w.busy=!0;else if(w.due&&w.w&&Ze-w.at<ze)w.timer||(w.timer=window.setTimeout(()=>{Le.timer=0,oe.get(t)===Le&&(t.repaint=!0,ge())},ze-(Ze-w.at)));else if(w.due){w.due=!1,(ie.canvas.width!==Ie||ie.canvas.height!==Qe)&&(ie.canvas.width=Ie,ie.canvas.height=Qe);let xe=ie.ctx;xe.setTransform(1,0,0,1,0,0),xe.clearRect(0,0,Ie,Qe),xe.setTransform(de,0,0,de,Ce*de,Ce*de),we.paint(xe,Ce),q=w,w.since&&Ze-w.since>=w.over&&se(w);let Zn=Math.max(0,we.live?Math.min(Q.fade,ze):Q.fade),eo=w.pic.tex!==null&&w.w===Ie&&w.h===Qe&&w.reach===Ce,wn=Zn>0?$(ie.canvas):null;eo&&wn&&w.glance&&ve(wn,w.glance)&&ee()?(Je=!0,w.since=Ze,w.over=Zn,w.even=!!we.live,w.dx=(a.left-w.left)*de/Ie,w.dy=-(a.top-w.top)*de/Qe):eo||(w.since=0),w.glance=wn,w.w=Ie,w.h=Qe,w.at=Ze,w.left=a.left,w.top=a.top,w.reach=Ce,Z.push(w),Y=!1}}if(w.since){Y=!1;let xe=(Ze-w.since)/w.over;Ot=xe>=1?1:w.even?xe:.5-.5*Math.cos(Math.PI*xe),xe<1&&te.add(t)}M("uAroundBox",(w.left-a.left-w.reach)/f,(w.top-a.top-w.reach)/f,w.w/de/f,w.h/de/f),M("uAroundScale",de*f),M("uReach",Ce/f)}else M("uAroundBox",0,0,1,1),M("uAroundScale",1),M("uReach",0);M("uTextured",N?1:0),M("uRefract",N?.refract??0),M("uMag",N?.magnify??0),M("uDisp",N?.dispersion??0),M("uBlurCenter",N?.blurCenter??0),M("uBlurEdge",N?.blurEdge??0),M("uBlurShift",Math.log2(Math.max(f*F/2.27,.001))),M("uFrost",N?.frost??0),M("uBackSkip",ce),M("uFrostBlur",Math.max(0,N?.blur??0)/f),M("uFrostMix",_(N?.blurMix??1));let nn=Math.max(0,N?.radial??0);M("uRadial",nn*window.innerWidth/f,nn*window.innerHeight/f);let De=N?.bezel&&N.bezel.depth>0?N.bezel:void 0;M("uBezel",De?De.depth/f:0,De?De.bend/f:0,De?_(De.zoom??1,.25,8):1,De?Math.max(0,De.split??0):0),M("uBezelShine",De?_(De.shine??0):0),M("uCssPx",1/f),M("uSize",z,U),M("uRoom",Math.max(0,a.room?.x??0)*F,Math.max(0,a.room?.top??0)*F),M("uUnit",f*F),M("uDevicePx",1/(f*F)),M("uCenter",a.cx/f,a.cy/f),M("uHalf",Math.max(a.hx/f,.5),Math.max(a.hy/f,.5));let lt=Math.max(0,Math.min(a.radius,a.hx-.5,a.hy-.5)/f);M("uRadius",lt);let It=N?De?De.depth/f:a.band??0:0;M("uBand",It);let Me=w=>Math.min(Math.max(w,It),Math.max(0,(Math.min(a.hx,a.hy)-.5)/f));M("uFieldRadius",Me(lt));let[Rt,kt,zt,$n]=a.corners?a.corners.map(w=>Math.max(0,Math.min(w,a.hx-.5,a.hy-.5)/f)):[lt,lt,lt,lt];M("uCorners",Rt,kt,zt,$n),M("uFieldCorners",Me(Rt),Me(kt),Me(zt),Me($n)),M("uBodyX",a.bodyX/f),M("uDrop",(a.droplet?.x??0)/f,(a.droplet?.r??0)/f,(a.droplet?.k??0)/f);let Ct=a.droplets,Yn=Ct?Math.min(wo.length,Ct.length):0;M("uDropCount",Yn);for(let w=0;w<Yn;w++)M(wo[w],Ct[w].x/f,Ct[w].y/f,Ct[w].r/f,Ct[w].k/f);let Re=a.blob;M("uBlob",(Re?.x??0)/f,(Re?.y??0)/f,(Re?.hx??0)/f,(Re?.hy??0)/f),M("uBlobShape",(Re?.r??0)/f,(Re?.k??0)/f),M("uBlobNeck",(Re?.neck?.x??0)/f,(Re?.neck?.w??0)/f),M("uBlobFade",Re?.fade?.amount??0,Re?.fade?.reach??.5);let at=Re?.material;M("uBlobMat",_(at?.frost??0),Math.max(0,at?.blur??0)/f,Math.max(.05,at?.bendCurve??1.6),.35*Math.max(.05,at?.bendDepth??1)),M("uBlobLine",Math.max(0,at?.borderWidth??0)/f,_(at?.borderAlpha??0),at?1:0,_(at?.borderShade??1));let gn=at?.color??a.color;M("uBlobLook",gn[0],gn[1],gn[2],Math.max(0,at?.saturation??a.tune?.saturation??1)),M("uBevel",Math.max(a.bevel,2));let je=a.tune??{};M("uRim",.55*a.strength*(je.rim??1)),M("uCaustic",.08*a.strength*(je.caustic??1)),M("uInner",.1*a.strength*(je.inner??1)),M("uTopRefl",.3*a.strength*(je.reflection??1)),M("uTopBase",.02*a.strength*(je.reflection??1)),M("uRimWidth",Math.max(.05,je.rimWidth??1)),M("uFresnel",.02*(je.fresnel??1));let qn=a.reflection?_(a.reflection.height*Q.reach,Q.reachMin,Math.max(Q.reachMin,Q.reachMax)):0,No=Math.max(.01,Q.depth)*Math.max(1,Math.min(a.hx,a.hy,qn||1/0))/f;M("uMirror",_(Q.line)*Te,Q.band*Te,No,_(Q.dim)),M("uSoft",Math.max(0,Q.soft)*qn/f);let pn=Math.max(Q.near+Q.mid+Q.far,.001);M("uSeen",Q.near/pn,Q.mid/pn,Q.far/pn,Math.max(0,Q.gain)),M("uBounce",Math.max(0,Q.bounce),_(Q.tint)*Ee),M("uFall",Math.max(.05,Q.fall)),M("uUnder",Math.max(0,Q.under),Math.max(Q.under+.001,Q.underFull)),M("uBendCurve",Math.max(.05,je.bendCurve??1.6)),M("uEdgeBand",.35*Math.max(.05,je.bendDepth??1)),M("uSaturation",Math.max(0,je.saturation??1)),M("uFrostEdge",Math.max(.05,je.frostEdge??1)),M("uShadow",a.shadow*a.strength),M("uShadowSoft",a.shadowSoftness),M("uShadowOffset",a.shadowOffset),M("uShadowFlush",a.shadowFlush?1:0),M("uSurface",...a.surface),M("uColor",...a.color),M("uEdgeClear",a.edgeClear),M("uBorder",...a.border??a.color);let bn=a.outline&&a.outline.alpha>0?Math.max(0,a.outline.width):0;M("uBorderWidth",a.border?(Math.max(0,a.borderWidth??1)+bn)/f:0),M("uOutline",...a.outline?.color??a.color,bn?_(a.outline.alpha):0),M("uOutlineWidth",bn/f),M("uBorderAlpha",_(a.borderAlpha??1));let{aim:jn,mix:Go}=Fn(a);M("uLightDir",Math.cos(jn),Math.sin(jn)),M("uLightMix",Go);let ut=a.glow??Cn(t);M("uGlow",(ut?.x??0)/f,(ut?.y??0)/f,(ut?.r??0)/f,Math.max(0,ut?.amount??0)),M("uGlowHalo",ut?.halo?ut.halo.around==="blob"&&Re?2:1:0,_(ut?.halo?.amount??0)),M("uGlowBlob",_(ut?.blob??1));let me=he.get(t),Mt=a.lightOf&&a.lightOf!==t?he.get(a.lightOf):void 0;if(Mt)me={...Mt,x:Mt.x+Mt.sx-Mt.bodyX-a.screenX,y:Mt.y+Mt.sy-a.screenY};else if(Ae.on&&a.pointerLight!==!1){if(!me){let Le=be(t);me={glow:{x:0,v:0},x:0,y:0,press:!1,key:!1,free:!!Le&&getComputedStyle(Le).pointerEvents==="none",sx:0,sy:0,hx:0,hy:0,bodyX:0,blob:null,onBlob:!1},he.set(t,me)}me.sx=a.screenX+a.bodyX,me.sy=a.screenY,me.hx=a.hx,me.hy=a.hy,me.bodyX=a.bodyX,me.blob=Re?{x:Re.x,y:Re.y,hx:Re.hx,hy:Re.hy}:null;let w=me.press||I.id!==-1&&nt(t,me)&&mt(t);w!==me.press&&(Pe=!0,w&&(me.x=I.x-a.screenX,me.y=I.y-a.screenY,me.onBlob=Xe(me)&&(Math.abs(I.x-me.sx)>me.hx||Math.abs(I.y-me.sy)>me.hy))),me.press=w}let Ut=me?Pn(me,a):null;Ut?M("uLight",Ut[0]/f,Ut[1]/f,Ut[2]/f,Ut[3]):M("uLight",0,0,1,0);let gt=t.button===!0&&st.on?Ke.get(t):void 0,on=gt?Math.min(jt,gt.length/Tt):0;M("uNearCount",on),on&&M("uNearFade",Math.max(.01,st.lightFade));for(let w=0;w<on;w++){let Le=Dn[w];for(let Ce=0;Ce<Le.length;Ce++){let Ie=w*Tt+Ce*4;M(Le[Ce],gt[Ie],gt[Ie+1],gt[Ie+2],gt[Ie+3])}M(Ro[w],gt[w*Tt+Tt-2],gt[w*Tt+Tt-1])}if(Y&&E.sent.length===$e.length&&$e.every((w,Le)=>w===E.sent[Le]))return;E.sent=$e.slice(),(n.width<z||n.height<U)&&(n.width=Math.max(n.width,z),n.height=Math.max(n.height,U)),e.viewport(0,0,z,U),e.activeTexture(e.TEXTURE0),B&&fe?B.held=R(B.back,fe.back.canvas,!0,Se):e.bindTexture(e.TEXTURE_2D,B?.back.tex??et.back),e.activeTexture(e.TEXTURE1),B&&fe?.front&&ye?R(B.front,fe.front.canvas,!1):e.bindTexture(e.TEXTURE_2D,ye&&B?.front.tex||et.front),q&&Je?([q.pic,q.was]=[q.was,q.pic],e.activeTexture(e.TEXTURE5),R(q.next,ie.canvas,!0)):q&&(e.activeTexture(q.since?e.TEXTURE5:e.TEXTURE2),R(q.since?q.next:q.pic,ie.canvas,!0)),yt?.since&&(Ot>=1?se(yt):ke(yt,Ot,z,U)),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,yt?.pic.tex||et.back),Yt();let Kn=N&&!Re?.material?Math.max(0,N.blur??0)*Math.min(1,Math.max(.05,je.frostEdge??1))*F:0,ct=Kn>=ft.sigma&&4*a.hx*a.hy*F*F>=ft.area?Math.min(ft.most,Math.floor(Kn/ft.texel)):0,Jn=ct>=2?Math.ceil(z/ct)+1:0,Qn=ct>=2?Math.ceil(U/ct)+1:0;if(ct>=2&&Vt(Jn,Qn)){let w=1/(ct*ue.w),Le=1/(ct*ue.h);e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,et.front),e.bindFramebuffer(e.FRAMEBUFFER,ue.fbo),e.invalidateFramebuffer(e.FRAMEBUFFER,[e.COLOR_ATTACHMENT0]),e.viewport(0,0,Jn,Qn),e.uniform4f(pt,1,ct,w,Le),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,z,U),e.bindTexture(e.TEXTURE_2D,ue.tex),e.uniform4f(pt,2,ct,w,Le),bt=2}else bt&&(e.uniform4f(pt,0,1,0,0),bt=0);let Ne=Po(a,F,z,U,on,!!ut?.halo);Ne&&(e.enable(e.SCISSOR_TEST),e.scissor(Ne.x,U-Ne.y-Ne.h,Ne.w,Ne.h)),e.drawArrays(e.TRIANGLES,0,3),t.ctx.clearRect(0,0,z,U),Ne?(e.disable(e.SCISSOR_TEST),t.ctx.drawImage(n,Ne.x,n.height-U+Ne.y,Ne.w,Ne.h,Ne.x,Ne.y,Ne.w,Ne.h)):t.ctx.drawImage(n,0,n.height-U,z,U,0,0,z,U),t.drawn?.()},Gt=new Set,Gn=t=>{let o=!1;for(let r of[...Gt])r(t)?o=!0:Gt.delete(r);return o},Jt=!1,Qt=0,On=t=>{let o=Qt?Math.min((t-Qt)/1e3,.03333333333333333):.016666666666666666;Qt=t,Jt=Gn(o),Jt?requestAnimationFrame(On):Qt=0},In=()=>{Jt||!Gt.size||(Jt=!0,requestAnimationFrame(On))},Zt=0,en=0,Do=t=>{if(Zt=0,wt)return;let o=en?Math.min((t-en)/1e3,1/30):1/60;en=t;let r=Dt.matches,i=X.active&&!r?1:0,m=X.mix;X.mix+=(i-X.mix)*Math.min(1,o*6),Math.abs(X.mix-i)<.002&&(X.mix=i);let c=X.moved||X.mix!==m;X.moved=!1;let a=X.mix!==i;Oe=ht||a,Gn(o)&&(a=Oe=!0);let E=st.on;if(!E&&Ke.size){for(let f of Ke.keys())f.near=void 0,f.dirty=!0;Ke.clear()}let C=[],F=!1,z=!1,U=Kt;Kt=!1;for(let f of Ue){let N=f.step(o,r),Y=To(f,o,r),B=N||Y,fe=xt(f,o,r),ye=vt(f,o,r),ce=fe||ye;(B||ce)&&(a=Oe=!0);let Se=E&&f.button===!0;Se&&f.visible!==dn.has(f)&&(U=!0);let Ee=te.delete(f);if(!f.visible)continue;let Te=f.repaint===!0;if(f.around==="changed"){let we=oe.get(f);we&&F?z=!0:(f.around=void 0,we&&(F=Ee=we.due=!0))}if(B||ce||f.dirty||Te||c||Ee){let we=!(B||ce||f.dirty||Te||c),q=f.dirty;f.dirty=!1,f.repaint=!1;let Je=!(B||ce||q||Te);Se?C.push({v:f,refresh:q,repaint:B||q||Te,kept:we,lightOnly:Je}):fn(f,q,B||q||Te,void 0,we,Je)}}if(E&&(C.length||U)){let f=new Map;for(let B of C)f.set(B.v,B.v.lens(B.refresh));let{changed:N,regrouped:Y}=Lo(f);for(let B of C)fn(B.v,B.refresh,B.repaint||Y.has(B.v),f.get(B.v),B.kept,B.lightOnly&&!N.has(B.v)&&!Y.has(B.v));for(let B of N)B.visible&&!C.some(fe=>fe.v===B)&&fn(B,!1,Y.has(B),f.get(B))}if(Pe&&(a=!0),Pe=!1,a)for(let f of Z)f.busy=!0;if(Z.length=0,ht=a,a)ge();else{Zt||(en=0);let f=!1;for(let[N,Y]of oe)Y.busy&&(Y.busy=!1,Y.due=!0,Y.at=0,N.repaint=!0,f=!0);f&&ge()}(te.size||z)&&ge()},ge=()=>{!Zt&&!wt&&(Zt=requestAnimationFrame(Do))},tn=()=>{for(let t of Ue)t.dirty=!0;ge()},zn=120,_e={at:0,timer:0,boxes:new Set,beside:new Set},Un=()=>{let t=zn-(performance.now()-_e.at);if(t>1){_e.timer=window.setTimeout(Un,t);return}_e.timer=0,_e.boxes.clear();let o=!1;for(let r of _e.beside)Ue.has(r)&&(r.around="changed",o=!0);_e.beside.clear(),o&&ge()};window.addEventListener("scroll",t=>{let o=t.target instanceof Element?t.target:null;if(!(!o||!oe.size)){if(!_e.boxes.has(o)){_e.boxes.add(o);let r;for(let[i,m]of oe){if(!i.visible||!m.w||_e.beside.has(i)||o.contains(i.canvas))continue;r??(r=o.getBoundingClientRect());let c=i.canvas.getBoundingClientRect();r.right>c.left-m.reach&&r.left<c.right+m.reach&&r.bottom>c.top-m.reach&&r.top<c.bottom+m.reach&&(_e.beside.add(i),i.around="moving")}}_e.at=t.timeStamp,_e.timer||(_e.timer=window.setTimeout(Un,zn))}},{passive:!0,capture:!0}),window.addEventListener("pointermove",t=>{t.pointerType==="mouse"&&(X.x=t.clientX,X.y=t.clientY,X.active=!0,X.moved=!0,ge())},{passive:!0}),document.documentElement.addEventListener("pointerleave",()=>{X.active=!1,X.moved=!0,ge()}),window.addEventListener("pointerdown",t=>{if(!pe.on||t.button!==0||Dt.matches||!(t.target instanceof Node)||Tn.has(t))return;let o=null,r=null;for(let c of Ue){let a=be(c);if(!(c.pull!==!0||!a||!a.contains(t.target)||a.matches(':disabled, [data-disabled], [aria-disabled="true"]'))){if(ot.get(c)?.by)return;(!r||r.contains(a))&&(o=c,r=a)}}if(!o||!r)return;let i=Bn(o);if(!i.moved){let c=getComputedStyle(r).translate;i.own=!c||c==="none"?null:c.split(" ")}let m=Ln(r,i);i.by={id:t.pointerId,x:t.clientX,y:t.clientY,nowX:t.clientX,nowY:t.clientY,cx:m.x,cy:m.y,lastX:m.x,lastY:m.y,size:Math.max(r.offsetWidth,r.offsetHeight)},i.driftX=i.driftY=0,o.held=!0,ge()},{passive:!0,capture:!0}),window.addEventListener("pointermove",t=>{for(let o of ot.values())o.by?.id===t.pointerId&&(o.by.nowX=t.clientX,o.by.nowY=t.clientY,ge())},{passive:!0,capture:!0});let Xn=t=>{for(let[o,r]of ot)r.by?.id===t.pointerId&&(An(o,r),ge())};window.addEventListener("pointerup",Xn,{passive:!0,capture:!0}),window.addEventListener("pointercancel",Xn,{passive:!0,capture:!0});let mn=()=>{X.moved=!0,ge()};window.addEventListener("pointermove",t=>{!Ae.on||t.pointerId!==I.id||(I.x=t.clientX,I.y=t.clientY,I.over=t.target,mn())},{passive:!0,capture:!0}),window.addEventListener("pointerdown",t=>{!Ae.on||t.button!==0||Tn.has(t)||(I.x=t.clientX,I.y=t.clientY,I.over=t.target,I.id=t.pointerId,mn())},{passive:!0,capture:!0});let Wn=t=>{if(t.pointerId===I.id){I.id=-1;for(let o of he.values())o.press=!1;mn()}};window.addEventListener("pointerup",Wn,{passive:!0,capture:!0}),window.addEventListener("pointercancel",Wn,{passive:!0,capture:!0}),window.addEventListener("pointerdown",t=>{if(t.button!==0||Tn.has(t)||!(t.target instanceof Node))return;let o=t.target instanceof Element?t.target.closest(it):null,r=o&&!o.matches('[data-disabled], [aria-disabled="true"]')?o:null,i=null,m=null;for(let a of Ue){let E=be(a);!E||E.matches(':disabled, [data-disabled], [aria-disabled="true"]')||(a.button===!0?!(a.pressArea??E).contains(t.target):!r||a.choices===!1||!a.visible||!E.contains(r))||(!m||m.contains(E))&&(i=a,m=E)}let c=i&&We(i,t.clientX,t.clientY,i.button===!0?void 0:r??void 0);c&&(c.by=t.pointerId)},{passive:!0,capture:!0});let _n=t=>{for(let o of Be.values())o.by===t.pointerId&&(o.by=-1,ge())};window.addEventListener("pointerup",_n,{passive:!0,capture:!0}),window.addEventListener("pointercancel",_n,{passive:!0,capture:!0});let Hn=t=>{if(t.key!==" "&&t.key!=="Enter")return;let o=t.type==="keydown";if(o&&t.repeat)return;if(!o){for(let E of Be.values())E.key=!1;return ge()}let r=document.activeElement;if(!r)return;let i=r.closest(it),m=i&&!i.matches('[data-disabled], [aria-disabled="true"]')?i:null,c=null,a=null;for(let E of Ue){let C=be(E);if(!(!C||C.matches(':disabled, [data-disabled], [aria-disabled="true"]')))if(E.button===!0){if(!r.contains(E.canvas))continue;let F=We(E);F&&(F.key=!0)}else m&&E.choices!==!1&&E.visible&&C.contains(m)&&(!a||a.contains(C))&&(c=E,a=C)}if(c&&m){let E=m.getBoundingClientRect(),C=We(c,E.left+E.width/2,E.top+E.height/2,m);C&&(C.key=!0)}ge()};window.addEventListener("keydown",Hn,!0),window.addEventListener("keyup",Hn,!0),window.addEventListener("focusout",()=>{for(let t of Be.values())t.key=!1;ge()},!0);let Vn=t=>{if(t.key!==" "&&t.key!=="Enter")return;let o=t.type==="keydown";if(o&&(!Ae.on||t.repeat))return;let r=document.activeElement;for(let[i,m]of he){let c=o&&!m.free&&!!r&&r.contains(i.canvas);c&&!m.key&&!m.press&&(m.x=m.bodyX,m.y=0),m.key=c}ge()};return window.addEventListener("keydown",Vn,!0),window.addEventListener("keyup",Vn,!0),window.addEventListener("focusout",()=>{for(let t of he.values())t.key=!1;ge()},!0),new MutationObserver(tn).observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme","style"]}),new MutationObserver(tn).observe(document.body,{attributes:!0,attributeFilter:["data-theme"],subtree:!0}),window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change",tn),window.addEventListener("resize",tn,{passive:!0}),n.addEventListener("webglcontextlost",()=>{wt=!0;for(let t of Ue)t.lost(),t.ctx.clearRect(0,0,t.canvas.width,t.canvas.height);for(let[t,o]of ot){let r=be(t);t.held=!1,r&&o.moved&&(r.style.translate=""),r&&o.scaled&&(r.style.scale="")}ot.clear(),In(),ln=void 0}),{add:t=>{Ue.add(t),Kt=!0,ge()},remove:t=>{Ue.delete(t),he.delete(t),Be.delete(t),t.button===!0&&(Kt=!0,ge()),Ke.delete(t),dn.delete(t),t.near=void 0;let o=ot.get(t);if(o){ot.delete(t),t.held=!1;let m=be(t);m&&o.moved&&(m.style.translate=""),m&&o.scaled&&(m.style.scale="")}let r=oe.get(t);r&&(oe.delete(t),te.delete(t),clearTimeout(r.timer),e.deleteTexture(r.pic.tex),e.deleteTexture(r.was.tex),e.deleteTexture(r.next.tex));let i=A.get(t);i&&(A.delete(t),e.deleteTexture(i.back.tex),e.deleteTexture(i.front.tex))},wake:ge,light:(t,o)=>{t.button===!0||o?.press?We(t,void 0,void 0,void 0,o?.on,o?.press===!0&&t.button!==!0,o?.brief):We(t,void 0,void 0,o?.on??be(t)??void 0,void 0,!1,o?.brief)},lit:t=>(Be.get(t)?.glow.x??0)>.004||(he.get(t)?.glow.x??0)>.004,drive:t=>(Gt.add(t),wt?In():ge(),()=>{Gt.delete(t)}),resolveColor:J}}var ln;function vo(){return typeof window>"u"?null:(ln===void 0&&(ln=da()),ln)}var kn=80,un=kn*1.35/120,ha=.12,fa=.35,ma=100,ga=80;function yo(n,e,u){let s=getComputedStyle(n).borderTopLeftRadius;return s.endsWith("%")?Math.min(e,u)*parseFloat(s)/100:parseFloat(s)||0}var Mo=new WeakMap;function So(n,e,u,s,l,h,T,p){let v=Mo.get(e);v||Mo.set(e,v=new Map);let b=v.get(u);if(!b){let d=e.cloneNode(!0);d.removeAttribute("class"),d.setAttribute("xmlns","http://www.w3.org/2000/svg"),d.setAttribute("width",String(h)),d.setAttribute("height",String(T)),d.style.color=u,b=new Image,b.onload=p,b.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(d))}`,v.set(u,b)}b.complete&&b.naturalWidth&&n.drawImage(b,s,l,h,T)}var Eo=n=>!!n&&n!=="transparent"&&!/rgba\(.*,\s*0\)$/.test(n)&&!/\/\s*0\)$/.test(n);function pa(n,e,u,s,l,h){let T=u.getBoundingClientRect(),p;try{p=Intl.getCanonicalLocales(document.documentElement.lang)[0]}catch{}let v=b=>{if(b instanceof HTMLCanvasElement||b.hasAttribute("data-glass-highlight"))return;let d=getComputedStyle(b);if(d.display==="none"||d.visibility==="hidden")return;let g=b.getBoundingClientRect(),R=g.left-T.left,k=g.top-T.top;if(b instanceof SVGSVGElement){if(g.width<1||g.height<1)return;So(n,b,l(d.color),R,k,g.width,g.height,h),So(e,b,s,R,k,g.width,g.height,h);return}if(d.display!=="contents"&&g.width>1&&g.height>1){let L=Math.min(parseFloat(d.borderTopLeftRadius)||0,g.width/2,g.height/2);Eo(d.backgroundColor)&&(n.beginPath(),n.roundRect(R,k,g.width,g.height,L),n.fillStyle=d.backgroundColor,n.fill());let G=parseFloat(d.borderTopWidth)||0;G>0&&d.borderTopStyle!=="none"&&Eo(d.borderTopColor)&&(n.beginPath(),n.roundRect(R+G/2,k+G/2,g.width-G,g.height-G,Math.max(0,L-G/2)),n.lineWidth=G,n.strokeStyle=d.borderTopColor,n.stroke())}for(let L of b.childNodes)if(L instanceof Element)v(L);else if(L.nodeType===Node.TEXT_NODE&&L.textContent?.trim()){let G=document.createRange();G.selectNodeContents(L);let W=G.getBoundingClientRect();if(W.width<1)continue;let j=L.textContent.trim(),H=d.textTransform==="uppercase"?j.toLocaleUpperCase(p):d.textTransform==="lowercase"?j.toLocaleLowerCase(p):j;for(let[x,y]of[[n,l(d.color)],[e,s]]){x.font=`${d.fontStyle} ${d.fontWeight} ${d.fontSize} ${d.fontFamily}`,x.letterSpacing=d.letterSpacing==="normal"?"0px":d.letterSpacing,x.textAlign="left",x.textBaseline="alphabetic";let K=x.measureText(H);x.fillStyle=y,x.fillText(H,W.left-T.left,W.top-T.top+(W.height-K.fontBoundingBoxAscent-K.fontBoundingBoxDescent)/2+K.fontBoundingBoxAscent)}}};v(u)}function ba(n){let e="horizontal",s=n?.parentElement,l=n?.getContext("2d"),h=vo();if(!n||!s||!l||!h)return;let T=window.matchMedia("(prefers-reduced-motion: reduce)"),p=null,v=!1,b=!1,d=!1,g=-1,R=!1,k=null,L=null,G=!1,W=!1,j=0,H=0,x=null,y=[0,0,0],K=[1,1,1],A="white",ie=[1,1,1],Z=S=>{let[D,P,O]=S.map(J=>J<=.04045?J/12.92:((J+.055)/1.055)**2.4);return .2126*D+.7152*P+.0722*O},oe=S=>{let D=h.resolveColor(S),P=Z([0,1,2].map(J=>Ge(ie[J],D[J],D[3]))),O=Z(ie);return(Math.max(P,O)+.05)/(Math.min(P,O)+.05)},de=S=>oe(A)>=oe(S)?A:S,te={x:0,v:0},V={x:0,v:0},ae={x:0,v:0},le={x:0,v:0},ne={x:0,v:0},$={x:0,v:0},ve={x:1,v:0},re=S=>{te.x=S.x,V.x=S.y,ae.x=S.w,le.x=S.h,ne.x=S.r??Math.min(S.w,S.h)/2,te.v=V.v=ae.v=le.v=ne.v=0},ee=()=>[...s.querySelectorAll(".mai-chip-btn")].map(S=>{let D=s.getBoundingClientRect(),P=S.getBoundingClientRect();return{el:S,x:P.left-D.left+P.width/2,y:P.top-D.top+P.height/2,w:P.width,h:P.height}}),se=S=>S.length>=2&&Math.min(...S.map(D=>D.x+D.w/2))>Math.max(...S.map(D=>D.x-D.w/2))&&Math.max(...S.map(D=>D.y))-Math.min(...S.map(D=>D.y))>.5,ke=()=>{if(e==="vertical"||e==="horizontal")b=e==="vertical";else{let S=s.getAttribute("aria-orientation")??s.getAttribute("data-orientation");b=S==="vertical"||S==="horizontal"?S==="vertical":se(ee())}s.style.touchAction=s.parentElement.clientWidth<s.offsetWidth?"auto":"pan-y"},ze=(S,D,P,O,J)=>{if(b){let I=P.map(he=>he.y);return{x:O.x,y:_(D,Math.min(...I),Math.max(...I)),w:O.w,h:O.h,r:J}}let X=P.map(I=>I.x);return{x:_(S,Math.min(...X),Math.max(...X)),y:O.y,w:O.w,h:O.h,r:J}},Ve=(S,D,P=ee())=>{let O=b&&se(P),J=null,X=1/0;for(let I of P){let he=b?Math.abs(I.y-D)+(O?0:Math.max(0,Math.abs(I.x-S)-I.w/2)*4):Math.abs(I.x-S)+Math.abs(I.y-D)*4;he<X&&(X=he,J=I)}return J},Oe=()=>{v=!1,$.x=$.v=0,G=W=!1,ve.x=1,ve.v=0,x?.cancel(),x=null,p&&re(p),delete s.dataset.glassMoving,delete s.dataset.glassTraveling,Fe.dirty=!0,setTimeout(()=>{let S=s.querySelector("[data-glass-highlight]")?.parentElement;!v&&S&&(A=getComputedStyle(S).color)},400)},ht=!1,et=()=>{v||!p||(re(p),v=!0)},Fe={canvas:n,ctx:l,dirty:!1,visible:!1,step:(S,D)=>{if(!v||!p)return!1;if(D)return Oe(),!1;let P=p,O=k!==null||L!==null;if(O){let Be=ee(),qe=k??te.x,We=L??V.x,vt=Ve(qe,We,Be);vt&&Be.length&&(P=ze(qe,We,Be,vt,p.r))}else G&&(P={x:te.x,y:V.x,w:ae.x,h:le.x,r:p.r});let J=O?Ht.drag:Ht.slide,X=He(te,P.x,J,S),I=He(V,P.y,J,S),he=He(ae,P.w,J,S),Pe=He(le,P.h,J,S),be=P.r!==null&&He(ne,P.r,J,S),Xe=!O&&Math.hypot(te.x-P.x,V.x-P.y)>(b?p.h:p.w)*.06;ht&&!Xe&&!d&&!G&&!W&&h.light(Fe,{brief:!0}),ht=Xe;let nt=d||Xe||G;!nt||W?delete s.dataset.glassTraveling:"glassMoving"in s.dataset&&(s.dataset.glassTraveling="");let mt=He($,nt?1:0,Ht.press,S),xt=He(ve,W?0:1,Ht.press,S);if(W&&ve.x<.02)return Oe(),!1;let it=X||I||he||Pe||mt||be||xt;return!it&&!d&&!G&&!h.lit(Fe)&&Oe(),it},lens:()=>{if(!v||!p)return null;let S=_(ve.x,0,1.15);if(S<.02)return s.style.setProperty("--lens-w","0px"),null;let D=_($.x,-.12,1.15),P=_($.x),O=1-P,J=16,X=Math.max(p.h,le.x),I=Math.round(X*.3+6),he=Math.round(X*1.1+8),Pe=s.getBoundingClientRect(),be=le.x/kn*S,Xe=1+fa*D,nt=ae.x/2*(1+ha*D)*S,mt=le.x/2*Xe*S;s.style.setProperty("--lens-x",te.x-nt+"px"),s.style.setProperty("--lens-y",V.x-mt+"px"),s.style.setProperty("--lens-w",2*nt+"px"),s.style.setProperty("--lens-h",2*mt+"px");let xt=Ge(kn*.42,62*un,P),it=p.r===null,Be=it?999:Math.min(ne.x*Xe*S,nt,mt);return{left:-J,top:-I,width:s.offsetWidth+2*J,height:s.offsetHeight+I+he,unit:be,cx:J+te.x,cy:I+V.x,hx:nt,hy:mt,radius:Be,bodyX:0,bevel:it?xt:Math.min(xt,Be/be*1.2),band:it?void 0:xt*.35,shadow:.12*Ge(.55,1,P),shadowSoftness:34*un*Ge(.6,1,P),shadowOffset:22*un*Ge(.5,1,P),strength:P,color:y,surface:K,edgeClear:0,refraction:{paint:(qe,We)=>{qe.translate(J,I),We.translate(J,I),pa(qe,We,s,A,de,()=>{Fe.dirty=!0,h.wake()})},refract:Ge(6,37,P)*un*Ge(.06,1,P),magnify:.12*P,dispersion:.12*P,blurCenter:Ge(.35,4,O),blurEdge:Ge(2.2,4,O),frost:O},cursorLight:!0,pointerLight:!0,reflection:{height:X,paint:(qe,We)=>{go(qe,document.body,{left:Pe.left-J,top:Pe.top-I,width:s.offsetWidth+2*J,height:s.offsetHeight+I+he},We,{skip:vt=>vt===n||vt.hasAttribute("data-glass-skip"),onStale:()=>{Fe.dirty=!0,h.wake()}})}},screenX:Pe.left+te.x,screenY:Pe.top+V.x}},drawn:()=>{!v||"glassMoving"in s.dataset||(s.dataset.glassMoving="",s.dataset.glassTraveling="")},lost:()=>{clearTimeout(j),clearTimeout(H),d=!1,g=-1,k=L=null,Oe()}},Ft=()=>{let S=s.querySelector("[data-glass-highlight]"),D=S?.parentElement;if(!S||!D)return null;let P=s.getBoundingClientRect(),O=D.getBoundingClientRect();if(O.width<2||O.height<2)return null;let J=h.resolveColor(getComputedStyle(S).backgroundColor);y=[J[0],J[1],J[2]];let X=h.resolveColor(xo(s.parentElement));K=[X[0],X[1],X[2]];let I=h.resolveColor(getComputedStyle(s).backgroundColor);ie=[Ge(X[0],I[0],I[3]),Ge(X[1],I[1],I[3]),Ge(X[2],I[2],I[3])];let he=getComputedStyle(D);v||(A=he.color);let Pe=yo(S,O.width,O.height);(he.overflowX!=="visible"||he.overflowY!=="visible")&&(Pe=Math.max(Pe,yo(D,O.width,O.height)));let be=O.width,Xe=O.height;return{x:O.left-P.left+be/2,y:O.top-P.top+Xe/2,w:be,h:Xe,r:Pe>=Math.min(be,Xe)/2-.5?null:Pe}},ft=S=>{let D=A,P=p,O=Ft();if(!(O&&P&&Math.abs(O.x-P.x)<.5&&Math.abs(O.y-P.y)<.5&&Math.abs(O.w-P.w)<.5&&Math.abs(O.h-P.h)<.5&&O.r===P.r)){if(G&&(G=W=!1,clearTimeout(H),x?.cancel(),x=null),!S||R||!O||!P||!Fe.visible||T.matches){p=O,v&&!d&&Oe();return}A=D,et(),p=O,h.wake()}};ft(!1);let pt=0,bt=0,ue=!1,Vt=S=>S.clientX-s.getBoundingClientRect().left,Et=S=>S.clientY-s.getBoundingClientRect().top,$t=()=>{if(j=0,!d||v||!p||!Fe.visible)return;let S=ee();if(!S.length)return;let D=k??pt,P=L??bt,O=Ve(D,P,S);if(!O)return;re(ze(D,P,S,O,p.r)),ve.x=ve.v=0,$.x=1,$.v=0,G=v=!0,k=D,L=P;let J=s.querySelector("[data-glass-highlight]");x=J?.animate([{opacity:getComputedStyle(J).opacity},{opacity:0}],{duration:140,easing:"ease-out",fill:"both"})??null,h.wake()},$e=()=>{H=0,!(!G||d)&&(W=!0,x?.reverse(),h.wake())},tt=S=>{if(S.pointerId!==g)return;let D=Vt(S),P=Et(S);!ue&&Math.abs(b?P-bt:D-pt)<4||(ue=!0,b?L=P:k=D,j&&(clearTimeout(j),$t()),h.wake())},Ye=S=>{if(S.pointerId===g){if(g=-1,removeEventListener("pointermove",tt),removeEventListener("pointerup",Ye),removeEventListener("pointercancel",Ye),clearTimeout(j),j=0,d=!1,ue&&(k!==null||L!==null)&&S.type==="pointerup"){let D=Ve(k??te.x,L??V.x);D&&!D.el.querySelector("[data-glass-highlight]")?(D.el.dispatchEvent(new MouseEvent("mousedown",{bubbles:!0,cancelable:!0,button:0})),D.el.click()):G=!1}G&&(S.type==="pointercancel"?$e():H=window.setTimeout($e,ga)),k=L=null,h.wake()}},M=S=>{if(R=!1,S.button!==0||g!==-1||T.matches||!p||!Fe.visible)return;let D=S.target instanceof Element?S.target.closest(".mai-chip-btn"):null;if(!D)return;clearTimeout(j),clearTimeout(H),W&&Oe(),ke(),d=!0,g=S.pointerId,ue=!1,pt=Vt(S),bt=Et(S),!v&&!D.querySelector("[data-glass-highlight]")&&!D.matches(':disabled, [aria-disabled="true"], [data-disabled]')?j=window.setTimeout($t,ma):et(),addEventListener("pointermove",tt),addEventListener("pointerup",Ye),addEventListener("pointercancel",Ye),h.wake()},Pt=()=>{R=!0},Yt=S=>{g!==-1&&S.preventDefault()};s.addEventListener("pointerdown",M),s.addEventListener("keydown",Pt,{capture:!0}),s.addEventListener("dragstart",Yt);let qt=s.style.touchAction;ke();let Ue=new MutationObserver(()=>ke());Ue.observe(s,{attributes:!0,attributeFilter:["aria-orientation","data-orientation"]});let Dt=new IntersectionObserver(([S])=>{Fe.visible=S.isIntersecting});Dt.observe(s);let wt=new ResizeObserver(()=>{ke(),v||ft(!1)});return wt.observe(s),h.add(Fe),{sync:ft,dispose(){h.remove(Fe),l.clearRect(0,0,n.width,n.height),Dt.disconnect(),wt.disconnect(),Ue.disconnect(),s.removeEventListener("pointerdown",M),s.removeEventListener("keydown",Pt,{capture:!0}),s.removeEventListener("dragstart",Yt),removeEventListener("pointermove",tt),removeEventListener("pointerup",Ye),removeEventListener("pointercancel",Ye),clearTimeout(j),clearTimeout(H),x?.cancel(),s.style.touchAction=qt,delete s.dataset.glassMoving,delete s.dataset.glassTraveling}}}return Wo(wa);})();
