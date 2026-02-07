'use client';

import { useState, useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { authApi } from '@/services/api';
import {
    Settings as SettingsIcon,
    User,
    Bell,
    Shield,
    Save,
    Loader2,
    CheckCircle2,
    Mail,
    AlertTriangle,
    Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface AlertPreferences {
    emailNotifications: boolean;
    riskLevels: string[];
    advanceNoticeDays: number;
    [key: string]: unknown;
}

interface UserProfile {
    id: string;
    username: string;
    email: string;
    alertPreferences: AlertPreferences;
}

export default function SettingsPage() {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [preferences, setPreferences] = useState<AlertPreferences>({
        emailNotifications: true,
        riskLevels: ['medium', 'high'],
        advanceNoticeDays: 7
    });
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

    useEffect(() => {
        fetchProfile();
    }, []);

    async function fetchProfile() {
        try {
            const resp = await authApi.me();
            if (resp.data.success) {
                const userData = resp.data.data.user;
                setUser(userData);
                if (userData.alertPreferences) {
                    setPreferences(userData.alertPreferences);
                }
            }
        } catch (error) {
            console.error('Failed to fetch profile', error);
        } finally {
            setLoading(false);
        }
    }

    const handleToggleRisk = (level: string) => {
        setPreferences(prev => ({
            ...prev,
            riskLevels: prev.riskLevels.includes(level)
                ? prev.riskLevels.filter(l => l !== level)
                : [...prev.riskLevels, level]
        }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        setSaveStatus('idle');
        try {
            const resp = await authApi.updateAlertPreferences({ alertPreferences: preferences });
            if (resp.data.success) {
                setSaveStatus('success');
                setTimeout(() => setSaveStatus('idle'), 3000);
            }
        } catch (error) {
            console.error('Save failed', error);
            setSaveStatus('error');
        } finally {
            setIsSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex bg-space-950 min-h-screen font-mono">
                <Sidebar />
                <main className="flex-1 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-4">
                        <Loader2 className="w-8 h-8 text-space-accent animate-spin" />
                        <span className="text-[10px] font-black text-space-accent uppercase tracking-[0.3em]">Synching Neural Link...</span>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="flex bg-space-950 min-h-screen text-slate-300 font-mono selection:bg-space-accent/30">
            <Sidebar />

            <main className="flex-1 p-8 overflow-y-auto">
                {/* Tactical Header */}
                <div className="mb-10 flex items-end justify-between border-b border-white/5 pb-6">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-8 h-8 bg-space-accent/10 border border-space-accent/30 flex items-center justify-center rounded-sm">
                                <SettingsIcon className="w-4 h-4 text-space-accent" />
                            </div>
                            <span className="text-[10px] font-black text-space-accent uppercase tracking-[0.4em]">System Configuration</span>
                        </div>
                        <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">Control Nexus</h1>
                    </div>

                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className={cn(
                            "glass-button py-2.5 px-6 gap-3 min-w-[180px]",
                            saveStatus === 'success' && "border-green-500/50 text-green-400 bg-green-500/10"
                        )}
                    >
                        {isSaving ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : saveStatus === 'success' ? (
                            <CheckCircle2 className="w-4 h-4" />
                        ) : (
                            <Save className="w-4 h-4" />
                        )}
                        <span>{isSaving ? 'UPLOADING...' : saveStatus === 'success' ? 'SYNC_COMPLETE' : 'COMMLINK_SAVE'}</span>
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl">
                    {/* Account Overwatch */}
                    <div className="space-y-6">
                        <section className="glass-panel p-6 border-white/5 relative overflow-hidden group">
                            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-space-accent/20 to-transparent" />
                            <div className="flex items-center gap-3 mb-6">
                                <User className="w-4 h-4 text-slate-500" />
                                <h3 className="text-xs font-black text-white uppercase tracking-[0.2em]">Account Overwatch</h3>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Commander Ident</label>
                                    <div className="bg-black/40 border border-white/5 p-3 text-sm text-white font-bold rounded-sm">
                                        {user?.username || '---'}
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Encrypted Comms</label>
                                    <div className="bg-black/40 border border-white/5 p-3 text-sm text-white font-bold rounded-sm flex items-center justify-between">
                                        <span>{user?.email || '---'}</span>
                                        <Mail className="w-3.5 h-3.5 text-slate-600" />
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section className="glass-panel p-6 border-white/5 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-red-500/20 to-transparent" />
                            <div className="flex items-center gap-3 mb-6">
                                <Shield className="w-4 h-4 text-red-500/50" />
                                <h3 className="text-xs font-black text-white uppercase tracking-[0.2em]">Security Protocol</h3>
                            </div>
                            <p className="text-[11px] text-slate-500 mb-6 leading-relaxed">System authorizations are enforced via secure token exchange. Terminate neural link to reset access keys.</p>
                            <button className="w-full py-3 bg-red-500/5 hover:bg-red-500/10 border border-red-500/20 rounded-sm text-[10px] font-black text-red-400 uppercase tracking-[0.2em] transition-all">
                                Emergency System Shutdown
                            </button>
                        </section>
                    </div>

                    {/* Sentry Protocol (Alerts) */}
                    <div className="space-y-6">
                        <section className="glass-panel p-6 border-white/5 relative overflow-hidden h-full">
                            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />
                            <div className="flex items-center gap-3 mb-8">
                                <Bell className="w-4 h-4 text-blue-400" />
                                <h3 className="text-xs font-black text-white uppercase tracking-[0.2em]">Sentry Protocol (v4.0)</h3>
                            </div>

                            <div className="space-y-10">
                                {/* Email Notifications */}
                                <div className="flex items-center justify-between group">
                                    <div>
                                        <h4 className="text-[11px] font-black text-white uppercase tracking-widest mb-1">Broadband Uplink</h4>
                                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Toggle email-based telemetry delivery</p>
                                    </div>
                                    <button
                                        onClick={() => setPreferences(prev => ({ ...prev, emailNotifications: !prev.emailNotifications }))}
                                        className={cn(
                                            "w-12 h-6 rounded-sm border transition-all relative",
                                            preferences.emailNotifications ? "bg-space-accent/20 border-space-accent/50" : "bg-black/40 border-white/10"
                                        )}
                                    >
                                        <div className={cn(
                                            "absolute top-1 w-4 h-[14px] rounded-[1px] transition-all",
                                            preferences.emailNotifications ? "right-1 bg-space-accent shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "left-1 bg-slate-700"
                                        )} />
                                    </button>
                                </div>

                                {/* Risk Thresholds */}
                                <div className="space-y-4">
                                    <div>
                                        <h4 className="text-[11px] font-black text-white uppercase tracking-widest mb-1">Threat Thresholds</h4>
                                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Assign alert priority for NEO events</p>
                                    </div>
                                    <div className="grid grid-cols-3 gap-3">
                                        {['low', 'medium', 'high'].map((level) => (
                                            <button
                                                key={level}
                                                onClick={() => handleToggleRisk(level)}
                                                className={cn(
                                                    "py-3 border rounded-sm text-[10px] font-black uppercase tracking-tighter transition-all",
                                                    preferences.riskLevels.includes(level)
                                                        ? level === 'high' ? "bg-red-500/20 border-red-500/50 text-red-400" : "bg-space-accent/20 border-space-accent/50 text-space-accent"
                                                        : "bg-black/40 border-white/5 text-slate-600 hover:border-white/10"
                                                )}
                                            >
                                                {level}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Advance Notice */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h4 className="text-[11px] font-black text-white uppercase tracking-widest mb-1">Lookahead Horizon</h4>
                                            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Days prior to close approach</p>
                                        </div>
                                        <span className="text-xl font-black text-space-accent">{preferences.advanceNoticeDays}D</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="1"
                                        max="30"
                                        value={preferences.advanceNoticeDays}
                                        onChange={(e) => setPreferences(prev => ({ ...prev, advanceNoticeDays: parseInt(e.target.value) }))}
                                        className="w-full accent-space-accent bg-white/5 h-1 rounded-sm appearance-none cursor-pointer"
                                    />
                                    <div className="flex justify-between text-[9px] text-slate-600 font-black uppercase font-mono">
                                        <span>Instant</span>
                                        <span>30 Days Max</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-12 bg-black/40 border border-white/5 p-4 rounded-sm flex items-start gap-4">
                                <AlertTriangle className="w-4 h-4 text-amber-500 mt-1 flex-shrink-0" />
                                <p className="text-[10px] text-slate-500 italic leading-relaxed">
                                    Note: Changes to Sentry Protocol may take up to 300ms to propagate through the global surveillance relay.
                                </p>
                            </div>
                        </section>
                    </div>
                </div>

                {/* System Status Footer */}
                <div className="mt-12 pt-8 border-t border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 bg-space-accent rounded-full animate-ping" />
                            <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Relay: Online</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-600">
                            <Clock className="w-3 h-3" />
                            <span className="text-[9px] font-black uppercase tracking-widest">Latency: 24ms</span>
                        </div>
                    </div>
                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest italic">Encrypted Secure Session // v8.4.1</span>
                </div>
            </main>
        </div>
    );
}

