import React from 'react';

interface AdminHeaderProps {
    title: string;
    isSidebarVisible: boolean;
    onToggleSidebar: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({ title, isSidebarVisible, onToggleSidebar }) => {
    return (
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <div className="flex items-center gap-2">
                <button
                    onClick={onToggleSidebar}
                    className="hidden md:inline-flex text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 p-2 rounded-full"
                    aria-label={isSidebarVisible ? 'Collapse sidebar' : 'Expand sidebar'}
                    title={isSidebarVisible ? 'Collapse sidebar' : 'Expand sidebar'}
                >
                    {isSidebarVisible ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                        </svg>
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                        </svg>
                    )}
                </button>
                <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">{title}</h1>
            </div>
        </div>
    );
};