import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, Html, OrbitControls, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';

const templates = [
  { id: 'island', name: '记忆岛屿', en: 'MEMORY ISLAND', note: '一座藏着共同回忆的小岛', palette: ['#203e4c','#52806b','#e8d6b5'] },
  { id: 'moon', name: '月光花园', en: 'MOON GARDEN', note: '把温柔和祝福种进月光里', palette: ['#25344f','#62749a','#e7c9a2'] },
  { id: 'post', name: '云端邮局', en: 'CLOUD POST OFFICE', note: '一封漂浮在云海里的信', palette: ['#29485a','#8aa9b8','#f1d7aa'] },
  { id: 'lighthouse', name: '海边灯塔', en: 'LIGHTHOUSE BAY', note: '无论多远，总有一盏灯为你亮着', palette: ['#244653','#568477','#f0d5a7'] }
];

const memories = [
  { id: 1, title: '那一天', subtitle: 'A little moment', body: '还记得那个特别的下午吗？阳光刚刚好，而我一直记得你的笑容。', color: '#f4d59b', position: [-1.55, 1.9, 0.72], icon: '✦' },
  { id: 2, title: '那些日子', subtitle: 'Our little days', body: '谢谢你出现在我的生活里。那些看似平常的日子，因为有你而变得不一样。', color: '#f2b9c8', position: [0.15, 1.78, 1.28], icon: '♡' },
  { id: 3, title: '想对你说', subtitle: 'A note for you', body: '愿我们以后还可以一起创造很多值得记住的故事。', color: '#b7d9ec', position: [1.58, 2.02, -0.38], icon: '☾' }
];

function Water({ color = '#17475c' }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = -0.3 + Math.sin(clock.elapsedTime * 0.45) * 0.018;
      ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.12) * 0.008;
    }
  });
  return <group>
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, 0]}>
      <circleGeometry args={[8, 96]} />
      <meshStandardMaterial color={color} roughness={0.3} metalness={0.18} />
    </mesh>
    {[3.15, 3.8, 4.5].map((r, i) => <Ripple key={i} radius={r} delay={i * 1.7} />)}
  </group>;
}
function Ripple({ radius, delay }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    const t = (clock.elapsedTime * 0.12 + delay * 0.1) % 1;
    if (ref.current) { ref.current.scale.setScalar(0.82 + t * 0.35); ref.current.material.opacity = (1 - t) * 0.15; }
  });
  return <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.275, 0]}>
    <ringGeometry args={[radius, radius + 0.018, 96]} />
    <meshBasicMaterial color="#a6d8d5" transparent opacity={0.12} depthWrite={false} />
  </mesh>;
}

function IslandTerrain({ grass = '#52806b', rock = '#294a52', sand = '#d8c49d' }) {
  const geometry = useMemo(() => {
    const geo = new THREE.CylinderGeometry(2.45, 1.72, 1.18, 64, 8, false);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const a = Math.atan2(z, x);
      const wobble = 1 + 0.035 * Math.sin(a * 5 + 0.6) + 0.022 * Math.sin(a * 9 - 1.2);
      const radial = Math.sqrt(x*x + z*z);
      const f = radial > 0.001 ? wobble : 1;
      p.setXYZ(i, x * f, y + (y > 0.45 ? 0.025 * Math.sin(a * 6) : 0), z * f);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);
  return <group>
    <mesh geometry={geometry} position={[0, 0.48, 0]} castShadow receiveShadow>
      <meshStandardMaterial color={rock} roughness={0.96} flatShading />
    </mesh>
    <mesh position={[0, 1.075, 0]} scale={[1, 0.12, 1]} receiveShadow>
      <cylinderGeometry args={[2.42, 2.42, 0.12, 64]} />
      <meshStandardMaterial color={grass} roughness={1} />
    </mesh>
    <mesh position={[0, 0.91, 0]} scale={[1, 0.18, 1]}>
      <torusGeometry args={[2.34, 0.075, 8, 64]} />
      <meshStandardMaterial color={sand} roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.91, 0]} scale={[1, 0.16, 1]}>
      <torusGeometry args={[2.42, 0.035, 6, 64]} />
      <meshStandardMaterial color="#b5c6a0" roughness={1} />
    </mesh>
  </group>;
}

