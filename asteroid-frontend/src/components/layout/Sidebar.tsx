'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
    LayoutDashboard,
    Orbit,
    Eye,
    Bell,
    Settings,
    LogOut,
    Rocket
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Explore', href: '/asteroids', icon: Orbit },
    { name: 'Watchlist', href: '/watchlist', icon: Eye },
    { name: 'Alerts', href: '/alerts', icon: Bell },
    { name: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
    const pathname = usePathname();
    const { user, logout } = useAuth();

    return (
        <aside className="w-56 border-r border-white/5 bg-space-950 h-screen sticky top-0 flex flex-col z-[100]">
            {/* Command Header */}
            <div className="p-4 flex items-center gap-3 border-b border-white/5 bg-space-accent/5">
                <div className="w-8 h-8 bg-space-accent/10 rounded-sm flex items-center justify-center ring-1 ring-space-accent/30 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                    <Rocket className="w-4 h-4 text-space-accent" />
                </div>
                <div>
                    <span className="text-sm font-black tracking-widest text-white uppercase italic">Sentry-II</span>
                    <p className="text-[8px] text-space-accent font-bold uppercase tracking-tighter opacity-70">Control Nexus</p>
                </div>
            </div>

            <nav className="flex-1 px-3 space-y-1 mt-6">
                <p className="px-3 mb-2 text-[9px] font-black text-slate-600 uppercase tracking-[0.2em]">Operational Navigation</p>
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "nav-link group/link",
                                isActive && "active"
                            )}
                        >
                            <Icon className={cn("w-3.5 h-3.5", isActive ? "text-space-accent" : "text-slate-500 group-hover/link:text-space-accent")} />
                            <span className="tracking-wide">{item.name}</span>
                            {isActive && (
                                <div className="ml-auto w-1 h-3 bg-space-accent shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Tactical Logout / User */}
            <div className="p-3 border-t border-white/5 bg-black/40 space-y-3">
                <div className="flex items-center gap-2.5 px-2 py-2 rounded-sm bg-white/[0.02] border border-white/5">
                    <div className="w-7 h-7 rounded-sm bg-space-accent/20 flex items-center justify-center border border-space-accent/30 text-[10px] font-black text-space-accent">
                        {user?.username?.substring(0, 2).toUpperCase() || 'CO'}
                    </div>
                    <div className="flex flex-col min-w-0">
                        <span className="text-[10px] font-black text-white truncate uppercase tracking-tight">{user?.username || 'Commander'}</span>
                        <span className="text-[8px] text-slate-500 truncate uppercase mt-0.5 tracking-tighter">Auth Level 4</span>
                    </div>
                </div>

                <button
                    onClick={() => logout()}
                    className="w-full flex items-center gap-2.5 px-3 py-1.5 text-slate-500 hover:text-red-400 hover:bg-red-400/5 rounded-sm transition-all text-[10px] font-black uppercase tracking-widest group/out"
                >
                    <LogOut className="w-3.5 h-3.5 group-hover/out:animate-pulse" />
                    <span>Terminate Session</span>
                </button>
            </div>
        </aside>
    );
}
