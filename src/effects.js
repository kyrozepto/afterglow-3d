const defaults={
  depth:['Depth of field',54],
  aberration:['Chromatic aberration',58],
  bloom:['Bloom',55],
  vignette:['Vignette',65],
  grain:['Film grain',32]
}

export function slider(parent,id,name,initial,change){
  const label=document.createElement('label')
  const input=document.createElement('input')
  const value=document.createElement('span')
  input.type='range'
  input.id=id
  input.setAttribute('aria-label',name)
  value.setAttribute('aria-hidden','true')
  label.append(name,value,input)
  parent.append(label)
  function set(amount){
    value.textContent=input.value=amount
    input.style.setProperty('--amount',amount+'%')
    change(amount)
  }
  set(initial)
  input.oninput=()=>set(input.valueAsNumber)
  return {input,set}
}

export function lensControls(enabled,redraw){
  const $=id=>document.getElementById(id)
  const panel=$('effects'), button=$('lens'), toggle=$('enableFx')
  const fx={enabled,spot:null}
  function enable(value){
    fx.enabled=value
    toggle.textContent=value?'On':'Off'
    toggle.setAttribute('aria-pressed',String(value))
    panel.classList.toggle('disabled',!value)
    redraw()
  }
  enable(enabled)
  toggle.onclick=()=>enable(!fx.enabled)

  const resets=[]
  for(const [key,[name,initial]] of Object.entries(defaults)){
    const {input,set}=slider($('settings'),key,name,initial,amount=>{fx[key]=amount})
    resets.push(()=>set(initial))
    input.addEventListener('input',()=>enable(true))
  }
  $('resetFx').onclick=()=>{
    for(const reset of resets)reset()
    fx.spot=null
    enable(true)
  }
  function show(open){
    button.setAttribute('aria-expanded',String(open))
    panel.hidden=!open
  }
  button.onclick=()=>{
    show(panel.hidden)
    if(!panel.hidden && button.matches(':focus-visible'))toggle.focus()
  }
  document.addEventListener('pointerdown',event=>{
    if(!panel.contains(event.target) && !button.contains(event.target))show(false)
  })
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && !panel.hidden){
      show(false)
      button.focus()
    }
  })
  return {fx,close:()=>show(false)}
}