function Tree({ position, scale = 1, color = '#315f52', shape = 'pine' }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.22, 0]} castShadow><cylinderGeometry args={[0.055, 0.085, 0.48, 8]} /><meshStandardMaterial color="#725744" /></mesh>
    {shape === 'pine' ? <>
      <mesh position={[0, 0.55, 0]} castShadow><coneGeometry args={[0.34, 0.72, 9]} /><meshStandardMaterial color={color} roughness={1} flatShading /></mesh>
      <mesh position={[0, 0.86, 0]} castShadow><coneGeometry args={[0.25, 0.62, 9]} /><meshStandardMaterial color={color} roughness={1} flatShading /></mesh>
    </> : <>
      <mesh position={[0, 0.78, 0]} castShadow><icosahedronGeometry args={[0.42, 1]} /><meshStandardMaterial color={color} roughness={0.92} /></mesh>
      <mesh position={[0.24, 0.88, 0.06]} scale={0.65}><icosahedronGeometry args={[0.35, 1]} /><meshStandardMaterial color={color} roughness={0.92} /></mesh>
    </>}
  </group>;
}

function Cottage() {
  return <group position={[-0.72, 1.16, 0.22]}>
    <mesh position={[0, 0.37, 0]} castShadow><boxGeometry args={[0.78, 0.66, 0.68]} /><meshStandardMaterial color="#eadcc3" roughness={0.9} /></mesh>
    <mesh position={[0, 0.79, 0]} rotation={[0, Math.PI/4, 0]} castShadow><coneGeometry args={[0.66, 0.56, 4]} /><meshStandardMaterial color="#a9675e" roughness={0.88} /></mesh>
    <mesh position={[0.18, 0.34, 0.345]}><planeGeometry args={[0.17, 0.25]} /><meshStandardMaterial color="#ffd88d" emissive="#ffb95e" emissiveIntensity={1.2} /></mesh>
    <mesh position={[-0.18, 0.34, 0.345]}><planeGeometry args={[0.13, 0.2]} /><meshStandardMaterial color="#9b7561" /></mesh>
    <mesh position={[0, 0.12, 0.37]}><boxGeometry args={[0.22, 0.32, 0.035]} /><meshStandardMaterial color="#8a6452" /></mesh>
  </group>;
}
function Lighthouse() {
  const light = useRef();
  useFrame(({ clock }) => { if (light.current) light.current.rotation.y = clock.elapsedTime * 0.22; });
  return <group position={[1.2, 1.12, -0.55]}>
    <mesh position={[0, 0.62, 0]} castShadow><cylinderGeometry args={[0.2, 0.29, 1.24, 16]} /><meshStandardMaterial color="#f0e6d1" roughness={0.8} /></mesh>
    <mesh position={[0, 1.28, 0]}><cylinderGeometry args={[0.26, 0.26, 0.2, 12]} /><meshStandardMaterial color="#a95f5b" /></mesh>
    <mesh position={[0, 1.45, 0]}><sphereGeometry args={[0.13, 16, 16]} /><meshStandardMaterial color="#ffe6a4" emissive="#ffd27b" emissiveIntensity={3} /></mesh>
    <group ref={light} position={[0, 1.43, 0]}><pointLight color="#ffd58c" intensity={2.2} distance={4.5} /></group>
    <mesh position={[0, 1.06, 0.205]}><boxGeometry args={[0.13, 0.17, 0.02]} /><meshStandardMaterial color="#86b4bf" emissive="#6aa7b8" emissiveIntensity={0.35} /></mesh>
  </group>;
}
function Flower({ position, color = '#f2c6d0', scale = 1 }) {
  return <group position={position} scale={scale}>
    <mesh position={[0,0.12,0]}><cylinderGeometry args={[0.012,0.018,0.24,5]} /><meshStandardMaterial color="#628568" /></mesh>
    {[0,1,2,3,4].map(i => <mesh key={i} position={[Math.cos(i*Math.PI*2/5)*0.075,0.28,Math.sin(i*Math.PI*2/5)*0.075]} scale={[0.07,0.035,0.05]} rotation={[0, i*Math.PI*2/5, 0]}><sphereGeometry args={[1,10,8]} /><meshStandardMaterial color={color} /></mesh>)}
    <mesh position={[0,0.29,0]}><sphereGeometry args={[0.045,10,10]} /><meshStandardMaterial color="#f6df9c" /></mesh>
  </group>;
}

