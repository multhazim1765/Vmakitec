'use client'
import {createElement as h,useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import VillaHero from './VillaHero.mjs'
import {mountShowcase} from './showcase.mjs'

export default function HeroShowcase({mindTwinHref,inspectionHref}){
 const host=useRef(null), ref=useRef(null), poster=useRef(null)
 const [slot,setSlot]=useState(null),[index,setIndex]=useState(0),[paused,setPaused]=useState(false)
 useEffect(()=>{
  const instance=mountShowcase(host.current,{mindTwinHref,inspectionHref,onChange:setIndex,onPause:setPaused})
  ref.current=instance
  setSlot(instance.villa)
  return ()=>{ref.current=null;instance.destroy()}
 },[mindTwinHref,inspectionHref])
 return h('div',{className:'vm5-host'},
  // Keep a single, server-rendered image visible until the first WebGL frame.
  h('img',{ref:poster, className:'vm5-poster', hidden:index!==0,
    alt:'Architectural concept of a two-storey villa with a timber pergola and a pool',
    width:1400,height:1008,draggable:false,fetchPriority:'high',
    src:'/optimized/villa-1024.webp',
    srcSet:[480,768,1024,1400].map(w=>'/optimized/villa-'+w+'.webp '+w+'w').join(', '),
    sizes:'(min-width: 1600px) 820px, (min-width: 1024px) 51vw, 90vw'
  }),
  h('div',{ref:host}),
  slot&&index===0?createPortal(h(VillaHero,{paused,poster,
    onReady:v=>ref.current?.ready(v),
    onHotspots:p=>ref.current?.position(p)
  }),slot):null
 )
}
