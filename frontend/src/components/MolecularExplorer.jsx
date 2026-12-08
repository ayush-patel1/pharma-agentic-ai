import { useEffect, useRef, useState } from 'react'
import UiIcon from './UiIcon'

const palette = ['#74e4bb','#91c6ff','#d2a8ff','#f9d897']
const models = {
  dna: { title: 'DNA helix', desc: 'A double-stranded structure inspired by genomic research.' },
  molecule: { title: 'Molecular compound', desc: 'An illustrative ball-and-stick compound, not a specific drug.' },
  network: { title: 'Target network', desc: 'A conceptual network of molecular targets and their connections.' },
}
function createModel(type) {
  const points = [], edges = []
  const point = (x,y,z,c,r=7) => (points.push({x,y,z,c,r}),points.length-1)
  const edge = (a,b,c=0) => edges.push({a,b,c})
  if(type === 'dna'){
    for(let i=0;i<21;i++){
      const t=i*.62, y=(i-10)*12
      const a=point(Math.cos(t)*53,y,Math.sin(t)*53,0,6.5)
      const b=point(-Math.cos(t)*53,y,-Math.sin(t)*53,1,6.5)
      edge(a,b,2)
      if(i){edge(a,a-2,0);edge(b,b-2,1)}
    }
  } else if(type==='molecule'){
    for(let i=0;i<6;i++){
      const t=i*Math.PI/3
      point(Math.cos(t)*60,Math.sin(t)*60,i%2?9:-9,i===1?1:0,12)
      edge(i,(i+1)%6)
    }
    for(let i=0;i<6;i++){
      const t=i*Math.PI/3
      const a=point(Math.cos(t)*112,Math.sin(t)*112,(i%2?1:-1)*34,i===2||i===5?2:1,8)
      edge(i,a,1)
      if(i===0||i===3){const b=point(Math.cos(t+.22)*144,Math.sin(t+.22)*125,47,3,7);edge(a,b,3)}
    }
  } else {
    point(0,0,0,0,15)
    for(let i=0;i<13;i++){
      const phi=Math.acos(1-2*(i+.5)/13), t=i*2.399963
      const radius=i%3===0?120:91
      const a=point(radius*Math.sin(phi)*Math.cos(t),radius*Math.cos(phi),radius*Math.sin(phi)*Math.sin(t),i%3+1,7+i%3)
      edge(0,a,i%3+1)
      if(i>0)edge(a,a-1,0)
    }
  }
  return {points,edges}
}