function MoonArch() {
  return <group position={[0.7,1.2,-0.85]}>
    <mesh position={[0,0.55,0]}><torusGeometry args={[0.72,0.105,12,48,Math.PI]} /><meshStandardMaterial color="#d6c6a0" metalness={0.25} roughness={0.55} /></mesh>
    <mesh position={[-0.72,0.28,0]}><cylinderGeometry args={[0.1,0.1,0.58,12]} /><meshStandardMaterial color="#d6c6a0" /></mesh>
    <mesh position={[0.72,0.28,0]}><cylinderGeometry args={[0.1,0.1,0.58,12]} /><meshStandardMaterial color="#d6c6a0" /></mesh>
    <mesh position={[0,1.28,0]}><torusGeometry args={[0.2,0.045,10,32]} /><meshStandardMaterial color="#f2d99e" emissive="#e8c77d" emissiveIntensity={0.6} /></mesh>
  </group>;
}
function Mailbox() {
  return <group position={[0.95,1.15,0.2]}>
    <mesh position={[0,0.38,0]}><cylinderGeometry args={[0.055,0.055,0.75,8]} /><meshStandardMaterial color="#765b4b" /></mesh>
    <mesh position={[0,0.78,0]}><boxGeometry args={[0.55,0.42,0.42]} /><meshStandardMaterial color="#c66f65" roughness={0.7} /></mesh>
    <mesh position={[0,1.04,0]}><sphereGeometry args={[0.28,16,12]} /><meshStandardMaterial color="#c66f65" roughness={0.7} /></mesh>
    <mesh position={[0,0.82,0.22]}><boxGeometry args={[0.25,0.035,0.02]} /><meshStandardMaterial color="#f5d9a2" /></mesh>
    <mesh position={[0.31,1.1,0]}><boxGeometry args={[0.035,0.35,0.035]} /><meshStandardMaterial color="#f5d9a2" /></mesh>
  </group>;
}
function Dock() {
  return <group position={[0.2,0.98,1.9]} rotation={[0,0.08,0]}>
    {[0,1,2,3,4].map(i => <mesh key={i} position={[0,0.03,i*0.17]} castShadow><boxGeometry args={[0.78,0.09,0.14]} /><meshStandardMaterial color={i%2?'#9b795d':'#b18b68'} /></mesh>)}
    {[-0.32,0.32].map(x => <mesh key={x} position={[x,-0.17,0.33]}><cylinderGeometry args={[0.055,0.065,0.52,8]} /><meshStandardMaterial color="#775d49" /></mesh>)}
  </group>;
}
function Clouds() {
  return <group>
    {[-2.9,2.7].map((x,i)=><group key={i} position={[x,1.0,-1.7+i*0.4]}><mesh scale={[1.1,.38,.55]}><sphereGeometry args={[1,20,14]}/><meshStandardMaterial color="#d8e5e7" transparent opacity={0.7}/></mesh><mesh position={[.55,.1,0]} scale={[.62,.34,.42]}><sphereGeometry args={[1,16,12]}/><meshStandardMaterial color="#e5edef" transparent opacity={0.72}/></mesh></group>)}
  </group>;
}

function MemoryMarker({ item, onSelect, active }) {
  const ref = useRef();
  useFrame(({ clock }) => { if (ref.current) { ref.current.position.y = item.position[1] + Math.sin(clock.elapsedTime * 1.7 + item.id) * 0.075; ref.current.rotation.y += 0.003; } });
  return <group position={item.position}>
    <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.08}>
      <mesh ref={ref} onClick={(e) => { e.stopPropagation(); onSelect(item); }}>
        <sphereGeometry args={[0.16, 28, 28]} />
        <meshStandardMaterial color={item.color} emissive={item.color} emissiveIntensity={active ? 1.7 : 0.75} roughness={0.2} metalness={0.1} />
      </mesh>
      <mesh scale={active ? 1.8 : 1.45}><sphereGeometry args={[0.16, 20, 20]} /><meshBasicMaterial color={item.color} transparent opacity={0.12} depthWrite={false} /></mesh>
      <Html distanceFactor={10} position={[0,0.32,0]} center><button className="world-label" onClick={(e)=>{e.stopPropagation();onSelect(item);}}>{item.icon} {item.title}</button></Html>
    </Float>
  </group>;
}

