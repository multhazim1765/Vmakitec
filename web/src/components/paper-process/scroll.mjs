import {drawing} from './paper.mjs'

// The first and last rows remain reachable even where the process ends at the page footer.
export function progressAt(centres,fraction){
 const last=centres.length-1
 if(fraction<=0)return 0
 if(fraction>=1)return last
 const y=centres[0]+fraction*(centres[last]-centres[0])
 let i=0
 while(i<last-1 && y>centres[i+1])i++
 const u=(y-centres[i])/Math.max(1,centres[i+1]-centres[i])
 return i+Math.max(0,Math.min(1,(u-.045)/.91))
}
export function bindPaper(root){
 const find=s=>root.querySelector(s)
 const art=find('[data-paper-art]'),list=find('[data-paper-list]'),panel=find('[data-paper-panel]')
 const rows=[...root.querySelectorAll('[data-paper-step]')]
 const links=[...root.querySelectorAll('[data-paper-go]')]
 const map=rows.map((r,i)=>r.dataset.paperStep===''?i*6/Math.max(1,rows.length-1):Number(r.dataset.paperStep))
 if(!art||!list||!panel||rows.length<2||map.some(v=>!Number.isFinite(v)||v<0||v>6))throw Error('Check paper section markup and phase numbers')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const stacked=matchMedia('(max-width: 900px), (max-height: 540px)')
 let handle=0,prev=-1,active=-1,refresh=true,centres=[],top=0,span=1,dead=false
 function measure(){
  const bounds=list.getBoundingClientRect()
  const inset=parseFloat(getComputedStyle(stacked.matches ? panel : (panel.parentElement || panel)).top)||0
  const header=stacked.matches?panel.getBoundingClientRect().height:0
  const space=Math.max(1,innerHeight-inset-header)
  top=bounds.top+scrollY-inset-header
  span=Math.max(1,bounds.height-space)
  centres=rows.map(el=>{const r=el.getBoundingClientRect();return r.top-bounds.top+r.height/2})
  refresh=false
 }
 function frame(){
  handle=0
  if(dead)return
  if(refresh)measure()
  const fraction=Math.min(1,Math.max(0,(scrollY-top)/span))
  const p=progressAt(centres,fraction)
  const index=Math.round(p)
  const low=Math.floor(p)
  const value=reduced.matches?map[index]:map[low]+(p-low)*(map[Math.min(low+1,map.length-1)]-map[low])
  const key=Math.round(value*200)/200
  if(prev!==key){
   // This SVG contains geometry only. It never takes HTML or text from the page.
   art.innerHTML=drawing(key)
   prev=key
  }
  root.style.setProperty('--vmk-progress',((1+p)/rows.length).toFixed(4))
  if(index!==active){
   active=index
   rows.forEach((r,i)=>r.classList.toggle('vmk-active',i===index))
   links.forEach((b,i)=>{
    b.classList.toggle('vmk-filled',i<=index)
    if(index===i)b.setAttribute('aria-current','step')
    else b.removeAttribute('aria-current')
   })
  }
 }
 const request=()=>{if(!dead&&!handle)handle=requestAnimationFrame(frame)}
 const resize=()=>{refresh=true;request()}
 const jump=e=>{
  const i=Number(e.currentTarget.dataset.paperGo)
  if(!rows[i])return
  measure()
  const fraction=(centres[i]-centres[0])/Math.max(1,centres.at(-1)-centres[0])
  window.scrollTo({top:top+span*fraction,behavior:reduced.matches?'instant':'smooth'})
 }
 links.forEach(b=>b.addEventListener('click',jump))
 window.addEventListener('scroll',request,{passive:true})
 window.addEventListener('resize',resize)
 window.addEventListener('pageshow',resize)
 reduced.addEventListener('change',resize)
 const observer=new ResizeObserver(resize)
 ;[panel,list,...rows,document.body].forEach(e=>observer.observe(e))
 document.fonts?.ready.then(resize)
 frame()
 return ()=>{
  dead=true
  cancelAnimationFrame(handle)
  observer.disconnect()
  links.forEach(b=>b.removeEventListener('click',jump))
  window.removeEventListener('scroll',request)
  window.removeEventListener('resize',resize)
  window.removeEventListener('pageshow',resize)
  reduced.removeEventListener('change',resize)
 }
}
