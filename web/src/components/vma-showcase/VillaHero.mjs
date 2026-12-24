'use client';
import {createElement, useEffect, useRef} from 'react';

// Use inside the existing slide. This component is the visual only.
// Place the live-site link, hotspots and slider controls in the parent.
export default function VillaHero({ poster, active=true, paused=false, replay=0, onReady, onHotspots }) {
  const element=useRef(null), callbacks=useRef({}), controller=useRef(null)
  callbacks.current={ onReady, onHotspots }
  useEffect(()=>{controller.current?.pause(paused)},[paused])
  useEffect(()=>{controller.current?.replay()},[replay])
  const pausedRef=useRef(paused)
  pausedRef.current=paused
  useEffect(()=>{
    const el=element.current
    if (!el || !active) return
    const still=poster?.current || el.querySelector('img')
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
    let stopped=false, destroy=()=>{}
    const emit = (v)=>callbacks.current.onReady?.(v)
    function fallback() {still.style.visibility='visible';emit(true)}
    function load(){
      destroy()
      still.style.visibility='visible';emit(false)
      if (reduced.matches || navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType || '')) {fallback();return}
      let dead=false, renderer, raf=0, model, observer, sizing, mixer, visible=false
      let x=0, target=0, elapsed=0, last=0, playing=true, pausedNow=pausedRef.current
      let frame, clip
      function queue(){if(!dead && visible && !document.hidden && !raf) raf=requestAnimationFrame(frame)}
      function move(e){if(e.pointerType==='touch'||pausedNow)return
        const r=el.getBoundingClientRect()
        target=Math.min(1,Math.max(-1,2*(e.clientX-r.left)/r.width-1))*.12;queue()
      }
      function reset(){target=0;queue()}
      function wake(){last=0;queue()}
      function dispose(m){m?.traverse(o=>{if(o.isMesh){o.geometry.dispose()
          for(const material of [].concat(o.material)) material.dispose()
      }})}
      function clean(){
        if(dead)return
        dead=true;cancelAnimationFrame(raf)
        sizing?.disconnect();observer?.disconnect()
        document.removeEventListener('visibilitychange',wake)
        el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',reset)
        mixer?.stopAllAction();if(mixer && model)mixer.uncacheRoot(model)
        dispose(model);renderer?.dispose();renderer?.domElement.remove()
        still.style.visibility='visible';controller.current=null
      }
      async function mount(){
        const [THREE,{GLTFLoader}]=await Promise.all([import('three'),import('three/addons/loaders/GLTFLoader.js')])
        if(dead)return
        const result=await new GLTFLoader().loadAsync('/vma-showcase/villa.glb')
        if(dead){dispose(result.scene);return}
        model=result.scene
        clip=result.animations.find(c=>c.name==='Build')
        if(!clip)throw Error('Build clip missing')
        const scene=new THREE.Scene()
        const camera=new THREE.OrthographicCamera(-10,10,7,-7,.1,90)
        scene.add(model)
        const sun=new THREE.DirectionalLight(0xffedcf,2.55)
        sun.position.set(-8,14,10);scene.add(sun)
        scene.add(new THREE.HemisphereLight(0xfffbf1,0xc3c7cb,1.85))
        const side=new THREE.DirectionalLight(0xe1edff,.7)
        side.position.set(8,5,-2);scene.add(side)
        renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
        renderer.setClearColor(0x000000,0)
        renderer.setPixelRatio(Math.min(matchMedia('(max-width: 768px)').matches?1.25:1.75,window.devicePixelRatio||1))
        renderer.outputColorSpace=THREE.SRGBColorSpace
        const canvas=renderer.domElement
        canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;filter:drop-shadow(0 10px 9px rgba(40,36,22,.10));'
        canvas.setAttribute('aria-hidden','true')
        canvas.addEventListener('webglcontextlost',()=>{if(!dead){clean();fallback()}},{once:true})
        el.appendChild(canvas)
        mixer=new THREE.AnimationMixer(model)
        const action=mixer.clipAction(clip)
        action.setLoop(THREE.LoopOnce,1);action.clampWhenFinished=true;action.play()
        // Absolute coordinates in glTF space. Names are safe keys for overlay buttons.
        const pins={terrace:new THREE.Vector3(2.7,4.5,1.35),living:new THREE.Vector3(-.2,1.6,1.46),pool:new THREE.Vector3(2,.12,3.78)}
        function resize(){
          const w=el.clientWidth,h=el.clientHeight
          if(!w||!h)return
          const halfW=Math.max(9.35,6.68*w/h)
          camera.left=-halfW;camera.right=halfW;camera.top=halfW*h/w;camera.bottom=-camera.top
          camera.updateProjectionMatrix();renderer.setSize(w,h,false);queue()
        }
        let ready=false
        frame=(time)=>{
          raf=0
          if(dead||!visible||document.hidden)return
          const dt=last?Math.min(.055,(time-last)/1000):0
          last=time
          if(!pausedNow){
            elapsed=Math.min(clip.duration,elapsed+dt)
            x+=(target-x)*(1-Math.exp(-7*dt))
          }
          if(playing){
            mixer.setTime(elapsed)
            if(elapsed>=clip.duration)playing=false
          }
          const p=elapsed/clip.duration
          const a=.155+.31*(p*p*(3-2*p))+x
          camera.position.set(29*Math.sin(a),14.4,29*Math.cos(a));camera.lookAt(0,2.92,0)
          renderer.render(scene,camera)
          still.style.visibility='hidden'
          if(!playing){
            if(!ready){ready=true;emit(true)}
            if(callbacks.current.onHotspots){
              const coords={}
              for(const [key,point] of Object.entries(pins)){
                const v=point.clone().project(camera)
                coords[key]={left:(v.x+1)*50+'%',top:(1-v.y)*50+'%'}
              }
              callbacks.current.onHotspots(coords)
            }
          }
          if(!pausedNow&&(playing||Math.abs(x-target)>.0002))queue()
        }
        pausedNow=pausedRef.current
        if(pausedNow)elapsed=clip.duration
        controller.current={
          pause(v){pausedNow=v;wake()},
          replay(){if(!pausedNow){playing=true;ready=false;emit(false);elapsed=0;action.reset().play();wake()}}
        }
        el.addEventListener('pointermove',move);el.addEventListener('pointerleave',reset)
        document.addEventListener('visibilitychange',wake)
        sizing=new ResizeObserver(resize);sizing.observe(el);resize()
        observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()})
        observer.observe(el)
      }
      // Defer the engine and model until the poster is decoded and on screen.
      let idle, started=false, inView=false
      const begin=async()=>{
        if(dead || started || !inView || document.hidden)return
        started=true
        try {
          await still.decode().catch(()=>{})
          if(dead)return
          if(!inView || document.hidden){started=false;return}
          gate.disconnect()
          document.removeEventListener('visibilitychange',schedule)
          await mount()
        } catch(err) {
          if(!dead&&!stopped){clean();fallback();console.warn('Villa preview unavailable',err)}
        }
      }
      const schedule=()=>{
        if(started || dead || idle!=null || !inView || document.hidden)return
        const run=()=>{idle=null;void begin()}
        idle=window.requestIdleCallback ? window.requestIdleCallback(run,{timeout:1200}) : setTimeout(run,120)
      }
      const gate=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;schedule()})
      gate.observe(el)
      document.addEventListener('visibilitychange',schedule)
      destroy=()=>{
        gate.disconnect()
        document.removeEventListener('visibilitychange',schedule)
        if(idle!=null){
          if(window.cancelIdleCallback)window.cancelIdleCallback(idle)
          else clearTimeout(idle)
        }
        clean()
      }
    }
    reduced.addEventListener('change',load);load()
    return ()=>{stopped=true;reduced.removeEventListener('change',load);destroy()}
  },[active,poster])
  return createElement('div',{ref:element,role:poster?'presentation':'img','aria-label':poster?undefined:'Architectural concept of a two-storey villa with a timber pergola and a pool',style:{width:'100%',aspectRatio:'1.39',position:'relative',background:'transparent',isolation:'isolate',touchAction:'pan-y'}},
    poster?null:createElement('img',{alt:'',src:'/optimized/villa-1024.webp',width:1400,height:1008,draggable:false,style:{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'contain',filter:'drop-shadow(0 12px 10px rgb(33 41 19 / 10%))'}}))
}
