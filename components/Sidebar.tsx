import React from 'react';
import { useAppContext } from '../contexts/AppContext';

// Define the types for the props
type AdminView = 'users' | 'admins' | 'tests' | 'codes' | 'review';

interface SidebarProps {
  activeView: AdminView;
  setActiveView: (view: AdminView) => void;
  isSidebarVisible: boolean;
  onExportXlsx: () => void;
}

// Sidebar component
export const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView, isSidebarVisible, onExportXlsx }) => {
    const { handleSignOut } = useAppContext();

    // Helper to generate classes for active/inactive links
    const getLinkClass = (view: AdminView) => {
        return `flex items-center w-full md:w-auto flex-1 md:flex-initial justify-center md:justify-start gap-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
            activeView === view
            ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 font-semibold' 
            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
        }`;
    };
    
    const commonButtonClass = 'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 w-full md:w-auto flex-1 md:flex-initial justify-center md:justify-start';

    return (
        <aside className={`w-full bg-white dark:bg-slate-800/50 rounded-2xl md:bg-transparent md:dark:bg-transparent flex-shrink-0 transition-all duration-300 ease-in-out ${isSidebarVisible ? 'md:w-64 p-4 md:p-0' : 'md:w-0 p-0 overflow-hidden'}`}>
            <nav className="flex flex-row md:flex-col gap-2 h-full">
                 <div className="hidden md:block px-4 py-2 mb-2">
                     <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">Admin Panel</h2>
                 </div>

                <button onClick={() => setActiveView('users')} className={getLinkClass('users')}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" /></svg>
                    <span className="text-start">User Management</span>
                </button>
                 <button onClick={() => setActiveView('admins')} className={getLinkClass('admins')}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>
                    <span className="text-start">Administrators</span>
                </button>
                 <button onClick={() => setActiveView('tests')} className={getLinkClass('tests')}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" /></svg>
                    <span className="text-start">All Test Results</span>
                </button>
                <button onClick={() => setActiveView('codes')} className={getLinkClass('codes')}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 8a6 6 0 01-7.743 5.743L10 14l-1 1-1 1H6v2H2v-4l4.257-4.257A6 6 0 1118 8zm-6-4a1 1 0 100 2 1 1 0 000-2z" clipRule="evenodd" /></svg>
                    <span className="text-start">Code Manager</span>
                </button>
                
                <hr className="hidden md:block my-4 border-slate-200 dark:border-slate-700" />
                
                <button onClick={onExportXlsx} className={commonButtonClass}>
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                    <span className="text-start">Export XLSX</span>
                </button>

                <button onClick={() => window.location.hash = '#/'} className={commonButtonClass}>
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10.293 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
                    </svg>
                    <span className="text-start">Back to App</span>
                </button>
                
                <button onClick={handleSignOut} className={`${commonButtonClass} mt-0 md:mt-auto`}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
                    </svg>
                    <span>Sign Out</span>
                </button>
            </nav>
        </aside>
    );
};