"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Grid, OrbitControls, TransformControls } from "@react-three/drei";
import { Box, Circle, Cone, Cuboid, Download, Focus, Grid3X3, Move, Rotate3D, Save, Trash2 } from "lucide-react";
import * as THREE from "three";

type Shape = "box" | "sphere" | "cylinder";
type WorldObject = { id: string; name: string; shape: Shape; position: [number, number, number]; rotation: [number, number, number]; scale: [number, number, number]; color: string };
type Mode = "translate" | "rotate" | "scale";

const initialObjects: WorldObject[] = [
  { id: "ground", name: "Ground", shape: "box", position: [0, -0.12, 0], rotation: [0, 0, 0], scale: [18, 0.2, 18], color: "#697786" }
];

function SceneObject({ item, selected, mode, onSelect, onTransform }: { item: WorldObject; selected: boolean; mode: Mode; onSelect: () => void; onTransform: (position: [number, number, number], rotation: [number, number, number], scale: [number, number, number]) => void }) {
  const ref = useRef<THREE.Group>(null);
  const geometry = item.shape === "sphere" ? <sphereGeometry args={[0.5, 32, 24]} /> : item.shape === "cylinder" ? <cylinderGeometry args={[0.5, 0.5, 1, 24]} /> : <boxGeometry args={[1, 1, 1]} />;
  return (
    <>
      {selected ? (
        <TransformControls mode={mode} onObjectChange={() => { const o = ref.current; if (o) onTransform([o.position.x, o.position.y, o.position.z], [o.rotation.x, o.rotation.y, o.rotation.z], [o.scale.x, o.scale.y, o.scale.z]); }}>
          <group ref={ref} position={item.position} rotation={item.rotation} scale={item.scale} onClick={(event) => { event.stopPropagation(); onSelect(); }}>
            <mesh castShadow receiveShadow>
              {geometry}
              <meshStandardMaterial color={item.color} roughness={0.72} />
            </mesh>
          </group>
        </TransformControls>
      ) : (
        <group ref={ref} position={item.position} rotation={item.rotation} scale={item.scale} onClick={(event) => { event.stopPropagation(); onSelect(); }}>
          <mesh castShadow receiveShadow>
            {geometry}
            <meshStandardMaterial color={item.color} roughness={0.72} />
          </mesh>
        </group>
      )}
    </>
  );
}

function WorldCanvas({ objects, selectedId, mode, onSelect, onTransform, showGrid }: { objects: WorldObject[]; selectedId: string | null; mode: Mode; onSelect: (id: string | null) => void; onTransform: (id: string, position: [number, number, number], rotation: [number, number, number], scale: [number, number, number]) => void; showGrid: boolean }) {
  return (
    <Canvas shadows camera={{ position: [12, 10, 14], fov: 45 }} onPointerMissed={() => onSelect(null)}>
      <color attach="background" args={["#202630"]} />
      <fog attach="fog" args={["#202630", 28, 65]} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[8, 14, 7]} intensity={2.1} castShadow shadow-mapSize={[2048, 2048]} />
      <hemisphereLight args={["#c9dcff", "#414b55", 0.55]} />
      {objects.map((item) => (
        <SceneObject key={item.id} item={item} selected={selectedId === item.id} mode={mode} onSelect={() => onSelect(item.id)} onTransform={(p, r, s) => onTransform(item.id, p, r, s)} />
      ))}
      {showGrid && <Grid position={[0, 0.002, 0]} args={[40, 40]} cellSize={1} cellThickness={0.55} cellColor="#566170" sectionSize={5} sectionThickness={1.1} sectionColor="#8292a8" fadeDistance={45} infiniteGrid />}
      <OrbitControls makeDefault minDistance={3} maxDistance={65} maxPolarAngle={Math.PI / 2 - 0.035} />
    </Canvas>
  );
}

