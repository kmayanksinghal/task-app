"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { subHours, subDays } from 'date-fns';

export type TaskStatus = 'New' | 'In Progress' | 'Resolved' | 'Diarise';
export type TaskPriority = 'High' | 'Medium' | 'Low';

export interface Note {
    id: string;
    content: string;
    createdAt: Date;
    author: string;
}

export interface Reply {
    id: string;
    content: string;
    sentAt: Date;
    from: string; // 'support' or 'customer'
    sensitiveLabel?: string;
    priority?: string;
}

export interface Attachment {
    id: string;
    name: string;
    size: string;
    type: string;
    url: string;
    aiSummary?: string;
    aiAnalysis?: {
        summary: string;
        keyPoints: string[];
        entities: Record<string, string>;
        confidence: number;
    };
}

export interface Task {
    id: string;
    customerName: string;
    customerEmail: string;
    subject: string;
    body: string;
    status: TaskStatus;
    priority: TaskPriority;
    assigneeGroup?: string;
    assigneeName?: string;
    diariseDate?: Date;
    receivedAt: Date;
    notes: Note[];
    replies: Reply[];
    attachments: Attachment[];
    category?: 'Request' | 'Complaint' | 'Inquiry' | 'Feedback' | 'Other';
    sentiment?: 'Happy' | 'Neutral' | 'Angry' | 'Urgent';
    summary?: string;
}

