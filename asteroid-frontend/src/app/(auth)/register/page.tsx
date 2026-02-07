'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '@/services/api';
import { UserPlus, Loader2, ArrowRight } from 'lucide-react';

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            await authApi.register(formData);
            router.push('/login?registered=true');
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'ENLISTMENT_FAILED: Data collision detected.';
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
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
                            <UserPlus className="w-6 h-6 text-space-accent" />
                        </div>
                        <h1 className="text-xl font-black tracking-[0.2em] text-white italic uppercase">ENLISTMENT_NEXUS</h1>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter mt-1">Personnel registration protocol</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {error && (
                            <div className="bg-red-500/5 border border-red-500/20 text-red-500 p-2 rounded-sm text-[10px] font-black uppercase tracking-tight italic">
                                [ ALERT ] {error}
                            </div>
                        )}

                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">OPERATOR_UNAME</label>
                            <input
                                name="username"
                                type="text"
                                required
                                className="w-full bg-black/40 border border-white/5 rounded-sm px-3 py-2 text-xs text-white focus:outline-none focus:border-space-accent/50 transition-all font-mono placeholder:text-slate-800"
                                placeholder="StarGazer_7"
                                value={formData.username}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">CONTACT_STRING</label>
                            <input
                                name="email"
                                type="email"
                                required
                                className="w-full bg-black/40 border border-white/5 rounded-sm px-3 py-2 text-xs text-white focus:outline-none focus:border-space-accent/50 transition-all font-mono placeholder:text-slate-800"
                                placeholder="commander@nasa.gov"
                                value={formData.email}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">ENCRYPTION_PASS</label>
                            <input
                                name="password"
                                type="password"
                                required
                                className="w-full bg-black/40 border border-white/5 rounded-sm px-3 py-2 text-xs text-white focus:outline-none focus:border-space-accent/50 transition-all font-mono placeholder:text-slate-800"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={handleChange}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-white/5 hover:bg-white/10 text-white font-black py-2.5 rounded-sm transition-all border border-white/10 flex items-center justify-center gap-2 group text-xs uppercase tracking-widest mt-4"
                        >
                            {isLoading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <>
                                    COMPLETE_ENLISTMENT
                                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-white/5 text-center">
                        <p className="text-[10px] text-slate-600 font-bold uppercase tracking-tighter">
                            EXISTING_OPERATOR?{' '}
                            <Link href="/login" className="text-space-accent hover:text-white transition-colors">
                                AUTHENTICATE_NOW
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
