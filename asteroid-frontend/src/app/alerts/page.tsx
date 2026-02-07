'use client';

import { useState, useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { alertApi, authApi } from '@/services/api';
import {
    Bell,
    Settings,
    Mail,
    ShieldAlert,
    Info,
    Loader2,
    CheckCircle2,
    AlertCircle,
    ChevronRight,
    Sliders,
    Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Alert {
    _id: string;
    type: string;
    message: string;
    data: Record<string, unknown>;
    status: 'sent' | 'failed';
    createdAt: string;
}

export default function AlertsPage() {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [loading, setLoading] = useState(true);
    const [preferences, setPreferences] = useState({
        emailNotifications: true,
        riskLevels: ['medium', 'high'],
        advanceNotice_days: 7
    });
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    async function fetchData() {
        try {
            const resp = await alertApi.getAlerts();
            if (resp.data.success && resp.data.data.alerts) {
                setAlerts(resp.data.data.alerts);
            }

            const profileResp = await authApi.me();
            if (profileResp.data.success && profileResp.data.data.user.alertPreferences) {
                setPreferences(profileResp.data.data.user.alertPreferences);
            }
        } catch (error) {
            console.error('Failed to fetch data', error);
        } finally {
            setLoading(false);
        }
    }

    const handleSavePreferences = async () => {
        setIsSaving(true);
        try {
            const response = await authApi.updateAlertPreferences({ alertPreferences: preferences });
            if (response.data.success) {
                setPreferences(response.data.data.alertPreferences);
            }
        } catch (error: unknown) {
            console.error('Failed to update preferences', error);
        } finally {
            setIsSaving(false);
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
                            <h1 className="text-xl font-black tracking-widest text-white italic">SURVEILLANCE_OPLOG_V2</h1>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Sentinel deep-space alert configuration</p>
                        </div>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Control Panel */}
                    <aside className="lg:col-span-4 space-y-4">
                        <section className="glass-panel p-4 border-white/5 bg-white/[0.01]">
                            <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                                <Settings className="w-3 h-3" />
                                THRESHOLD_VECTORS
                            </h2>

                            <div className="space-y-6">
                                {/* Email Toggle */}
                                <div className="group cursor-pointer" onClick={() => setPreferences({ ...preferences, emailNotifications: !preferences.emailNotifications })}>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Mail className={cn("w-3.5 h-3.5 transition-colors", preferences.emailNotifications ? "text-space-accent" : "text-slate-700")} />
                                            <span className="text-[10px] font-black uppercase tracking-tight text-white">EMAIL_RECEPTION</span>
                                        </div>
                                        <div className={cn(
                                            "w-7 h-3 rounded-full relative transition-all duration-300",
                                            preferences.emailNotifications ? "bg-space-accent/40 shadow-[0_0_8px_rgba(16,185,129,0.2)]" : "bg-slate-900 border border-white/5"
                                        )}>
                                            <div className={cn(
                                                "absolute top-0.5 w-2 h-2 rounded-full transition-all duration-300 shadow-sm",
                                                preferences.emailNotifications ? "right-0.5 bg-space-accent" : "left-0.5 bg-slate-700"
                                            )} />
                                        </div>
                                    </div>
                                </div>

                                {/* Risk Levels */}
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                        <ShieldAlert className="w-3.5 h-3.5 text-red-500/50" />
                                        <span className="text-[10px] font-black uppercase tracking-tight text-white">SENSITIVITY_LEVELS</span>
                                    </div>
                                    <div className="flex gap-1.5">
                                        {['LOW', 'MED', 'HIGH'].map(level => {
                                            const normalizedLevel = level.toLowerCase() === 'med' ? 'medium' : level.toLowerCase();
                                            const isActive = preferences.riskLevels.includes(normalizedLevel);
                                            return (
                                                <button
                                                    key={level}
                                                    onClick={() => {
                                                        const newLevels = isActive
                                                            ? preferences.riskLevels.filter(l => l !== normalizedLevel)
                                                            : [...preferences.riskLevels, normalizedLevel];
                                                        setPreferences({ ...preferences, riskLevels: newLevels });
                                                    }}
                                                    className={cn(
                                                        "flex-1 py-1.5 rounded-sm text-[8px] font-black uppercase tracking-widest border transition-all duration-300",
                                                        isActive
                                                            ? "bg-space-accent/10 border-space-accent/50 text-space-accent"
                                                            : "bg-black/20 border-white/5 text-slate-600 hover:border-white/20"
                                                    )}
                                                >
                                                    {level}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Warning Window */}
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Sliders className="w-3.5 h-3.5 text-amber-500/50" />
                                            <span className="text-[10px] font-black uppercase tracking-tight text-white">WARNING_WINDOW</span>
                                        </div>
                                        <span className="text-[9px] font-black text-space-accent">{preferences.advanceNotice_days}D</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="1"
                                        max="30"
                                        value={preferences.advanceNotice_days}
                                        onChange={(e) => setPreferences({ ...preferences, advanceNotice_days: parseInt(e.target.value) })}
                                        className="w-full h-1 bg-slate-900 rounded-none appearance-none cursor-pointer accent-space-accent"
                                    />
                                </div>

                                <button
                                    onClick={handleSavePreferences}
                                    disabled={isSaving}
                                    className="w-full bg-space-accent py-2 rounded-sm font-black text-[10px] uppercase tracking-[0.2em] text-space-950 flex items-center justify-center gap-2 disabled:opacity-50 hover:brightness-110 transition-all font-mono"
                                >
                                    {isSaving ? <Loader2 className="w-3 h-3 animate-spin" /> : '[ SYNC_TELEMETRY ]'}
                                </button>
                            </div>
                        </section>

                        <div className="glass-panel p-3 bg-red-500/[0.02] border-red-500/10 flex gap-3 items-start">
                            <Info className="w-3.5 h-3.5 text-red-500/40 shrink-0 mt-0.5" />
                            <p className="text-[9px] text-slate-600 leading-relaxed font-bold italic uppercase tracking-tighter">
                                Sentinel_Probes may trigger anomalous readings during heavy magnetic resonance in Section_02.
                            </p>
                        </div>
                    </aside>

                    {/* Sentry Log */}
                    <section className="lg:col-span-8 flex flex-col h-full">
                        <div className="flex items-center justify-between mb-3 px-2">
                            <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                                <Zap className="w-3 h-3 text-space-accent animate-pulse" />
                                SENTRY_LIVE_FEED
                            </h2>
                            <span className="text-[9px] font-black text-slate-700 uppercase italic">Signal: Stably Encrypted</span>
                        </div>

                        <div className="flex-1 min-h-[500px] glass-panel bg-white/[0.01] border-white/5 overflow-y-auto custom-scrollbar p-1">
                            {loading ? (
                                <div className="flex flex-col items-center justify-center h-full gap-4 opacity-30">
                                    <Loader2 className="w-8 h-8 animate-spin text-space-accent" />
                                    <p className="text-[10px] font-black uppercase text-space-accent tracking-[0.3em]">Decoding Feed...</p>
                                </div>
                            ) : (
                                <div className="space-y-1">
                                    {alerts.map((alert) => (
                                        <div
                                            key={alert._id}
                                            className="group py-2 px-3 flex gap-4 items-center border-b border-white/[0.02] hover:bg-white/[0.02] transition-colors"
                                        >
                                            <div className={cn(
                                                "w-6 h-6 rounded-sm flex items-center justify-center shrink-0 border",
                                                alert.status === 'sent' ? "bg-green-500/5 border-green-500/20 text-green-500" : "bg-red-500/5 border-red-500/20 text-red-500"
                                            )}>
                                                {alert.status === 'sent' ? <CheckCircle2 className="w-3 h-3 shadow-lg" /> : <AlertCircle className="w-3 h-3" />}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between">
                                                    <p className="text-[11px] text-slate-400 font-bold truncate group-hover:text-white transition-colors">{alert.message}</p>
                                                    <span className="text-[8px] text-slate-600 font-black uppercase shrink-0 ml-2">
                                                        [{new Date(alert.createdAt).toISOString().split('T')[1].slice(0, 5)}]
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-3 mt-0.5">
                                                    <span className="text-[8px] text-slate-600 font-black uppercase tracking-widest flex items-center gap-1">
                                                        #{alert.type.toUpperCase()}_VECTOR
                                                    </span>
                                                </div>
                                            </div>
                                            <ChevronRight className="w-3 h-3 text-slate-800 group-hover:text-space-accent transition-colors shrink-0" />
                                        </div>
                                    ))}

                                    {alerts.length === 0 && (
                                        <div className="h-64 flex flex-col items-center justify-center text-center opacity-40 grayscale">
                                            <Bell className="w-8 h-8 text-slate-700 mb-3" />
                                            <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] italic">
                                                ZERO_ANOMALIES_DETECTED_BY_PROBE
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            </main>

            <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(255, 255, 255, 0.05);
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: var(--space-accent);
                }
            `}</style>
        </div>
    );
}
