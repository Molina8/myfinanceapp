
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, PieChart, History, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { createPageUrl } from '@/lib/utils';

export default function BottomNav() {
    const location = useLocation();

    const navItems = [
        { icon: Home, label: 'Inicio', page: 'Dashboard' },
        { icon: History, label: 'Historial', page: 'History' },
        { icon: PieChart, label: 'Insights', page: 'Insights' },
        { icon: Settings, label: 'Ajustes', page: 'Settings' },
    ];

    return (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-zinc-100 pb-safe">
            <div className="flex items-center justify-around h-16">
                {navItems.map(({ icon: Icon, label, page }) => {
                    const path = createPageUrl(page);
                    const isActive = location.pathname === path || (path === '/Dashboard' && location.pathname === '/');

                    return (
                        <Link
                            key={page}
                            to={path}
                            className={cn(
                                "flex flex-col items-center gap-1 p-2 min-w-[64px] transition-colors",
                                isActive ? "text-amber-500" : "text-zinc-400 hover:text-zinc-600"
                            )}
                        >
                            <Icon className={cn("w-6 h-6", isActive && "fill-current")} strokeWidth={isActive ? 2.5 : 2} />
                            <span className="text-[10px] font-medium">{label}</span>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
