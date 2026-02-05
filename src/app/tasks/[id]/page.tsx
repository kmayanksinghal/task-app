
"use client";

import React, { useState, useEffect } from 'react';
import { notFound, useParams } from 'next/navigation';
import { useTasks, Task, Note, Reply, GROUPS, ASSIGNEES, TaskStatus, Attachment } from '@/context/TaskContext';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { StatusBadge, PriorityBadge } from '@/app/page';
import { ArrowLeft, Send, Paperclip, User, MoreHorizontal, Clock, File, Calendar as CalendarIcon, ChevronDown, Save } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow, format } from 'date-fns';
import { cn } from '@/lib/utils';

export default function TaskDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const { tasks, addNote, addReply, updateTask } = useTasks();
    const task = tasks.find((t) => t.id === id);

    // UI States
    const [noteContent, setNoteContent] = useState('');

    // Task Properties Local State (for manual save)
    const [localGroup, setLocalGroup] = useState('');
    const [localAssignee, setLocalAssignee] = useState('');
    const [localStatus, setLocalStatus] = useState<TaskStatus>('New');
    const [localDiariseDate, setLocalDiariseDate] = useState<Date | undefined>(undefined);

    useEffect(() => {
        if (task) {
            setLocalGroup(task.assigneeGroup || '');
            setLocalAssignee(task.assigneeName || '');
            setLocalStatus(task.status);
            setLocalDiariseDate(task.diariseDate);
        }
    }, [task]);

    if (!task) {
        return notFound();
    }

    const handleAddNote = () => {
        if (!noteContent.trim()) return;
        addNote(task.id, noteContent);
        setNoteContent('');
    };

    // Assignment Handlers (Local State)
    const handleGroupChange = (group: string) => {
        setLocalGroup(group);
        setLocalAssignee(''); // Reset assignee when group changes
    };

    const handleAssigneeChange = (name: string) => {
        setLocalAssignee(name);
    };

    const handleStatusChange = (status: TaskStatus) => {
        setLocalStatus(status);
        if (status !== 'Diarise') {
            setLocalDiariseDate(undefined);
        }

        // Mock Auto-Note on status change
        // In a real app, this might be triggered by a backend event or separate effect
        // doing it here for the immediate visual feedback in this demo context
        // NOTE: This will add a note even if the user hasn't clicked "Save" yet if we were calling addNote content directly, 
        // but we want this to happen only when Save is clicked or just simulate the "proposal" of an action?
        // Let's actually simulate the "AI" suggesting this Action when the status changes.
        // For simplicity in this "Manual Save" model, we'll append a "pending" note to the save or just trigger it on Save?
        // Actually, the user asked for "When I am changing status, I want auto notes to be populated". 
        // Let's add it to the note input as a "draft" for them to review, OR directly append it on Save.
        // Let's try appending directly on "Save" to keep the manual save model consistent, 
        // OR we can decouple it. The user said "populated", implying they see it. 
        // Let's populate the Note Input field!

        const autoNote = `AI Suggestion: Status changed to ${status}. Update customer if needed.`;
        setNoteContent(prev => prev ? `${prev}\n\n${autoNote}` : autoNote);
    };

    const handleDateChange = (dateStr: string) => {
        setLocalDiariseDate(new Date(dateStr));
    };

    const handleSaveProperties = () => {
        updateTask(task.id, {
            assigneeGroup: localGroup,
            assigneeName: localAssignee,
            status: localStatus,
            diariseDate: localDiariseDate
        });
        // Optional: Add toast or success feedback here
    };

    return (
        <div className="space-y-6">
            {/* Header / Nav */}
            <div className="flex items-center gap-4">
                <Link href="/" className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors">
                    <ArrowLeft size={20} />
                </Link>
                <div className="flex-1">
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-mono text-gray-400">#{task.id}</span>
                        <StatusBadge status={task.status} />
                        <PriorityBadge priority={task.priority} />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 mt-1">{task.subject}</h1>
                </div>
                <div className="flex items-center gap-2">
                    <Link href={`/tasks/${task.id}/reply`}>
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 flex items-center gap-2 transition-colors">
                            <Send size={16} /> Reply
                        </button>
                    </Link>
                    <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
                        Resolve Task
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Content: Email Thread & Reply */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="shadow-md border-none ring-1 ring-black/5">
                        <CardHeader className="flex flex-row items-center justify-between py-4 bg-transparent border-b border-border/40">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-heading border border-border/50 text-lg">
                                    {task.customerName.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="text-lg font-heading text-foreground">{task.customerName}</h3>
                                    <p className="text-sm text-muted-foreground">{task.customerEmail}</p>
                                </div>
                            </div>
                            <span className="text-xs font-mono text-muted-foreground bg-secondary/30 px-2 py-1 rounded">
                                {format(task.receivedAt, 'MMM d, yyyy h:mm a')}
                            </span>
                        </CardHeader>
                        <CardContent className="prose prose-slate max-w-none text-foreground py-8 leading-relaxed">
                            <div className="whitespace-pre-wrap font-body">{task.body}</div>

                            {/* Attachments */}
                            {task.attachments && task.attachments.length > 0 && (
                                <div className="mt-8 pt-6 border-t border-gray-100">
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
                                        <Paperclip size={14} /> Attachments ({task.attachments.length})
                                    </h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {task.attachments.map(file => (
                                            <div key={file.id} className="group relative flex flex-col p-4 border border-border rounded-lg hover:border-accent transition-colors cursor-pointer bg-card/50">
                                                <div className="flex items-center">
                                                    <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground shrink-0 group-hover:text-accent transition-colors">
                                                        <File size={20} />
                                                    </div>
                                                    <div className="ml-3 flex-1 min-w-0">
                                                        <p className="text-sm font-medium text-foreground truncate">{file.name}</p>
                                                        <p className="text-xs text-muted-foreground">{file.size}</p>
                                                    </div>
                                                </div>
                                                {file.aiSummary && (
                                                    <div className="mt-3 text-xs bg-muted/50 text-muted-foreground p-3 rounded border border-border/50 flex flex-col gap-3 items-start">
                                                        <div className="flex gap-2 items-start">
                                                            <span className="shrink-0 text-accent">✨</span>
                                                            <span className="line-clamp-2 leading-relaxed" title={file.aiSummary}>{file.aiSummary}</span>
                                                        </div>
                                                        {file.aiAnalysis && (
                                                            <Link
                                                                href={`/tasks/${task.id}/analysis/${file.id}`}
                                                                className="text-[10px] font-semibold uppercase tracking-wider bg-background border border-border px-3 py-1.5 rounded-sm hover:border-accent hover:text-accent transition-colors w-full text-center block"
                                                            >
                                                                View Full Analysis
                                                            </Link>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                        </CardContent>
                    </Card>

                    {/* Replies */}
                    {task.replies.map(reply => (
                        <div key={reply.id} className={cn("flex gap-4 max-w-3xl", reply.from === 'support' ? "ml-auto flex-row-reverse" : "")}>
                            <div className={cn("w-8 h-8 rounded-full flex items-center justify-center shrink-0", reply.from === 'support' ? "bg-blue-100 text-blue-700" : "bg-indigo-100 text-indigo-700")}>
                                {reply.from === 'support' ? <User size={14} /> : task.customerName.charAt(0)}
                            </div>
                            <div className={cn("rounded-2xl p-4 shadow-sm border", reply.from === 'support' ? "bg-blue-50 border-blue-100 text-blue-900 rounded-tr-none" : "bg-white border-gray-100 rounded-tl-none")}>
                                <div className="text-sm">{reply.content}</div>
                                <div className="mt-2 text-xs opacity-60 flex items-center gap-1">
                                    {formatDistanceToNow(reply.sentAt, { addSuffix: true })}
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* Reply Input */}
                    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                        <div className="p-2 border-b border-gray-100 bg-gray-50/50 flex gap-2">
                            <div className="flex border border-gray-200 bg-white rounded-lg p-1">
                                <button className="px-3 py-1.5 rounded-md text-xs font-medium bg-amber-50 text-amber-700 shadow-sm transition-colors">
                                    Internal Note
                                </button>
                            </div>
                        </div>

                        <div className="p-4 bg-amber-50/30">
                            <textarea
                                className="w-full min-h-[150px] p-0 text-sm border-none focus:ring-0 resize-none bg-transparent placeholder:text-amber-700/40 text-amber-900"
                                placeholder="Add an internal note only visible to your team..."
                                value={noteContent}
                                onChange={(e) => setNoteContent(e.target.value)}
                            />
                            <div className="flex items-center justify-end mt-4 pt-4 border-t border-amber-100/50">
                                <button
                                    onClick={handleAddNote}
                                    className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    disabled={!noteContent.trim()}
                                >
                                    Add Note
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    {/* AI Insights Card */}
                    {/* AI Insights Card */}
                    <Card className="bg-gradient-to-br from-card to-secondary/10 border-accent/20 shadow-none relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-5">
                            <div className="w-32 h-32 rounded-full bg-accent blur-3xl"></div>
                        </div>
                        <CardHeader className="py-4 border-accent/10">
                            <CardTitle className="text-lg text-primary flex items-center gap-2 font-heading">
                                <span className="text-accent">✨</span> Insight Engine
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Sentiment Analysis */}
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Customer Mood</label>
                                <div className="flex items-center gap-3">
                                    {task.sentiment === 'Happy' && <span className="text-2xl">😄</span>}
                                    {task.sentiment === 'Neutral' && <span className="text-2xl">😐</span>}
                                    {task.sentiment === 'Angry' && <span className="text-2xl">😠</span>}
                                    {task.sentiment === 'Urgent' && <span className="text-2xl">🚨</span>}
                                    <Badge variant="outline" className={cn("text-xs font-medium px-2 py-0.5 rounded-sm border uppercase tracking-wide",
                                        task.sentiment === 'Happy' ? "border-emerald-200 text-emerald-700 bg-emerald-50" :
                                            task.sentiment === 'Angry' ? "border-red-200 text-red-700 bg-red-50" :
                                                task.sentiment === 'Urgent' ? "border-orange-200 text-orange-700 bg-orange-50" :
                                                    "border-border text-muted-foreground bg-secondary/50"
                                    )}>
                                        {task.sentiment || 'Unknown'}
                                    </Badge>
                                </div>
                            </div>

                            {/* Category */}
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Category</label>
                                <div>
                                    <Badge variant="outline" className="bg-background text-foreground border-border uppercase tracking-wide text-[10px]">
                                        {task.category || 'General'}
                                    </Badge>
                                </div>
                            </div>

                            {/* Summary */}
                            {task.summary && (
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Summary</label>
                                    <div className="text-xs text-foreground/80 bg-background/50 p-3 rounded-md border border-border leading-relaxed font-body">
                                        {task.summary}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="py-3">
                            <CardTitle className="text-base">Task Properties</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Assignee Group */}
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Assignee Group</label>
                                <div className="relative">
                                    <select
                                        className="w-full appearance-none bg-white border border-gray-200 text-gray-700 py-2 px-3 pr-8 rounded-lg leading-tight focus:outline-none focus:bg-white focus:border-blue-500 text-sm"
                                        value={localGroup}
                                        onChange={(e) => handleGroupChange(e.target.value)}
                                    >
                                        <option value="">Select Group...</option>
                                        {GROUPS.map(group => (
                                            <option key={group} value={group}>{group}</option>
                                        ))}
                                    </select>
                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                                        <ChevronDown size={14} />
                                    </div>
                                </div>
                            </div>

                            {/* Assignee Name */}
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Assignee Name</label>
                                <div className="relative">
                                    <select
                                        className="w-full appearance-none bg-white border border-gray-200 text-gray-700 py-2 px-3 pr-8 rounded-lg leading-tight focus:outline-none focus:bg-white focus:border-blue-500 text-sm disabled:bg-gray-50 disabled:text-gray-400"
                                        value={localAssignee}
                                        onChange={(e) => handleAssigneeChange(e.target.value)}
                                        disabled={!localGroup}
                                    >
                                        <option value="">Select Assignee...</option>
                                        {localGroup && ASSIGNEES[localGroup]?.map(name => (
                                            <option key={name} value={name}>{name}</option>
                                        ))}
                                    </select>
                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                                        <ChevronDown size={14} />
                                    </div>
                                </div>
                            </div>

                            {/* Status */}
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</label>
                                <div className="relative">
                                    <select
                                        className="w-full appearance-none bg-white border border-gray-200 text-gray-700 py-2 px-3 pr-8 rounded-lg leading-tight focus:outline-none focus:bg-white focus:border-blue-500 text-sm"
                                        value={localStatus}
                                        onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
                                    >
                                        <option value="New">New</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Resolved">Resolved</option>
                                        <option value="Diarise">Diarise</option>
                                    </select>
                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                                        <ChevronDown size={14} />
                                    </div>
                                </div>
                            </div>

                            {/* Diarise Date */}
                            {localStatus === 'Diarise' && (
                                <div className="space-y-1 animate-in fade-in slide-in-from-top-1 duration-200">
                                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1">
                                        <CalendarIcon size={12} /> Diarise Date
                                    </label>
                                    <input
                                        type="date"
                                        className="w-full bg-white border border-gray-200 text-gray-700 py-2 px-3 rounded-lg leading-tight focus:outline-none focus:bg-white focus:border-blue-500 text-sm"
                                        value={localDiariseDate ? format(localDiariseDate, 'yyyy-MM-dd') : ''}
                                        onChange={(e) => handleDateChange(e.target.value)}
                                    />
                                </div>
                            )}

                            {/* Save Button */}
                            <div className="pt-2">
                                <button
                                    onClick={handleSaveProperties}
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors shadow-sm"
                                >
                                    <Save size={16} /> Save Changes
                                </button>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="py-3">
                            <CardTitle className="text-base">Customer Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                                    <User size={24} />
                                </div>
                                <div>
                                    <div className="font-medium">{task.customerName}</div>
                                    <div className="text-sm text-gray-500">{task.customerEmail}</div>
                                </div>
                            </div>
                            <div className="pt-4 border-t border-gray-100 grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <div className="text-gray-500 text-xs uppercase tracking-wide">Tasks</div>
                                    <div className="font-medium mt-1">12</div>
                                </div>
                                <div>
                                    <div className="text-gray-500 text-xs uppercase tracking-wide">Since</div>
                                    <div className="font-medium mt-1">Oct 2025</div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-amber-50 border-amber-100">
                        <CardHeader className="py-3 border-amber-100">
                            <CardTitle className="text-base text-amber-900">Internal Notes</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 max-h-[400px] overflow-y-auto">
                            {task.notes.length === 0 ? (
                                <div className="text-sm text-amber-700/60 italic text-center py-4">No notes yet</div>
                            ) : (
                                task.notes.map(note => (
                                    <div key={note.id} className="text-sm border-l-2 border-amber-300 pl-3 py-1">
                                        <div className="text-amber-900">{note.content}</div>
                                        <div className="text-xs text-amber-700/60 mt-1 flex justify-between">
                                            <span>{note.author}</span>
                                            <span>{formatDistanceToNow(note.createdAt)} ago</span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>

        </div>
    );
}
