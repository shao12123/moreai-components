// Local preview only: append ?edgeDebug to the home URL.
export function bindControls(settings,onChange){
  const initial={...settings};
  const host=document.createElement('aside');
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=`<style>
    :host{position:fixed;right:16px;bottom:16px;z-index:1000;background:var(--mono-panel);
      color:var(--mono-ink);padding:16px;border-radius:16px;border:1px solid var(--mono-line);
      font:13px/2 system-ui}
    button{float:right} label{display:grid;grid-template-columns:64px 120px 48px;gap:6px}
    output{text-align:right} input{width:100%}
    </style><button hidden>重置</button><strong>输入框点阵</strong>`;
  const reset=root.querySelector('button');
  const rows=[
    ['intensity','强度',0,100,'%'],['width','波形宽度',20,120,'px'],
    ['range','悬停范围',40,260,'px'],['flow','流速',0,200,'%'],
    ['guard','文字保护',0,100,'%']
  ];
  function sync(){
    reset.hidden=rows.every(([key])=>settings[key]===initial[key]);
    for(const [key,,,,unit] of rows){
      const input=root.getElementById(key);
      input.value=settings[key];
      input.nextElementSibling.value=settings[key]+unit;
    }
    onChange(true);
  }
  for(const [key,title,min,max] of rows){
    const label=document.createElement('label');
    label.innerHTML=`${title}<input type="range" id="${key}" min="${min}" max="${max}"><output></output>`;
    label.querySelector('input').oninput=e=>{settings[key]=e.target.valueAsNumber;sync();};
    root.append(label);
  }
  reset.onclick=()=>{Object.assign(settings,initial);sync();};
  host.onpointerenter=()=>onChange(true);
  host.onpointerleave=()=>onChange(false);
  document.body.append(host);
  sync();
  onChange(false);
}
