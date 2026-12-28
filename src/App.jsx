import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, Html, OrbitControls, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';

const templates = [
  { id:'island', name:'记忆岛屿', en:'MEMORY ISLAND', note:'一座藏着共同回忆的小岛', palette:['#203e4c','#52806b','#e8d6b5'] },
  { id:'moon', name:'月光花园', en:'MOON GARDEN', note:'把温柔和祝福种进月光里', palette:['#25344f','#62749a','#e7c9a2'] },
  { id:'post', name:'云端邮局', en:'CLOUD POST OFFICE', note:'一封漂浮在云海里的信', palette:['#29485a','#8aa9b8','#f1d7aa'] },
  { id:'lighthouse', name:'海边灯塔', en:'LIGHTHOUSE BAY', note:'无论多远，总有一盏灯为你亮着', palette:['#244653','#568477','#f0d5a7'] }
];
const memories = [
 {id:1,title:'那一天',subtitle:'A little moment',body:'还记得那个特别的下午吗？阳光刚刚好，而我一直记得你的笑容。',color:'#f4d59b',position:[-1.65,2.05,.65],icon:'✦'},
 {id:2,title:'那些日子',subtitle:'Our little days',body:'谢谢你出现在我的生活里。那些看似平常的日子，因为有你而变得不一样。',color:'#f2b9c8',position:[.15,2.05,1.3],icon:'♡'},
 {id:3,title:'想对你说',subtitle:'A note for you',body:'愿我们以后还可以一起创造很多值得记住的故事。',color:'#b7d9ec',position:[1.65,2.15,-.5],icon:'☾'}
];

const mat = (color, roughness=.85, metalness=0) => <meshStandardMaterial color={color} roughness={roughness} metalness={metalness}/>;

function Water({color='#17475c'}) {
 const ref=useRef();
 useFrame(({clock})=>{if(ref.current){ref.current.position.y=-.38+Math.sin(clock.elapsedTime*.45)*.018;}});
 return <group>
  <mesh ref={ref} rotation={[-Math.PI/2,0,0]} position={[0,-.38,0]}><circleGeometry args={[9,128]}/><meshStandardMaterial color={color} roughness={.24} metalness={.25}/></mesh>
  {[3.1,3.75,4.45,5.15].map((r,i)=><Ripple key={i} radius={r} delay={i*1.4}/>)}
 </group>;
}
function Ripple({radius,delay}) {
 const ref=useRef();
 useFrame(({clock})=>{const t=(clock.elapsedTime*.1+delay*.1)%1;if(ref.current){ref.current.scale.setScalar(.84+t*.32);ref.current.material.opacity=(1-t)*.13;}});
 return <mesh ref={ref} rotation={[-Math.PI/2,0,0]} position={[0,-.36,0]}><ringGeometry args={[radius,radius+.018,128]}/><meshBasicMaterial color="#b9e4dc" transparent opacity={.12} depthWrite={false}/></mesh>;
}

