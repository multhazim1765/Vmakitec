import type { ReactElement } from 'react'
export type VillaPins = Record<'terrace'|'living'|'pool',{left:string,top:string}>
export default function VillaHero(props:{
 poster?:import("react").RefObject<HTMLImageElement|null>
 active?:boolean
 paused?:boolean
 replay?:number
 onReady?:(ready:boolean)=>void
 onHotspots?:(points:VillaPins)=>void
}): ReactElement
