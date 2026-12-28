import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, Html, OrbitControls, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';

const memories = [
  { id: 1, title: '那一天', subtitle: 'A little moment', body: '还记得那个特别的下午吗？阳光刚刚好，而我一直记得你的笑容。', color: '#f5d59a', position: [-1.65, 1.55, 0.65], icon: '✦' },
  { id: 2, title: '那些日子', subtitle: 'Our little days', body: '谢谢你出现在我的生活里。那些看似平常的日子，因为有你而变得不一样。', color: '#f4b9c5', position: [0.05, 1.4, 1.15], icon: '♡' },
  { id: 3, title: '想对你说', subtitle: 'A note for you', body: '愿我们以后还可以一起创造很多值得记住的故事。', color: '#b7d9e9', position: [1.55, 1.7, -0.35], icon: '☾' }
];

function Water() {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = -0.18 + Math.sin(clock.elapsedTime * 0.5) * 0.025;
      ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.16) * 0.012;
    }
  });
  return <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]} receiveShadow>
    <circleGeometry args={[8, 96]} />
    <meshStandardMaterial color="#17475c" roughness={0.28} metalness={0.22} />
  </mesh>;
}

function Island() {
  const group = useRef();
  useFrame(({ clock }) => {
    if (group.current) group.current.position.y = Math.sin(clock.elapsedTime * 0.7) * 0.045;
  });
  return <group ref={group}>
    <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[2.45, 1.78, 1.15, 9, 1]} />
      <meshStandardMaterial color="#294a52" roughness={0.92} flatShading />
    </mesh>
    <mesh position={[0, 1.03, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[2.48, 2.28, 0.28, 9, 1]} />
      <meshStandardMaterial color="#4b806d" roughness={0.95} flatShading />
    </mesh>
    <mesh position={[-0.9, 1.08, 0.15]} scale={[1.05, 0.35, 0.78]} castShadow>
      <sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color="#56866f" roughness={1} />
    </mesh>
    <mesh position={[0.9, 1.12, -0.25]} scale={[0.95, 0.3, 0.72]} castShadow>
      <sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color="#477762" roughness={1} />
    </mesh>
    <group position={[-0.72, 1.25, 0.28]}>
      <mesh position={[0, 0.35, 0]} castShadow><boxGeometry args={[0.72, 0.65, 0.62]} /><meshStandardMaterial color="#ead7b5" /></mesh>
      <mesh position={[0, 0.78, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[0.58, 0.52, 4]} /><meshStandardMaterial color="#a96860" roughness={0.8} /></mesh>
      <mesh position={[0.15, 0.32, 0.316]}><planeGeometry args={[0.16, 0.22]} /><meshStandardMaterial color="#ffd98d" emissive="#ffbd65" emissiveIntensity={1.4} /></mesh>
    </group>
    <group position={[1.35, 1.22, -0.55]}>
      <mesh position={[0, 0.56, 0]} castShadow><cylinderGeometry args={[0.18, 0.25, 1.12, 12]} /><meshStandardMaterial color="#f0e3ca" /></mesh>
      <mesh position={[0, 1.16, 0]}><cylinderGeometry args={[0.23, 0.23, 0.18, 12]} /><meshStandardMaterial color="#a95f5b" /></mesh>
      <mesh position={[0, 1.33, 0]}><sphereGeometry args={[0.12, 12, 12]} /><meshStandardMaterial color="#ffe6a4" emissive="#ffd27b" emissiveIntensity={2.8} /></mesh>
      <pointLight position={[0, 1.35, 0]} color="#ffd58c" intensity={1.2} distance={3.2} />
    </group>
    {[-1.65, -1.35, 0.95, 1.85].map((x, i) => <group key={i} position={[x, 1.16, i % 2 ? -0.8 : 0.85]} scale={i === 2 ? 0.8 : 1}>
      <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.055, 0.08, 0.5, 6]} /><meshStandardMaterial color="#624c3d" /></mesh>
      <mesh position={[0, 0.62, 0]}><coneGeometry args={[0.34, 0.82, 7]} /><meshStandardMaterial color="#285c50" roughness={1} flatShading /></mesh>
      <mesh position={[0, 0.94, 0]}><coneGeometry args={[0.24, 0.58, 7]} /><meshStandardMaterial color="#3d7860" roughness={1} flatShading /></mesh>
    </group>)}
  </group>;
}

function MemoryMarker({ item, onSelect, active }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = item.position[1] + Math.sin(clock.elapsedTime * 2 + item.id) * 0.08;
      ref.current.rotation.y += 0.004;
    }
  });
  return <group position={item.position}>
    <Float speed={2} rotationIntensity={0.15} floatIntensity={0.12}>
      <mesh ref={ref} onClick={(e) => { e.stopPropagation(); onSelect(item); }}>
        <sphereGeometry args={[0.19, 24, 24]} />
        <meshStandardMaterial color={item.color} emissive={item.color} emissiveIntensity={active ? 1.5 : 0.65} roughness={0.25} />
      </mesh>
      <mesh scale={active ? 1.8 : 1.45}>
        <sphereGeometry args={[0.19, 20, 20]} />
        <meshBasicMaterial color={item.color} transparent opacity={0.12} />
      </mesh>
      <Html distanceFactor={9} position={[0, 0.36, 0]} center>
        <button className="world-label" onClick={(e) => { e.stopPropagation(); onSelect(item); }}>{item.icon} {item.title}</button>
      </Html>
    </Float>
  </group>;
}

