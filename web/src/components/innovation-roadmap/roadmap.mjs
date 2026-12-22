import {chapters} from './chapters.mjs'
import {scene} from './scenes.mjs'
const pad=v=>String(v).padStart(2,'0')
const count=chapters.length
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const clamp01=x=>Math.max(0,Math.min(1,x))
const easy=v=>(v=clamp01(v),v*v*(3-2*v))
export function at(progress){
 const x=clamp01(progress)*count
 const index=Math.min(Math.floor(x),count-1)
 const f=x-index
 const enter=index===0?1:easy(f/.17)
 const leave=index===count-1?1:1-easy((f-.86)/.14)
 return {index,phase:easy(.08+f*1.12),enter,leave,progress:Math.min(1,x/(count-1))}
}
// Keep the displayed artwork useful even when scrolling stops between two modules.
export function picture(progress){
 const {index,phase}=at(progress), x=clamp01(progress)*count
 const near=Math.round(x)
 if(near<1||near>=count||Math.abs(x-near)>=.11)return scene(index,phase)
 const t=easy((x-near+.11)/.22)
 const part=(id,f,v,dx)=>'<g opacity="'+v.toFixed(3)+'" transform="translate('+(355+dx)+' 235) scale('+(1-.08*(1-v))+') translate(-355 -235)">'+scene(id,f)+'</g>'
 return part(near-1,1,1-t,-32*t)+part(near,easy(.08+Math.max(0,x-near)*1.12),t,32*(1-t))
}
const detailArrow='<span aria-hidden="true">↗</span>'
export function shell(){
 return `<div class="vmr-pin">
 <div class="vmr-box">
 <header class="vmr-head"><div><small>INNOVATION &amp; INDUSTRIES</small>
 <h2>Technology for the real world<span>.</span></h2></div>
 <div class="vmr-actions"><span data-count>01 / 06</span>
 <button type="button" data-prev aria-label="Previous industry">←</button>
 <button type="button" data-next aria-label="Next industry">→</button></div></header>
 <div class="vmr-middle">
 <div class="vmr-left">
 <div class="vmr-art"><svg viewBox="0 0 720 470" aria-hidden="true" focusable="false"><g data-visual>${scene(0,.04)}</g></svg>
 <button type="button" data-open class="vmr-zoom" aria-label="Explore the active project">+</button></div>
 <div class="vmr-meta"><div><small data-status>${esc(chapters[0].status)}</small><h3 data-project>${esc(chapters[0].project)}</h3></div>
 <button type="button" class="vmr-details" data-open>Explore project ${detailArrow}</button></div>
 </div>
 <nav class="vmr-route" aria-label="Explore six industries">
 <div class="vmr-rail" aria-hidden="true"><i></i></div>
 ${chapters.map((c,i)=>`<button type="button" data-step="${i}" ${i===0?'aria-current="step"':''} aria-label="${pad(i+1)}. ${esc(c.title)}">
 <i class="vmr-node"></i><span class="vmr-num">${pad(i+1)}</span>
 <span class="vmr-topic"><b>${esc(c.title)}</b><em>${esc(c.short)}</em></span>
 <span class="vmr-info">${esc(c.summary)}</span></button>`).join('')}
 </nav>
 <p class="vmr-mobile-copy" data-summary>${esc(chapters[0].summary)}</p>
 </div>
 <footer class="vmr-foot"><span>Scroll or choose a stop ↓</span><div><i></i></div><button data-discuss type="button">Discuss your idea ${detailArrow}</button></footer>
 <div class="vmr-sr" role="status" aria-live="polite" data-announce></div>
 </div></div>
 <dialog class="vmr-dialog" aria-label="Project overview"><form method="dialog"><button type="submit" aria-label="Close overview">×</button></form><div data-detail></div></dialog>`
}
export function detail(i){
 const c=chapters[i]
 const valid=typeof c.href==='string'&&(/^https:\/\//.test(c.href)||/^\/(?![\/\\])/.test(c.href))
 return `<small>${pad(i+1)} / ${esc(c.status)}</small><h3>${esc(c.project)}</h3><p>${esc(c.summary)}</p>
 <strong>${esc(c.action)}</strong>
 <ol>${c.steps.map((s,k)=>'<li><span>'+pad(k+1)+'</span>'+esc(s)+'</li>').join('')}</ol>
 <p class="vmr-note">${esc(c.note)}</p>
 ${valid?'<a class="vmr-cta" href="'+esc(c.href)+'" '+(c.href.startsWith('https://')?'target="_blank" rel="noopener noreferrer"':'')+'>'+(c.href.startsWith('https://')?'Visit project':'Read case study')+' ↗</a>':''}`
}
export function connect(root,{contactHref='',onDiscuss}={}){
 const $=s=>root.querySelector(s)
 const buttons=[...root.querySelectorAll('[data-step]')]
 const pin=$('.vmr-pin'),panel=$('.vmr-box'),art=$('[data-visual]'),dialog=$('dialog')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const events=new AbortController()
 const listen=(el,type,fn,extra={})=>el.addEventListener(type,fn,{...extra,signal:events.signal})
 let current=-1,prevPhase=-1,scheduled=0,span=0,origin=0,staticMode=false,dead=false,lastRatio=-1
 function draw(ratio){
  if(dead)return
  ratio=clamp01(ratio)
  if(ratio===lastRatio)return
  lastRatio=ratio
  const {index,progress}=at(ratio), item=chapters[index]
  const still=staticMode||reduced.matches
  const frame=still?index:Math.round(ratio*600)
  if(index!==current||frame!==prevPhase){
   art.innerHTML=still?scene(index,1):picture(frame/600)
   prevPhase=frame
  }
  root.style.setProperty('--vmr-progress',String(still?index/(count-1):progress))
  root.style.setProperty('--vmr-percent',String(still?(index+1)/count:Math.max(.01,ratio)))
  if(current===index)return
  current=index
  buttons.forEach((button,i)=>{
   button.toggleAttribute('data-done',i<index)
   if(i===index)button.setAttribute('aria-current','step')
   else button.removeAttribute('aria-current')
  })
  $('[data-count]').textContent=pad(index+1)+' / '+pad(count)
  $('[data-status]').textContent=item.status
  $('[data-project]').textContent=item.project
  $('[data-summary]').textContent=item.summary
  $('[data-announce]').textContent='Step '+(index+1)+' of '+count+'. '+item.title+'. '+item.summary
  root.querySelectorAll('[data-open]').forEach(el=>el.setAttribute('aria-label','Explore '+item.project))
  $('[data-prev]').disabled=index===0
  $('[data-next]').disabled=index===count-1
 }
 function update(){
  scheduled=0
  if(!staticMode)draw((scrollY-origin)/span)
 }
 function request(){if(!dead&&!scheduled&&!staticMode)scheduled=requestAnimationFrame(update)}
 function measure(){
  if(dead)return
  root.classList.remove('vmr-manual')
  const offset=parseFloat(getComputedStyle(pin).top)||0
  const ph=pin.getBoundingClientRect().height
  staticMode=ph<520 || panel.scrollHeight>ph+3 || innerWidth<300 || reduced.matches
  root.classList.toggle('vmr-manual',staticMode)
  origin=root.getBoundingClientRect().top+scrollY-offset
  span=Math.max(1,root.getBoundingClientRect().height-ph)
  lastRatio=-1;prevPhase=-1
  if(staticMode)draw((Math.max(0,current)+.65)/count)
  else update()
 }
 function go(index){
  if(index<0||index>=count)return
  const ratio=(index+.65)/count
  if(staticMode){draw(ratio);return}
  const target=origin+span*ratio
  window.scrollTo({top:target,behavior:Math.abs(current-index)>1?'instant':'smooth'})
 }
 buttons.forEach((button,i)=>{
  listen(button,'click',()=>go(i))
  listen(button,'keydown',e=>{
   const dest={ArrowUp:i-1,ArrowLeft:i-1,ArrowRight:i+1,ArrowDown:i+1,Home:0,End:count-1}[e.key]
   if(dest===undefined)return
   e.preventDefault()
   if(buttons[dest]){buttons[dest].focus({preventScroll:true});go(dest)}
  })
 })
 listen($('[data-prev]'),'click',()=>go(current-1))
 listen($('[data-next]'),'click',()=>go(current+1))
 const open=body=>{
  $('[data-detail]').innerHTML=body
  dialog.showModal()
  dialog.scrollTop=0
 }
 root.querySelectorAll('[data-open]').forEach(el=>listen(el,'click',()=>open(detail(current))))
 listen(dialog,'click',e=>{if(e.target===dialog){
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 }})
 listen($('[data-discuss]'),'click',()=>{
  if(onDiscuss){onDiscuss(chapters[current]);return}
  if(contactHref&&/^(#|\/(?![\/\\])|https:\/\/)/.test(contactHref)){location.assign(contactHref);return}
  open('<small>VMAKITEC / PROJECT ENQUIRY</small><h3>Discuss your idea.</h3><p>Tell us who you are building for, the problem you want to solve and the timeline you have in mind.</p><a class="vmr-cta" target="_blank" rel="noopener noreferrer" href="https://vmakitec.tech/">Visit VMAKITEC ↗</a>')
 })
 listen(window,'scroll',request,{passive:true})
 listen(window,'resize',measure)
 listen(window,'pageshow',measure)
 listen(reduced,'change',measure)
 const ro=new ResizeObserver(()=>{if(!dead&&!staticMode)measure()})
 ro.observe(document.body)
 document.fonts?.ready.then(measure)
 measure()
 return ()=>{dead=true;cancelAnimationFrame(scheduled);events.abort();ro.disconnect();if(dialog.open)dialog.close()}
}
