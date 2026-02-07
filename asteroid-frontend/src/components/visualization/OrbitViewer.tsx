'use client';

import React, { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Sphere, MeshDistortMaterial, Text } from '@react-three/drei';
import * as THREE from 'three';
import { X, Shield, Zap, Target, Activity } from 'lucide-react';
import { CELESTIAL_DATA, CelestialInfo, PLANETS } from '@/constants/celestialData';

interface Asteroid {
    id: string;
    name: string;
    is_potentially_hazardous: boolean;
    close_approach_data: Array<{
        miss_distance: { kilometers: string };
        relative_velocity: { kilometers_per_hour: string };
    }>;
}

interface OrbitViewerProps {
    asteroids: Asteroid[];
    selectedObject?: CelestialInfo | null;
    onSelect?: (data: CelestialInfo | null) => void;
}

function AtmosphereGlow({ color, size }: { color: string, size: number }) {
    return (
        <Sphere args={[size * 1.25, 32, 32]}>
            <meshBasicMaterial color={color} transparent opacity={0.15} side={THREE.BackSide} />
        </Sphere>
    );
}

function Sun({ onSelect }: { onSelect: (data: CelestialInfo) => void }) {
    return (
        <group onPointerDown={(e) => { e.stopPropagation(); onSelect(CELESTIAL_DATA['sun']); }}>
            <Sphere args={[2.5, 32, 32]}>
                <MeshDistortMaterial
                    emissive="#fbbf24"
                    emissiveIntensity={2}
                    color="#f59e0b"
                    speed={2}
                    distort={0.2}
                />
            </Sphere>
            <AtmosphereGlow color="#fbbf24" size={2.5} />
            <pointLight intensity={3} color="#fbbf24" distance={300} decay={2} />
        </group>
    );
}

function Planet({ name, color, orbitRadius, speed, size, children, onSelect }: {
    name: string,
    color: string,
    orbitRadius: number,
    speed: number,
    size: number,
    children?: React.ReactNode,
    onSelect: (data: CelestialInfo) => void
}) {
    const groupRef = useRef<THREE.Group>(null);
    const id = name.toLowerCase();

    useFrame(({ clock }) => {
        if (groupRef.current) {
            const t = clock.getElapsedTime() * speed;
            groupRef.current.position.x = Math.cos(t) * orbitRadius;
            groupRef.current.position.z = Math.sin(t) * orbitRadius;
        }
    });

    return (
        <group>
            {/* Orbital Path */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[orbitRadius - 0.03, orbitRadius + 0.03, 128]} />
                <meshBasicMaterial color={color} transparent opacity={0.15} side={THREE.DoubleSide} />
            </mesh>

            <group ref={groupRef}>
                <mesh onPointerDown={(e) => { e.stopPropagation(); onSelect(CELESTIAL_DATA[id]); }}>
                    <Sphere args={[size, 32, 32]}>
                        <meshStandardMaterial
                            color={color}
                            roughness={0.2}
                            metalness={0.9}
                            emissive={color}
                            emissiveIntensity={0.3}
                        />
                    </Sphere>
                    <AtmosphereGlow color={color} size={size} />

                    {name === 'Saturn' && (
                        <mesh rotation={[Math.PI / 2.5, 0, 0]}>
                            <ringGeometry args={[size * 1.4, size * 2.2, 64]} />
                            <meshStandardMaterial color="#94a3b8" transparent opacity={0.5} side={THREE.DoubleSide} />
                        </mesh>
                    )}

                    <Text
                        position={[0, size + 0.6, 0]}
                        fontSize={0.4}
                        color="white"
                        outlineWidth={0.05}
                        outlineColor="#000000"
                    >
                        {name.toUpperCase()}
                    </Text>
                </mesh>
                {children}
            </group>
        </group>
    );
}

