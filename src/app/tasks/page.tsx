
"use client";

import React from 'react';
import { useTasks } from '@/context/TaskContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { StatusBadge, PriorityBadge } from '@/app/page';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function TasksPage() {
    const { tasks } = useTasks();

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/" className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors">
                    <ArrowLeft size={20} />
                </Link>
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-gray-900">All Tasks</h2>
                    <p className="text-sm text-gray-500 mt-1">Manage all support inquiries.</p>
                </div>
            </div>

            <Card className="border-none shadow-md ring-1 ring-black/5">
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 text-gray-500 font-medium">
                                <tr>
                                    <th className="px-6 py-3">Customer</th>
                                    <th className="px-6 py-3">Subject</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3">Priority</th>
                                    <th className="px-6 py-3">Received</th>
                                    <th className="px-6 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {tasks.map(task => (
                                    <tr key={task.id} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="px-6 py-4 font-medium text-gray-900">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600 uppercase">
                                                    {task.customerName.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900">{task.customerName}</div>
                                                    <div className="text-xs text-gray-500">{task.customerEmail}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 max-w-xs truncate">
                                            {task.subject}
                                        </td>
                                        <td className="px-6 py-4">
                                            <StatusBadge status={task.status} />
                                        </td>
                                        <td className="px-6 py-4">
                                            <PriorityBadge priority={task.priority} />
                                        </td>
                                        <td className="px-6 py-4 text-gray-500">
                                            {formatDistanceToNow(task.receivedAt, { addSuffix: true })}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Link href={`/tasks/${task.id}`}>
                                                <button className="text-blue-600 hover:text-blue-800 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                                                    View
                                                </button>
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