// Hand-shaped, multi-strata island: irregular cliff silhouette, exposed rock bands and a soft turf crown.
function Terrain({grass='#52806b',rock='#294a52',sand='#d8c49d'}) {
 const cliff=useMemo(()=>{
  const segments=96, rings=7, positions=[], indices=[];
  for(let j=0;j<=rings;j++){
   const t=j/rings, radius=THREE.MathUtils.lerp(2.45,1.32,t);
   for(let i=0;i<=segments;i++){
    const a=i/segments*Math.PI*2;
    const n=1+.045*Math.sin(a*3+.4)+.035*Math.sin(a*7+1.1)+.018*Math.cos(a*11);
    const rr=radius*n*(1+.025*Math.sin(j*1.7+a*4));
    const y=1.08-t*1.28 + .045*Math.sin(a*5+.7)*(1-t*.45)+.022*Math.cos(a*9+j);
    positions.push(Math.cos(a)*rr,y,Math.sin(a)*rr);
   }
  }
  for(let j=0;j<rings;j++)for(let i=0;i<segments;i++){const a=j*(segments+1)+i,b=a+segments+1;indices.push(a,b,a+1,b,b+1,a+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return g;
 },[]);
 const crown=useMemo(()=>{
  const s=new THREE.CircleGeometry(2.43,96);s.rotateX(-Math.PI/2);
  const p=s.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x),r=Math.hypot(x,z),n=1+.035*Math.sin(a*5)+.018*Math.cos(a*9);p.setXYZ(i,x*n, .045*Math.sin(a*4)*(r/2.4),z*n);}
  s.computeVertexNormals();return s;
 },[]);
 return <group>
  <mesh geometry={cliff} castShadow receiveShadow><meshStandardMaterial color={rock} roughness={1} flatShading/></mesh>
  <mesh geometry={crown} position={[0,1.09,0]} receiveShadow><meshStandardMaterial color={grass} roughness={1}/></mesh>
  <mesh position={[0,.48,0]}><torusGeometry args={[1.93,.055,8,96]}/><meshStandardMaterial color={sand} roughness={1}/></mesh>
  <mesh position={[0,.22,0]}><torusGeometry args={[1.55,.045,8,96]}/><meshStandardMaterial color="#40565a" roughness={1}/></mesh>
  {Array.from({length:18},(_,i)=>{const a=i/18*Math.PI*2,r=2.05+(i%3)*.08;return <Rock key={i} position={[Math.cos(a)*r,.62+Math.sin(a*3)*.06,Math.sin(a)*r]} scale={[.12+(i%3)*.035,.1+(i%2)*.04,.15]} color={i%2?'#526367':'#657174'}/>;})}
 </group>;
}
function Rock({position,scale=[1,1,1],color='#68736e'}) {
 return <mesh position={position} scale={scale} rotation={[.1,.4,.2]} castShadow receiveShadow><dodecahedronGeometry args={[1,0]}/><meshStandardMaterial color={color} roughness={1} flatShading/></mesh>;
}
function Path({points,color='#c9b58c',radius=.12}) {
 const curve=useMemo(()=>new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),[points]);
 return <mesh geometry={new THREE.TubeGeometry(curve,48,radius,8,false)} receiveShadow><meshStandardMaterial color={color} roughness={1}/></mesh>;
}
function Pebbles({points}) {
 return <group>{points.map((p,i)=><Rock key={i} position={p} scale={[.055+(i%3)*.018,.035,.07]} color={i%2?'#b8a98d':'#8c988d'}/>)}</group>;
}
function GrassTuft({position,color='#9ab18a',scale=1}) {
 return <group position={position} scale={scale}>
  {[0,1,2].map(i=><mesh key={i} position={[(i-1)*.045,.11,0]} rotation={[0,0,(i-1)*-.25]} castShadow><coneGeometry args={[.045,.24,5]}/><meshStandardMaterial color={color} roughness={1}/></mesh>)}
 </group>;
}
function Tree({position,scale=1,color='#315f52',type='pine'}) {
 return <group position={position} scale={scale}>
  <mesh position={[0,.25,0]} castShadow><cylinderGeometry args={[.055,.09,.5,9]}/><meshStandardMaterial color="#795b43" roughness={1}/></mesh>
  {type==='pine'?<>{[.48,.78,1.05].map((y,i)=><mesh key={i} position={[0,y,0]} castShadow><coneGeometry args={[.36-i*.07,.7-i*.06,9]}/><meshStandardMaterial color={i===1?'#3c755d':color} roughness={1} flatShading/></mesh>)}</>:<><mesh position={[0,.78,0]} scale={[1,1,.95]} castShadow><icosahedronGeometry args={[.42,2]}/><meshStandardMaterial color={color} roughness={1}/></mesh><mesh position={[.25,.88,.04]} scale={.72}><icosahedronGeometry args={[.34,1]}/><meshStandardMaterial color={color} roughness={1}/></mesh></>}
 </group>;
}
function Flower({position,color='#efc3c9',scale=1}) {
 return <group position={position} scale={scale}>
  <mesh position={[0,.12,0]}><cylinderGeometry args={[.012,.02,.24,5]}/><meshStandardMaterial color="#63845d"/></mesh>
  {[0,1,2,3,4].map(i=><mesh key={i} position={[Math.cos(i*Math.PI*2/5)*.075,.27,Math.sin(i*Math.PI*2/5)*.075]} scale={[.07,.035,.05]}><sphereGeometry args={[1,10,8]}/><meshStandardMaterial color={color} roughness={.7}/></mesh>)}
  <mesh position={[0,.29,0]}><sphereGeometry args={[.04,10,10]}/><meshStandardMaterial color="#f6df9c"/></mesh>
 </group>;
}
function House({position=[-.7,1.15,.15],wall='#e9ddc6',roof='#a9675e',glow='#ffc66f'}) {
 return <group position={position}>
  <mesh position={[0,.38,0]} castShadow receiveShadow><boxGeometry args={[.86,.68,.72]}/><meshStandardMaterial color={wall} roughness={.9}/></mesh>
  <mesh position={[0,.78,0]} rotation={[0,Math.PI/4,0]} castShadow><coneGeometry args={[.73,.62,4]}/><meshStandardMaterial color={roof} roughness={.9}/></mesh>
  <mesh position={[.24,1.03,-.08]}><boxGeometry args={[.13,.48,.14]}/><meshStandardMaterial color="#80675a"/></mesh>
  <mesh position={[.24,1.3,-.08]}><cylinderGeometry args={[.09,.09,.07,8]}/><meshStandardMaterial color="#b9a38c"/></mesh>
  <mesh position={[.22,.43,.366]}><planeGeometry args={[.18,.25]}/><meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={1.8}/></mesh>
  <mesh position={[-.22,.43,.366]}><planeGeometry args={[.16,.22]}/><meshStandardMaterial color="#8ba6a6" emissive="#567c88" emissiveIntensity={.35}/></mesh>
  <mesh position={[0,.25,.37]}><boxGeometry args={[.2,.38,.04]}/><meshStandardMaterial color="#795642"/></mesh>
  <mesh position={[0,.25,.397]}><circleGeometry args={[.025,12]}/><meshBasicMaterial color="#e7c58d"/></mesh>
  <mesh position={[0,.12,0]}><boxGeometry args={[1,.08,.84]}/><meshStandardMaterial color="#866d56"/></mesh>
  {[-.36,.36].map(x=><mesh key={x} position={[x,.13,.39]}><boxGeometry args={[.06,.28,.06]}/><meshStandardMaterial color="#8a6a4d"/></mesh>)}
 </group>;
}
function Fence({position=[0,1.14,0],rotation=0,length=1.2,color='#927557'}) {
 return <group position={position} rotation={[0,rotation,0]}>
  {Array.from({length:Math.floor(length/.22)+1},(_,i)=>{const x=-length/2+i*.22;return <mesh key={i} position={[x,.19,0]} castShadow><cylinderGeometry args={[.025,.035,.38,6]}/><meshStandardMaterial color={color}/></mesh>})}
  {[.12,.29].map(y=><mesh key={y} position={[0,y,0]}><boxGeometry args={[length,.045,.05]}/><meshStandardMaterial color={color}/></mesh>)}
 </group>;
}
function Bench({position=[0,1.15,0]}) {
 return <group position={position}>
  <mesh position={[0,.22,0]}><boxGeometry args={[.58,.08,.2]}/><meshStandardMaterial color="#9a7654"/></mesh>
  <mesh position={[0,.39,-.075]}><boxGeometry args={[.58,.28,.07]}/><meshStandardMaterial color="#a9845e"/></mesh>
  {[-.22,.22].map(x=><mesh key={x} position={[x,.1,0]}><boxGeometry args={[.055,.25,.07]}/><meshStandardMaterial color="#715b49"/></mesh>)}
 </group>;
}
function Swing({position=[0,1.15,0]}) {
 return <group position={position}>
  {[-.35,.35].map(x=><mesh key={x} position={[x,.65,0]}><cylinderGeometry args={[.025,.035,1.3,8]}/><meshStandardMaterial color="#80644b"/></mesh>)}
  <mesh position={[0,1.28,0]}><cylinderGeometry args={[.035,.035,.78,8]}/><meshStandardMaterial color="#80644b"/></mesh>
  {[-.2,.2].map(x=><mesh key={x} position={[x,.48,0]}><cylinderGeometry args={[.009,.009,.58,6]}/><meshStandardMaterial color="#cbb995"/></mesh>)}
  <mesh position={[0,.17,0]}><boxGeometry args={[.48,.07,.2]}/><meshStandardMaterial color="#bd9366"/></mesh>
 </group>;
}
function Dock({position=[.25,1.02,1.75]}) {
 return <group position={position} rotation={[0,.08,0]}>
  {Array.from({length:6},(_,i)=><mesh key={i} position={[0,.03,i*.15]} castShadow><boxGeometry args={[.78,.085,.13]}/><meshStandardMaterial color={i%2?'#a17d5d':'#bd956c'}/></mesh>)}
  {[-.34,.34].map(x=><mesh key={x} position={[x,-.2,.38]}><cylinderGeometry args={[.055,.065,.55,8]}/><meshStandardMaterial color="#775c48"/></mesh>)}
  <Fence position={[0,.1,.15]} rotation={0} length={.72}/>
 </group>;
}
function Boat({position=[1.45,.1,2.4]}) {
 return <group position={position} rotation={[0,-.45,0]}>
  <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.18,.3,.95,8,1,true]}/><meshStandardMaterial color="#9c704e" side={THREE.DoubleSide}/></mesh>
  <mesh position={[0,.16,0]}><boxGeometry args={[.035,.36,.035]}/><meshStandardMaterial color="#8b6549"/></mesh>
  <mesh position={[.18,.3,0]} rotation={[0,0,-.18]}><planeGeometry args={[.35,.36]}/><meshStandardMaterial color="#e6ddc9" side={THREE.DoubleSide}/></mesh>
 </group>;
}
function Lantern({position=[0,1.2,0],color='#ffd38c'}) {
 const ref=useRef();
 useFrame(({clock})=>{if(ref.current)ref.current.intensity=1.2+Math.sin(clock.elapsedTime*2)*.18;});
 return <group position={position}>
  <mesh position={[0,.45,0]}><cylinderGeometry args={[.025,.04,.9,8]}/><meshStandardMaterial color="#735b46"/></mesh>
  <mesh position={[0,.92,0]}><boxGeometry args={[.22,.23,.22]}/><meshStandardMaterial color="#a88c69" metalness={.35}/></mesh>
  <mesh position={[0,.92,0]}><boxGeometry args={[.14,.15,.14]}/><meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.8} transparent opacity={.85}/></mesh>
  <pointLight ref={ref} position={[0,.95,0]} color={color} intensity={1.3} distance={2}/>
 </group>;
}
function Arch() {
 return <group position={[.65,1.18,-.8]}>
  <mesh position={[0,.55,0]}><torusGeometry args={[.68,.09,12,48,Math.PI]}/><meshStandardMaterial color="#d9c9a7" metalness:.22}/></mesh>
  {[-.68,.68].map(x=><mesh key={x} position={[x,.28,0]}><cylinderGeometry args={[.09,.12,.56,12]}/><meshStandardMaterial color="#d9c9a7"/></mesh>)}
  <mesh position={[0,1.22,0]}><torusGeometry args={[.18,.04,10,32]}/><meshStandardMaterial color="#f2d99e" emissive="#e8c77d" emissiveIntensity={.8}/></mesh>
 </group>;
}
function Mailbox({position=[.95,1.15,.2]}) {
 return <group position={position}>
  <mesh position={[0,.36,0]}><cylinderGeometry args={[.045,.06,.72,8]}/><meshStandardMaterial color="#795e49"/></mesh>
  <mesh position={[0,.76,0]}><boxGeometry args={[.5,.35,.4]}/><meshStandardMaterial color="#c66f65"/></mesh>
  <mesh position={[0,.95,0]}><sphereGeometry args={[.25,16,12]}/><meshStandardMaterial color="#c66f65"/></mesh>
  <mesh position={[0,.78,.21]}><boxGeometry args={[.22,.035,.02]}/><meshStandardMaterial color="#f4d7a0"/></mesh>
  <mesh position={[.29,1.05,0]}><boxGeometry args={[.035,.3,.035]}/><meshStandardMaterial color="#f4d7a0"/></mesh>
 </group>;
}
function CloudBank() {
 return <group>{[-3,2.8].map((x,i)=><group key={i} position={[x,.7,-1.9+i*.35]}>
  {[[0,0,0,1.1,.42,.55],[.55,.12,.02,.7,.35,.45],[-.52,.08,.02,.68,.31,.43]].map((v,j)=><mesh key={j} position={v.slice(0,3)} scale={v.slice(3)}><sphereGeometry args={[1,20,14]}/><meshStandardMaterial color="#e3edf0" transparent opacity={.72} roughness={1}/></mesh>)}
 </group>)}</group>;
}
function Moon({position=[-1.9,3.3,-2]}) {
 return <group position={position}>
  <mesh><sphereGeometry args={[.48,32,24]}/><meshStandardMaterial color="#f3dfb5" emissive="#d9bd85" emissiveIntensity={.45}/></mesh>
  <mesh position={[.18,.04,.23]}><sphereGeometry args={[.45,32,24]}/><meshStandardMaterial color="#111a35"/></mesh>
 </group>;
}
function DetailScatter({kind='forest'}) {
 const items=useMemo(()=>Array.from({length:42},(_,i)=>{
  const a=i*2.399, r=1.05+(i%7)*.17;
  return [Math.cos(a)*r,1.14,Math.sin(a)*r];
 }),[]);
 return <group>
  {items.map((p,i)=>kind==='flowers'?<Flower key={i} position={p} color={['#e8c8d5','#f0d99e','#c5d6e7'][i%3]} scale={.35+(i%4)*.09}/>:<GrassTuft key={i} position={p} color={i%3?'#91aa7b':'#b3b985'} scale={.55+(i%4)*.16}/>)}
 </group>;
}
function TreeCluster({variant='forest'}) {
 const specs=variant==='moon'?[[-1.65,1.14,-.55,.85],[-1.3,1.14,-.9,.65],[1.55,1.14,.55,.75]]:[[-1.7,1.14,-.7,1],[-1.35,1.14,.72,.82],[1.65,1.14,-.8,.88],[1.45,1.14,1.0,.7]];
 return <group>{specs.map((p,i)=><Tree key={i} position={p.slice(0,3)} scale={p[3]} color={variant==='moon'?'#536b88':i%2?'#3d765f':'#315f52'} type={variant==='moon'?'round':i%3===0?'round':'pine'}/>)}</group>;
}
function Lighthouse() {
 const ref=useRef();
 useFrame(({clock})=>{if(ref.current)ref.current.rotation.y=clock.elapsedTime*.2;});
 return <group position={[1.2,1.12,-.55]}>
  <mesh position={[0,.62,0]} castShadow><cylinderGeometry args={[.2,.29,1.24,20]}/><meshStandardMaterial color="#eee3ce" roughness:.75/></mesh>
  <mesh position={[0,1.28,0]}><cylinderGeometry args={[.26,.26,.2,16]}/><meshStandardMaterial color="#a95f5b"/></mesh>
  <mesh position={[0,1.45,0]}><sphereGeometry args={[.13,16,16]}/><meshStandardMaterial color="#ffe6a4" emissive="#ffd27b" emissiveIntensity={3}/></mesh>
  <group ref={ref} position={[0,1.43,0]}><pointLight color="#ffd58c" intensity={2.4} distance={5}/></group>
  <mesh position={[0,1.06,.205]}><boxGeometry args={[.13,.17,.02]}/><meshStandardMaterial color="#86b4bf" emissive="#6aa7b8" emissiveIntensity={.45}/></mesh>
 </group>;
}
function MemoryMarker({item,onSelect,active}) {
 const ref=useRef();
 useFrame(({clock})=>{if(ref.current){ref.current.position.y=item.position[1]+Math.sin(clock.elapsedTime*1.7+item.id)*.075;ref.current.rotation.y+=.003;}});
 return <group position={item.position}>
  <Float speed={1.5} rotationIntensity={.1} floatIntensity={.08}>
   <mesh ref={ref} onClick={e=>{e.stopPropagation();onSelect(item);}}><sphereGeometry args={[.14,28,28]}/><meshStandardMaterial color={item.color} emissive={item.color} emissiveIntensity={active?1.8:.8} roughness:.2/></mesh>
   <mesh scale={1.5}><sphereGeometry args={[.14,20,20]}/><meshBasicMaterial color={item.color} transparent opacity={.12} depthWrite={false}/></mesh>
   <Html distanceFactor={10} position={[0,.3,0]} center><button className="world-label" onClick={e=>{e.stopPropagation();onSelect(item);}}>{item.icon} {item.title}</button></Html>
  </Float>
 </group>;
}
function SceneContent({template,onSelect,selected}) {
 const moon=template==='moon',post=template==='post',light=template==='lighthouse';
 const palette=moon?{sky:'#111a35',water:'#24334f',grass:'#68769a',rock:'#343d5b'}:post?{sky:'#8baab8',water:'#477383',grass:'#82aaa2',rock:'#426572'}:light?{sky:'#10263b',water:'#17475c',grass:'#568477',rock:'#294a52'}:{sky:'#101a30',water:'#17475c',grass:'#52806b',rock:'#294a52'};
 return <>
  <color attach="background" args={[palette.sky]}/><fog attach="fog" args={[palette.sky,8,20]}/>
  <ambientLight intensity={post?1.05:.65} color={post?'#e3f2f1':'#c2d4e8'}/>
  <directionalLight position={[-4,8,5]} intensity={post?1.7:2.25} color={moon?'#c8d6ff':'#ffe5c1'} castShadow shadow-mapSize={[1536,1536]}/>
  <directionalLight position={[4,3,-5]} intensity={.65} color={moon?'#8eabff':'#83c8cf'}/>
  <pointLight position={[-3,3,2]} intensity={.8} color="#f2c58a"/>
  {moon?<><Stars radius={42} depth={25} count={1600} factor={2.3} fade speed={.2}/><Sparkles count={140} scale={[8,5,8]} size={2.4} speed={.2} color="#c8d6ff"/><Moon/></>:post?<><Sparkles count={160} scale={[8,5,8]} size={3} speed={.32} color="#fff0d6"/><CloudBank/></>:<><Stars radius={42} depth={25} count={950} factor={2} fade speed={.2}/><Sparkles count={110} scale={[8,4,8]} size={2.1} speed={.22} color="#f7dfad"/></>}
  <Water color={palette.water}/>
  <Terrain grass={palette.grass} rock={palette.rock}/>
  {moon?<><Arch/><TreeCluster variant="moon"/><DetailScatter kind="flowers"/><Bench position={[-.8,1.14,.9]}/><Lantern position={[-1.55,1.14,.45]} color="#d9d9ff"/><Path points={[[-1.6,1.13,1.25],[-.8,1.13,1.35],[.1,1.13,1.15],[.8,1.13,.7]]} color="#c4c1b5" radius={.09}/></>
   :post?<><Mailbox/><House position={[-.75,1.15,.15]} wall="#e7d5b7" roof="#bd8172"/><TreeCluster/><DetailScatter/><Fence position={[-1.4,1.14,.4]} rotation={.5} length:.8/><Bench position={[.3,1.14,.95]}/><Path points={[[-1.8,1.13,.9],[-1.25,1.13,1.25],[-.4,1.13,1.35],[.45,1.13,.95]]} color="#d8c9a7"/></>
   :light?<><Lighthouse/><House position={[-.75,1.15,.15]} wall="#e9ddc6" roof="#a9675e"/><TreeCluster/><DetailScatter/><Dock/><Boat/><Path points={[[-1.7,1.13,1.1],[-.9,1.13,1.35],[.1,1.13,1.3],[.55,1.13,1.8]]} color="#c9b58c"/><Lantern position={[-1.55,1.14,-.1]}/></>
   :<><House/><TreeCluster/><DetailScatter/><Dock/><Boat/><Swing position={[-1.55,1.14,-.35]}/><Bench position={[.35,1.14,.85]}/><Fence position={[-1.35,1.14,.75]} rotation={-.3} length:.7/><Path points={[[-1.6,1.13,1.1],[-1.15,1.13,1.3],[-.45,1.13,1.15],[.15,1.13,.8],[.8,1.13,.45]]}/><Pebbles points={[[-1.7,1.13,.9],[-1.45,1.13,1.35],[-.8,1.13,1.48],[.1,1.13,1.42],[.7,1.13,1.1]]}/></>}
  {memories.map(item=><MemoryMarker key={item.id} item={{...item,position:[item.position[0],item.position[1]+(moon ? .15 : 0),item.position[2]]}} onSelect={onSelect} active={selected?.id===item.id}/>)}
  <ContactShadows position={[0,-.36,0]} opacity={.3} scale={10} blur={2.6} far={3}/>
  <OrbitControls makeDefault minDistance={5.6} maxDistance={11.5} minPolarAngle={.55} maxPolarAngle={1.38} enablePan={false} autoRotate autoRotateSpeed={.16}/>
 </>;
}
function Scene({template,onSelect,selected}) {
 return <Canvas shadows dpr={[1,1.5]} camera={{position:[5.8,4.8,7.4],fov:40}} gl={{antialias:true,powerPreference:'high-performance'}}><SceneContent template={template} onSelect={onSelect} selected={selected}/></Canvas>;
}
export default function App() {
 const [selected,setSelected]=useState(null),[recipient,setRecipient]=useState('Someone Special'),[showLetter,setShowLetter]=useState(false),[template,setTemplate]=useState('island');
 const current=templates.find(t=>t.id===template)||templates[0],greeting=`A LITTLE WORLD FOR ${recipient||'YOU'}`;
 const changeTemplate=id=>{setTemplate(id);setSelected(null);};
 return <main className="shell">
  <header className="header"><div className="brand">LITTLE <span>WORLDS</span></div><div className="header-right">INTERACTIVE GREETING CARD · WORLD COLLECTION</div></header>
  <section className="hero"><div className="copy"><div className="kicker">A SMALL WORLD, JUST FOR YOU</div><h1>让一份心意，<br/><em>变成可以探索的世界。</em></h1><p>每一份祝福，都值得拥有自己的风景。挑选一个世界，拖动探索它，再点亮藏在其中的故事。</p>
   <label className="name-field">收件人名字<input value={recipient} onChange={e=>setRecipient(e.target.value)} maxLength={28}/></label><div className="microcopy">{greeting}</div>
   <div className="template-heading"><span>CHOOSE A WORLD</span><small>4个可探索主题</small></div>
   <div className="template-list">{templates.map((item,i)=><button key={item.id} className={template===item.id?'template-card active':'template-card'} onClick={()=>changeTemplate(item.id)}><span className="template-number">0{i+1}</span><span className="template-title">{item.name}</span><span className="template-en">{item.en}</span><span className="template-swatch">{item.palette.map(c=><i key={c} style={{background:c}}/>)}</span></button>)}</div>
  </div>
  <div className="scene-wrap"><div className="scene-top"><span>✦ {current.en}</span><span>DRAG TO EXPLORE</span></div><Scene template={template} onSelect={setSelected} selected={selected}/><div className="scene-bottom"><span>✧ 点击漂浮光点，打开一段故事</span><span>0{templates.findIndex(t=>t.id===template)+1} / 04</span></div></div></section>
  <section className="footer-row"><div><span className="status-dot"/> WORLD COLLECTION V0.3 <span className="muted">· React + Three.js + React Three Fiber</span></div><button className="letter-button" onClick={()=>setShowLetter(true)}>打开最后一封信 ↗</button></section>
  {selected&&<div className="modal-backdrop" onClick={()=>setSelected(null)}><article className="memory-modal" onClick={e=>e.stopPropagation()}><button className="x" onClick={()=>setSelected(null)}>×</button><div className="modal-icon" style={{color:selected.color}}>{selected.icon}</div><div className="modal-kicker">{selected.subtitle}</div><h2>{selected.title}</h2><p>{selected.body}</p><button className="modal-action" onClick={()=>setSelected(null)}>把这份回忆收好</button></article></div>}
  {showLetter&&<div className="modal-backdrop" onClick={()=>setShowLetter(false)}><article className="memory-modal letter-modal" onClick={e=>e.stopPropagation()}><button className="x" onClick={()=>setShowLetter(false)}>×</button><div className="modal-icon">♡</div><div className="modal-kicker">A LETTER FOR YOU</div><h2>亲爱的 {recipient||'你'}</h2><p>有些话平时不太容易说出口，所以我把它们藏进这个小小的世界里。<br/><br/>谢谢你，愿这份小小的心意，能让今天变得特别一点。<br/><br/>一直惦记着你的人</p><button className="modal-action" onClick={()=>setShowLetter(false)}>珍藏这封信</button></article></div>}
 </main>;
}