export default function MolecularExplorer(){
  const [model,setModel]=useState('dna')
  const [paused,setPaused]=useState(()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches)
  const canvas=useRef(null), view=useRef({x:-.14,y:.55,drag:null}), config=useRef({paused,model})
  config.current={paused,model}
  const reset=()=>{view.current.x=-.14;view.current.y=.55}
  const rotate=(x,y)=>{view.current.x=Math.max(-1.1,Math.min(1.1,view.current.x+x));view.current.y+=y}
  useEffect(()=>{
    const node=canvas.current, ctx=node.getContext('2d')
    if(!ctx)return
    let width=0,height=0,frame=0,last=0,visible=true,cachedType='',data,lastDraw=''
    const resize=()=>{const rect=node.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2); width=rect.width;height=rect.height;node.width=Math.round(width*dpr);node.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);lastDraw=''}
    const observer=new ResizeObserver(resize);observer.observe(node);resize()
    const intersection=new IntersectionObserver(x=>{visible=x[0].isIntersecting},{rootMargin:'100px'});intersection.observe(node)
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    const reduce=()=>{if(media.matches)setPaused(true)};media.addEventListener('change',reduce)
    function draw(t){
      frame=requestAnimationFrame(draw)
      const delta=Math.min((t-last)/1000,.05);last=t
      if(!visible||document.hidden||!width||!height)return
      const {paused,model}=config.current
      if(!paused&&!view.current.drag)view.current.y+=delta*.36
      if(cachedType!==model){data=createModel(model);cachedType=model}
      const signature=[model,width,height,view.current.x,view.current.y].join(':')
      if(signature===lastDraw)return
      lastDraw=signature
      ctx.clearRect(0,0,width,height)
      const scale=Math.min(width/350,height/300)*.95, cx=width*.5,cy=height*.49, {x:rx,y:ry}=view.current
      const tilt=model==='dna'?-.28:0, cos=Math.cos(ry),sin=Math.sin(ry),cosX=Math.cos(rx),sinX=Math.sin(rx)
      const p=data.points.map(v=>{
        const x=v.x*cos-v.z*sin,z=v.x*sin+v.z*cos,y=v.y*cosX-z*sinX,zz=v.y*sinX+z*cosX
        const depth=420/(420-zz)
        return {...v,px:cx+(x*Math.cos(tilt)-y*Math.sin(tilt))*scale*depth,py:cy+(x*Math.sin(tilt)+y*Math.cos(tilt))*scale*depth,z:zz,k:scale*depth}
      })
      const items=[...data.edges.map(e=>({...e,edge:true,z:(p[e.a].z+p[e.b].z)/2})),...p].sort((a,b)=>a.z-b.z)
      for(const v of items){
        ctx.globalAlpha=.62+Math.max(0,Math.min(1,(v.z+130)/260))*.38
        if(v.edge){
          const a=p[v.a],b=p[v.b];ctx.beginPath();ctx.moveTo(a.px,a.py);ctx.lineTo(b.px,b.py);ctx.strokeStyle=palette[v.c];ctx.lineWidth=Math.max(1.3,(a.k+b.k)*1.4);ctx.lineCap='round';ctx.stroke()
        }else{
          const r=v.r*v.k, glow=ctx.createRadialGradient(v.px-r*.32,v.py-r*.36,r*.08,v.px,v.py,r)
          glow.addColorStop(0,'#f1fff5');glow.addColorStop(.28,palette[v.c]);glow.addColorStop(1,'#123e46')
          ctx.beginPath();ctx.arc(v.px,v.py,r,0,Math.PI*2);ctx.fillStyle=glow;ctx.fill();ctx.strokeStyle=palette[v.c]+'88';ctx.lineWidth=.75;ctx.stroke()
        }
      }
      ctx.globalAlpha=1
    }
    frame=requestAnimationFrame(draw)
    return()=>{cancelAnimationFrame(frame);observer.disconnect();intersection.disconnect();media.removeEventListener('change',reduce)}
  },[])
  return <div className="nr-scene molecule-explorer">
    <div className="nr-scene-header">
      <span className="nr-scene-heading"><span className="nr-live-dot"/> MOLECULAR EXPLORER</span>
      <button className="nr-motion-toggle" onClick={()=>setPaused(v=>!v)} type="button" aria-label={paused?'Play rotation':'Pause rotation'}><UiIcon name={paused?'play':'pause'} size={13}/>{paused?'Play':'Pause'}</button>
    </div>
    <div className="molecule-mode" aria-label="Choose a conceptual model">{Object.entries(models).map(([key,item])=><button key={key} type="button" aria-pressed={model===key} onClick={()=>{setModel(key);reset()}}>{key==='dna'?'DNA':key==='molecule'?'Compound':'Network'}</button>)}</div>
    <div className="molecule-stage">
      <div className="molecule-rings" aria-hidden="true"><i/><i/><i/></div>
      <canvas ref={canvas} aria-label={models[model].desc+' Drag or use arrow keys to rotate.'} tabIndex={0}
        onKeyDown={e=>{const angles={ArrowLeft:[0,-.16],ArrowRight:[0,.16],ArrowUp:[-.16,0],ArrowDown:[.16,0]};if(angles[e.key]){e.preventDefault();setPaused(true);rotate(...angles[e.key])}}}
        onPointerDown={e=>{if(e.button!==0)return;view.current.drag={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId);setPaused(true)}}
        onPointerMove={e=>{const d=view.current.drag;if(d){rotate((e.clientY-d.y)*.009,(e.clientX-d.x)*.012);view.current.drag={x:e.clientX,y:e.clientY}}}}
        onPointerUp={()=>{view.current.drag=null}} onPointerCancel={()=>{view.current.drag=null}} onLostPointerCapture={()=>{view.current.drag=null}}/>
      <div className="molecule-caption"><span className="nr-live-dot"/><span>{models[model].title}<small>{models[model].desc}</small></span></div>
      <div className="molecule-coordinate" aria-hidden="true">XYZ / 3D</div>
    </div>
    <div className="molecule-controls"><span>Drag to explore</span><div><button type="button" aria-label="Rotate left" onClick={()=>{setPaused(true);rotate(0,-.4)}}>←</button><button type="button" aria-label="Rotate right" onClick={()=>{setPaused(true);rotate(0,.4)}}>→</button><button type="button" aria-label="Reset model orientation" onClick={reset}><UiIcon name="reset" size={15}/></button></div></div>
    <div className="nr-scene-footer"><span><span className="nr-live-dot"/> CONCEPT VISUALIZATION</span><span>NOT A SCIENTIFIC MODEL</span></div>
  </div>
}