function SceneContent({ template, onSelect, selected }) {
  const isMoon = template === 'moon', isPost = template === 'post', isLight = template === 'lighthouse';
  const palette = isMoon ? { sky:'#111a35', water:'#24334f', grass:'#66769a', rock:'#303b59' }
    : isPost ? { sky:'#8aaab9', water:'#426c7c', grass:'#78a4a5', rock:'#365b68' }
    : isLight ? { sky:'#10263b', water:'#17475c', grass:'#568477', rock:'#294a52' }
    : { sky:'#101a30', water:'#17475c', grass:'#52806b', rock:'#294a52' };
  return <>
    <color attach="background" args={[palette.sky]} />
    <fog attach="fog" args={[palette.sky, 8, 19]} />
    <ambientLight intensity={isPost ? 1.0 : 0.62} color={isPost ? '#e3f2f1' : '#c2d4e8'} />
    <directionalLight position={[-4,8,5]} intensity={isPost ? 1.65 : 2.15} color={isMoon ? '#c8d6ff' : '#ffe5c1'} castShadow shadow-mapSize={[1024,1024]} />
    <pointLight position={[3,4,-3]} intensity={1.1} color={isMoon ? '#a5b8ff' : '#78c1d0'} />
    {isMoon ? <><Stars radius={42} depth={25} count={1250} factor={2.4} fade speed={0.25}/><Sparkles count={100} scale={[7,4,7]} size={2.2} speed={0.2} color="#c8d6ff"/></> :
      isPost ? <><Sparkles count={120} scale={[8,5,8]} size={3} speed={0.35} color="#fff0d6"/><Clouds/></> :
      <><Stars radius={42} depth={25} count={isLight ? 650 : 850} factor={2} fade speed={0.25}/><Sparkles count={70} scale={[7,3.5,7]} size={2} speed={0.22} color="#f7dfad"/></>}
    <Water color={palette.water}/>
    <group position={[0,Math.sin(0)*0,0]}>
      <IslandTerrain grass={palette.grass} rock={palette.rock}/>
      {isMoon ? <>
        <MoonArch/>
        {[-1.6,-1.2,-.85,1.2,1.65].map((x,i)=><Flower key={i} position={[x,1.16,i%2?-.8:.75]} color={i%2?'#f0d5a4':'#c6c8f0'} scale={0.8+i%2*.25}/>)}
        <Tree position={[-1.55,1.12,-.65]} color="#536b88" shape="round" scale={.9}/>
        <mesh position={[-.8,1.12,-.55]} scale={[.72,.07,.48]}><sphereGeometry args={[1,24,16]}/><meshStandardMaterial color="#718db1" metalness={.35} roughness={.25}/></mesh>
      </> : isPost ? <>
        <Mailbox/>
        <Cottage/>
        {[-1.7,-1.35,1.55].map((x,i)=><Tree key={i} position={[x,1.12,i%2?-.8:.7]} color="#608d83" scale={.78}/>)}
        <mesh position={[-1.45,2.2,-.5]}><sphereGeometry args={[.24,18,14]}/><meshStandardMaterial color="#f0d5a4" emissive="#f0d5a4" emissiveIntensity={.45}/></mesh>
      </> : isLight ? <>
        <Lighthouse/><Dock/><Cottage/>
        {[-1.7,-1.35,.7].map((x,i)=><Tree key={i} position={[x,1.12,i%2?-.8:.7]} color="#3d705f" scale={.82}/>)}
        <mesh position={[1.22,2.65,-.55]}><coneGeometry args={[.38,1.25,32,1,true]} /><meshBasicMaterial color="#ffe5a2" transparent opacity={.075} side={THREE.DoubleSide} depthWrite={false}/></mesh>
      </> : <>
        <Cottage/>
        <Lighthouse/>
        {[-1.72,-1.35,.95,1.82].map((x,i)=><Tree key={i} position={[x,1.12,i%2?-.8:.82]} scale={i===2?.8:1} color={i%2?'#3c765f':'#2d6255'}/>)}
        {[-.2,.35,1.0].map((x,i)=><Flower key={i} position={[x,1.15,1.35]} color={i%2?'#e8b6c7':'#f0d59b'} scale={.65}/>)}
      </>}
    </group>
    {memories.map(item=><MemoryMarker key={item.id} item={{...item, position:[item.position[0],item.position[1]+(isMoon ? 0.15 : 0),item.position[2]]}} onSelect={onSelect} active={selected?.id===item.id}/>)}
    <ContactShadows position={[0,-.28,0]} opacity={.27} scale={9} blur={2.8} far={3}/>
    <OrbitControls makeDefault minDistance={5.6} maxDistance={11.5} minPolarAngle={.55} maxPolarAngle={1.38} enablePan={false} autoRotate autoRotateSpeed={.22} />
  </>;
}

