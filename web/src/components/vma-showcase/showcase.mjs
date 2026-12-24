import {artwork} from './art.mjs'
import {captures} from './captures.mjs'

export function mountShowcase(host, opts={}) {
 const preview=!!opts.preview
 const base=preview?'public/vma-showcase/':'/vma-showcase/'
 const entries=[
  ['VMAKITEC Archviz','A two-storey villa takes shape, from foundation to roof.','https://archviz.vmakitec.tech/',[
   ['terrace',65,36,'Timber pergola','The projecting slats shade the upper terrace.'],
   ['living',44,61,'Living room','Full-height glazing opens the ground floor to the garden.'],
   ['pool',53,78,'Pool deck','A narrow pool runs along the front of the villa.']]],
  ['YAS Kitchen','Explore kitchen repairs and request a doorstep service.','https://yaskitchen.com/',[
   ['services',57,34,'Kitchen services','Visitors can compare chimney, gas stove and hob services.'],
   ['booking',88,68,'Mobile enquiries','A compact booking layout keeps the service details together.']],'yas'],
  ['MindTwin','In development · A watch and phone display sample heart-rate data.',opts.mindTwinHref,[
   ['watch',18,48,'Watch view','The moving trace is illustrative. No live health data is used.'],
   ['sync',85,57,'Phone view','This concept shows how recent readings could appear after syncing.']]],
  ['Insta360 Site Inspection','In development · A concept for reviewing 360° site footage.',opts.inspectionHref,[
   ['camera',15,37,'360° capture','A panoramic camera records the site for frame-by-frame review.'],
   ['review',79,36,'Inspection view','The scan illustrates person detection using a simulated scene.']]],
  ['Multo','Explore my portfolio and digital services across devices.','https://multo.dev/',[
   ['portfolio',55,34,'Portfolio','Explore Ahamed Multhazim’s projects in AI and web development.'],
   ['mobile',88,67,'Digital services','A mobile layout for browsing available services.']],'multo'],
  ['Rural Offline Telemedicine','In development · From appointment request to pharmacy update, even when mobile data is unreliable.','/portfolio/rural-telemedicine',[
   ['phone',22,50,'SMS booking','A basic phone can text a doctor code without mobile data.'],
   ['token',52,44,'Clinic Token #07','App and SMS requests merge into one clinic queue.'],
   ['pharmacy',82,58,'Pharmacy response','Staff report Available or Not available for the prescription.']]]
 ]
 const link=(v)=>{if(typeof v!=='string'||!/^\/(?![\/\\])|^#[A-Za-z]|^https:\/\//.test(v))throw Error('Supply the correct project path for each slide.');return v}
 entries.forEach(p=>link(p[2]))
 host.innerHTML=`<section class="vm5" aria-label="Featured projects" aria-roledescription="carousel">
 <div class="vm5-stage">
 <a class="vm5-open" draggable="false"><div class="vm5-villa"></div><div class="vm5-art"></div></a>
 <div class="vm5-pins"></div>
 <div class="vm5-tip" role="status" hidden></div>
 </div>
 <div class="vm5-desc"></div>
 <div class="vm5-bar"><span class="vm5-count"></span><a class="vm5-name"></a>
 <div class="vm5-controls"><button type="button" class="vm5-toggle"></button>
 <button type="button" class="vm5-prev" aria-label="Previous project">←</button>
 <button type="button" class="vm5-next" aria-label="Next project">→</button></div></div>
 <div class="vm5-track"><i></i></div><span aria-live="polite" class="vm5-announce"></span></section>`
 const $=s=>host.querySelector('.vm5'+(s?'-'+s:''))
 const root=$(''),stage=$('stage'),villa=$('villa'),open=$('open'),art=$('art'),pins=$('pins'),tip=$('tip'),name=$('name'),toggle=$('toggle'),fill=$('track').firstElementChild
 const ac=new AbortController(), listen=(el,ev,fn,extra={})=>el.addEventListener(ev,fn,{...extra,signal:ac.signal})
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let index=0,paused=reduced.matches,visible=true,hover=false,keyboard=false,activePin=null,frame=0,last=0,elapsed=0,disposed=false
 let modal=false,touch=null,skip=0,video,observer,buttons={}
 const duration=7000
 if(preview){
  villa.innerHTML='<video muted playsinline preload="auto" poster="public/vma-showcase/villa.png" src="preview-villa.mp4" aria-hidden="true"></video><img alt="" hidden src="public/vma-showcase/villa.png">'
  video=villa.querySelector('video');video.muted=true
  listen(video,'timeupdate',()=>{if(index===0&&video.currentTime>4.45)pins.hidden=false})
  listen(video,'error',()=>{video.hidden=true;villa.querySelector('img').hidden=false;if(!index)pins.hidden=false})
 }
 function stop(){cancelAnimationFrame(frame);frame=0;last=0}
 function tick(now){
  if(disposed)return
  frame=0
  if(last)elapsed+=Math.min(100,now-last)
  last=now;fill.style.transform='scaleX('+Math.min(1,elapsed/duration)+')'
  if(elapsed>=duration){show(index+1);return}
  frame=requestAnimationFrame(tick)
 }
 function sync(){
  if(disposed)return
  stop()
  const frozen=paused||modal||document.hidden||!visible
  root.classList.toggle('vm5-paused',frozen)
  opts.onPause?.(frozen)
  toggle.textContent=paused?'▷':'Ⅱ'
  toggle.setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow')
  if(video){
   if(!frozen&&!index&&!video.hidden&&!video.ended)video.play().catch(()=>{if(!index&&video.paused)pins.hidden=false})
   else video.pause()
  }
  if(!frozen&&!hover&&!keyboard&&!activePin)frame=requestAnimationFrame(tick)
 }
 function close(){
  activePin?.setAttribute('aria-expanded','false')
  activePin=null;tip.hidden=true
 }
 function show(next,manual=false){
  close()
  index=(next+entries.length)%entries.length
  const [title,desc,url,spots,site]=entries[index], outside=url.startsWith('https://')
  for(const a of [open,name]){
   a.href=url;a.target=outside?'_blank':'_self';a.rel=outside?'noopener noreferrer':''
   a.setAttribute('aria-label',(outside?'Visit ':'View ')+title+(outside?' in a new tab':''))
  }
  $('count').textContent='0'+(index+1)+' / '+String(entries.length).padStart(2,'0')
  name.textContent=title+(outside?' ↗':' →')
  $('desc').textContent=desc
  if(manual)$('announce').textContent=(index+1)+' of '+entries.length+', '+title
  villa.hidden=index!==0;art.hidden=!index
  const images=site&&captures[site]?[base+site+'-desktop.png',base+site+'-mobile.png']:null
  art.classList.toggle('vm5-still',paused)
  art.innerHTML=artwork(index,base,images)
  buttons={};pins.replaceChildren()
  for(const [key,x,y,label,detail] of spots){
   const b=document.createElement('button')
   b.type='button';b.className='vm5-pin';b.textContent='+'
   b.style.left=x+'%';b.style.top=y+'%'
   b.setAttribute('aria-label',label);b.setAttribute('aria-expanded','false')
   b.onclick=()=>{
    const same=b===activePin;close()
    if(!same){activePin=b;b.setAttribute('aria-expanded','true');tip.textContent=label+' · '+detail;tip.hidden=false}
    sync()
   }
   buttons[key]=b;pins.appendChild(b)
  }
  pins.hidden=!index&&!reduced.matches&&!navigator.connection?.saveData
  if(video&&!index){
   video.hidden=paused||reduced.matches||!!video.error
   villa.querySelector('img').hidden=!video.hidden
   if(video.hidden)pins.hidden=false
   else video.currentTime=0
  }
  elapsed=0;fill.style.transform='scaleX(0)'
  opts.onChange?.(index)
  sync()
 }
 listen($('next'),'click',()=>show(index+1,true))
 listen($('prev'),'click',()=>show(index-1,true))
 listen(toggle,'click',()=>{paused=!paused;if(!paused)art.classList.remove("vm5-still");keyboard=false;hover=false;close();if(!paused&&video&&index===0&&video.hidden&&!reduced.matches&&!video.error)show(0);else sync()})
 listen(stage,'pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;sync()}})
 listen(stage,'pointerleave',()=>{hover=false;sync()})
 listen(root,'focusin',e=>{keyboard=e.target.matches(':focus-visible');sync()})
 listen(root,'focusout',e=>{if(!root.contains(e.relatedTarget)){keyboard=false;close();sync()}})
 listen(root,'keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return
  if(e.key==='Escape'){close();sync()}
  if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();if(pins.contains(e.target))open.focus();show(index+(e.key==='ArrowRight'?1:-1),true)}
 })
 listen(stage,'touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true})
 listen(stage,'touchcancel',()=>{touch=null})
 listen(stage,'touchend',e=>{
  if(!touch)return
  const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
  touch=null
  if(Math.abs(dx)>45&&Math.abs(dx)>1.4*Math.abs(dy)){skip=performance.now()+400;show(index+(dx<0?1:-1),true)}
 },{passive:true})
 listen(stage,'click',e=>{if(performance.now()<skip){e.stopPropagation();e.preventDefault()}}, {capture:true})
 listen(document,'visibilitychange',sync)
 listen(reduced,'change',()=>{paused=reduced.matches;show(index)})
 if('IntersectionObserver' in window){observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()});observer.observe(root)}
 show(0)
 return {
  villa,
  hold(value){modal=value;sync()},
  ready(v){if(!index)pins.hidden=!v},
  position(points){if(!index)for(const [key,p] of Object.entries(points))if(buttons[key])Object.assign(buttons[key].style,p)},
  destroy(){disposed=true;stop();video?.pause();observer?.disconnect();ac.abort();host.replaceChildren()}
 }
}
