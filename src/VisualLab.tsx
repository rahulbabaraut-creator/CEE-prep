import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Rotate3D, ZoomIn, ZoomOut, RotateCcw, Info } from 'lucide-react';

type Props={subject:string;chapter:string};
const palettes={cell:0x9b79ff,plant:0x5bcf91,physics:0x65b9ff,chemistry:0xffae67,zoology:0xf18aab};
export default function VisualLab({subject,chapter}:Props){
 const mount=useRef<HTMLDivElement>(null); const [model,setModel]=useState('cell'); const [labels,setLabels]=useState(true);
 const lower=(subject+' '+chapter).toLowerCase();
 const isPlant=lower.includes('plant')||lower.includes('botany')||lower.includes('photosynthesis');
 const isPhysics=subject.toLowerCase().includes('physics')||/mechanic|wave|optic|electric|heat|motion/.test(lower);
 const isChem=subject.toLowerCase().includes('chemistry')||/bond|mole|organic|atom/.test(lower);
 const kind=isPlant?'plant':isPhysics?'physics':isChem?'chemistry':subject.toLowerCase().includes('zoology')?'zoology':'cell';
 useEffect(()=>{setModel(kind)},[kind]);
 useEffect(()=>{
  const host=mount.current;if(!host)return;
  let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch{return}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.setSize(host.clientWidth,host.clientHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;host.appendChild(renderer.domElement);
  const scene=new THREE.Scene();scene.background=new THREE.Color('#10142a');
  const camera=new THREE.PerspectiveCamera(42,host.clientWidth/host.clientHeight,.1,100);camera.position.set(4,3.2,5.5);
  const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.autoRotate=true;controls.autoRotateSpeed=1.1;
  scene.add(new THREE.HemisphereLight(0xd9e6ff,0x211735,2));
  const key=new THREE.DirectionalLight(0xffffff,3);key.position.set(4,5,6);scene.add(key);
  const fill=new THREE.PointLight(0x9c75ff,30,15);fill.position.set(-4,-2,3);scene.add(fill);
  const root=new THREE.Group();scene.add(root);
  const mat=(color:number,opacity=1,roughness=.42)=>new THREE.MeshStandardMaterial({color,roughness,metalness:.08,transparent:opacity<1,opacity});
  const sphere=(x:number,y:number,z:number,sx:number,sy:number,sz:number,color:number,opacity=1)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,36,24),mat(color,opacity));m.position.set(x,y,z);m.scale.set(sx,sy,sz);root.add(m);return m};
  const torus=(x:number,y:number,z:number,color:number)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(.35,.12,12,36),mat(color));m.position.set(x,y,z);m.rotation.set(.7,.5,.4);root.add(m);return m};
  const rod=(a:THREE.Vector3,b:THREE.Vector3,color:number,r=.025)=>{const d=new THREE.Vector3().subVectors(b,a);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),12),mat(color));m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());root.add(m)};
  const accent=palettes[kind as keyof typeof palettes];
  if(kind==='cell'||kind==='plant'||kind==='zoology'){
   if(kind==='plant'){
    const wall=new THREE.Mesh(new THREE.BoxGeometry(3.6,2.4,2.5),mat(0x56b97d,.16));root.add(wall);
    const membrane=new THREE.Mesh(new THREE.BoxGeometry(3.42,2.22,2.32),new THREE.MeshStandardMaterial({color:0x9ee6ad,wireframe:true,transparent:true,opacity:.6}));root.add(membrane);
    sphere(-.5,.1,0,.72,.72,.72,0x6a9eff,.8);
    sphere(.1,0,-.2,1.05,.82,.9,0x5ccf9a,.28);
    for(const [x,y,z] of [[-1.1,.65,.7],[1.05,.7,-.6],[1.1,-.7,.5],[-1,-.7,-.7],[.9,.2,1]] as number[][])sphere(x,y,z,.28,.16,.18,0x36b86e);
    sphere(.3,0,.4,.7,.85,.7,0x62a9ff,.25);
   }else{
    sphere(0,0,0,1.8,1.25,1.25,0x7d66c9,.2);
    const membrane=new THREE.Mesh(new THREE.SphereGeometry(1.82,36,24),new THREE.MeshStandardMaterial({color:0xc2a8ff,wireframe:true,transparent:true,opacity:.35}));root.add(membrane);
    sphere(-.35,.2,.1,.63,.63,.63,0x9272ed,.95);sphere(-.2,.25,.68,.22,.22,.22,0xf4c66d);
    for(const [x,y,z] of [[-.95,.5,.1],[.8,.55,.3],[.75,-.55,.2],[-.8,-.55,.2],[.35,.05,-.8]] as number[][])torus(x,y,z,0xf19a74);
    for(let i=0;i<14;i++){const a=i*Math.PI*2/14;sphere(Math.cos(a)*1.25,Math.sin(a)*.75,.25,.11,.11,.11,0x72d9c1)}
   }
  }else if(kind==='physics'){
   for(let i=0;i<7;i++){const pts=[];for(let j=0;j<=100;j++){const x=-2.7+j*.054;pts.push(new THREE.Vector3(x,Math.sin(x*2.5+i*.55)*(.25+i*.045),i*.22-.7))}const curve=new THREE.CatmullRomCurve3(pts);root.add(new THREE.Mesh(new THREE.TubeGeometry(curve,120,.025,8,false),mat(i%2?0x65b9ff:0xb38bff)))}
   sphere(-2.6,0,0,.09,.09,.09,0xffffff);sphere(2.6,0,0,.09,.09,.09,0xffffff);
  }else{
   const center=sphere(0,0,0,.48,.48,.48,0xff8a66);
   for(let i=0;i<3;i++){const a=i*Math.PI*2/3;const ring=new THREE.Mesh(new THREE.TorusGeometry(1.35,.018,8,90),mat(0x80b9ff));ring.rotation.set(i*.8,.3+i*.6,0);root.add(ring);for(let j=0;j<2;j++){const t=a+j*Math.PI; sphere(Math.cos(t)*1.35,Math.sin(t)*.5,Math.sin(t)*1.1,.13,.13,.13,0x65b9ff)}}
  }
  const floor=new THREE.GridHelper(8,16,0x39365f,0x242744);floor.position.y=-1.65;scene.add(floor);
  let frame=0;let alive=true;const animate=()=>{if(!alive)return;frame=requestAnimationFrame(animate);controls.update();renderer.render(scene,camera)};animate();
  const resize=()=>{if(!host.clientWidth)return;camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,host.clientHeight)};const ro=new ResizeObserver(resize);ro.observe(host);
  return()=>{alive=false;cancelAnimationFrame(frame);ro.disconnect();controls.dispose();renderer.dispose();root.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const m=o.material;if(Array.isArray(m))m.forEach(x=>x.dispose());else m.dispose()}});renderer.domElement.remove();};
 },[kind]);
 const title=kind==='plant'?'Plant cell (schematic 3D)':kind==='cell'||kind==='zoology'?'Animal cell (schematic 3D)':kind==='physics'?'Wave propagation model':'Atomic structure model';
 const labelsList=kind==='plant'?['Cell wall','Cell membrane','Chloroplast','Large central vacuole','Nucleus']:kind==='cell'||kind==='zoology'?['Plasma membrane','Nucleus','Nucleolus','Mitochondria','Ribosomes']:kind==='physics'?['Wave crest','Wave trough','Direction of propagation']:['Nucleus','Electron cloud','Electron'];
 return <div className="visual-learning">
  <div className="visual-heading"><div><div className="eyebrow">INTERACTIVE SCIENCE LAB</div><h3>{title}</h3></div><span className="visual-chip"><Rotate3D size={14}/> Drag to rotate · Scroll to zoom</span></div>
  <div className="three-stage"><div ref={mount} className="three-canvas"/><div className="three-overlay"><span>3D MODEL</span><button onClick={()=>setLabels(!labels)}>{labels?'Hide labels':'Show labels'}</button></div><div className="three-hint">Drag · Rotate · Scroll to zoom</div></div>
  {labels&&<div className="structure-labels">{labelsList.map((l,i)=><div key={l}><i style={{background:['#a88aff','#f0b76c','#f18d77','#5ec8b0','#68aef4'][i%5]}}/>{l}</div>)}</div>}
  <div className="diagram-card"><div className="diagram-title"><h4>Labelled concept diagram</h4><span className="visual-chip"><Info size={13}/> Schematic • not to scale</span></div>
   {kind==='plant'?<svg viewBox="0 0 760 330" role="img" aria-label="Plant cell diagram with cell wall, membrane, chloroplasts, vacuole and nucleus"><rect x="95" y="35" width="570" height="250" rx="35" fill="#397f5a" fillOpacity=".15" stroke="#68d99a" strokeWidth="9"/><rect x="108" y="48" width="544" height="224" rx="28" fill="#4a9d77" fillOpacity=".12" stroke="#a4edbd" strokeWidth="3"/><rect x="235" y="85" width="290" height="145" rx="55" fill="#66a8f5" fillOpacity=".2" stroke="#77b5ff" strokeWidth="2"/><circle cx="185" cy="155" r="37" fill="#9875e8" fillOpacity=".7"/>{[[175,80],[575,85],[570,230],[180,235],[610,160]].map(([x,y],i)=><g key={i}><ellipse cx={x} cy={y} rx="22" ry="11" fill="#43bd79" stroke="#a1f2ba" strokeWidth="2"/><path d={`M${x-13} ${y} q13 -13 26 0`} stroke="#d4ffe0" fill="none"/></g>)}<g fill="#eaf1ff" fontSize="13"><text x="112" y="20">Cell wall</text><path d="M150 24 L120 42" stroke="#eaf1ff"/><text x="535" y="22">Cell membrane</text><path d="M590 26 L640 48" stroke="#eaf1ff"/><text x="270" y="160">Central vacuole</text><text x="120" y="210">Nucleus</text><text x="545" y="295">Chloroplast</text><path d="M590 278 L590 244" stroke="#eaf1ff"/></g></svg>
   :kind==='cell'||kind==='zoology'?<svg viewBox="0 0 760 330" role="img" aria-label="Animal cell diagram with nucleus, mitochondria, Golgi apparatus and endoplasmic reticulum"><ellipse cx="360" cy="165" rx="245" ry="128" fill="#9b7ce8" fillOpacity=".13" stroke="#b79bff" strokeWidth="5"/><circle cx="335" cy="160" r="65" fill="#7e68d4" fillOpacity=".65" stroke="#d1c0ff" strokeWidth="2"/><circle cx="350" cy="150" r="21" fill="#f3bd72"/><g fill="#ef997b" stroke="#ffd0b6" strokeWidth="2">{[[180,105],[515,115],[485,225],[220,230]].map(([x,y])=><g key={x}><ellipse cx={x} cy={y} rx="29" ry="13"/><path d={`M${x-19} ${y} q10 -16 20 0 t20 0`} fill="none"/></g>)}</g><g stroke="#7ee1d0" strokeWidth="5" fill="none"><path d="M270 90 q-35 22 0 40 t0 40 M420 75 q35 25 0 45 t0 45 M400 205 q-25 16 0 30 t0 30"/></g><g fill="#edf1ff" fontSize="13"><text x="40" y="65">Cell membrane</text><path d="M145 70 L130 90" stroke="#edf1ff"/><text x="305" y="48">Nucleus</text><path d="M345 53 L345 95" stroke="#edf1ff"/><text x="382" y="155">Nucleolus</text><path d="M380 151 L367 151" stroke="#edf1ff"/><text x="535" y="95">Mitochondrion</text><path d="M535 100 L510 112" stroke="#edf1ff"/><text x="510" y="275">Endoplasmic reticulum</text><path d="M500 260 L430 230" stroke="#edf1ff"/><text x="70" y="285">Golgi apparatus</text><path d="M170 270 L260 210" stroke="#edf1ff"/></g></svg>
   :kind==='physics'?<svg viewBox="0 0 760 330" role="img" aria-label="Transverse wave diagram with amplitude, wavelength and propagation direction"><path d="M55 165 H700" stroke="#8993b8" strokeWidth="2"/><path d={Array.from({length:301},(_,i)=>{const x=55+i*2.15,y=165-Math.sin(i/300*Math.PI*4)*85;return (i?'L':'M')+x+' '+y}).join(' ')} stroke="#7ebaff" strokeWidth="4" fill="none"/><path d="M55 165 V80 M55 80 l-7 12 M55 80 l7 12" stroke="#e9efff" fill="none"/><path d="M55 260 H485 M55 252 V268 M485 252 V268" stroke="#e9efff" fill="none"/><g fill="#eef2ff" fontSize="14"><text x="70" y="72">Amplitude</text><text x="250" y="285">Wavelength (λ)</text><text x="570" y="145">Direction</text><text x="575" y="168">of travel →</text></g></svg>
   :<svg viewBox="0 0 760 330" role="img" aria-label="Atomic model with nucleus and electron shells"><circle cx="380" cy="160" r="40" fill="#ef9875" stroke="#ffd0ad" strokeWidth="3"/><ellipse cx="380" cy="160" rx="155" ry="65" stroke="#8ac4ff" strokeWidth="3" fill="none"/><ellipse cx="380" cy="160" rx="155" ry="65" stroke="#8ac4ff" strokeWidth="3" fill="none" transform="rotate(60 380 160)"/><ellipse cx="380" cy="160" rx="155" ry="65" stroke="#8ac4ff" strokeWidth="3" fill="none" transform="rotate(-60 380 160)"/><circle cx="535" cy="160" r="10" fill="#8ac4ff"/><circle cx="300" cy="25" r="10" fill="#8ac4ff"/><g fill="#eef2ff" fontSize="14"><text x="430" y="160">Nucleus</text><text x="545" y="145">Electron</text><text x="90" y="300">Schematic electron cloud / orbital paths (not to scale)</text></g></svg>}
  </div>
  <p className="visual-disclaimer">Educational schematic to support understanding. Molecular and cellular structures are simplified and not to scale.</p>
 </div>
}