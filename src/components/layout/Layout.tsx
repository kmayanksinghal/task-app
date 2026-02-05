"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    CheckSquare,
    Settings,
    Menu,
    X,
    search,
    Bell,
    User
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const SIDEBAR_ITEMS = [
    { label: 'Dashboard', icon: LayoutDashboard, href: '/' },
    { label: 'Tasks', icon: CheckSquare, href: '/tasks' }, // We'll handle routing later, initially dashboard is main
    { label: 'Settings', icon: Settings, href: '/settings' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const pathname = usePathname();

    return (
        <div className="flex h-screen bg-background text-foreground font-body">
            {/* Mobile Overlay */}
            <AnimatePresence>
                {isSidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsSidebarOpen(false)}
                        className="fixed inset-0 bg-black/50 z-20 lg:hidden backdrop-blur-sm"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <aside
                className={cn(
                    "fixed inset-y-0 left-0 z-30 w-72 bg-card border-r border-border transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 flex flex-col",
                    isSidebarOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                <div className="flex items-center justify-between h-20 px-8 border-b border-border/40">
                    <div className="flex flex-col">
                        <span className="text-xl font-heading text-primary tracking-tight">TaskMater.</span>
                        <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-semibold">Concierge</span>
                    </div>
                    <button
                        onClick={() => setIsSidebarOpen(false)}
                        className="lg:hidden p-1 rounded-md hover:bg-muted text-muted-foreground"
                    >
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-1 p-6 space-y-2 overflow-y-auto">
                    {SIDEBAR_ITEMS.map((item, index) => {
                        const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "group flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-all duration-200",
                                    isActive
                                        ? "bg-primary text-primary-foreground shadow-md translate-x-1"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground hover:translate-x-1"
                                )}
                                style={{ animationDelay: `${index * 50}ms` }}
                            >
                                <item.icon size={18} className={cn("transition-colors", isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground")} />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-6 border-t border-border/40">
                    <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/30 border border-border/50">
                        <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-heading text-lg">
                            M
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate font-heading">Mayank S.</p>
                            <p className="text-xs text-muted-foreground truncate font-mono">admin</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                {/* Topbar */}
                <header className="flex items-center justify-between h-20 px-6 lg:px-10 border-b border-border/40 bg-white/80 backdrop-blur-md sticky top-0 z-10">
                    <button
                        onClick={() => setIsSidebarOpen(true)}
                        className="lg:hidden p-2 rounded-md hover:bg-muted text-muted-foreground"
                    >
                        <Menu size={20} />
                    </button>

                    <div className="flex-1 ml-4 lg:ml-0">
                        <h1 className="text-2xl font-heading text-primary">
                            {SIDEBAR_ITEMS.find(i => pathname === (i.href) || (i.href !== '/' && pathname.startsWith(i.href)))?.label || 'Dashboard'}
                        </h1>
                    </div>

                    <div className="flex items-center gap-6">
                        <button className="relative group">
                            <Bell size={20} className="text-muted-foreground group-hover:text-foreground transition-colors" />
                            <span className="absolute top-0 right-0 w-2 h-2 bg-accent rounded-full ring-2 ring-white"></span>
                        </button>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto p-6 lg:p-10 scroll-smooth">
                    <div className="max-w-7xl mx-auto animate-in fade-in duration-500 slide-in-from-bottom-2">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