function Scene({ template, onSelect, selected }) {
  return <Canvas shadows dpr={[1,1.5]} camera={{position:[5.8,4.8,7.4],fov:40}} gl={{antialias:true, powerPreference:'high-performance'}}>
    <SceneContent template={template} onSelect={onSelect} selected={selected}/>
  </Canvas>;
}

export default function App() {
  const [selected, setSelected] = useState(null);
  const [recipient, setRecipient] = useState('Someone Special');
  const [showLetter, setShowLetter] = useState(false);
  const [template, setTemplate] = useState('island');
  const current = templates.find(t=>t.id===template) || templates[0];
  const greeting = useMemo(()=>`A LITTLE WORLD FOR ${recipient || 'YOU'}`,[recipient]);
  const changeTemplate = (id)=>{setTemplate(id);setSelected(null);};
  return <main className="shell">
    <header className="header"><div className="brand">LITTLE <span>WORLDS</span></div><div className="header-right">INTERACTIVE GREETING CARD · WORLD COLLECTION</div></header>
    <section className="hero">
      <div className="copy">
        <div className="kicker">A SMALL WORLD, JUST FOR YOU</div>
        <h1>让一份心意，<br/><em>变成可以探索的世界。</em></h1>
        <p>每一份祝福，都值得拥有自己的风景。挑选一个世界，拖动探索它，再点亮藏在其中的故事。</p>
        <label className="name-field">收件人名字<input value={recipient} onChange={e=>setRecipient(e.target.value)} maxLength={28}/></label>
        <div className="microcopy">{greeting}</div>
        <div className="template-heading"><span>CHOOSE A WORLD</span><small>4个可探索主题</small></div>
        <div className="template-list">
          {templates.map((item,i)=><button key={item.id} className={template===item.id?'template-card active':'template-card'} onClick={()=>changeTemplate(item.id)}>
            <span className="template-number">0{i+1}</span><span className="template-title">{item.name}</span><span className="template-en">{item.en}</span><span className="template-swatch">{item.palette.map(c=><i key={c} style={{background:c}}/>)}</span>
          </button>)}
        </div>
      </div>
      <div className="scene-wrap">
        <div className="scene-top"><span>✦ {current.en}</span><span>DRAG TO EXPLORE</span></div>
        <Scene template={template} onSelect={setSelected} selected={selected}/>
        <div className="scene-bottom"><span>✧ 点击漂浮光点，打开一段故事</span><span>0{templates.findIndex(t=>t.id===template)+1} / 04</span></div>
      </div>
    </section>
    <section className="footer-row"><div><span className="status-dot"/> WORLD COLLECTION V0.2 <span className="muted">· React + Three.js + React Three Fiber</span></div><button className="letter-button" onClick={()=>setShowLetter(true)}>打开最后一封信 ↗</button></section>
    {selected && <div className="modal-backdrop" onClick={()=>setSelected(null)}><article className="memory-modal" onClick={e=>e.stopPropagation()}><button className="x" onClick={()=>setSelected(null)}>×</button><div className="modal-icon" style={{color:selected.color}}>{selected.icon}</div><div className="modal-kicker">{selected.subtitle}</div><h2>{selected.title}</h2><p>{selected.body}</p><button className="modal-action" onClick={()=>setSelected(null)}>把这份回忆收好</button></article></div>}
    {showLetter && <div className="modal-backdrop" onClick={()=>setShowLetter(false)}><article className="memory-modal letter-modal" onClick={e=>e.stopPropagation()}><button className="x" onClick={()=>setShowLetter(false)}>×</button><div className="modal-icon">♡</div><div className="modal-kicker">A LETTER FOR YOU</div><h2>亲爱的 {recipient||'你'}</h2><p>有些话平时不太容易说出口，所以我把它们藏进这个小小的世界里。<br/><br/>谢谢你，愿这份小小的心意，能让今天变得特别一点。<br/><br/>一直惦记着你的人</p><button className="modal-action" onClick={()=>setShowLetter(false)}>珍藏这封信</button></article></div>}
  </main>;
}
