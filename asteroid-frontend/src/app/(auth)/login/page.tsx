'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { authApi } from '@/services/api';
import { Loader2, Activity } from 'lucide-react';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();
    const { login } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const response = await authApi.login({ email, password });
            login(response.data.token, response.data.user);
            router.push('/dashboard');
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'SIGNAL_FAILED: Invalid decryption keys.';
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-space-950 font-mono selection:bg-space-accent/30 selection:text-space-accent">
            {/* Tactical Background */}
            <div className="absolute inset-0 pointer-events-none opacity-5">
                <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(rgba(16,185,129,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.05)_1px,transparent_1px)] bg-[size:30px_30px]" />
            </div>

            <div className="glass-panel w-full max-w-sm p-6 relative overflow-hidden border-white/5 bg-white/[0.01]">
                <div className="relative z-10">
                    <div className="flex flex-col items-center mb-8">
                        <div className="w-12 h-12 bg-space-accent/5 border border-space-accent/30 rounded-sm flex items-center justify-center mb-4 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                            <Activity className="w-6 h-6 text-space-accent animate-pulse" />
                        </div>
                        <h1 className="text-xl font-black tracking-[0.2em] text-white italic uppercase">ACCESS_GATEWAY</h1>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter mt-1">Identity verification protocol active</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {error && (
                            <div className="bg-red-500/5 border border-red-500/20 text-red-500 p-2 rounded-sm text-[10px] font-black uppercase tracking-tight italic">
                                [ ALERT ] {error}
                            </div>
                        )}

                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">ENCRYPTED_ID</label>
                            <input
                                type="email"
                                required
                                className="w-full bg-black/40 border border-white/5 rounded-sm px-3 py-2 text-xs text-white focus:outline-none focus:border-space-accent/50 transition-all font-mono placeholder:text-slate-800"
                                placeholder="operator@nexus.earth"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">SECURE_PHRASE</label>
                            <input
                                type="password"
                                required
                                className="w-full bg-black/40 border border-white/5 rounded-sm px-3 py-2 text-xs text-white focus:outline-none focus:border-space-accent/50 transition-all font-mono placeholder:text-slate-800"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-space-accent hover:brightness-110 text-space-950 font-black py-2.5 rounded-sm transition-all flex items-center justify-center gap-2 group text-xs uppercase tracking-widest mt-4"
                        >
                            {isLoading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                '[ INITIALIZE_SESSION ]'
                            )}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-white/5 text-center">
                        <p className="text-[10px] text-slate-600 font-bold uppercase tracking-tighter">
                            UNREGISTERED_OPERATOR?{' '}
                            <Link href="/register" className="text-space-accent hover:text-white transition-colors">
                                ENLIST_HERE
                            </Link>
                        </p>
                    </div>
                </div>
            </div>

            {/* Corners */}
            <div className="absolute top-4 left-4 w-4 h-4 border-l border-t border-white/10 pointer-events-none" />
            <div className="absolute bottom-4 right-4 w-4 h-4 border-r border-b border-white/10 pointer-events-none" />
        </div>
    );
}