export default function Home() {
  const [objects, setObjects] = useState<WorldObject[]>(initialObjects);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("translate");
  const [showGrid, setShowGrid] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem("eizora-map-studio-project");
    if (raw) {
      try { const parsed = JSON.parse(raw) as WorldObject[]; if (Array.isArray(parsed)) setObjects(parsed); } catch { /* Ignore invalid local project data. */ }
    }
  }, []);

  const selected = useMemo(() => objects.find((item) => item.id === selectedId) ?? null, [objects, selectedId]);

  function addObject(shape: Shape) {
    const count = objects.filter((item) => item.shape === shape).length + 1;
    const name = shape === "box" ? `Cube ${count}` : shape === "sphere" ? `Sphere ${count}` : `Cylinder ${count}`;
    const item: WorldObject = { id: crypto.randomUUID(), name, shape, position: [0, 0.5, 0], rotation: [0, 0, 0], scale: [1, 1, 1], color: shape === "box" ? "#8eafe8" : shape === "sphere" ? "#e6b77c" : "#91c6ad" };
    setObjects((current) => [...current, item]);
    setSelectedId(item.id);
  }

  function updateSelected(patch: Partial<WorldObject>) {
    if (!selectedId) return;
    setObjects((current) => current.map((item) => item.id === selectedId ? { ...item, ...patch } : item));
  }

  function updateTransform(id: string, position: [number, number, number], rotation: [number, number, number], scale: [number, number, number]) {
    setObjects((current) => current.map((item) => item.id === id ? { ...item, position, rotation, scale } : item));
  }

  function saveProject() {
    localStorage.setItem("eizora-map-studio-project", JSON.stringify(objects));
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  function deleteSelected() {
    if (!selectedId || selectedId === "ground") return;
    setObjects((current) => current.filter((item) => item.id !== selectedId));
    setSelectedId(null);
  }

  function exportProject() {
    const blob = new Blob([JSON.stringify({ name: "Untitled World", objects }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "eizora-world-project.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="editor">
      <header className="topbar">
        <div style={{ display: "flex", alignItems: "center" }}>
          <div className="brand"><div className="brand-mark">E</div><span>EIZORA <span style={{ color: "#91b9ff" }}>MAP STUDIO</span></span></div>
          <div className="project-name">Untitled World</div>
        </div>
        <div className="top-actions">
          <button className="btn" onClick={() => setShowGrid((value) => !value)}><Grid3X3 size={13} /><span>Grid</span></button>
          <button className="btn" onClick={exportProject}><Download size={13} /><span>Export JSON</span></button>
          <button className="btn primary" onClick={saveProject}><Save size={13} /><span>{saved ? "Saved" : "Save project"}</span></button>
        </div>
      </header>

      <div className="workspace">
        <aside className="sidebar left">
          <section className="panel-section">
            <div className="panel-heading"><span>Build</span><span className="panel-sub">Primitives</span></div>
            <div className="asset-grid">
              <button className="asset-btn" onClick={() => addObject("box")}><Box className="asset-icon" /><span>Cube</span></button>
              <button className="asset-btn" onClick={() => addObject("sphere")}><Circle className="asset-icon" /><span>Sphere</span></button>
              <button className="asset-btn" onClick={() => addObject("cylinder")}><Cone className="asset-icon" /><span>Cylinder</span></button>
              <button className="asset-btn" onClick={() => addObject("box")}><Cuboid className="asset-icon" /><span>Block</span></button>
            </div>
          </section>
          <section className="panel-section" style={{ flex: 1, overflow: "auto" }}>
            <div className="panel-heading"><span>Scene</span><span className="panel-sub">{objects.length} objects</span></div>
            <div className="scene-list">
              {objects.map((item) => <button key={item.id} className={`scene-item ${selectedId === item.id ? "selected" : ""}`} onClick={() => setSelectedId(item.id)}><span className="scene-dot" />{item.name}</button>)}
            </div>
          </section>
          <section className="panel-section"><div className="panel-sub">MAP STUDIO · 0.1.0</div></section>
        </aside>

        <section className="viewport-wrap">
          <div className="viewport-toolbar">
            <button className={`btn ${mode === "translate" ? "active" : ""}`} onClick={() => setMode("translate")} title="Move"><Move size={13} /></button>
            <button className={`btn ${mode === "rotate" ? "active" : ""}`} onClick={() => setMode("rotate")} title="Rotate"><Rotate3D size={13} /></button>
            <button className={`btn ${mode === "scale" ? "active" : ""}`} onClick={() => setMode("scale")} title="Scale"><Focus size={13} /></button>
          </div>
          <div className="viewport">
            <WorldCanvas objects={objects} selectedId={selectedId} mode={mode} onSelect={setSelectedId} onTransform={updateTransform} showGrid={showGrid} />
          </div>
          <div className="viewport-hint">LEFT DRAG · ORBIT &nbsp; / &nbsp; RIGHT DRAG · PAN &nbsp; / &nbsp; SCROLL · ZOOM</div>
        </section>

        <aside className="sidebar right">
          <section className="panel-section">
            <div className="panel-heading"><span>Inspector</span><span className="panel-sub">{selected ? "Selected" : "—"}</span></div>
            {selected ? <>
              <div className="field"><label>OBJECT NAME</label><input value={selected.name} onChange={(event) => updateSelected({ name: event.target.value })} /></div>
              <div className="field"><label>COLOR</label><input type="color" value={selected.color} onChange={(event) => updateSelected({ color: event.target.value })} /></div>
              <div className="inspector-note">Use the viewport gizmo to transform this object. Changes are reflected in the scene.</div>
              {selected.id !== "ground" && <button className="btn" style={{ marginTop: 18, width: "100%", color: "#f19a9a" }} onClick={deleteSelected}><Trash2 size={13} /> Delete object</button>}
            </> : <div className="inspector-note">Select an object in the scene or viewport to inspect its properties.</div>}
          </section>
          <section className="panel-section">
            <div className="panel-heading">Project</div>
            <div className="inspector-note">Your world is stored in this browser when you save. Export a JSON project file to keep a portable copy.</div>
          </section>
        </aside>
      </div>
      <footer className="statusbar"><span>WORLD EDITOR · LOCAL PROJECT</span><span>{objects.length} OBJECTS &nbsp; · &nbsp; {showGrid ? "GRID ON" : "GRID OFF"}</span></footer>
    </main>
  );
}