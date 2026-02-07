'use client';

import {
    X,
    Orbit,
    Ruler,
    Wind,
    Target,
    AlertTriangle,
    ExternalLink,
    ShieldCheck,
    Activity,
    Compass
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface Asteroid {
    id: string;
    name: string;
    nasa_jpl_url: string;
    absolute_magnitude_h: number;
    is_potentially_hazardous: boolean;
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

interface AsteroidDetailProps {
    asteroid: Asteroid | null;
    isOpen: boolean;
    onClose: () => void;
    onAdd: () => void;
}

export function AsteroidDetail({ asteroid, isOpen, onClose, onAdd }: AsteroidDetailProps) {
    if (!asteroid) return null;

    const diaMin = asteroid.estimated_diameter.kilometers.estimated_diameter_min;
    const diaMax = asteroid.estimated_diameter.kilometers.estimated_diameter_max;

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-space-950/90 backdrop-blur-md"
                    />

                    <motion.div
                        initial={{ scale: 0.95, opacity: 0, y: 10 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: 10 }}
                        className="glass-panel w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col relative z-50 border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.8)] font-mono"
                    >
                        {/* Tactical Corners */}
                        <div className="absolute top-0 left-0 w-8 h-8 border-l border-t border-space-accent/30 pointer-events-none" />
                        <div className="absolute bottom-0 right-0 w-8 h-8 border-r border-b border-space-accent/30 pointer-events-none" />

                        {/* Header */}
                        <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-space-accent/10 border border-space-accent/30 rounded-sm flex items-center justify-center">
                                    <Orbit className="w-5 h-5 text-space-accent animate-pulse" />
                                </div>
                                <div className="min-w-0">
                                    <h2 className="text-lg font-black tracking-widest text-white uppercase italic truncate">TARGET_INTEL_{asteroid.id}</h2>
                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Sector Near-Earth Array // Deep Link_8.5</p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-red-500/10 hover:text-red-500 transition-colors border border-transparent hover:border-red-500/20 rounded-sm"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Physical Char */}
                                <div className="space-y-4">
                                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                                        <Ruler className="w-3 h-3" />
                                        PHYSICAL_VECTORS
                                    </h3>

                                    <div className="grid grid-cols-2 gap-2">
                                        <DetailStat label="Min Diameter" value={`${diaMin.toFixed(4)} KM`} />
                                        <DetailStat label="Max Diameter" value={`${diaMax.toFixed(4)} KM`} />
                                        <DetailStat label="Abs_Magnitude" value={asteroid.absolute_magnitude_h.toString()} />
                                        <DetailStat label="Class_Rating" value={diaMin > 0.5 ? 'MAJOR' : 'MINOR'} />
                                    </div>

                                    <div className="p-3 bg-black/40 border border-white/5 rounded-sm space-y-3 relative overflow-hidden">
                                        <div className="flex items-center justify-between relative z-10">
                                            <span className="text-[9px] font-black text-slate-500 uppercase">Hazard_Assessment:</span>
                                            {asteroid.is_potentially_hazardous ? (
                                                <span className="text-red-500 flex items-center gap-1.5 font-black text-[10px] uppercase tracking-widest animate-flicker">
                                                    <AlertTriangle className="w-3 h-3" />
                                                    HAZARDOUS
                                                </span>
                                            ) : (
                                                <span className="text-space-accent flex items-center gap-1.5 font-black text-[10px] uppercase tracking-widest">
                                                    <ShieldCheck className="w-3 h-3" />
                                                    SURVEILLANCE_ONLY
                                                </span>
                                            )}
                                        </div>
                                        <div className="w-full h-1 bg-slate-900 rounded-none overflow-hidden relative z-10">
                                            <div
                                                className={cn(
                                                    "h-full transition-all duration-1000",
                                                    asteroid.is_potentially_hazardous ? "bg-red-500 w-[92%]" : "bg-space-accent w-[18%]"
                                                )}
                                            />
                                        </div>
                                        {/* Background accent */}
                                        <div className="absolute top-0 right-0 w-12 h-12 text-white/5 pointer-events-none -mr-4 -mt-4">
                                            <Activity className="w-full h-full" />
                                        </div>
                                    </div>
                                </div>

                                {/* Orbital Mechanics */}
                                <div className="space-y-4">
                                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                                        <Wind className="w-3 h-3" />
                                        ORBITAL_METRICS
                                    </h3>

                                    <div className="space-y-2">
                                        {asteroid.close_approach_data.map((approach, idx) => (
                                            <div key={idx} className="bg-white/[0.01] border border-white/5 p-3 rounded-sm group hover:border-space-accent/30 transition-colors">
                                                <div className="flex items-center gap-2 mb-2 text-[10px] font-black text-white uppercase italic">
                                                    <Target className="w-3 h-3 text-space-accent" />
                                                    Approach: {approach.close_approach_date}
                                                </div>
                                                <div className="space-y-1.5">
                                                    <DetailRow label="Peak Velocity" value={`${Math.round(parseFloat(approach.relative_velocity.kilometers_per_hour)).toLocaleString()} KM/H`} />
                                                    <DetailRow label="Miss Distance" value={`${(parseFloat(approach.miss_distance.kilometers) / 1000000).toFixed(2)}M KM`} />
                                                    <DetailRow label="Orbital Hub" value={approach.orbiting_body.toUpperCase()} />
                                                </div>
                                            </div>
                                        )).slice(0, 2)}
                                    </div>
                                </div>
                            </div>

                            {/* Designation */}
                            <div className="mt-8 p-4 border border-space-accent/20 bg-space-accent/[0.02] flex items-center gap-4">
                                <Compass className="w-6 h-6 text-space-accent/50" />
                                <div className="flex-1">
                                    <p className="text-[10px] font-black text-space-accent/50 uppercase tracking-widest leading-none mb-1">DESIGNATION_IDENTIFIER</p>
                                    <p className="text-sm font-black text-white uppercase tracking-[0.05em] truncate">{asteroid.name}</p>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="p-4 border-t border-white/5 flex items-center justify-between bg-black/40">
                            <a
                                href={asteroid.nasa_jpl_url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-slate-600 hover:text-white flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-colors group"
                            >
                                JPL_DATABASE_LINK
                                <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                            </a>
                            <button
                                onClick={onAdd}
                                className="glass-button px-6 py-2"
                            >
                                [ LOG_COORDINATES ]
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}

function DetailStat({ label, value }: { label: string; value: string }) {
    return (
        <div className="p-2 border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] transition-colors">
            <p className="text-[8px] uppercase text-slate-600 font-black tracking-widest mb-0.5">{label}</p>
            <p className="text-[11px] font-black text-white">{value}</p>
        </div>
    );
}

function DetailRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex justify-between items-center text-[10px] border-b border-white/[0.02] pb-1">
            <span className="text-slate-500 font-bold uppercase tracking-tighter">{label}:</span>
            <span className="text-white font-black">{value}</span>
        </div>
    );
}
