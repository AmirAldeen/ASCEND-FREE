import React from 'react';
import { AppView } from '../types';
import { ThemeSwitcher } from './ThemeSwitcher';
import { useAppContext } from '../contexts/AppContext';

// Interface for the props that the AppSidebar component receives.
interface AppSidebarProps {
    isOpen: boolean; // Whether the sidebar is open or not
    onClose: () => void; // Function to close the sidebar
    onNavigateHome: () => void; // Function to navigate to the home page
    onNavigateProfile: () => void; // Function to navigate to the profile page
    currentView: AppView; // The current view to determine the active link
}

// The main sidebar component for the application.
export default function AppSidebar({ isOpen, onClose, onNavigateHome, onNavigateProfile, currentView }: AppSidebarProps) {
    const { theme, setTheme, handleSignOut, currentUserData } = useAppContext();
    
    // Determine if the current view is a user view.
    const isUserView = ['welcome', 'testing', 'results', 'review'].includes(currentView);

    // Helper function to determine the CSS class for a link based on whether it is active.
    const getLinkClass = (isActive: boolean) => {
        return `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-lg w-full text-start ${
            isActive
            ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 font-semibold'
            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
        }`;
    };

    return (
        <>
            {/* Overlay that appears behind the sidebar */}
            <div 
                className={`fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
                aria-hidden="true"
            ></div>

            {/* The sidebar panel */}
            <aside 
                className={`fixed top-0 start-0 bottom-0 w-72 bg-white dark:bg-slate-800 z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby="sidebar-title"
            >
                <div className="p-4 flex-grow flex flex-col">
                    <div className="flex justify-between items-center mb-8">
                        <h2 id="sidebar-title" className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-beginner to-advanced">
                            Navigation
                        </h2>
                        {/* Close sidebar button */}
                        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" aria-label="Close menu">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>
                    </div>
                    
                    {/* Navigation Links */}
                    <nav className="flex flex-col gap-3 flex-grow">
                        <button onClick={onNavigateHome} className={getLinkClass(isUserView)}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" /></svg>
                            <span>Home</span>
                        </button>

                        <button onClick={onNavigateProfile} className={getLinkClass(currentView === 'profile')}>
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                             <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                           </svg>
                           <span>My Profile</span>
                        </button>
                        
                        {/* Add a direct link to the Admin Panel if the current user is an admin */}
                        {currentUserData?.isAdmin && (
                             <button onClick={() => window.location.hash = '#/admin'} className={getLinkClass(false)}>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                                  <path d="M5.5 16a3.5 3.5 0 01-.369-6.98 4 4 0 117.753-1.977A4.5 4.5 0 1113.5 16h-8z" />
                                  <path d="M8.5 4.5a1 1 0 00-1 1v3.879l-1.146-1.147a1 1 0 10-1.414 1.414V10.5a1 1 0 00.293.707l2.5 2.5a1 1 0 001.414 0l2.5-2.5a1 1 0 00.293-.707V5.5a1 1 0 00-1-1h-2z" />
                                </svg>
                                <span>Admin Panel</span>
                            </button>
                        )}
                        
                        <button onClick={handleSignOut} className="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 mt-auto">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
                            </svg>
                            <span>Sign Out</span>
                        </button>
                    </nav>
                </div>
                {/* Theme section at the bottom of the sidebar */}
                <div className="p-4 border-t border-slate-200 dark:border-slate-700">
                    <ThemeSwitcher theme={theme} setTheme={setTheme} />
                </div>
            </aside>
        </>
    );
}