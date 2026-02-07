'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Rocket, Loader2, ArrowRight, Shield, Activity, Globe } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-space-950 gap-4">
        <Loader2 className="w-10 h-10 text-space-accent animate-spin opacity-50" />
        <span className="text-[10px] font-black tracking-[0.5em] text-space-accent animate-pulse uppercase">Syncing_Core...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center p-6 text-center font-mono selection:bg-space-accent/30 selection:text-space-accent">
      {/* Tactical Background */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
        <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(rgba(16,185,129,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.05)_1px,transparent_1px)] bg-[size:40px_40px]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto space-y-12">
        <div className="inline-flex items-center gap-3 px-3 py-1.5 border border-space-accent/30 bg-space-accent/5 text-space-accent text-[10px] font-black uppercase tracking-[0.3em] shadow-[0_0_15px_rgba(16,185,129,0.1)]">
          <Activity className="w-3.5 h-3.5" />
          SYSTEM_VERSION_8.0_ONLINE
        </div>

        <div className="space-y-4">
          <h1 className="text-4xl md:text-7xl font-black text-white tracking-tighter leading-none italic uppercase">
            SENTINEL_<span className="text-space-accent">NEXUS</span>
          </h1>
          <p className="text-sm md:text-base text-slate-500 max-w-2xl mx-auto leading-relaxed font-bold uppercase tracking-tight">
            High-velocity near-Earth object surveillance & planetary defense protocol.
            Direct integration with NASA/JPL telemetry arrays.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/login"
            className="w-full sm:w-auto bg-space-accent hover:brightness-110 text-space-950 font-black px-10 py-4 rounded-sm transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)] flex items-center justify-center gap-3 group text-xs uppercase tracking-widest"
          >
            [ ACCESS_MISSION_CONTROL ]
            <Rocket className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
          <Link
            href="/register"
            className="w-full sm:w-auto bg-white/5 hover:bg-white/10 text-white font-black px-10 py-4 rounded-sm transition-all border border-white/10 flex items-center justify-center gap-3 text-xs uppercase tracking-widest"
          >
            ENLIST_CREW
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Tactical Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-1 pt-16">
          <Feature icon={Shield} title="RISK_VECTOR" desc="Automated impact probability & telemetry analysis." />
          <Feature icon={Globe} title="GLOBAL_SYNC" desc="Real-time orbital propagation from deep-space probes." />
          <Feature icon={Activity} title="SENTRY_LOG" desc="Persistent monitoring of priority NEO targets." />
        </div>
      </div>

      {/* Decorative Accents */}
      <div className="absolute top-10 left-10 w-32 h-32 border-l border-t border-white/5 pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-32 h-32 border-r border-b border-white/5 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vh] bg-space-accent/5 rounded-full blur-[120px] pointer-events-none opacity-50" />
    </div>
  );
}

function Feature({ icon: Icon, title, desc }: { icon: React.ElementType, title: string, desc: string }) {
  return (
    <div className="glass-panel p-6 border-white/5 hover:border-space-accent/30 transition-all bg-white/[0.01] text-left">
      <div className="w-8 h-8 text-space-accent mb-4 opacity-50">
        <Icon className="w-full h-full" />
      </div>
      <h3 className="text-white font-black text-xs uppercase tracking-widest mb-2 italic">{title}</h3>
      <p className="text-slate-500 text-[10px] font-bold uppercase tracking-tighter leading-tight">{desc}</p>
    </div>
  );
}
