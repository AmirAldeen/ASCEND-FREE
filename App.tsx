// Import necessary libraries, components, and types.
import React, { useState, useCallback } from 'react';
import WelcomeScreen from './components/WelcomeScreen';
import TestScreen from './components/TestScreen';
import ResultsScreen from './components/ResultsScreen';
import ReviewScreen from './components/ReviewScreen';
import AuthScreen from './components/AuthScreen';
import ProfileScreen from './components/ProfileScreen';
import { Header } from './components/Header';
import { Spinner } from './components/Spinner';
import { Level, AppView, UserAnswer, User, TestResult } from './types';
import * as authService from './services/firebaseService';
import AppSidebar from './components/AppSidebar';
import { useAppContext } from './contexts/AppContext';

// The main component of the application that manages view state and navigation.
export default function App() {
  // --- Global State from Context ---
  const { authUser, currentUserData, authLoading, handleAuthSuccess } = useAppContext();
  
  // --- Local View State ---
  const [view, setView] = useState<AppView>('welcome');
  const [previousView, setPreviousView] = useState<AppView>('welcome');
  const [currentLevel, setCurrentLevel] = useState<Level | null>(null);
  const [score, setScore] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [totalQuestions, setTotalQuestions] = useState<number>(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // --- Event Handlers ---

  const handleStartTest = useCallback((selectedLevel: Level, registrationCode: string) => {
    if (!currentUserData) return;
    setCurrentLevel(selectedLevel);
    setScore(0);
    setUserAnswers([]);
    setTotalQuestions(0);
    // Add the registration code to the user data for this session
    // This is a temporary addition to the client-side state for saving results.
    const updatedUserData = { ...currentUserData, registrationCode };
    
    setView('testing');
  }, [currentUserData]);

  const handleTestComplete = useCallback(async (finalScore: number, answers: UserAnswer[], numQuestions: number) => {
    if (currentUserData && currentLevel) {
      // The user object passed to saveUserResult now needs all fields
      const userForSaving: User = {
        name: currentUserData.name,
        email: currentUserData.email,
        phone: currentUserData.phone,
        goal: currentUserData.goal,
        registrationCode: (currentUserData as any).registrationCode, // The temp code for this session
      };
      // Save the result using the service. Note: we don't need to refetch user data here
      // as the AppContext will handle re-renders if the data source changes.
      await authService.saveUserResult(currentUserData.uid, userForSaving, currentLevel, finalScore, answers, numQuestions);
    }
    setScore(finalScore);
    setUserAnswers(answers);
    setTotalQuestions(numQuestions);
    setView('results');
  }, [currentUserData, currentLevel]);

  const handleNextLevel = useCallback(() => {
    if (currentLevel === Level.Beginner) {
      setCurrentLevel(Level.Intermediate);
      setView('testing');
    } else if (currentLevel === Level.Intermediate) {
      setCurrentLevel(Level.Advanced);
      setView('testing');
    }
    setUserAnswers([]);
  }, [currentLevel]);
  
  const handleNavigateHome = useCallback(() => {
    setCurrentLevel(null);
    setScore(0);
    setUserAnswers([]);
    setTotalQuestions(0);
    setView('welcome');
    setIsSidebarOpen(false);
  }, []);

  const handleNavigateProfile = useCallback(() => {
    setView('profile');
    setIsSidebarOpen(false);
  }, []);

  const handleReview = useCallback(() => {
    setPreviousView(view);
    setView('review');
  }, [view]);

  const handleReviewFromWelcome = useCallback((answers: UserAnswer[]) => {
    setUserAnswers(answers);
    setPreviousView('welcome');
    setView('review');
  }, []);

  const handleViewPastResult = useCallback((result: TestResult) => {
      setScore(result.score);
      setCurrentLevel(result.level);
      setUserAnswers(result.answers);
      setTotalQuestions(result.totalQuestions);
      setPreviousView('welcome');
      setView('results');
  }, []);

  const handleBackFromReview = useCallback(() => {
    setView(previousView);
  }, [previousView]);


  // --- Content Rendering ---
  const renderContent = () => {
    // If not authenticated, show the AuthScreen
    if (!authUser) {
        return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
    }
    // If authenticated but user profile is loading
    if (!currentUserData) {
        return <div className="flex justify-center items-center h-96"><Spinner /></div>
    }

    switch (view) {
      case 'testing':
        if (!currentLevel || !currentUserData) {
            setView('welcome');
            return null;
        }
        return (
          <TestScreen
            level={currentLevel}
            onComplete={handleTestComplete}
          />
        );
      case 'results':
        if (!currentLevel) {
            setView('welcome');
            return null;
        }
        return (
          <ResultsScreen
            score={score}
            totalQuestions={totalQuestions}
            level={currentLevel}
            onNextLevel={handleNextLevel}
            onStartOver={handleNavigateHome}
            onReview={handleReview}
          />
        );
      case 'review':
        return (
          <ReviewScreen 
            answers={userAnswers}
            onBack={handleBackFromReview}
          />
        );
      case 'profile':
        return <ProfileScreen onNavigateHome={handleNavigateHome} />;
      case 'welcome':
      default:
        return <WelcomeScreen 
                    userData={currentUserData} 
                    onStartTest={handleStartTest} 
                    onReviewPastTest={handleReviewFromWelcome} 
                    onViewPastResult={handleViewPastResult} 
                />;
    }
  };
  
  // Authentication loading screen
  if (authLoading) {
    return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex justify-center items-center">
            <Spinner />
        </div>
    );
  }

  // The JSX that is rendered for the main component.
  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans">
      { authUser && (
        <AppSidebar 
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          onNavigateHome={handleNavigateHome}
          onNavigateProfile={handleNavigateProfile}
          currentView={view}
        />
      )}
      {/* Hide header during test and for non-logged-in users */}
      {view !== 'testing' && authUser && (
        <Header 
          onToggleSidebar={() => setIsSidebarOpen(true)}
        />
      )}
      <main className="container mx-auto px-4 py-8">
        {renderContent()}
      </main>
    </div>
  );
}