function Satellite({ color, speed, distance, size, name, dataId, onSelect }: {
    color: string,
    speed: number,
    distance: number,
    size: number,
    name: string,
    dataId: string,
    onSelect: (data: CelestialInfo) => void
}) {
    const ref = useRef<THREE.Mesh>(null);
    useFrame(({ clock }) => {
        if (ref.current) {
            const t = clock.getElapsedTime() * speed;
            ref.current.position.x = Math.cos(t) * distance;
            ref.current.position.z = Math.sin(t) * distance;
            ref.current.position.y = Math.sin(t * 0.5) * (distance * 0.3);
        }
    });

    return (
        <mesh ref={ref} onPointerDown={(e) => { e.stopPropagation(); onSelect(CELESTIAL_DATA[dataId]); }}>
            <Sphere args={[size, 16, 16]}>
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1} />
            </Sphere>
            <Text position={[0, size + 0.2, 0]} fontSize={0.15} color="white">{name}</Text>
        </mesh>
    );
}

function AsteroidObject({ asteroid, index, onSelect }: { asteroid: Asteroid; index: number, onSelect: (data: CelestialInfo) => void }) {
    const meshRef = useRef<THREE.Mesh>(null);
    const distance = useMemo(() => 15 + (index % 15) * 1.5, [index]);
    const angleOffset = useMemo(() => (index * Math.PI * 2) / 15 + Math.random(), [index]);
    const speed = useMemo(() => 0.02 + (index % 5) * 0.01, [index]);

    useFrame(({ clock }) => {
        if (meshRef.current) {
            const t = clock.getElapsedTime() * speed;
            meshRef.current.position.x = Math.cos(t + angleOffset) * distance;
            meshRef.current.position.z = Math.sin(t + angleOffset) * distance;
            meshRef.current.rotation.y += 0.02;
        }
    });

    const color = asteroid.is_potentially_hazardous ? "#f43f5e" : "#64748b";

    return (
        <group onPointerDown={(e) => {
            e.stopPropagation();
            onSelect({
                id: asteroid.id,
                name: asteroid.name,
                type: asteroid.is_potentially_hazardous ? 'Hazardous NEO' : 'Safe Asteroid',
                color: color,
                description: `Near-Earth Object with mission-critical telemetry. Velocity tracked at ${Math.round(parseFloat(asteroid.close_approach_data[0]?.relative_velocity.kilometers_per_hour)).toLocaleString()} km/h.`,
                velocity: `${Math.round(parseFloat(asteroid.close_approach_data[0]?.relative_velocity.kilometers_per_hour)).toLocaleString()} km/h`,
                fact: asteroid.is_potentially_hazardous ? 'Immediate surveillance advised. High risk trajectory.' : 'Trajectory analyzed. No threat detected.'
            });
        }}>
            <mesh ref={meshRef}>
                <Sphere args={[0.2, 16, 16]}>
                    <MeshDistortMaterial
                        color={color}
                        speed={3}
                        distort={0.4}
                        emissive={color}
                        emissiveIntensity={asteroid.is_potentially_hazardous ? 1 : 0.2}
                    />
                </Sphere>
                <Text
                    position={[0, 0.4, 0]}
                    fontSize={0.25}
                    color={asteroid.is_potentially_hazardous ? "#fb7185" : "#94a3b8"}
                    outlineWidth={0.02}
                    outlineColor="#000000"
                >
                    {asteroid.name.replace('(', '').replace(')', '').split(' ').slice(-1)[0]}
                </Text>
            </mesh>
        </group>
    );
}

