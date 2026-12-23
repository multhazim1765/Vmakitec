import {catalog,tiers} from './catalog.mjs'

// Public studio contact details. Reconcile with the current site before publishing.
export const contact={whatsapp:'919600244885',email:'vmakitec@gmail.com'}
const inr=new Intl.NumberFormat('en-IN',{maximumFractionDigits:0})
export const money=v=>'₹'+inr.format(v)
const escape=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const two=i=>String(i+1).padStart(2,'0')
const period=s=>s.monthly?'per month':'one-time'
const arrow='<span aria-hidden="true">↗</span>'
const tune='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3 6h4m5 0h9M3 18h9m5 0h4"/><circle cx="9.5" cy="6" r="2.5"/><circle cx="14.5" cy="18" r="2.5"/></svg>'
const check='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" fill="currentColor"/><path d="m5.6 10 3 3 5.8-6" fill="none" stroke="var(--vp-card)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>'
export function calculate(service,tier,quantity,selected=[]){
 if(tier===-1)return null
 const value=Number(quantity)
 if(!service?.plans[tier]||!Number.isSafeInteger(value)||value<0||value>service.unit[2])throw new RangeError('Invalid plan or quantity')
 const extras=[...new Set(selected)].map(i=>{
  if(!Number.isInteger(i)||!service.extras[i])throw new RangeError('Invalid extra')
  return service.extras[i]
 })
 const extraTotal=extras.reduce((sum,v)=>sum+v[1],0)
 const base=service.plans[tier][0]
 return {base,extras,extraTotal,units:value*service.unit[1],total:base+value*service.unit[1]+extraTotal,monthly:!!service.monthly}
}
export function brief(service,tier,qty,selected,requirements,budget,deadline){
 const bill=calculate(service,tier,qty,selected)
 return ['Hello VMAKITEC, I would like a proposal for '+service.title+'.',
 bill?'Plan — '+tiers[tier]+' · '+service.plans[tier][1]+' · from '+money(bill.base):'Custom scope — please quote after reviewing my requirements.',
 bill&&qty>0?service.unit[0]+' × '+qty+' — '+money(bill.units):'',
 ...(bill?bill.extras.map(([title,rate])=>title+' — '+money(rate)):[]),
 bill?'Indicative estimate — from '+money(bill.total)+' '+period(service)+', before applicable taxes and third-party charges.':'',
 budget.trim()?'Budget — '+budget.trim():'',
 deadline.trim()?'Preferred timing — '+deadline.trim():'',
 requirements.trim()?'Project details — '+requirements.trim():'',
 'Please confirm the scope, final price, timeline and ongoing costs.'].filter(Boolean).join('\n')
}
export function cards(s){
 return s.plans.map(([price,scope,...items],i)=>`<article class="vp-card ${i===1?'vp-pick':''}" style="--order:${i}">
 <div class="vp-cardtop"><small>${two(i)}</small>${i===1?'<span class="vp-badge"><span aria-hidden="true">✳</span> Recommended</span>':''}</div>
 <h3>${escape(tiers[i])}</h3><div class="vp-from">Starting at</div>
 <div class="vp-price">${money(price)}</div><span class="vp-unit">${period(s)}</span>
 <ul>${[scope,...items].map(item=>'<li>'+check+'<span>'+escape(item)+'</span></li>').join('')}</ul>
 <button type="button" data-plan="${i}" class="vp-btn">Customize ${escape(tiers[i])} ${arrow}</button></article>`).join('')
}
const options=(id,list=catalog)=>list.map(s=>`<option value="${escape(s.id)}" ${s.id===id?'selected':''}>${escape(s.title)}</option>`).join('')
export function template(items){
 const list=Array.isArray(items)&&items.length?items:catalog
 const s=list[0]
 return `<div class="vp-wrap">
 <div class="vp-tools"><div class="vp-kicker"><i></i> Services &amp; pricing</div><label class="vp-menu">All services <span>${list.length}</span> ↓<select data-menu aria-label="Select a service">${options(s.id,list)}</select></label></div>
 <nav class="vp-tabs" aria-label="Service categories">${list.map((c,i)=>`<button type="button" data-cat="${escape(c.id)}" aria-pressed="${i===0}">${escape(c.label)}</button>`).join('')}</nav>
 <div class="vp-title"><h2 data-heading>${escape(s.title)}</h2><button class="vp-topcustom" type="button" data-plan="-1">${tune} Custom quote</button></div>
 <p class="vp-sub" data-desc>${escape(s.intro)}</p>
 <div class="vp-grid" data-cards>${cards(s)}</div>
 <div class="vp-custom"><div><h3>Need a different scope?</h3><p>Combine services or tell us what you want to build.</p></div><button type="button" data-plan="-1">Build a custom brief ${arrow}</button></div>
 <div class="vp-foot"><p data-note>${escape(s.note)}</p><p>All rates in INR. Applicable taxes and third-party fees are extra. We confirm the scope and final price in writing before work starts.</p></div>
 <div class="vp-nextbar" data-nextbar></div>
 </div>
 <dialog aria-label="Customize your project" class="vp-dialog">
 <div class="vp-panel">
 <div class="vp-dtop"><small><span data-quick>VMAKITEC / PROJECT BRIEF</span></small><button type="button" aria-label="Close" data-close>×</button></div>
 <h3 data-dtitle>Customize your plan</h3>
 <label class="vp-field">Service<select data-service>${options(s.id,list)}</select></label>
 <label class="vp-field">Package<select data-tier></select></label>
 <div data-options></div>
 <div class="vp-pair">
 <label class="vp-field">Budget in INR (optional)<input data-budget placeholder="Your budget" maxlength="48"></label>
 <label class="vp-field">Timing (optional)<input data-time placeholder="e.g. Within 8 weeks" maxlength="55"></label>
 </div>
 <label class="vp-field"><span data-req>Project requirements</span><textarea data-notes rows="3" placeholder="Describe your goals, changes or integrations." maxlength="550"></textarea></label>
 <p class="vp-dnote" data-dnote></p>
 <div class="vp-total" aria-live="polite"><div data-breakdown></div><strong data-sum></strong></div>
 <p class="vp-dnote">Estimate only. No payment is taken. We’ll confirm availability and final price separately before work starts.</p>
 <section class="vp-bookbox" aria-label="Direct booking request">
  <h4 data-bookheading>Request booking</h4>
  <p class="vp-dnote">Submit directly to our studio queue and receive a reference number.</p>
  <div class="vp-pair">
   <label class="vp-field">Full name *<input data-bname placeholder="Your full name" maxlength="120" autocomplete="name"></label>
   <label class="vp-field">Email address *<input data-bemail type="email" placeholder="you@company.com" maxlength="191" autocomplete="email"></label>
  </div>
  <div class="vp-pair">
   <label class="vp-field">Phone number *<input data-bphone type="tel" placeholder="+91 XXXXXXXXXX" maxlength="30" autocomplete="tel"></label>
   <label class="vp-field">Company (optional)<input data-bcompany placeholder="Optional" maxlength="150" autocomplete="organization"></label>
  </div>
  <label class="vp-field">Preferred call date &amp; time — Asia/Kolkata (optional)<input data-bcall type="datetime-local"></label>
  <div class="vp-hp" aria-hidden="true"><label>Website<input data-bhp tabIndex="-1" autocomplete="off"></label></div>
  <button type="button" class="vp-bookbtn" data-submit-booking>Request booking ${arrow}</button>
  <div class="vp-bookconfirm" data-bookconfirm hidden role="status"></div>
 </section>
 <details><summary>Review enquiry text (for WhatsApp / email)</summary><pre data-brief></pre></details>
 <p role="status" data-status></p>
 <div class="vp-out"><button type="button" data-send="whatsapp">WhatsApp ↗</button><button type="button" data-send="email">Email ↗</button><button type="button" data-send="copy">Copy brief</button></div>
 <p class="vp-dnote">Review your draft before sending it. No payment is taken here.</p>
 </div></dialog>`
}
export function mount(root,{contacts=contact,items}={}){
 const list=Array.isArray(items)&&items.length?items:catalog
 const $=key=>root.querySelector('[data-'+key+']')
 const pop=root.querySelector('dialog'),wrap=$('cards')
 const ac=new AbortController()
 const listen=(target,event,fn)=>target.addEventListener(event,fn,{signal:ac.signal})
 let service=list[0],draftService=service,tier=0,opener=null
 function renderNextBar(s){
  const bar=$('nextbar')
  if(!bar)return
  const idx=list.indexOf(s)
  const prevIdx=(idx-1+list.length)%list.length
  const nextIdx=(idx+1)%list.length
  const prev=list[prevIdx]
  const next=list[nextIdx]
  const num=i=>String(i+1).padStart(2,'0')+' / '+String(list.length).padStart(2,'0')
  bar.innerHTML=`<button type="button" class="vp-prevbtn" data-jump="${escape(prev.id)}" aria-label="Previous service: ${escape(prev.title)}">
   <span class="vp-previcon" aria-hidden="true">←</span>
   <span><small>Previous · ${num(prevIdx)}</small><b>${escape(prev.label)}</b></span>
  </button>
  <button type="button" class="vp-nextbtn" data-jump="${escape(next.id)}" aria-label="Next service: ${escape(next.title)}">
   <span class="vp-nextmeta"><small>Next service · ${num(nextIdx)}</small><b>${escape(next.title)}</b><em>Starting at ${money(next.plans[0][0])} ${period(next)}</em></span>
   <span class="vp-nexticon" aria-hidden="true">→</span>
  </button>`
 }
 function show(id,scrollTop=false){
  const s=list.find(c=>c.id===id)
  if(!s)return
  service=s
  $('menu').value=id
  root.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cat===id)))
  const tabs=root.querySelector('.vp-tabs')
  const active=tabs.querySelector('[aria-pressed="true"]')
  if(active&&tabs.scrollWidth>tabs.clientWidth){
   const tab=active.getBoundingClientRect(),area=tabs.getBoundingClientRect()
   if(tab.left<area.left||tab.right>area.right)tabs.scrollLeft+=tab.left-area.left-12
  }
  $('heading').textContent=s.title
  $('desc').textContent=s.intro
  $('note').textContent=s.note
  wrap.innerHTML=cards(s)
  renderNextBar(s)
  if(scrollTop){
   const header=document.querySelector('header')
   const offset=header?header.getBoundingClientRect().height:66
   const top=root.getBoundingClientRect().top+window.scrollY-offset
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
   window.scrollTo({top:Math.max(0,top),behavior:reduced?'instant':'smooth'})
  }
 }
 renderNextBar(service)
 function fields(){
  const d=draftService
  $('service').value=d.id
  $('tier').innerHTML=d.plans.map((v,i)=>'<option value="'+i+'">'+escape(tiers[i])+' · '+money(v[0])+' '+period(d)+'</option>').join('')+'<option value="-1">Custom · quote on request</option>'
  $('tier').value=String(tier)
  $('dtitle').textContent=tier===-1?'Build a custom brief':'Customize '+tiers[tier]
  if($('bookheading'))$('bookheading').textContent=tier===-1?'Request custom quote':'Request booking'
  const submitBtn=root.querySelector('[data-submit-booking]')
  if(submitBtn&&!submitBtn.disabled)submitBtn.innerHTML=(tier===-1?'Request custom quote ':'Request booking ')+arrow
  $('req').textContent=tier<0?'What do you need? (required)':'Anything else? (optional)'
  $('notes').required=tier<0
  $('notes').setCustomValidity('')
  $('dnote').textContent=d.note
  $('options').innerHTML=tier===-1?`<fieldset><legend>Other services to include</legend><div class="vp-pills">${catalog.filter(c=>c!==d).map(c=>`<label><input type="checkbox" data-also value="${escape(c.id)}">${escape(c.label)}</label>`).join('')}</div></fieldset>`:
  `<p class="vp-included">Included · ${escape(d.plans[tier][1])}</p><fieldset><legend>Optional extras ${d.monthly?'· monthly':''}</legend>
  <div class="vp-qty"><label>${escape(d.unit[0])}<small>${money(d.unit[1])} each · max ${d.unit[2]}</small><input aria-label="${escape(d.unit[0])} quantity" data-qty type="number" inputmode="numeric" step="1" min="0" max="${d.unit[2]}" required value="0"></label></div>
  ${d.extras.map(([name,rate],i)=>`<label class="vp-check"><input type="checkbox" data-extra value="${i}"><span>${escape(name)}</span><b>+ ${money(rate)}</b></label>`).join('')}</fieldset>`
  update()
 }
 function update(){
  $('status').textContent=''
  $('notes').setCustomValidity('')
  const d=draftService,q=$('qty')
  const qty=q?Number(q.value):0
  const selected=[...pop.querySelectorAll('[data-extra]:checked')].map(b=>Number(b.value))
  const alsoIds=[...pop.querySelectorAll('[data-also]:checked')].map(b=>b.value)
  const alsoLabels=alsoIds.map(id=>catalog.find(c=>c.id===id)?.label).filter(Boolean)
  if(q&&!q.checkValidity()){
   $('breakdown').textContent='Choose a whole number from 0 to '+d.unit[2]+'.'
   $('sum').textContent='Check quantity'
   $('quick').textContent='Check quantity'
   $('brief').textContent=''
   return ''
  }
  const bill=calculate(d,tier,qty,selected)
  $('breakdown').textContent=bill?'Base '+money(bill.base)+' + extras '+money(bill.units+bill.extraTotal):'Custom scope · no fixed price'
  $('sum').textContent=bill?'From '+money(bill.total)+' '+period(d):'Quote after review'
  $('quick').textContent=bill?'From '+money(bill.total)+' · '+period(d):'Custom quote request'
  const notes=[alsoLabels.length?'Also include '+alsoLabels.join(', '):'',$('notes').value].filter(Boolean).join('\n')
  const msg=brief(d,tier,qty,selected,notes,$('budget').value,$('time').value)
  $('brief').textContent=msg
  return msg
 }
 function open(btn){
  draftService=service
  tier=Number(btn.dataset.plan)
  opener=btn
  for(const k of ['budget','time','notes'])$(k).value=''
  const confirmEl=$('bookconfirm')
  if(confirmEl){confirmEl.hidden=true;confirmEl.innerHTML=''}
  pop.querySelector('details').open=false
  fields()
  pop.showModal()
  pop.scrollTop=0
  $('close').focus({preventScroll:true})
 }
 async function submitBooking(){
  const btn=root.querySelector('[data-submit-booking]')
  const confirmEl=$('bookconfirm')
  if(!btn||btn.disabled)return
  const statusEl=$('status')
  statusEl.textContent=''
  confirmEl.hidden=true
  confirmEl.innerHTML=''

  const q=$('qty')
  if(q&&!q.checkValidity()){q.reportValidity();return}
  const name=$('bname')?.value.trim()||''
  const email=$('bemail')?.value.trim()||''
  const phone=$('bphone')?.value.trim()||''
  const companyName=$('bcompany')?.value.trim()||''
  const preferredConsultationAt=$('bcall')?.value||''
  const description=$('notes')?.value.trim()||''
  const website=$('bhp')?.value||''

  if(name.length<2){statusEl.textContent='Please enter your full name.';$('bname')?.focus();return}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){statusEl.textContent='Please enter a valid email address.';$('bemail')?.focus();return}
  if(phone.length<7){statusEl.textContent='Please enter a valid phone number.';$('bphone')?.focus();return}
  if(description.length<10){statusEl.textContent='Please share a brief description of your project (at least 10 characters).';$('notes')?.focus();return}

  const qty=q?Number(q.value):0
  const extraIndices=[...pop.querySelectorAll('[data-extra]:checked')].map(b=>Number(b.value))
  const alsoIncludeIds=[...pop.querySelectorAll('[data-also]:checked')].map(b=>b.value)
  const bill=calculate(draftService,tier,qty,extraIndices)

  btn.disabled=true
  const originalHtml=btn.innerHTML
  btn.textContent='Submitting...'

  try{
   const res=await fetch('/api/bookings',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({
     serviceId:draftService.id,
     tierIndex:tier,
     quantity:qty,
     extraIndices,
     alsoIncludeIds,
     expectedTotal:bill?bill.total:null,
     name,
     email,
     phone,
     companyName,
     budget:$('budget')?.value.trim()||'',
     deadline:$('time')?.value.trim()||'',
     preferredConsultationAt,
     description,
     website,
    }),
   })
   const data=await res.json().catch(()=>null)
   if(!data||typeof data!=='object'||Array.isArray(data)||(res.ok&&data.ok!==true)){
    statusEl.textContent=`We couldn't confirm your booking request (HTTP ${res.status}). Please contact us before resubmitting.`
    return
   }
   if(!res.ok){
    statusEl.textContent=res.status<500&&typeof data.error==='string'?data.error:"We couldn't submit your request right now. Please try again shortly or use WhatsApp or Email below."
    return
   }
   const ref=data.reference||''
   const mailUnconfirmed=data.mailStatus?.customer!=='smtp_accepted'
   confirmEl.hidden=false
   confirmEl.innerHTML=`<strong>Booking request received</strong>
    <p>${escape(data.message||'Pending review. Estimate only — no payment is taken.')}</p>
    ${ref?`<div class="vp-refrow"><span>Reference: <code>${escape(ref)}</code></span><button type="button" data-copy-ref="${escape(ref)}">Copy reference</button></div>`:''}
    ${mailUnconfirmed?'<small>Please keep your reference. We couldn’t confirm that a receipt was sent.</small>':''}`
   for(const k of ['notes','bcall','budget','time'])if($(k))$(k).value=''
   confirmEl.scrollIntoView({behavior:'smooth',block:'nearest'})
  }catch{
   statusEl.textContent='We lost the connection before confirming your booking. Please contact us before resubmitting.'
  }finally{
   btn.disabled=false
   btn.innerHTML=originalHtml
  }
 }
 async function send(method){
  const body=update()
  if(!body){$('qty')?.reportValidity();return}
  if(tier===-1&&!$('notes').value.trim()){
   $('notes').setCustomValidity('Describe your project so we can prepare a quote.')
   $('notes').reportValidity()
   return
  }
  if(method==='copy'){
   try{await navigator.clipboard.writeText(body);$('status').textContent='Project brief copied.'}
   catch{pop.querySelector('details').open=true;const range=document.createRange();range.selectNodeContents($('brief'));const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);$('status').textContent='Brief selected. Use your device’s Copy command.'}
   return
  }
  if(method==='whatsapp'&&/^\d{8,15}$/.test(contacts.whatsapp)){
   window.open('https://wa.me/'+contacts.whatsapp+'?text='+encodeURIComponent(body),'_blank','noopener,noreferrer')
  }else if(method==='email'&&/^[\w.+-]+@[\w.-]+$/.test(contacts.email)){
   window.location.href='mailto:'+contacts.email+'?subject='+encodeURIComponent('Project enquiry — '+draftService.title)+'&body='+encodeURIComponent(body)
  }else $('status').textContent='Please copy the brief and use our contact page.'
 }
 listen(root,'click',e=>{
  const b=e.target.closest('button')
  if(!b||!root.contains(b))return
  if('cat' in b.dataset)show(b.dataset.cat)
  else if('jump' in b.dataset)show(b.dataset.jump,true)
  else if('plan' in b.dataset)open(b)
  else if('close' in b.dataset)pop.close()
  else if('submitBooking' in b.dataset)submitBooking()
  else if(b.dataset.copyRef){navigator.clipboard?.writeText(b.dataset.copyRef).then(()=>{b.textContent='Copied'}).catch(()=>{})}
  else if(b.dataset.send)send(b.dataset.send)
 })
 listen($('menu'),'change',e=>show(e.target.value))
 listen($('service'),'change',e=>{draftService=list.find(c=>c.id===e.target.value)||service;fields()})
 listen($('tier'),'change',e=>{tier=Number(e.target.value);fields()})
 listen(pop,'input',e=>{if(e.target.tagName!=='SELECT')update()})
 listen(pop,'close',()=>{if(opener?.isConnected)opener.focus({preventScroll:true})})
 listen(pop,'click',e=>{if(e.target===pop){const r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pop.close()}})
 return ()=>{ac.abort();if(pop.open)pop.close()}
}
