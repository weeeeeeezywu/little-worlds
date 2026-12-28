import React, { useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Float, Html, OrbitControls, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';

const THEMES = [
  { id: 'island', name: '记忆岛屿', en: 'MEMORY ISLAND', subtitle: 'A quiet place for shared memories', sky: '#17243a', water: '#24566a', land: '#64866d', accent: '#f0d5a1', lights: ['那一天', '那些日子', '想对你说'] },
  { id: 'moon', name: '月光花园', en: 'MOON GARDEN', subtitle: 'A garden for wishes and wonder', sky: '#151a38', water: '#293b5a', land: '#7181a0', accent: '#d8d9ff', lights: ['许一个愿', '星空里的你', '我们的日子'] },
  { id: 'post', name: '云端邮局', en: 'CLOUD POST OFFICE', subtitle: 'A letter that finds its way to you', sky: '#9bbbc5', water: '#6d9ca6', land: '#8eaaa0', accent: '#ffe0ae', lights: ['一封信', '明信片', '听我说'] },
  { id: 'lighthouse', name: '海边灯塔', en: 'LIGHTHOUSE BAY', subtitle: 'A light that stays on for you', sky: '#132b43', water: '#1c5267', land: '#648a7b', accent: '#ffd79b', lights: ['给你的话', '海边回忆', '远方的声音'] }
];

const CONTENT = {
  island: [
    { type: 'photo', title: '那一天', subtitle: 'A little moment', body: '把一张珍贵的照片放在这里。', color: '#f3d59c', position: [-1.5, 2.05, 0.65], icon: '✦' },
    { type: 'voice', title: '那些日子', subtitle: 'Our little days', body: '谢谢你出现在我的生活里。', color: '#f2b9c8', position: [0.1, 2.25, 1.35], icon: '♫' },
    { type: 'message', title: '想对你说', subtitle: 'A note for you', body: '愿我们以后还可以一起创造很多值得记住的故事。', color: '#b7d9ec', position: [1.55, 2.15, -0.55], icon: '♡' }
  ],
  moon: [
    { type: 'message', title: '许一个愿', subtitle: 'A wish for you', body: '写下一句只属于你们的愿望。', color: '#d8d9ff', position: [-1.5, 2.15, 0.65], icon: '✧' },
    { type: 'photo', title: '星空里的你', subtitle: 'You in my universe', body: '把照片放进这颗星星。', color: '#f3d59c', position: [0.1, 2.3, 1.35], icon: '✦' },
    { type: 'date', title: '我们的日子', subtitle: 'A day to remember', body: '选择一个对你们重要的日期。', color: '#f2b9c8', position: [1.55, 2.15, -0.55], icon: '☾' }
  ],
  post: [
    { type: 'message', title: '一封信', subtitle: 'A letter for you', body: '把想说的话写进这封信。', color: '#f3d59c', position: [-1.5, 2.05, 0.65], icon: '✉' },
    { type: 'photo', title: '明信片', subtitle: 'Postcard from me', body: '一张照片，一句问候。', color: '#f2b9c8', position: [0.1, 2.25, 1.35], icon: '▧' },
    { type: 'voice', title: '听我说', subtitle: 'A voice just for you', body: '放进一段语音，让收件人听见你的声音。', color: '#b7d9ec', position: [1.55, 2.15, -0.55], icon: '♫' }
  ],
  lighthouse: [
    { type: 'message', title: '给你的话', subtitle: 'A little encouragement', body: '无论多远，总有一盏灯为你亮着。', color: '#f3d59c', position: [-1.5, 2.05, 0.65], icon: '✦' },
    { type: 'photo', title: '海边回忆', subtitle: 'By the sea', body: '把那次海边旅行留在这里。', color: '#f2b9c8', position: [0.1, 2.25, 1.35], icon: '▧' },
    { type: 'voice', title: '远方的声音', subtitle: 'A voice across the sea', body: '留下一段声音，像海风一样抵达。', color: '#b7d9ec', position: [1.55, 2.15, -0.55], icon: '♫' }
  ]
};

const ASSET_LIBRARY = [
  { id: 'tree', label: '松树', kind: 'tree', color: '#47745e' },
  { id: 'flower', label: '花丛', kind: 'flower', color: '#e8b8c7' },
  { id: 'rock', label: '岩石', kind: 'rock', color: '#7b8580' },
  { id: 'lantern', label: '灯笼', kind: 'lantern', color: '#f3c77d' },
  { id: 'cottage', label: '小屋', kind: 'cottage', color: '#e7d7bd' },
  { id: 'crystal', label: '水晶', kind: 'crystal', color: '#9ed8e2' }
];

function makeWorld(themeId) {
  const theme = THEMES.find((item) => item.id === themeId) || THEMES[0];
  return {
    themeId,
    recipient: 'Someone Special',
    environment: { time: themeId === 'post' ? 'day' : 'night', weather: 'clear', fog: 0.12, water: theme.water, land: theme.land },
    memories: CONTENT[themeId].map((item, index) => ({ ...item, id: `${themeId}-light-${index + 1}`, visible: true, scale: 1, content: item.body, mediaUrl: '', date: '' })),
    objects: [
      { id: 'house-1', kind: 'cottage', label: '小屋', position: [-0.65, 1.1, 0.15], scale: 1, rotation: 0, color: '#e7d7bd' },
      { id: 'tree-1', kind: 'tree', label: '树木', position: [-1.65, 1.1, -0.65], scale: 0.9, rotation: 0, color: '#47745e' },
      { id: 'tree-2', kind: 'tree', label: '树木', position: [1.55, 1.1, -0.75], scale: 0.75, rotation: 0.5, color: '#47745e' },
      { id: 'flower-1', kind: 'flower', label: '花丛', position: [0.9, 1.1, 0.85], scale: 0.9, rotation: 0, color: '#e8b8c7' },
      { id: 'lantern-1', kind: 'lantern', label: '灯笼', position: [-1.55, 1.1, 0.75], scale: 0.85, rotation: 0, color: '#f3c77d' }
    ]
  };
}

function IslandTerrain({ land }) {
  const geometry = useMemo(() => {
    const segments = 96;
    const rings = 8;
    const positions = [];
    const indices = [];
    for (let ring = 0; ring <= rings; ring += 1) {
      const t = ring / rings;
      const radius = THREE.MathUtils.lerp(2.45, 1.2, t);
      for (let i = 0; i <= segments; i += 1) {
        const angle = (i / segments) * Math.PI * 2;
        const irregular = 1 + 0.045 * Math.sin(angle * 3) + 0.025 * Math.cos(angle * 7) + 0.015 * Math.sin(angle * 11 + ring);
        const r = radius * irregular;
        const y = 1.08 - t * 1.25 + 0.035 * Math.sin(angle * 5) * (1 - t * 0.4);
        positions.push(Math.cos(angle) * r, y, Math.sin(angle) * r);
      }
    }
    for (let ring = 0; ring < rings; ring += 1) {
      for (let i = 0; i < segments; i += 1) {
        const a = ring * (segments + 1) + i;
        const b = a + segments + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const result = new THREE.BufferGeometry();
    result.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    result.setIndex(indices);
    result.computeVertexNormals();
    return result;
  }, []);

  return (
    <group>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial color="#354c50" roughness={1} flatShading />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 1.09, 0]} receiveShadow>
        <circleGeometry args={[2.42, 96]} />
        <meshStandardMaterial color={land} roughness={1} />
      </mesh>
      {[1.85, 1.45].map((radius, index) => (
        <mesh key={radius} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.56 - index * 0.24, 0]}>
          <ringGeometry args={[radius, radius + 0.06, 96]} />
          <meshStandardMaterial color={index === 0 ? '#b9a987' : '#52656a'} roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

function SceneObject({ item, selected, onSelect, onMove, onDragging }) {
  const objectRef = useRef();
  const dragRef = useRef({ active: false, plane: new THREE.Plane(), offset: new THREE.Vector3(), startY: 0, moved: false });
  const common = { color: item.color, roughness: 0.88 };
  let model = null;
  if (item.kind === 'tree') {
    model = <group><mesh position={[0, 0.28, 0]}><cylinderGeometry args={[0.055, 0.09, 0.55, 7]} /><meshStandardMaterial color="#795b43" /></mesh>{[0.58, 0.88, 1.15].map((height, index) => <mesh key={height} position={[0, height, 0]}><coneGeometry args={[0.39 - index * 0.075, 0.72 - index * 0.06, 8]} /><meshStandardMaterial {...common} flatShading /></mesh>)}</group>;
  } else if (item.kind === 'flower') {
    model = <group><mesh position={[0, 0.18, 0]}><cylinderGeometry args={[0.018, 0.025, 0.36, 6]} /><meshStandardMaterial color="#63845d" /></mesh>{[0, 1, 2, 3, 4].map((index) => <mesh key={index} position={[Math.cos(index * Math.PI * 0.4) * 0.09, 0.4, Math.sin(index * Math.PI * 0.4) * 0.09]} scale={[0.075, 0.04, 0.055]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial {...common} /></mesh>)}<mesh position={[0, 0.42, 0]}><sphereGeometry args={[0.045, 10, 8]} /><meshStandardMaterial color="#f6df9c" /></mesh></group>;
  } else if (item.kind === 'rock') {
    model = <mesh><dodecahedronGeometry args={[0.38, 0]} /><meshStandardMaterial {...common} flatShading /></mesh>;
  } else if (item.kind === 'lantern') {
    model = <group><mesh position={[0, 0.42, 0]}><cylinderGeometry args={[0.025, 0.04, 0.84, 7]} /><meshStandardMaterial color="#795d46" /></mesh><mesh position={[0, 0.88, 0]}><boxGeometry args={[0.24, 0.25, 0.24]} /><meshStandardMaterial color="#9a8060" metalness={0.2} /></mesh><mesh position={[0, 0.88, 0]}><boxGeometry args={[0.15, 0.16, 0.15]} /><meshStandardMaterial color={item.color} emissive={item.color} emissiveIntensity={1.4} /></mesh><pointLight position={[0, 0.9, 0]} color={item.color} intensity={0.45} distance={1.8} /></group>;
  } else if (item.kind === 'cottage') {
    model = <group><mesh position={[0, 0.38, 0]}><boxGeometry args={[0.86, 0.68, 0.72]} /><meshStandardMaterial {...common} /></mesh><mesh position={[0, 0.78, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.73, 0.62, 4]} /><meshStandardMaterial color="#a9675e" roughness={0.9} /></mesh><mesh position={[0.22, 0.43, 0.37]}><planeGeometry args={[0.18, 0.25]} /><meshStandardMaterial color="#ffc66f" emissive="#ffc66f" emissiveIntensity={1.2} /></mesh><mesh position={[0, 0.25, 0.38]}><boxGeometry args={[0.2, 0.38, 0.04]} /><meshStandardMaterial color="#795642" /></mesh></group>;
  } else {
    model = <mesh><octahedronGeometry args={[0.42, 0]} /><meshStandardMaterial color={item.color} emissive={item.color} emissiveIntensity={0.35} metalness={0.25} roughness={0.25} /></mesh>;
  }
  const finishDrag = (event) => {
    const drag = dragRef.current;
    if (!drag.active) return;
    drag.active = false;
    try { event.target.releasePointerCapture(event.pointerId); } catch (error) {}
    if (drag.moved && objectRef.current) onMove(item.id, objectRef.current.position.toArray());
    onDragging(false);
  };
  return <group ref={objectRef} position={item.position} rotation={[0, item.rotation, 0]} scale={item.scale}
    onPointerDown={(event) => {
      event.stopPropagation();
      onSelect(item.id);
      const drag = dragRef.current;
      const normal = event.camera.getWorldDirection(new THREE.Vector3());
      drag.plane.setFromNormalAndCoplanarPoint(normal, event.point);
      drag.startY = objectRef.current.position.y;
      drag.offset.copy(objectRef.current.position).sub(event.point);
      drag.active = true;
      drag.moved = false;
      try { event.target.setPointerCapture(event.pointerId); } catch (error) {}
      onDragging(true);
    }}
    onPointerMove={(event) => {
      const drag = dragRef.current;
      if (!drag.active || !objectRef.current) return;
      const hit = new THREE.Vector3();
      if (!event.ray.intersectPlane(drag.plane, hit)) return;
      const nextX = hit.x + drag.offset.x;
      const nextZ = hit.z + drag.offset.z;
      if (Math.abs(nextX - objectRef.current.position.x) + Math.abs(nextZ - objectRef.current.position.z) > 0.003) drag.moved = true;
      objectRef.current.position.set(THREE.MathUtils.clamp(nextX, -3.2, 3.2), drag.startY, THREE.MathUtils.clamp(nextZ, -3.2, 3.2));
    }}
    onPointerUp={finishDrag} onPointerCancel={finishDrag}
    onClick={(event) => { event.stopPropagation(); if (!dragRef.current.moved) onSelect(item.id); }}>
    {model}
    {selected && <mesh position={[0, 0.04, 0]}><ringGeometry args={[0.55, 0.59, 24]} /><meshBasicMaterial color="#f4d59c" side={THREE.DoubleSide} /></mesh>}
  </group>;
}
function FloatingLight({ item, active, onSelect }) {
  return (
    <Float speed={1.4} rotationIntensity={0.12} floatIntensity={0.16}>
      <group position={item.position} scale={item.scale}>
        <mesh onClick={(event) => { event.stopPropagation(); onSelect(item.id); }}>
          <sphereGeometry args={[0.14, 28, 28]} />
          <meshStandardMaterial color={item.color} emissive={item.color} emissiveIntensity={active ? 2.2 : 1.1} roughness={0.18} />
        </mesh>
        <mesh scale={1.65}>
          <sphereGeometry args={[0.14, 20, 20]} />
          <meshBasicMaterial color={item.color} transparent opacity={0.13} depthWrite={false} />
        </mesh>
        <Html distanceFactor={10} position={[0, 0.3, 0]} center>
          <button className="world-label" onClick={(event) => { event.stopPropagation(); onSelect(item.id); }}>{item.icon} {item.title}</button>
        </Html>
      </group>
    </Float>
  );
}

function WorldScene({ world, selectedObjectId, selectedLightId, onSelectObject, onSelectLight, onMoveObject, isDragging, setIsDragging }) {
  const theme = THEMES.find((item) => item.id === world.themeId) || THEMES[0];
  const background = world.environment.time === 'day' ? '#a9c8cf' : theme.sky;
  return (
    <>
      <color attach="background" args={[background]} />
      <fog attach="fog" args={[background, 7, 19 + world.environment.fog * 16]} />
      <ambientLight intensity={world.environment.time === 'day' ? 1.1 : 0.65} />
      <directionalLight position={[-4, 8, 5]} intensity={world.environment.time === 'day' ? 2.1 : 1.8} color={world.environment.time === 'day' ? '#fff0d5' : '#d4dcff'} castShadow shadow-mapSize={[512, 512]} />
      <directionalLight position={[4, 3, -5]} intensity={0.55} color="#8dc5d2" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.42, 0]}>
        <circleGeometry args={[9, 96]} />
        <meshStandardMaterial color={world.environment.water} roughness={0.25} metalness={0.2} />
      </mesh>
      <IslandTerrain land={world.environment.land} />
      {world.environment.weather === 'snow' && <Sparkles count={24} scale={[8, 5, 8]} size={2.2} speed={0.25} color="#eaf4ff" />}
      {world.environment.weather === 'stars' && <Stars radius={42} depth={25} count={420} factor={2.3} fade speed={0.2} />}
      {world.environment.weather === 'clear' && <Sparkles count={18} scale={[8, 4, 8]} size={1.8} speed={0.2} color={theme.accent} />}
      {world.objects.map((item) => <SceneObject key={item.id} item={item} selected={item.id === selectedObjectId} onSelect={onSelectObject} onMove={onMoveObject} onDragging={setIsDragging} />)}
      {world.memories.filter((item) => item.visible).map((item) => <FloatingLight key={item.id} item={item} active={item.id === selectedLightId} onSelect={onSelectLight} />)}
      <OrbitControls makeDefault enabled={!isDragging} minDistance={5.5} maxDistance={11.5} minPolarAngle={0.5} maxPolarAngle={1.4} enablePan={false} autoRotate={!selectedObjectId && !selectedLightId && !isDragging} autoRotateSpeed={0.13} />
    </>
  );
}

function WorldCanvas(props) {
  return (
    <Canvas dpr={1} camera={{ position: [5.8, 4.8, 7.4], fov: 40 }} gl={{ antialias: false, powerPreference: 'high-performance' }}>
      <WorldScene {...props} />
    </Canvas>
  );
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export default function App() {
  const [world, setWorld] = useState(() => makeWorld('island'));
  const [selectedLightId, setSelectedLightId] = useState(null);
  const [selectedObjectId, setSelectedObjectId] = useState(null);
  const [activeTab, setActiveTab] = useState('world');
  const [showPreview, setShowPreview] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const theme = THEMES.find((item) => item.id === world.themeId) || THEMES[0];
  const selectedLight = world.memories.find((item) => item.id === selectedLightId) || null;
  const selectedObject = world.objects.find((item) => item.id === selectedObjectId) || null;

  const updateWorld = (updater) => setWorld((current) => typeof updater === 'function' ? updater(current) : updater);
  const updateEnvironment = (key, value) => updateWorld((current) => ({ ...current, environment: { ...current.environment, [key]: value } }));
  const updateLight = (key, value) => updateWorld((current) => ({
    ...current,
    memories: current.memories.map((item) => item.id === selectedLightId ? { ...item, [key]: value } : item)
  }));
  const moveObject = (id, position) => updateWorld((current) => ({ ...current, objects: current.objects.map((item) => item.id === id ? { ...item, position } : item) }));
  const updateObject = (key, value) => updateWorld((current) => ({
    ...current,
    objects: current.objects.map((item) => item.id === selectedObjectId ? { ...item, [key]: value } : item)
  }));

  const changeTheme = (id) => {
    setWorld(makeWorld(id));
    setSelectedLightId(null);
    setSelectedObjectId(null);
  };

  const addAsset = (asset) => {
    const id = `${asset.id}-${Date.now()}`;
    updateWorld((current) => ({
      ...current,
      objects: [...current.objects, {
        id, kind: asset.kind, label: asset.label, position: [0, 1.1, 0], scale: 0.8, rotation: 0, color: asset.color
      }]
    }));
    setSelectedObjectId(id);
    setSelectedLightId(null);
  };

  const removeSelectedObject = () => {
    if (!selectedObjectId) return;
    updateWorld((current) => ({ ...current, objects: current.objects.filter((item) => item.id !== selectedObjectId) }));
    setSelectedObjectId(null);
  };

  const resetWorld = () => {
    setWorld(makeWorld(world.themeId));
    setSelectedObjectId(null);
    setSelectedLightId(null);
  };

  const exportWorld = () => {
    const data = JSON.stringify(world, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `little-world-${world.themeId}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const importWorld = (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!THEMES.some((item) => item.id === parsed.themeId) || !Array.isArray(parsed.memories) || !Array.isArray(parsed.objects) || !parsed.environment) {
          throw new Error('场景文件结构不正确');
        }
        setWorld(parsed);
        setSelectedLightId(null);
        setSelectedObjectId(null);
      } catch (error) {
        window.alert(error.message || '无法读取场景文件');
      }
      event.target.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top">LITTLE <span>WORLDS</span></a>
        <div className="topbar-meta">WORLD BUILDER <i /> INTERACTIVE GREETING CARD</div>
        <div className="topbar-actions">
          <button className="quiet-button" onClick={resetWorld}>重置场景</button>
          <label className="quiet-button import-button">导入<input type="file" accept="application/json,.json" onChange={importWorld} /></label>
          <button className="primary-button" onClick={exportWorld}>导出场景 ↗</button>
        </div>
      </header>

      <section className="workspace">
        <aside className="sidebar left-sidebar">
          <div className="panel-heading"><span>WORLD COLLECTION</span><small>01 — 04</small></div>
          <div className="theme-list">
            {THEMES.map((item, index) => (
              <button key={item.id} className={world.themeId === item.id ? 'theme-option selected' : 'theme-option'} onClick={() => changeTheme(item.id)}>
                <span className="theme-index">0{index + 1}</span>
                <span><b>{item.name}</b><small>{item.en}</small></span>
                <span className="theme-dot" style={{ background: item.accent }} />
              </button>
            ))}
          </div>

          <div className="panel-heading section-heading"><span>ASSET LIBRARY</span><small>ADD TO WORLD</small></div>
          <div className="asset-grid">
            {ASSET_LIBRARY.map((asset) => (
              <button className="asset-tile" key={asset.id} onClick={() => addAsset(asset)}>
                <span className="asset-preview" style={{ '--asset-color': asset.color }}>{asset.kind === 'tree' ? '♣' : asset.kind === 'flower' ? '✿' : asset.kind === 'rock' ? '◆' : asset.kind === 'lantern' ? '♨' : asset.kind === 'cottage' ? '⌂' : '✧'}</span>
                <span>{asset.label}</span>
                <small>＋ 添加</small>
              </button>
            ))}
          </div>
          <p className="asset-note">当前为内置程序化占位资产。下一阶段接入经过授权的 GLB 模型库。</p>
        </aside>

        <section className="viewport-column">
          <div className="viewport-toolbar">
            <div><span className="live-dot" /> {theme.en}<small>{theme.subtitle}</small></div>
            <div className="view-actions">
              <button className={activeTab === 'world' ? 'view-tab active' : 'view-tab'} onClick={() => setActiveTab('world')}>场景</button>
              <button className={activeTab === 'lights' ? 'view-tab active' : 'view-tab'} onClick={() => setActiveTab('lights')}>浮光</button>
              <button className="view-tab" onClick={() => setShowPreview(true)}>收件人预览 ↗</button>
            </div>
          </div>
          <div className="viewport">
            <WorldCanvas
              world={world}
              selectedObjectId={selectedObjectId}
              selectedLightId={selectedLightId}
              onSelectObject={(id) => { setSelectedObjectId(id); setSelectedLightId(null); }}
              onSelectLight={(id) => { setSelectedLightId(id); setSelectedObjectId(null); setActiveTab('lights'); }}
              onMoveObject={moveObject}
              isDragging={isDragging}
              setIsDragging={setIsDragging}
            />
            <div className="viewport-hint">拖动旋转 · 滚轮缩放 · 点击物件编辑</div>
            <div className="viewport-title"><span>✦</span> A LITTLE WORLD FOR {world.recipient || 'YOU'}</div>
          </div>
          <div className="viewport-footer"><span>SCENE OBJECTS <b>{world.objects.length}</b></span><span>FLOATING LIGHTS <b>{world.memories.length}</b></span><span>DRAG TO EXPLORE</span></div>
        </section>

        <aside className="sidebar right-sidebar">
          <div className="inspector-tabs">
            <button className={activeTab === 'world' ? 'inspector-tab active' : 'inspector-tab'} onClick={() => setActiveTab('world')}>场景设置</button>
            <button className={activeTab === 'lights' ? 'inspector-tab active' : 'inspector-tab'} onClick={() => setActiveTab('lights')}>浮光编辑</button>
            <button className={activeTab === 'objects' ? 'inspector-tab active' : 'inspector-tab'} onClick={() => setActiveTab('objects')}>物件编辑</button>
          </div>

          {activeTab === 'world' && (
            <div className="inspector-content">
              <div className="panel-heading"><span>WORLD SETTINGS</span><small>01 / ENVIRONMENT</small></div>
              <label className="field-label">收件人名字<input value={world.recipient} maxLength={28} onChange={(event) => updateWorld((current) => ({ ...current, recipient: event.target.value }))} /></label>
              <label className="field-label">时间氛围<select value={world.environment.time} onChange={(event) => updateEnvironment('time', event.target.value)}><option value="day">白昼</option><option value="sunset">黄昏</option><option value="night">夜晚</option></select></label>
              <label className="field-label">天气效果<select value={world.environment.weather} onChange={(event) => updateEnvironment('weather', event.target.value)}><option value="clear">微光粒子</option><option value="snow">飘雪</option><option value="stars">星空</option><option value="none">无</option></select></label>
              <label className="field-label">雾气强度 <b>{world.environment.fog.toFixed(2)}</b><input type="range" min="0" max="0.8" step="0.01" value={world.environment.fog} onChange={(event) => updateEnvironment('fog', Number(event.target.value))} /></label>
              <label className="field-label">岛屿颜色<input type="color" value={world.environment.land} onChange={(event) => updateEnvironment('land', event.target.value)} /></label>
              <label className="field-label">海水颜色<input type="color" value={world.environment.water} onChange={(event) => updateEnvironment('water', event.target.value)} /></label>
              <div className="inspector-callout">场景设置会实时应用到 3D 预览。选择左侧主题可以切换完整场景。</div>
            </div>
          )}

          {activeTab === 'lights' && (
            <div className="inspector-content">
              <div className="panel-heading"><span>FLOATING LIGHTS</span><small>3 PERSONAL MOMENTS</small></div>
              <div className="light-selector">
                {world.memories.map((item, index) => (
                  <button key={item.id} className={selectedLightId === item.id ? 'light-row active' : 'light-row'} onClick={() => { setSelectedLightId(item.id); setSelectedObjectId(null); }}>
                    <span className="light-number">0{index + 1}</span><span className="light-row-name">{item.title}<small>{item.type.toUpperCase()}</small></span><span className="light-color" style={{ background: item.color }} />
                  </button>
                ))}
              </div>
              {selectedLight ? (
                <div className="edit-form">
                  <div className="edit-form-title">EDIT MEMORY LIGHT</div>
                  <label className="field-label">标题<input value={selectedLight.title} maxLength={32} onChange={(event) => updateLight('title', event.target.value)} /></label>
                  <label className="field-label">副标题<input value={selectedLight.subtitle} maxLength={48} onChange={(event) => updateLight('subtitle', event.target.value)} /></label>
                  <label className="field-label">内容<textarea rows="4" value={selectedLight.content} maxLength={500} onChange={(event) => updateLight('content', event.target.value)} /></label>
                  <label className="field-label">内容类型<select value={selectedLight.type} onChange={(event) => updateLight('type', event.target.value)}><option value="photo">照片回忆</option><option value="voice">语音胶囊</option><option value="message">私人留言</option><option value="date">纪念日期</option></select></label>
                  {selectedLight.type === 'date' && <label className="field-label">纪念日期<input type="date" value={selectedLight.date} onChange={(event) => updateLight('date', event.target.value)} /></label>}
                  {(selectedLight.type === 'photo' || selectedLight.type === 'voice') && <label className="field-label">媒体 URL<input value={selectedLight.mediaUrl} placeholder="粘贴媒体链接（当前仅保存地址）" onChange={(event) => updateLight('mediaUrl', event.target.value)} /></label>}
                  <div className="field-row"><label className="field-label">光点颜色<input type="color" value={selectedLight.color} onChange={(event) => updateLight('color', event.target.value)} /></label><label className="field-label">大小<input type="range" min="0.6" max="1.8" step="0.05" value={selectedLight.scale} onChange={(event) => updateLight('scale', Number(event.target.value))} /></label></div>
                  <label className="toggle-row"><input type="checkbox" checked={selectedLight.visible} onChange={(event) => updateLight('visible', event.target.checked)} /> 在场景中显示</label>
                  <div className="field-row position-fields">
                    {['X', 'Y', 'Z'].map((axis, index) => <label className="field-label" key={axis}>{axis}<input type="number" step="0.1" value={selectedLight.position[index]} onChange={(event) => updateLight('position', selectedLight.position.map((value, i) => i === index ? clamp(Number(event.target.value), -3, 4) : value))} /></label>)}
                  </div>
                </div>
              ) : <p className="empty-state">选择一个浮光，编辑它的标题、内容、颜色、位置和显示状态。</p>}
            </div>
          )}

          {activeTab === 'objects' && (
            <div className="inspector-content">
              <div className="panel-heading"><span>OBJECT INSPECTOR</span><small>{world.objects.length} OBJECTS</small></div>
              <div className="object-list">
                {world.objects.map((item) => <button key={item.id} className={selectedObjectId === item.id ? 'object-row active' : 'object-row'} onClick={() => { setSelectedObjectId(item.id); setSelectedLightId(null); }}><span>{item.label}</span><small>{item.kind}</small></button>)}
              </div>
              {selectedObject ? (
                <div className="edit-form">
                  <div className="edit-form-title">EDIT OBJECT · {selectedObject.label}</div>
                  <label className="field-label">尺寸 <b>{selectedObject.scale.toFixed(2)}</b><input type="range" min="0.35" max="1.8" step="0.05" value={selectedObject.scale} onChange={(event) => updateObject('scale', Number(event.target.value))} /></label>
                  <label className="field-label">旋转 <b>{Math.round(selectedObject.rotation * 57.3)}°</b><input type="range" min="-3.14" max="3.14" step="0.05" value={selectedObject.rotation} onChange={(event) => updateObject('rotation', Number(event.target.value))} /></label>
                  <label className="field-label">颜色<input type="color" value={selectedObject.color} onChange={(event) => updateObject('color', event.target.value)} /></label>
                  <div className="field-row position-fields">
                    {['X', 'Y', 'Z'].map((axis, index) => <label className="field-label" key={axis}>{axis}<input type="number" step="0.1" value={selectedObject.position[index]} onChange={(event) => updateObject('position', selectedObject.position.map((value, i) => i === index ? clamp(Number(event.target.value), -3, 4) : value))} /></label>)}
                  </div>
                  <button className="danger-button" onClick={removeSelectedObject}>删除这个物件</button>
                </div>
              ) : <p className="empty-state">点击场景中的物件或从左侧资产库添加物件，然后在这里调整它。</p>}
            </div>
          )}
        </aside>
      </section>

      <footer className="bottom-bar"><span><i className="live-dot" /> WORLD BUILDER PROTOTYPE</span><span>场景可编辑 · 浮光可定制 · JSON 可导入导出</span><span>REACT THREE FIBER</span></footer>

      {showPreview && (
        <div className="preview-overlay" onClick={() => setShowPreview(false)}>
          <div className="preview-card" onClick={(event) => event.stopPropagation()}>
            <button className="preview-close" onClick={() => setShowPreview(false)}>×</button>
            <div className="preview-kicker">A LITTLE WORLD FOR</div>
            <h2>{world.recipient || 'YOU'}</h2>
            <p>{theme.subtitle}</p>
            <div className="preview-lights">
              {world.memories.filter((item) => item.visible).map((item) => (
                <button key={item.id} onClick={() => setSelectedLightId(item.id)}><span style={{ color: item.color }}>{item.icon}</span><b>{item.title}</b><small>{item.content}</small></button>
              ))}
            </div>
            <button className="primary-button" onClick={() => { setShowPreview(false); setActiveTab('lights'); }}>返回编辑</button>
          </div>
        </div>
      )}
    </main>
  );
}