export default function OrbitViewer({ asteroids = [], selectedObject: externalSelectedObject, onSelect: setExternalSelectedObject }: OrbitViewerProps) {
    const [internalSelectedObject, setInternalSelectedObject] = useState<CelestialInfo | null>(null);
    const [showOverlay, setShowOverlay] = useState(true);

    const selectedObject = externalSelectedObject !== undefined ? externalSelectedObject : internalSelectedObject;
    const setSelectedObject = setExternalSelectedObject || setInternalSelectedObject;

    return (
        <div className="w-full h-[750px] glass-panel overflow-hidden relative group border-white/10 bg-black/40 shadow-2xl">
            {/* Header UI */}
            <div className="absolute top-8 left-8 z-10 space-y-2 pointer-events-none">
                <div className="flex items-center gap-3 bg-space-accent/20 border border-space-accent/40 px-3 py-1 rounded-full w-fit backdrop-blur-md">
                    <Activity className="w-3 h-3 text-space-accent animate-pulse" />
                    <span className="text-[10px] font-black text-space-accent tracking-widest uppercase">Mission Command • Deep Space</span>
                </div>
                <h3 className="text-4xl font-black text-white tracking-tighter drop-shadow-lg">RADAR ARRAY</h3>
                <p className="text-xs text-slate-400 uppercase tracking-widest font-bold">Inner-Outer Solar System Telemetry (v2.1)</p>
            </div>

            {/* Info Popup Overlay */}
            {selectedObject && (
                <div className="absolute top-8 right-8 z-50 w-80 animate-in fade-in slide-in-from-right-8 duration-500 ease-out">
                    <div className="glass-panel p-6 border-space-accent/40 bg-space-950/90 backdrop-blur-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden">
                        {/* Decorative background glow */}
                        <div className="absolute -top-24 -right-24 w-48 h-48 rounded-full blur-[80px]" style={{ backgroundColor: selectedObject.color + '33' }} />

                        <button
                            onClick={() => setSelectedObject(null)}
                            className="absolute top-4 right-4 p-2 text-slate-500 hover:text-white transition-colors z-10"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 rounded-xl flex items-center justify-center border border-white/10 shadow-inner" style={{ backgroundColor: selectedObject.color + '22' }}>
                                    <Target className="w-5 h-5" style={{ color: selectedObject.color }} />
                                </div>
                                <div>
                                    <h4 className="text-2xl font-black text-white tracking-tighter leading-none">{selectedObject.name.toUpperCase()}</h4>
                                    <span className="text-[10px] mt-1 inline-block px-2 py-0.5 rounded-full bg-white/5 border border-white/10 font-bold text-slate-400">
                                        {selectedObject.type}
                                    </span>
                                </div>
                            </div>

                            <p className="text-sm text-slate-300 mb-6 leading-relaxed font-medium">{selectedObject.description}</p>

                            <div className="space-y-4 pt-4 border-t border-white/10">
                                {selectedObject.distance && (
                                    <div className="flex items-center justify-between">
                                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Apoapsis / Dis</span>
                                        <span className="text-xs text-white font-mono font-bold">{selectedObject.distance}</span>
                                    </div>
                                )}
                                <div className="bg-white/5 p-4 rounded-xl border border-white/10 shadow-inner group">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Zap className="w-3 h-3 text-space-accent" />
                                        <span className="text-[10px] text-space-accent font-black uppercase tracking-widest">Astro-Fact</span>
                                    </div>
                                    <p className="text-[11px] text-slate-300 leading-relaxed font-bold italic">&quot;{selectedObject.fact}&quot;</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Empty State / Connection Overlay */}
            {asteroids.length === 0 && showOverlay && (
                <div className="absolute bottom-24 right-8 z-40 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <div className="bg-space-950/80 backdrop-blur-xl border border-blue-500/30 p-4 rounded-2xl flex items-center gap-4 shadow-2xl">
                        <div className="w-8 h-8 bg-blue-500/10 rounded-full flex items-center justify-center">
                            <Shield className="w-4 h-4 text-blue-400 animate-pulse" />
                        </div>
                        <div>
                            <h4 className="text-[10px] font-black text-white uppercase tracking-tighter">Uplink Status: Secure</h4>
                            <p className="text-[9px] text-slate-400">0 active threats in proximity sector.</p>
                        </div>
                        <button
                            onClick={() => setShowOverlay(false)}
                            className="p-1 px-2 text-[10px] text-slate-500 hover:text-white bg-white/5 rounded-lg border border-white/10"
                        >
                            ACK
                        </button>
                    </div>
                </div>
            )}

            <Canvas camera={{ position: [0, 50, 60], fov: 45 }}>
                <color attach="background" args={['#020617']} />
                <ambientLight intensity={0.6} />
                <Stars radius={250} depth={50} count={20000} factor={10} saturation={0} fade speed={2} />

                <Sun onSelect={setSelectedObject} />

                {PLANETS.map((p) => (
                    <Planet
                        key={p.name}
                        {...p}
                        onSelect={setSelectedObject}
                    >
                        {p.name === 'Earth' && (
                            <group>
                                <Satellite name="Luna" color="#e2e8f0" speed={0.4} distance={1.2} size={0.18} dataId="moon" onSelect={setSelectedObject} />
                                <Satellite name="ISS" color="#38bdf8" speed={1.2} distance={0.8} size={0.06} dataId="iss" onSelect={setSelectedObject} />
                                <Satellite name="Hubble" color="#94a3b8" speed={1.0} distance={0.9} size={0.04} dataId="hubble" onSelect={setSelectedObject} />
                                <Satellite name="Starlink-6" color="#0ea5e9" speed={1.5} distance={0.65} size={0.03} dataId="starlink" onSelect={setSelectedObject} />
                                <Satellite name="GPS-II" color="#f0f9ff" speed={0.8} distance={1.5} size={0.05} dataId="iss" onSelect={setSelectedObject} />
                            </group>
                        )}
                        {p.name === 'Mars' && (
                            <group>
                                <Satellite name="Phobos" color="#78716c" speed={0.6} distance={0.8} size={0.1} dataId="mars" onSelect={setSelectedObject} />
                                <Satellite name="Deimos" color="#a8a29e" speed={0.3} distance={1.1} size={0.08} dataId="mars" onSelect={setSelectedObject} />
                            </group>
                        )}
                        {p.name === 'Jupiter' && (
                            <group>
                                <Satellite name="Io" color="#fef08a" speed={0.4} distance={2.0} size={0.2} dataId="jupiter" onSelect={setSelectedObject} />
                                <Satellite name="Europa" color="#e2e8f0" speed={0.3} distance={2.5} size={0.18} dataId="jupiter" onSelect={setSelectedObject} />
                                <Satellite name="Ganymede" color="#94a3b8" speed={0.2} distance={3.0} size={0.25} dataId="jupiter" onSelect={setSelectedObject} />
                            </group>
                        )}
                        {p.name === 'Saturn' && (
                            <group>
                                <Satellite name="Titan" color="#fdba74" speed={0.15} distance={3.5} size={0.3} dataId="saturn" onSelect={setSelectedObject} />
                                <Satellite name="Enceladus" color="#f8fafc" speed={0.25} distance={2.8} size={0.12} dataId="saturn" onSelect={setSelectedObject} />
                            </group>
                        )}
                    </Planet>
                ))}

                {asteroids.slice(0, 25).map((asteroid, idx) => (
                    <AsteroidObject
                        key={asteroid.id}
                        asteroid={asteroid}
                        index={idx}
                        onSelect={setSelectedObject}
                    />
                ))}

                <OrbitControls
                    enablePan={false}
                    maxDistance={120}
                    minDistance={10}
                    autoRotate={!selectedObject}
                    autoRotateSpeed={0.3}
                />
            </Canvas>

            {/* Bottom UI Legend */}
            <div className="absolute bottom-10 left-10 z-10 flex flex-col gap-5 pointer-events-none">
                <div className="flex flex-wrap gap-6 bg-black/60 backdrop-blur-2xl px-6 py-4 rounded-3xl border border-white/10 shadow-2xl">
                    <LegendItem color="#3b82f6" label="Planet" />
                    <LegendItem color="#f43f5e" label="Hazardous NEO" glow="#f43f5e" />
                    <LegendItem color="#64748b" label="Safe NEO" />
                    <LegendItem color="#38bdf8" label="Station / Satellite" />
                </div>
                <div className="flex items-center gap-4 text-[10px] text-slate-500 font-black uppercase tracking-[0.3em] ml-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-space-accent animate-ping" />
                    Live Telemetry Relay • JPL HORIZONS SOUCE
                </div>
            </div>
        </div>
    );
}

function LegendItem({ color, label, glow }: { color: string, label: string, glow?: string }) {
    return (
        <div className="flex items-center gap-3">
            <div
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{
                    backgroundColor: color,
                    boxShadow: glow ? `0 0 12px ${glow}` : '0 0 5px rgba(0,0,0,0.5)'
                }}
            />
            <span className="text-[11px] text-slate-300 font-black uppercase tracking-wider">{label}</span>
        </div>
    );
}
