'use client';

import { useState, useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { watchApi } from '@/services/api';
import {
    Eye,
    Trash2,
    Clock,
    Orbit,
    Loader2,
    ExternalLink
} from 'lucide-react';
import Link from 'next/link';

interface WatchedAsteroid {
    _id: string;
    asteroidId: string;
    notes: string;
    addedAt: string;
    // Note: Backend might need to populate asteroid data, or we fetch it here
}

export default function WatchlistPage() {
    const [items, setItems] = useState<WatchedAsteroid[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchWatchlist();
    }, []);

    async function fetchWatchlist() {
        try {
            const response = await watchApi.getList();
            setItems(response.data);
        } catch (error) {
            console.error('Failed to fetch watchlist', error);
        } finally {
            setLoading(false);
        }
    }

    const handleRemove = async (id: string) => {
        if (!confirm('DISMISS TARGET TRACKING?')) return;
        try {
            await watchApi.remove(id);
            setItems(items.filter(item => item._id !== id));
        } catch (error) {
            console.error('Failed to remove from watchlist', error);
        }
    };

    return (
        <div className="flex min-h-screen bg-space-950 text-white font-mono selection:bg-space-accent/30 selection:text-space-accent">
            <Sidebar />

            <main className="flex-1 p-6 relative">
                <header className="mb-6 flex items-center justify-between border-b border-white/5 pb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-1 h-8 bg-space-accent shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                        <div>
                            <h1 className="text-xl font-black tracking-widest text-white italic flex items-center gap-2">
                                <Eye className="w-5 h-5 text-space-accent animate-pulse" />
                                WATCHLIST_NEXUS
                            </h1>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Prioritized surveillance orbits</p>
                        </div>
                    </div>
                </header>

                {loading ? (
                    <div className="flex flex-col items-center justify-center h-64 gap-3">
                        <Loader2 className="w-6 h-6 animate-spin text-space-accent" />
                        <span className="text-[10px] font-black tracking-[0.3em] text-space-accent animate-pulse uppercase">Syncing...</span>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {items.map((item) => (
                            <WatchItem key={item._id} item={item} onRemove={() => handleRemove(item._id)} />
                        ))}

                        {items.length === 0 && (
                            <div className="glass-panel p-12 text-center border-dashed border-white/5 bg-transparent">
                                <Orbit className="w-12 h-12 text-slate-800 mx-auto mb-4 opacity-50" />
                                <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest">ZERO_TARGETS_IN_BUFFER</h3>
                                <p className="text-[10px] text-slate-600 mb-6 max-w-xs mx-auto uppercase font-bold tracking-tighter">No prioritized targets currently allocated to sensor array.</p>
                                <Link href="/asteroids" className="text-[10px] font-black uppercase tracking-widest text-space-accent hover:text-white transition-colors flex items-center justify-center gap-2 group">
                                    [ ACQUIRE_NEW_TARGETS ]
                                    <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                                </Link>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}

function WatchItem({ item, onRemove }: { item: WatchedAsteroid; onRemove: () => void }) {
    return (
        <div className="glass-panel p-3 flex items-center justify-between border-l-2 border-space-accent hover:bg-space-accent/[0.03] transition-all group border-white/5">
            <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-[12px] font-black text-white uppercase group-hover:text-space-accent transition-colors">Target_{item.asteroidId.slice(-6)}</h3>
                    <span className="text-[8px] bg-space-accent/10 text-space-accent border border-space-accent/20 px-1.5 py-0.5 rounded-sm font-black tracking-widest uppercase">LOCKED</span>
                </div>
                <div className="flex items-center gap-4">
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter truncate max-w-[200px] md:max-w-md">
                        {item.notes ? `"${item.notes}"` : 'NO_INTEL_ATTACHED'}
                    </p>
                    <div className="flex items-center gap-3 text-[9px] font-bold text-slate-600 uppercase tracking-tighter border-l border-white/5 pl-4">
                        <span className="flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5 text-slate-700" />
                            LOG_{new Date(item.addedAt).toISOString().split('T')[0]}
                        </span>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-2 ml-4">
                <button className="hidden sm:block text-[9px] font-black uppercase tracking-widest text-slate-500 hover:text-white px-3 py-1 border border-white/5 hover:border-white/20 transition-all rounded-sm">
                    INTEL
                </button>
                <button
                    onClick={onRemove}
                    className="p-1.5 text-slate-700 hover:text-red-500 hover:bg-red-500/10 rounded-sm transition-all border border-transparent hover:border-red-500/30"
                    title="Dismiss Tracking"
                >
                    <Trash2 className="w-3.5 h-3.5" />
                </button>
            </div>
        </div>
    );
}
