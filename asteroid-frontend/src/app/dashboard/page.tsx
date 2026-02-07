'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { asteroidApi } from '@/services/api';
import {
    AlertTriangle,
    Orbit,
    Calendar,
    TrendingUp,
    Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import dynamic from 'next/dynamic';
import { CELESTIAL_DATA, PLANETS, CelestialInfo } from '@/constants/celestialData';
import { Search, ChevronDown, ChevronRight, Target, Activity } from 'lucide-react';
import { useMemo } from 'react';

const OrbitViewer = dynamic(() => import('@/components/visualization/OrbitViewer'), {
    ssr: false,
    loading: () => <div className="w-full h-[500px] glass-panel flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-space-accent" />
    </div>
});

interface Asteroid {
    id: string;
    name: string;
    is_potentially_hazardous: boolean;
    close_approach_data: Array<{
        close_approach_date: string;
        miss_distance: { kilometers: string };
        relative_velocity: { kilometers_per_hour: string };
    }>;
}

export default function DashboardPage() {
    const [asteroids, setAsteroids] = useState<Asteroid[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedObject, setSelectedObject] = useState<CelestialInfo | null>(null);

    useEffect(() => {
        async function fetchData() {
            try {
                const response = await asteroidApi.getUpcoming(7);
                const allObjects = response.data.data.asteroids || [];
                setAsteroids(allObjects);
            } catch (error) {
                console.error('Failed to fetch dashboard data', error);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);

    const allSelectableObjects = useMemo(() => {
        const list = [
            { id: 'sun', name: 'SUN', type: 'STAR' },
            ...PLANETS.map(p => ({ id: p.name.toLowerCase(), name: p.name.toUpperCase(), type: 'PLANET' })),
            { id: 'moon', name: 'MOON', type: 'SATELLITE' },
            { id: 'iss', name: 'ISS', type: 'STATION' },
            { id: 'hubble', name: 'HUBBLE', type: 'TELESCOPE' },
            { id: 'starlink', name: 'STARLINK', type: 'NET' },
        ];

        asteroids.slice(0, 20).forEach(a => {
            list.push({
                id: a.id,
                name: a.name.split(' ').slice(-1)[0].toUpperCase(),
                type: a.is_potentially_hazardous ? 'HAZARD' : 'ASTEROID'
            });
        });

        return list;
    }, [asteroids]);

    const handleDropdownSelect = (obj: { id: string; name: string; type: string }) => {
        const staticData = CELESTIAL_DATA[obj.id];
        if (staticData) {
            setSelectedObject(staticData);
        } else {
            const asteroid = asteroids.find(a => a.id === obj.id);
            if (asteroid) {
                setSelectedObject({
                    id: asteroid.id,
                    name: asteroid.name,
                    type: asteroid.is_potentially_hazardous ? 'Hazardous NEO' : 'Safe Asteroid',
                    color: asteroid.is_potentially_hazardous ? "#dc2626" : "#059669",
                    description: `Anomalous target detected. Telemetry: ${Math.round(parseFloat(asteroid.close_approach_data[0]?.relative_velocity.kilometers_per_hour)).toLocaleString()} km/h.`,
                    velocity: `${Math.round(parseFloat(asteroid.close_approach_data[0]?.relative_velocity.kilometers_per_hour)).toLocaleString()} km/h`,
                    fact: asteroid.is_potentially_hazardous ? 'Intercept protocol active.' : 'Stable trajectory verified.'
                });
            }
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const hazardousCount = asteroids.filter(a => a.is_potentially_hazardous).length;

    return (
        <div className="flex min-h-screen bg-space-950 text-white font-mono selection:bg-space-accent/30 selection:text-space-accent">
            <Sidebar />

            <main className="flex-1 p-6 relative">
                <header className="mb-6 flex items-center justify-between border-b border-white/5 pb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-1 h-8 bg-space-accent shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                        <div>
                            <h1 className="text-xl font-black tracking-widest text-white italic">COMMAND_NEXUS_V8.0</h1>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Real-time surveillance of near-Earth sector</p>
                        </div>
                    </div>
                </header>

                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <Loader2 className="w-8 h-8 animate-spin text-space-accent" />
                    </div>
                ) : (
                    <div className="space-y-8">
                        {/* Orbital Radar */}
                        <section className="animate-in fade-in slide-in-from-bottom-4 duration-1000 relative">
                            <OrbitViewer
                                asteroids={asteroids}
                                selectedObject={selectedObject}
                                onSelect={setSelectedObject}
                            />
                        </section>

                        {/* Object Navigator Component - REFINED PREMIUM UI */}
                        <section className="glass-panel p-4 bg-white/[0.01] border-white/5 relative z-50">
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <div className="w-1 h-4 bg-space-accent shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                        <h3 className="text-sm font-black tracking-tighter text-white uppercase italic">Target Acquisition</h3>
                                    </div>
                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Sentinel Relay Link Active</p>
                                </div>

                                <div className="relative group/nav w-full sm:w-[300px]">
                                    <div className="flex items-center gap-3 bg-black/60 backdrop-blur-3xl px-4 py-2.5 rounded-sm border border-white/10 group-hover/nav:border-space-accent/50 transition-all cursor-pointer">
                                        <Search className="w-3.5 h-3.5 text-space-accent" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-[8px] text-slate-500 font-black uppercase tracking-[0.2em] leading-none mb-1">Channel_02</p>
                                            <p className="text-[10px] font-black text-white uppercase tracking-tight truncate">
                                                {selectedObject ? selectedObject.name : 'SCAN_MODE_IDLE'}
                                            </p>
                                        </div>
                                        <ChevronDown className="w-3.5 h-3.5 text-slate-500 group-hover/nav:rotate-180 transition-transform" />
                                    </div>

                                    <div className="absolute top-full left-0 right-0 mt-2 max-h-[300px] overflow-y-auto hidden group-hover/nav:block glass-panel border-white/10 bg-space-950/95 backdrop-blur-3xl animate-in fade-in slide-in-from-top-2 duration-300 z-[100] shadow-[0_20px_60px_rgba(0,0,0,0.8)] custom-scrollbar">
                                        <div className="p-2 border-b border-white/5">
                                            <p className="px-3 py-1.5 text-[8px] font-black text-slate-600 uppercase tracking-[0.2em]">Static_Bodies</p>
                                            <div className="grid grid-cols-1 gap-0.5">
                                                {allSelectableObjects.filter(o => o.type !== 'ASTEROID' && o.type !== 'HAZARD').map((obj) => (
                                                    <button
                                                        key={obj.id}
                                                        onClick={() => handleDropdownSelect(obj)}
                                                        className="w-full text-left px-3 py-2 rounded-sm hover:bg-space-accent/10 transition-all flex items-center justify-between group/item"
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: CELESTIAL_DATA[obj.id]?.color || '#fff' }} />
                                                            <div>
                                                                <p className="text-[10px] font-black text-white group-hover/item:text-space-accent transition-colors">{obj.name}</p>
                                                                <p className="text-[8px] text-slate-600 font-bold uppercase tracking-tighter">{obj.type}</p>
                                                            </div>
                                                        </div>
                                                        <ChevronRight className="w-3 h-3 text-slate-800 group-hover/item:text-space-accent group-hover/item:translate-x-0.5 transition-all" />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="p-2 bg-red-500/[0.02]">
                                            <p className="px-3 py-1.5 text-[8px] font-black text-red-400/50 uppercase tracking-[0.2em]">NEO_Surveillance</p>
                                            <div className="grid grid-cols-1 gap-0.5">
                                                {allSelectableObjects.filter(o => o.type === 'ASTEROID' || o.type === 'HAZARD').map((obj) => (
                                                    <button
                                                        key={obj.id}
                                                        onClick={() => handleDropdownSelect(obj)}
                                                        className="w-full text-left px-3 py-2 rounded-sm hover:bg-white/5 transition-all flex items-center justify-between group/item"
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <Target className={cn("w-3 h-3", obj.type === 'HAZARD' ? 'text-red-500 animate-pulse' : 'text-slate-600')} />
                                                            <div>
                                                                <p className={cn("text-[10px] font-black group-hover/item:text-space-accent transition-colors", obj.type === 'HAZARD' ? 'text-red-400' : 'text-white')}>
                                                                    {obj.name}
                                                                </p>
                                                                <p className="text-[8px] text-slate-600 font-bold uppercase tracking-tighter">{obj.type}</p>
                                                            </div>
                                                        </div>
                                                        <ChevronRight className="w-3 h-3 text-slate-800 group-hover/item:text-space-accent group-hover/item:translate-x-0.5 transition-all" />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Stats Overview */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <StatCard
                                title="Active Targets"
                                value={(asteroids.length + 25).toString()}
                                icon={Orbit}
                                color="emerald"
                            />
                            <StatCard
                                title="Hazard Status"
                                value={hazardousCount.toString()}
                                icon={AlertTriangle}
                                color="red"
                                trend={hazardousCount > 0 ? "INTERCEPT REQUIRED" : "SECTOR CLEAR"}
                            />
                            <StatCard
                                title="Terminal Sync"
                                value={asteroids[0]?.close_approach_data[0]?.close_approach_date || 'N/A'}
                                icon={Calendar}
                                color="emerald"
                            />
                        </div>

                        {/* High Threat Section */}
                        <section>
                            <div className="flex items-center gap-2 mb-3">
                                <TrendingUp className="w-3.5 h-3.5 text-red-400 animate-pulse" />
                                <h2 className="text-xs font-black tracking-widest uppercase italic">THREAT_INTEL</h2>
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                {asteroids.filter(a => a.is_potentially_hazardous).slice(0, 4).map((asteroid) => (
                                    <Threatitem key={asteroid.id} asteroid={asteroid} />
                                ))}
                                {hazardousCount === 0 && (
                                    <div className="glass-panel p-6 text-center col-span-2 text-[10px] text-slate-600 uppercase tracking-widest border-dashed border border-white/5">
                                        NO_THREATS_DETECTED
                                    </div>
                                )}
                            </div>
                        </section>
                    </div>
                )}
            </main>
        </div>
    );
}

function StatCard({ title, value, icon: Icon, color, trend }: { title: string; value: string; icon: React.ElementType; color?: string; trend?: string }) {
    return (
        <div className="glass-panel p-4 relative overflow-hidden group border-white/5 bg-gradient-to-br from-white/[0.02] to-transparent">
            <div className="flex items-center gap-4">
                <div className={cn(
                    "w-10 h-10 rounded-sm flex items-center justify-center border transition-transform group-hover:scale-110",
                    color === 'red' ? 'bg-red-500/10 border-red-500/30 text-red-500' : 'bg-space-accent/10 border-space-accent/30 text-space-accent'
                )}>
                    <Icon className="w-5 h-5" />
                </div>
                <div>
                    <p className="text-[9px] text-slate-500 font-black uppercase tracking-[0.2em]">{title}</p>
                    <h3 className="text-xl font-black text-white mt-0.5 tabular-nums">{value}</h3>
                </div>
            </div>
            {trend && (
                <div className="mt-3 flex items-center gap-2 border-t border-white/5 pt-2">
                    <div className={cn("w-1 h-1 rounded-full animate-ping", color === 'red' ? 'bg-red-500' : 'bg-green-500')} />
                    <p className={cn("text-[8px] font-black uppercase tracking-widest", color === 'red' ? 'text-red-400' : 'text-green-500')}>{trend}</p>
                </div>
            )}
            {/* Background pattern */}
            <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none opacity-5 group-hover:opacity-10 transition-opacity">
                <Orbit className="w-full h-full text-white" />
            </div>
        </div>
    );
}

function Threatitem({ asteroid }: { asteroid: Asteroid }) {
    return (
        <div className="glass-panel p-3 flex items-center justify-between border-l-2 border-red-500 hover:bg-red-500/[0.03] transition-all cursor-pointer group">
            <div className="min-w-0">
                <h4 className="text-[11px] font-black text-white uppercase group-hover:text-red-400 min-w-0 truncate">{asteroid.name}</h4>
                <div className="flex items-center gap-3 mt-1 text-[9px] font-bold text-slate-500 uppercase tracking-tighter">
                    <span className="flex items-center gap-1.5">
                        <Activity className="w-2.5 h-2.5 text-red-500/50" />
                        {Math.round(parseFloat(asteroid.close_approach_data[0].relative_velocity.kilometers_per_hour)).toLocaleString()} KM/H
                    </span>
                    <span className="flex items-center gap-1.5">
                        <Target className="w-2.5 h-2.5 text-slate-700" />
                        {(parseFloat(asteroid.close_approach_data[0].miss_distance.kilometers) / 1000000).toFixed(2)}M KM
                    </span>
                </div>
            </div>
            <div className="flex flex-col items-end gap-1 px-2 border-l border-white/5 py-1">
                <span className="text-[7px] text-red-500/70 font-black uppercase tracking-widest leading-none">Status</span>
                <span className="text-[9px] text-red-500 font-black uppercase tracking-widest">HAZARD</span>
            </div>
        </div>
    );
}
