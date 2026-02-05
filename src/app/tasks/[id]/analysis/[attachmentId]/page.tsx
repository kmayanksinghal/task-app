"use client";

import React from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useTasks } from '@/context/TaskContext';
import { ArrowLeft, File, AlertCircle, ShieldCheck, CheckCircle, BrainCircuit } from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

export default function DocumentAnalysisPage() {
    const params = useParams();
    const router = useRouter();
    const { tasks } = useTasks();

    // Safety check for    params
    if (!params) return null;

    const taskId = params.id as string;
    const attachmentId = params.attachmentId as string;

    const task = tasks.find(t => t.id === taskId);
    const attachment = task?.attachments.find(a => a.id === attachmentId);

    if (!task || !attachment || !attachment.aiAnalysis) {
        return (
            <div className="p-8 text-center space-y-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 text-gray-400">
                    <AlertCircle size={32} />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Analysis Not Found</h2>
                <p className="text-gray-500 max-w-md mx-auto">
                    The requested document analysis could not be found. It may have been deleted or never processed.
                </p>
                <Link
                    href={`/tasks/${taskId}`}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                    <ArrowLeft size={16} /> Return to Task
                </Link>
            </div>
        );
    }

    const { aiAnalysis } = attachment;

    return (
        <div className="max-w-5xl mx-auto space-y-8 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header Navigation */}
            <div className="flex items-center justify-between">
                <Link
                    href={`/tasks/${taskId}`}
                    className="group flex items-center gap-3 text-muted-foreground hover:text-foreground transition-colors"
                >
                    <div className="p-2.5 rounded-full bg-background border border-border group-hover:border-accent group-hover:bg-accent/5 transition-all duration-300">
                        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">Return to Task</span>
                        <span className="font-heading text-lg text-primary">{task.subject}</span>
                    </div>
                </Link>
                <div className="flex items-center gap-2">
                    <Badge variant="editorial" className="bg-emerald-50 text-emerald-700 border-emerald-200 flex items-center gap-1.5 py-1 px-3">
                        <ShieldCheck size={14} />
                        Analyzed securely
                    </Badge>
                </div>
            </div>

            {/* Main Header Card */}
            <div className="bg-card rounded-xl border border-border shadow-none p-8 flex items-start gap-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>

                <div className="w-20 h-20 rounded-2xl bg-secondary/30 border border-border flex items-center justify-center text-foreground shrink-0 backdrop-blur-sm z-10">
                    <File size={40} strokeWidth={1.5} />
                </div>
                <div className="flex-1 min-w-0 z-10 pt-1">
                    <div className="flex items-center gap-4 mb-2">
                        <h1 className="text-3xl font-heading text-primary truncate tracking-tight">{attachment.name}</h1>
                        <Badge variant="outline" className="text-xs uppercase tracking-wide bg-background">
                            {attachment.type}
                        </Badge>
                    </div>
                    <div className="flex items-center gap-6 text-sm text-muted-foreground font-medium">
                        <span className="font-mono text-xs bg-muted/50 px-2 py-0.5 rounded">{attachment.size}</span>
                        <span className="w-1 h-1 rounded-full bg-border"></span>
                        <span className="flex items-center gap-2 text-foreground">
                            <BrainCircuit size={16} className="text-accent" />
                            AI Confidence: <span className="font-mono font-bold">{(aiAnalysis.confidence * 100).toFixed(0)}%</span>
                        </span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Summary & Insights */}
                <div className="lg:col-span-2 space-y-10">
                    {/* Executive Summary */}
                    <section className="space-y-4">
                        <h3 className="text-xl font-heading text-primary flex items-center gap-2">
                            Executive Summary
                            <div className="h-px flex-1 bg-border/60 ml-4"></div>
                        </h3>
                        <div className="bg-background p-8 rounded-xl border border-border leading-relaxed text-foreground/90 shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-6 opacity-[0.03]">
                                <BrainCircuit size={180} />
                            </div>
                            <p className="relative z-10 text-lg font-body font-light">{aiAnalysis.summary}</p>
                        </div>
                    </section>

                    {/* Key Findings */}
                    <section className="space-y-4">
                        <h3 className="text-xl font-heading text-primary flex items-center gap-2">
                            Key Findings
                            <div className="h-px flex-1 bg-border/60 ml-4"></div>
                        </h3>
                        <div className="grid grid-cols-1 gap-4">
                            {aiAnalysis.keyPoints.map((point, i) => (
                                <div key={i} className="flex items-start gap-4 p-5 bg-card border border-border rounded-lg shadow-sm hover:border-accent/40 transition-colors group">
                                    <div className="mt-1 w-6 h-6 rounded-full bg-secondary/50 flex items-center justify-center text-foreground shrink-0 group-hover:scale-110 transition-transform">
                                        <CheckCircle size={14} />
                                    </div>
                                    <span className="text-foreground/80 leading-relaxed group-hover:text-foreground transition-colors">{point}</span>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                {/* Right Column: Structured Data */}
                <div className="lg:col-span-1 space-y-6">
                    <Card className="h-fit sticky top-24 border-border shadow-none bg-card/50 backdrop-blur-sm">
                        <CardHeader className="bg-muted/10 border-b border-border/40 pb-4">
                            <CardTitle className="text-base text-primary font-heading tracking-wide">Extracted Entities</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="divide-y divide-border/40">
                                {Object.entries(aiAnalysis.entities).map(([key, value]) => (
                                    <div key={key} className="p-5 flex flex-col gap-1.5 hover:bg-muted/30 transition-colors group">
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{key}</span>
                                        <span className="font-mono text-sm text-foreground bg-background w-fit px-2 py-0.5 rounded border border-border/60 group-hover:border-accent/40 transition-colors">
                                            {value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <div className="bg-amber-50/50 rounded-xl p-5 border border-amber-200/50">
                        <div className="flex gap-4">
                            <AlertCircle size={20} className="text-amber-600 shrink-0 mt-0.5" />
                            <div className="space-y-1">
                                <span className="text-sm font-bold text-amber-900 font-heading tracking-wide">Verification Needed</span>
                                <p className="text-xs text-amber-800/80 leading-relaxed font-medium">
                                    While confidence is high ({(aiAnalysis.confidence * 100).toFixed(0)}%), please cross-reference sensitive entities with the original document.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
