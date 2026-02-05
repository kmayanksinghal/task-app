
"use client";

import React from 'react';
import { useTasks } from '@/context/TaskContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Mail, Clock, CheckCircle, AlertCircle, TrendingUp, Calendar, ArrowRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function Dashboard() {
  const { tasks } = useTasks();

  const stats = {
    total: tasks.length,
    new: tasks.filter(t => t.status === 'New').length,
    inProgress: tasks.filter(t => t.status === 'In Progress').length,
    resolved: tasks.filter(t => t.status === 'Resolved').length,
    highPriority: tasks.filter(t => t.priority === 'High' && t.status !== 'Resolved').length
  };

  return (
    <div className="space-y-10 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-4 border-b border-border/40 pb-6">
        <div>
          <h2 className="text-4xl font-heading text-primary tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground mt-2 font-light text-lg">Good morning, Mayank. Your inbox performance.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground bg-secondary/50 px-3 py-1 rounded-full border border-border flex items-center gap-2 uppercase tracking-wider" suppressHydrationWarning>
            <Calendar size={12} />
            {new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="New Inquiries"
          value={stats.new}
          icon={Mail}
          trend="+12%"
          trendUp={true}
          delay={0}
        />
        <StatsCard
          title="Pending"
          value={stats.inProgress}
          icon={Clock}
          trend="+5%"
          trendUp={false}
          delay={100}
        />
        <StatsCard
          title="Resolved"
          value={stats.resolved}
          icon={CheckCircle}
          trend="+18%"
          trendUp={true}
          delay={200}
        />
        <StatsCard
          title="High Priority"
          value={stats.highPriority}
          icon={AlertCircle}
          trend="-2%"
          trendUp={true}
          delay={300}
        />
      </div>

      {/* Recent Tasks List */}
      <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-500">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xl font-heading text-primary">Recent Activity</h3>
          <Link href="/tasks" className="text-sm font-medium text-muted-foreground hover:text-accent flex items-center gap-1 transition-colors group">
            View all tasks <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <Card className="border border-border/60 bg-white/50 backdrop-blur-sm">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted/30 text-muted-foreground font-medium uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Subject</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Priority</th>
                    <th className="px-6 py-4">Received</th>
                    <th className="px-6 py-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {tasks.slice(0, 5).map((task, i) => (
                    <tr key={task.id} className="hover:bg-muted/30 transition-colors group animate-in fade-in slide-in-from-bottom-2 duration-500" style={{ animationDelay: `${500 + (i * 100)}ms`, opacity: 0, animationFillMode: 'forwards' }}>
                      <td className="px-6 py-4 font-medium text-foreground">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-xs font-bold text-secondary-foreground font-heading border border-border/50">
                            {task.customerName.charAt(0)}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-foreground">{task.customerName}</div>
                            <div className="text-xs text-muted-foreground">{task.customerEmail}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground max-w-xs truncate font-medium">
                        {task.subject}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={task.status} />
                      </td>
                      <td className="px-6 py-4">
                        <PriorityBadge priority={task.priority} />
                      </td>
                      <td className="px-6 py-4 text-muted-foreground font-mono text-xs">
                        {formatDistanceToNow(task.receivedAt, { addSuffix: true })}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link href={`/tasks/${task.id}`}>
                          <button className="text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-accent transition-colors border border-transparent hover:border-border px-3 py-1 rounded-sm">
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
    </div>
  );
}

function StatsCard({ title, value, icon: Icon, trend, trendUp, delay }: any) {
  return (
    <Card className="relative overflow-hidden hover:border-accent/50 transition-colors duration-300 animate-in fade-in slide-in-from-bottom-4" style={{ animationDelay: `${delay}ms`, opacity: 0, animationFillMode: 'forwards' }}>
      <CardContent className="p-6 flex flex-col justify-between h-full">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-secondary/30 rounded-md text-foreground">
              <Icon size={20} />
            </div>
            <span className={cn("text-xs font-medium flex items-center gap-1", trendUp ? "text-emerald-600" : "text-red-500")}>
              {trendUp ? <TrendingUp size={12} /> : <TrendingUp size={12} className="rotate-180" />}
              {trend}
            </span>
          </div>
          <h4 className="text-4xl font-heading text-primary">{value}</h4>
          <p className="text-sm text-muted-foreground font-medium mt-1">{title}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case 'New': return <Badge variant="editorial" className="bg-blue-50 text-blue-700 border-blue-200">New</Badge>;
    case 'In Progress': return <Badge variant="editorial" className="bg-amber-50 text-amber-700 border-amber-200">In Progress</Badge>;
    case 'Resolved': return <Badge variant="editorial" className="bg-emerald-50 text-emerald-700 border-emerald-200">Resolved</Badge>;
    default: return <Badge variant="editorial">{status}</Badge>;
  }
}

export function PriorityBadge({ priority }: { priority: string }) {
  switch (priority) {
    case 'High': return <Badge variant="editorial" className="bg-red-50 text-red-700 border-red-200">High</Badge>;
    case 'Medium': return <Badge variant="editorial" className="bg-gray-50 text-gray-700 border-gray-200">Medium</Badge>;
    case 'Low': return <Badge variant="editorial" className="bg-gray-50 text-gray-500 border-gray-100">Low</Badge>;
    default: return <Badge variant="editorial">{priority}</Badge>;
  }
}