function Scene({ onSelect, selected }) {
  return <>
    <color attach="background" args={['#101a30']} />
    <fog attach="fog" args={['#101a30', 7, 18]} />
    <ambientLight intensity={0.65} color="#b9d1e8" />
    <directionalLight position={[-4, 7, 5]} intensity={2.1} color="#ffe4b6" castShadow shadow-mapSize={[1024, 1024]} />
    <pointLight position={[3, 4, -3]} intensity={1.1} color="#77b9d0" />
    <Stars radius={45} depth={25} count={850} factor={2.2} fade speed={0.35} />
    <Sparkles count={55} scale={[7, 3, 7]} size={2} speed={0.25} opacity={0.55} color="#f7dfad" />
    <Water /><Island />
    {memories.map(item => <MemoryMarker key={item.id} item={item} onSelect={onSelect} active={selected?.id === item.id} />)}
    <ContactShadows position={[0, -0.22, 0]} opacity={0.3} scale={9} blur={2.5} far={3} />
    <OrbitControls makeDefault minDistance={5.5} maxDistance={11} minPolarAngle={0.55} maxPolarAngle={1.38} enablePan={false} autoRotate autoRotateSpeed={0.35} />
  </>;
}

export default function App() {
  const [selected, setSelected] = useState(null);
  const [recipient, setRecipient] = useState('Someone Special');
  const [showLetter, setShowLetter] = useState(false);
  const greeting = useMemo(() => `A LITTLE WORLD FOR ${recipient || 'YOU'}`, [recipient]);
  return <main className="shell">
    <header className="header">
      <div className="brand">LITTLE <span>WORLDS</span></div>
      <div className="header-right">INTERACTIVE GREETING CARD · R3F TEMPLATE</div>
    </header>
    <section className="hero">
      <div className="copy">
        <div className="kicker">A SMALL WORLD, JUST FOR YOU</div>
        <h1>让一份心意，<br/><em>变成可以探索的世界。</em></h1>
        <p>拖动旋转小岛，点击漂浮的记忆光点。现在是可交互模板，之后可以替换成用户自己的照片、故事和祝福。</p>
        <label className="name-field">收件人名字<input value={recipient} onChange={e => setRecipient(e.target.value)} maxLength={28} /></label>
        <div className="microcopy">{greeting}</div>
      </div>
      <div className="scene-wrap">
        <div className="scene-top"><span>✦ THE MEMORY ISLAND</span><span>DRAG TO EXPLORE</span></div>
        <Canvas shadows dpr={[1, 1.7]} camera={{ position: [5.8, 4.8, 7.4], fov: 42 }}>
          <Scene onSelect={setSelected} selected={selected} />
        </Canvas>
        <div className="scene-bottom"><span>✧ 点击光点，打开一段故事</span><span>01 / 01</span></div>
      </div>
    </section>
    <section className="footer-row">
      <div><span className="status-dot"></span> SCENE TEMPLATE V0.1 <span className="muted">· React + Three.js + React Three Fiber</span></div>
      <button className="letter-button" onClick={() => setShowLetter(true)}>打开最后一封信 ↗</button>
    </section>
    {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}>
      <article className="memory-modal" onClick={e => e.stopPropagation()}>
        <button className="x" onClick={() => setSelected(null)}>×</button>
        <div className="modal-icon" style={{color:selected.color}}>{selected.icon}</div>
        <div className="modal-kicker">{selected.subtitle}</div>
        <h2>{selected.title}</h2>
        <p>{selected.body}</p>
        <button className="modal-action" onClick={() => setSelected(null)}>把这份回忆收好</button>
      </article>
    </div>}
    {showLetter && <div className="modal-backdrop" onClick={() => setShowLetter(false)}>
      <article className="memory-modal letter-modal" onClick={e => e.stopPropagation()}>
        <button className="x" onClick={() => setShowLetter(false)}>×</button>
        <div className="modal-icon">♡</div><div className="modal-kicker">A LETTER FOR YOU</div>
        <h2>亲爱的 {recipient || '你'}</h2>
        <p>有些话平时不太容易说出口，所以我把它们藏进这个小小的世界里。<br/><br/>谢谢你，愿这份小小的心意，能让今天变得特别一点。<br/><br/>一直惦记着你的人</p>
        <button className="modal-action" onClick={() => setShowLetter(false)}>珍藏这封信</button>
      </article>
    </div>}
  </main>;
}