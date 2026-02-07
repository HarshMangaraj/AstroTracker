'use client';

import { useState, useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { asteroidApi, watchApi } from '@/services/api';
import {
    Search,
    Orbit,
    AlertTriangle,
    Plus,
    Loader2,
    Info
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AsteroidDetail } from '@/components/asteroid/AsteroidDetail';

interface Asteroid {
    id: string;
    name: string;
    is_potentially_hazardous: boolean;
    absolute_magnitude_h: number;
    nasa_jpl_url: string;
    estimated_diameter: {
        kilometers: { estimated_diameter_min: number; estimated_diameter_max: number };
    };
    close_approach_data: Array<{
        close_approach_date: string;
        miss_distance: { kilometers: string };
        relative_velocity: { kilometers_per_hour: string };
        orbiting_body: string;
    }>;
}

export default function AsteroidsPage() {
    const [asteroids, setAsteroids] = useState<Asteroid[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterHazardous, setFilterHazardous] = useState(false);
    const [selectedAsteroid, setSelectedAsteroid] = useState<Asteroid | null>(null);

    useEffect(() => {
        fetchAsteroids();
    }, []);

    async function fetchAsteroids() {
        setLoading(true);
        try {
            const response = await asteroidApi.getUpcoming(7);
            const allObjects = response.data.data.asteroids || [];
            setAsteroids(allObjects);
        } catch (error) {
            console.error('Error fetching asteroids', error);
        } finally {
            setLoading(false);
        }
    }

    const filteredAsteroids = asteroids.filter(a => {
        const matchesSearch = a.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesHazard = filterHazardous ? a.is_potentially_hazardous : true;
        return matchesSearch && matchesHazard;
    });

    const handleAddToWatchlist = async (id: string) => {
        try {
            await watchApi.add({ asteroidId: id, notes: 'Target marked from exploration nexus' });
            alert('Target successfully acquired and logged.');
        } catch (error) {
            console.error('Failed to add to watchlist', error);
        }
    };

    return (
        <div className="flex min-h-screen bg-space-950 text-white font-mono selection:bg-space-accent/30 selection:text-space-accent">
            <Sidebar />

            <main className="flex-1 p-6 relative">
                {/* Tactical Top Bar */}
                <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-white/5 pb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-1 h-8 bg-space-accent shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                        <div>
                            <h1 className="text-xl font-black tracking-widest text-white italic">TARGET_ACQUISITION_NEXUS</h1>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Scanning Near-Earth Sector • Telemetry v8.2</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="relative group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500 group-focus-within:text-space-accent transition-colors" />
                            <input
                                type="text"
                                placeholder="IDENTIFY TARGET..."
                                className="bg-black/40 border border-white/10 rounded-sm pl-9 pr-3 py-1.5 focus:border-space-accent/50 outline-none w-56 text-[10px] font-black tracking-widest uppercase transition-all"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <button
                            onClick={() => setFilterHazardous(!filterHazardous)}
                            className={cn(
                                "flex items-center gap-2 px-3 py-1.5 rounded-sm border transition-all text-[10px] font-black tracking-widest uppercase",
                                filterHazardous
                                    ? "bg-red-500/10 border-red-500/50 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.1)]"
                                    : "bg-white/5 border-white/10 text-slate-500"
                            )}
                        >
                            <AlertTriangle className="w-3 h-3" />
                            Hazard_Only
                        </button>
                    </div>
                </header>

                {loading ? (
                    <div className="flex flex-col items-center justify-center h-64 gap-3">
                        <Loader2 className="w-6 h-6 animate-spin text-space-accent" />
                        <span className="text-[10px] font-black tracking-[0.3em] text-space-accent animate-pulse uppercase">Syncing Uplink...</span>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
                        {filteredAsteroids.map((asteroid) => (
                            <AsteroidCard
                                key={asteroid.id}
                                asteroid={asteroid}
                                onAdd={() => handleAddToWatchlist(asteroid.id)}
                                onView={() => setSelectedAsteroid(asteroid)}
                            />
                        ))}
                        {filteredAsteroids.length === 0 && (
                            <div className="col-span-full glass-panel p-12 text-center border-dashed border-2 border-white/5 bg-transparent">
                                <Orbit className="w-8 h-8 text-slate-700 mx-auto mb-3 opacity-20" />
                                <h3 className="text-sm font-black text-slate-500 tracking-widest">SECTOR_EMPTY</h3>
                                <p className="text-[10px] text-slate-600 uppercase mt-1">No anomalous signatures detected in current scan range.</p>
                            </div>
                        )}
                    </div>
                )}

                <AsteroidDetail
                    asteroid={selectedAsteroid}
                    isOpen={!!selectedAsteroid}
                    onClose={() => setSelectedAsteroid(null)}
                    onAdd={() => selectedAsteroid && handleAddToWatchlist(selectedAsteroid.id)}
                />
            </main>
        </div>
    );
}

function AsteroidCard({ asteroid, onAdd, onView }: { asteroid: Asteroid; onAdd: () => void; onView: () => void }) {
    const diaMin = asteroid.estimated_diameter.kilometers.estimated_diameter_min;
    const diaMax = asteroid.estimated_diameter.kilometers.estimated_diameter_max;
    const avgDia = (diaMin + diaMax) / 2;

    return (
        <div className="glass-panel group p-4 hover:bg-space-accent/[0.02] transition-all flex flex-col border border-white/5 border-l-2 border-l-transparent hover:border-l-space-accent relative overflow-hidden">
            {/* Tactical Corners */}
            <div className="absolute top-0 right-0 w-8 h-8 pointer-events-none opacity-20 transition-opacity group-hover:opacity-100">
                <div className="absolute top-1 right-1 w-2 h-[1px] bg-space-accent" />
                <div className="absolute top-1 right-1 w-[1px] h-2 bg-space-accent" />
            </div>

            <div className="flex justify-between items-start mb-3">
                <div className="flex flex-col">
                    <span className="text-[8px] text-slate-500 font-black tracking-widest uppercase mb-0.5">Object_ID</span>
                    <span className="text-[10px] font-black text-slate-400">#N-2834-{asteroid.id.substring(0, 4)}</span>
                </div>
                {asteroid.is_potentially_hazardous && (
                    <div className="bg-red-500/10 text-red-500 px-1.5 py-0.5 rounded-sm text-[8px] font-black uppercase tracking-widest animate-flicker border border-red-500/20">
                        SURVEILLANCE_REQ
                    </div>
                )}
            </div>

            <h3 className="text-sm font-black mb-4 group-hover:text-space-accent transition-colors leading-tight truncate">{asteroid.name}</h3>

            <div className="space-y-1 text-[10px] font-bold text-slate-500 mb-6">
                <div className="flex justify-between items-center bg-white/[0.01] p-1.5 border-b border-white/5">
                    <span className="uppercase tracking-tighter">Est_Diameter</span>
                    <span className="text-white font-black">{avgDia.toFixed(3)} km</span>
                </div>
                <div className="flex justify-between items-center p-1.5 border-b border-white/5">
                    <span className="uppercase tracking-tighter">Rel_Velocity</span>
                    <span className="text-white font-black">
                        {Math.round(parseFloat(asteroid.close_approach_data[0].relative_velocity.kilometers_per_hour)).toLocaleString()} <span className="text-[8px] opacity-40">km/h</span>
                    </span>
                </div>
                <div className="flex justify-between items-center bg-white/[0.01] p-1.5">
                    <span className="uppercase tracking-tighter">Prox_Radius</span>
                    <span className="text-white font-black italic text-space-accent">
                        {(parseFloat(asteroid.close_approach_data[0].miss_distance.kilometers) / 1000000).toFixed(2)}M km
                    </span>
                </div>
            </div>

            <div className="mt-auto grid grid-cols-2 gap-2">
                <button
                    onClick={onAdd}
                    className="glass-button w-full border-white/10 hover:border-space-accent/40"
                    title="Mark target for orbital tracking"
                >
                    <Plus className="w-2.5 h-2.5" />
                    ACQUIRE
                </button>
                <button
                    onClick={onView}
                    className="w-full bg-white/5 hover:bg-space-accent/10 text-white py-1.5 px-3 rounded-sm text-[10px] font-black transition-all border border-white/5 hover:border-space-accent/20 flex items-center justify-center gap-2 uppercase tracking-widest"
                >
                    <Info className="w-2.5 h-2.5 text-slate-400 group-hover:text-space-accent" />
                    Intel
                </button>
            </div>
        </div>
    );
}
