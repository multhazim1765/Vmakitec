'use client'
import {createElement as h,useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import VillaHero from './VillaHero.mjs'
import {mountShowcase} from './showcase.mjs'

export default function HeroShowcase({mindTwinHref,inspectionHref}){
 const host=useRef(null), ref=useRef(null)
 const [slot,setSlot]=useState(null),[index,setIndex]=useState(0),[paused,setPaused]=useState(false)
 useEffect(()=>{
  const instance=mountShowcase(host.current,{mindTwinHref,inspectionHref,onChange:setIndex,onPause:setPaused})
  ref.current=instance
  setSlot(instance.villa)
  return ()=>{ref.current=null;instance.destroy()}
 },[mindTwinHref,inspectionHref])
 return h('div',{className:'vm5-host'},
  h('div',{ref:host}),
  slot&&index===0?createPortal(h(VillaHero,{paused,
    onReady:v=>ref.current?.ready(v),
    onHotspots:p=>ref.current?.position(p)
  }),slot):null
 )
}