interface TaskContextType {
    tasks: Task[];
    addTask: (task: Task) => void;
    updateTask: (taskId: string, updates: Partial<Task>) => void;
    addNote: (taskId: string, content: string) => void;
    addReply: (taskId: string, content: string, options?: { sensitiveLabel?: string, priority?: string }) => void;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const GROUPS = ['Support', 'Billing', 'Technical', 'Sales'];

export const ASSIGNEES: Record<string, string[]> = {
    'Support': ['Alice', 'Bob', 'Charlie'],
    'Billing': ['David', 'Eve', 'Frank'],
    'Technical': ['Grace', 'Heidi', 'Ivan'],
    'Sales': ['Judy', 'Mallory']
};

const MOCK_NOW = new Date('2024-01-15T12:00:00Z');

const INITIAL_TASKS: Task[] = [
    {
        id: '1',
        customerName: 'Alice Johnson',
        customerEmail: 'alice@example.com',
        subject: 'Cannot access my account',
        body: 'Hi support, I am trying to login but getting a 500 error. Please help.',
        status: 'New',
        priority: 'High',
        receivedAt: subHours(MOCK_NOW, 2),
        notes: [],
        replies: [],
        attachments: [
            {
                id: 'a1',
                name: 'screenshot_error.png',
                size: '2.4 MB',
                type: 'image/png',
                url: '#',
                aiSummary: 'Screenshot showing a 500 Internal Server Error page.',
                aiAnalysis: {
                    summary: 'The screenshot captures a standard 500 Internal Server Error page from the application. The URL bar is visible, indicating the error occurred on the /login route.',
                    keyPoints: [
                        'Error Type: 500 Internal Server Error',
                        'Route: /login',
                        'Timestamp: Visible in system tray (10:42 AM)'
                    ],
                    entities: {
                        'Error Code': '500',
                        'Path': '/login',
                        'Browser': 'Chrome 120'
                    },
                    confidence: 0.98
                }
            },
            {
                id: 'a2',
                name: 'logs.txt',
                size: '12 KB',
                type: 'text/plain',
                url: '#',
                aiSummary: 'Log file containing stack traces related to authentication timeout.',
                aiAnalysis: {
                    summary: 'Server-side logs indicating a database connection timeout during the authentication process. The connection pool seems to be exhausted.',
                    keyPoints: [
                        'ConnectionAcquisitionTimeout',
                        'Database pool size: 20/20 active',
                        'Latency spike detected at 10:42:05'
                    ],
                    entities: {
                        'Exception': 'TimeoutException',
                        'Service': 'AuthService',
                        'DB Host': 'db-prod-primary'
                    },
                    confidence: 0.92
                }
            }
        ],
        category: 'Complaint',
        sentiment: 'Urgent',
        summary: 'User (Alice) is experiencing a 500 error during login and is requesting immediate assistance. Attachments provide error details.'
    },
    {
        id: '2',
        customerName: 'Bob Smith',
        customerEmail: 'bob@company.com',
        subject: 'Feature Request: Dark Mode',
        body: 'Hello, I love your app but my eyes hurt at night. Can you add dark mode?',
        status: 'In Progress',
        priority: 'Low',
        receivedAt: subDays(MOCK_NOW, 1),
        notes: [
            { id: 'n1', content: 'Discussed with design team, adding to roadmap.', createdAt: subHours(MOCK_NOW, 20), author: 'Me' }
        ],
        replies: [
            { id: 'r1', content: 'Hi Bob, thanks for the suggestion! We will consider it.', sentAt: subHours(MOCK_NOW, 22), from: 'support' }
        ],
        attachments: [],
        category: 'Feedback',
        sentiment: 'Neutral',
        summary: 'User (Bob) suggests adding a Dark Mode feature for better user experience at night.'
    },
    {
        id: '3',
        customerName: 'Charlie Brown',
        customerEmail: 'charlie@peanuts.com',
        subject: 'Billing Question',
        body: 'Why was I charged twice this month?',
        status: 'New',
        priority: 'High',
        receivedAt: subHours(MOCK_NOW, 5),
        notes: [],
        replies: [],
        attachments: [],
        category: 'Inquiry',
        sentiment: 'Angry',
        summary: 'User (Charlie) is disputing a double charge on his account for this month.'
    },
    {
        id: '4',
        customerName: 'David Lee',
        customerEmail: 'david@lee.com',
        subject: 'Bug in export function',
        body: 'When I try to export to PDF, the formatting is broken.',
        status: 'Resolved',
        priority: 'Medium',
        receivedAt: subDays(MOCK_NOW, 3),
        notes: [],
        replies: [
            { id: 'r2', content: 'Hi David, this should be fixed now. Please try again.', sentAt: subDays(MOCK_NOW, 2), from: 'support' },
            { id: 'r3', content: 'Works now, thanks!', sentAt: subDays(MOCK_NOW, 1), from: 'customer' }
        ],
        attachments: [
            {
                id: 'a3',
                name: 'invoice_issue.pdf',
                size: '1.1 MB',
                type: 'application/pdf',
                url: '#',
                aiSummary: 'Invoice document showing formatting inconsistencies.',
                aiAnalysis: {
                    summary: 'The invoice document contains visible formatting errors in the header and footer sections. The layout is misaligned, causing text overlap.',
                    keyPoints: [
                        'Header logo overlaps with address field',
                        'Footer page numbers are missing',
                        'Table borders are inconsistent'
                    ],
                    entities: {
                        'Invoice Number': 'INV-2024-001',
                        'Date': '2024-01-10',
                        'Total Amount': '$1,250.00'
                    },
                    confidence: 0.95
                }
            }
        ],
        category: 'Complaint',
        sentiment: 'Neutral',
        summary: 'User (David) reported broken formatting when exporting invoices to PDF. Issue seems resolved in thread.'
    },
    {
        id: '5',
        customerName: 'Eve Longtext',
        customerEmail: 'eve@example.com',
        subject: 'Long Message Test',
        body: `Hi Support Team,

I hope this message finds you well. I wanted to provide a very detailed explanation of the issue I am facing, which requires a significant amount of context.

First of all, let me explain the steps I took:
1. I logged in to the dashboard using my credentials.
2. I navigated to the settings page to update my profile picture.
3. I clicked on the 'Upload' button and selected a file.
4. The loading spinner appeared, but then nothing happened for about 5 minutes.

Here is where it gets interesting. I decided to open the developer console to check for any errors. To my surprise, I found a stack trace that seemed to indicate a timeout issue. I am not an expert, but it looked something like this:
"Error: Connection timed out after 30000ms at Request. (node_modules/request/request.js:123:45)"

I tried refreshing the page, clearing my cache, and even using a different browser (I usually use Chrome, but I tried Firefox and Safari as well). The result was consistently the same. I double-checked my internet connection, and it is stable with 100Mbps download speed.

I strongly believe this might be related to the recent update you pushed last Tuesday. Before that, everything was working perfectly fine. I have a deadline coming up this Friday, and I really need this feature to work as I need to update my profile for a client presentation.

Could you please prioritize this? I am available for a call if you need me to demonstrate the issue in real-time. I have attached the logs and a screenshot of the error console for your reference.

Thank you for your assistance. I look forward to hearing from you soon.

Best regards,
Eve Longtext
Project Manager
Long Text Inc.`,
        status: 'New',
        priority: 'Medium',
        receivedAt: subHours(MOCK_NOW, 1),
        notes: [],
        replies: [],
        attachments: [],
        category: 'Complaint',
        sentiment: 'Urgent',
        summary: 'User (Eve) reports a timeout error when uploading a profile picture. Urgent due to upcoming client presentation. Logs provided in text.'
    },
];

export function TaskProvider({ children }: { children: React.ReactNode }) {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setTasks(INITIAL_TASKS);
        setIsMounted(true);
    }, []);

    const addTask = (task: Task) => {
        setTasks((prev) => [task, ...prev]);
    };

    const updateTask = (taskId: string, updates: Partial<Task>) => {
        setTasks((prev) =>
            prev.map((t) => (t.id === taskId ? { ...t, ...updates } : t))
        );
    };

    const addNote = (taskId: string, content: string) => {
        setTasks((prev) =>
            prev.map((t) =>
                t.id === taskId
                    ? {
                        ...t,
                        notes: [
                            ...t.notes,
                            {
                                id: Math.random().toString(36).substring(7),
                                content,
                                createdAt: new Date(),
                                author: 'Me', // Simulated current user
                            },
                        ],
                    }
                    : t
            )
        );
    };

    const addReply = (taskId: string, content: string, options?: { sensitiveLabel?: string, priority?: string }) => {
        setTasks((prev) =>
            prev.map((t) =>
                t.id === taskId
                    ? {
                        ...t,
                        replies: [
                            ...t.replies,
                            {
                                id: Math.random().toString(36).substring(7),
                                content,
                                sentAt: new Date(),
                                from: 'support',
                                sensitiveLabel: options?.sensitiveLabel,
                                priority: options?.priority,
                            },
                        ],
                    }
                    : t
            )
        );
    };

    if (!isMounted) {
        return (
            <TaskContext.Provider value={{ tasks: [], addTask, updateTask, addNote, addReply }}>
                {children}
            </TaskContext.Provider>
        );
    }

    return (
        <TaskContext.Provider value={{ tasks, addTask, updateTask, addNote, addReply }}>
            {children}
        </TaskContext.Provider>
    );
}

export function useTasks() {
    const context = useContext(TaskContext);
    if (context === undefined) {
        throw new Error('useTasks must be used within a TaskProvider');
    }
    return context;
}
