
"use client";

import React, { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useTasks } from '@/context/TaskContext';
import { ArrowLeft, Send, Paperclip, X } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/lib/utils'; // Keep this for utility consistency
import Link from 'next/link';

export default function ReplyPage() {
    const router = useRouter();
    const { id } = useParams();
    const { tasks, addReply, updateTask } = useTasks();
    const task = tasks.find((t) => t.id === id);

    const [cc, setCc] = useState('');
    const [bcc, setBcc] = useState('');
    const [subject, setSubject] = useState(task ? `Re: ${task.subject}` : '');
    const [body, setBody] = useState('');
    const [showCc, setShowCc] = useState(false);
    const [showBcc, setShowBcc] = useState(false);

    // New Options State
    const [sensitiveLabel, setSensitiveLabel] = useState('General');
    const [priority, setPriority] = useState('Normal');

    // Mock attachments state
    const [attachments, setAttachments] = useState<File[]>([]);

    if (!task) {
        return <div className="p-8 text-center text-gray-500">Task not found</div>;
    }

    const handleSend = () => {
        if (!body.trim()) return;

        // In a real app, we would include CC, BCC, Subject, and Attachments in the API call
        addReply(task.id, body, {
            sensitiveLabel,
            priority
        });

        if (task.status === 'New') {
            updateTask(task.id, { status: 'In Progress' });
        }

        router.push(`/tasks/${task.id}`);
    };

    const handleAttach = () => {
        // Mock attachment functionality
        alert("Attachment picker would open here.");
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href={`/tasks/${task.id}`} className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors">
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Compose Reply</h1>
                        <p className="text-sm text-gray-500">Replying to {task.customerName}</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => router.back()}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                        Discard
                    </button>
                    <button
                        onClick={handleSend}
                        disabled={!body.trim()}
                        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Send size={16} />
                        Send Reply
                    </button>
                </div>
            </div>

            <Card className="shadow-lg border-none ring-1 ring-black/5 overflow-visible">
                <CardContent className="p-0">
                    {/* Header Fields */}
                    <div className="px-6 py-4 border-b border-gray-100 space-y-4 bg-gray-50/30">
                        <div className="flex items-center gap-4">
                            <label className="w-16 text-sm font-medium text-gray-500 text-right">To</label>
                            <div className="flex-1">
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
                                    {task.customerEmail}
                                </span>
                            </div>
                            <div className="text-xs text-blue-600 hover:text-blue-800 space-x-2 cursor-pointer select-none">
                                {!showCc && <span onClick={() => setShowCc(true)}>Cc</span>}
                                {!showBcc && <span onClick={() => setShowBcc(true)}>Bcc</span>}
                            </div>
                        </div>

                        {showCc && (
                            <div className="flex items-center gap-4">
                                <label className="w-16 text-sm font-medium text-gray-500 text-right">Cc</label>
                                <input
                                    type="text"
                                    value={cc}
                                    onChange={(e) => setCc(e.target.value)}
                                    className="flex-1 bg-transparent border-b border-gray-200 focus:border-blue-500 focus:ring-0 text-sm py-1 px-0"
                                    placeholder="Recipients"
                                />
                            </div>
                        )}

                        {showBcc && (
                            <div className="flex items-center gap-4">
                                <label className="w-16 text-sm font-medium text-gray-500 text-right">Bcc</label>
                                <input
                                    type="text"
                                    value={bcc}
                                    onChange={(e) => setBcc(e.target.value)}
                                    className="flex-1 bg-transparent border-b border-gray-200 focus:border-blue-500 focus:ring-0 text-sm py-1 px-0"
                                    placeholder="Recipients"
                                />
                            </div>
                        )}

                        <div className="flex items-center gap-4">
                            <label className="w-16 text-sm font-medium text-gray-500 text-right">Subject</label>
                            <input
                                type="text"
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                className="flex-1 bg-transparent border-b border-gray-200 focus:border-blue-500 focus:ring-0 text-sm font-medium text-gray-900 py-1 px-0"
                            />
                        </div>

                        {/* Options Row */}
                        <div className="flex items-center gap-6 pt-2">
                            <div className="flex items-center gap-4 flex-1">
                                <label className="w-16 text-sm font-medium text-gray-500 text-right">Sensitivity</label>
                                <select
                                    className="bg-transparent border-b border-gray-200 focus:border-blue-500 focus:ring-0 text-sm py-1 px-0 w-full sm:w-auto"
                                    value={sensitiveLabel}
                                    onChange={(e) => setSensitiveLabel(e.target.value)}
                                >
                                    <option value="General">General</option>
                                    <option value="Confidential">Confidential</option>
                                    <option value="Internal Only">Internal Only</option>
                                    <option value="Restricted">Restricted</option>
                                </select>
                            </div>
                            <div className="flex items-center gap-4 flex-1">
                                <label className="w-16 text-sm font-medium text-gray-500 text-right">Priority</label>
                                <select
                                    className="bg-transparent border-b border-gray-200 focus:border-blue-500 focus:ring-0 text-sm py-1 px-0 w-full sm:w-auto"
                                    value={priority}
                                    onChange={(e) => setPriority(e.target.value)}
                                >
                                    <option value="Low">Low</option>
                                    <option value="Normal">Normal</option>
                                    <option value="High">High</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Toolbar */}
                    <div className="px-4 py-2 border-b border-gray-100 flex items-center gap-2">
                        <button
                            onClick={handleAttach}
                            className="p-2 text-gray-500 hover:bg-gray-100 rounded hover:text-gray-700 transition-colors tooltip"
                            title="Attach File"
                        >
                            <Paperclip size={18} />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="p-6">
                        <textarea
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            className="w-full h-[400px] bg-transparent border-none focus:ring-0 resize-none text-base text-gray-800 placeholder:text-gray-300"
                            placeholder="Write your reply here..."
                            autoFocus
                        />
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
