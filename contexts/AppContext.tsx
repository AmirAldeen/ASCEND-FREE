import React, { createContext, useState, useEffect, useCallback, useContext, ReactNode } from 'react';
import { FirebaseUser, StoredUserData } from '../types';
import * as authService from '../services/firebaseService';

// Define the shape of the context's state and functions.
interface AppContextType {
    authUser: FirebaseUser | null;
    currentUserData: StoredUserData | null;
    authLoading: boolean;
    theme: Theme;
    setTheme: (theme: Theme) => void;
    handleSignOut: () => void;
    handleAuthSuccess: (user: FirebaseUser) => void;
    refreshCurrentUser: () => Promise<void>;
}

type Theme = 'light' | 'dark' | 'system';

// Create the context with a default undefined value.
const AppContext = createContext<AppContextType | undefined>(undefined);

// Define props for the provider component.
interface AppProviderProps {
    children: ReactNode;
}

/**
 * AppProvider is a component that wraps the application and provides global state
 * for authentication, user data, and theme. It centralizes the logic for these
 * concerns, making the rest of the app cleaner and easier to manage.
 */
export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
    const [authUser, setAuthUser] = useState<FirebaseUser | null>(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [currentUserData, setCurrentUserData] = useState<StoredUserData | null>(null);
    const [theme, setThemeState] = useState<Theme>(
        () => (localStorage.getItem('theme') as Theme) || 'system'
    );

    // Effect to check for an active session on initial load.
    useEffect(() => {
        const currentUser = authService.getCurrentUser();
        setAuthUser(currentUser);
        setAuthLoading(false);
    }, []);
    
    // Abstracted function to fetch user data.
    const fetchUserData = useCallback(async (uid: string) => {
        const data = await authService.getUserData(uid);
        setCurrentUserData(data);
    }, []);

    // Effect to fetch the detailed user profile when the authenticated user changes.
    useEffect(() => {
        if (authUser?.uid) {
            fetchUserData(authUser.uid);
        } else {
            setCurrentUserData(null);
        }
    }, [authUser, fetchUserData]);

    // Effect to manage the application's dark/light mode theme.
    useEffect(() => {
        const root = document.documentElement;
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        
        const updateTheme = () => {
            if (theme === 'dark' || (theme === 'system' && mediaQuery.matches)) {
                root.classList.add('dark');
            } else {
                root.classList.remove('dark');
            }
        };
        
        localStorage.setItem('theme', theme);
        updateTheme();
        
        mediaQuery.addEventListener('change', updateTheme);
        return () => mediaQuery.removeEventListener('change', updateTheme);
    }, [theme]);
    
    const setTheme = (newTheme: Theme) => {
        setThemeState(newTheme);
    };

    // Callback for handling successful authentication.
    const handleAuthSuccess = useCallback((user: FirebaseUser) => {
        setAuthUser(user);
    }, []);
    
    // Callback for signing the user out.
    const handleSignOut = useCallback(() => {
        authService.signOut();
        setAuthUser(null);
        setCurrentUserData(null);
    }, []);

    // Callback to allow components to manually refresh the current user's data.
    const refreshCurrentUser = useCallback(async () => {
        if (authUser?.uid) {
            await fetchUserData(authUser.uid);
        }
    }, [authUser, fetchUserData]);
    
    const value = {
        authUser,
        currentUserData,
        authLoading,
        theme,
        setTheme,
        handleSignOut,
        handleAuthSuccess,
        refreshCurrentUser,
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

/**
 * Custom hook `useAppContext` to easily access the global state
 * from any component within the AppProvider.
 */
export const useAppContext = (): AppContextType => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};