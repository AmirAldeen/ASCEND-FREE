import React, { useState, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import AdminScreen from './components/AdminScreen';
import CodeGeneratorScreen from './components/CodeGeneratorScreen';
import AuthScreen from './components/AuthScreen';
import ReviewScreen from './components/ReviewScreen';
import { Spinner } from './components/Spinner';
import { UserAnswer, StoredUserData, TestResult } from './types';
import { useAppContext } from './contexts/AppContext';
import * as dbService from './services/firebaseService';

// Declaration for the external library loaded via CDN.
declare const XLSX: any;

type AdminView = 'users' | 'admins' | 'tests' | 'codes' | 'review';

// A dedicated component for the "Access Denied" state, providing clear user feedback.
const AdminAccessDenied: React.FC = () => {
    const { currentUserData, handleSignOut } = useAppContext();
    
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-900 px-4">
            <div className="max-w-md w-full bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 md:p-12 text-center">
                 <h1 className="text-3xl font-bold text-red-500 mb-4">Access Denied</h1>
                 <p className="text-slate-600 dark:text-slate-400 mb-6">
                    You are signed in as <span className="font-semibold text-slate-800 dark:text-slate-200">{currentUserData?.email}</span>, which does not have administrator privileges.
                 </p>
                 <div className="space-y-4">
                    <button
                        onClick={handleSignOut} // Signs out the user, allowing them to log in with an admin account.
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors"
                    >
                        Sign Out & Switch Account
                    </button>
                    <button 
                        onClick={() => window.location.hash = '#/'}
                        className="text-sm text-slate-500 dark:text-slate-400 hover:underline"
                    >
                        Go Back to Main App
                    </button>
                 </div>
            </div>
        </div>
    );
};


export default function AdminApp() {
  const { authUser, currentUserData, authLoading, handleAuthSuccess } = useAppContext();
  
  // States for the admin panel UI itself
  const [view, setView] = useState<AdminView>('users');
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const [feedback, setFeedback] = useState<{type: 'success' | 'error', message: string} | null>(null);

  // --- Event Handlers ---

  const handleAdminReviewTest = useCallback((answers: UserAnswer[]) => {
    setUserAnswers(answers);
    setView('review');
  }, []);
  
  const handleBackFromReview = useCallback(() => {
    // Return to the 'tests' view after reviewing, as that's the most logical place.
    setView('tests');
  }, []);

  const handleToggleSidebar = () => {
    setIsSidebarVisible(prev => !prev);
  };

  const handleExportXlsx = async () => {
    try {
        const data = await dbService.getAllUsersData();
        if (Object.keys(data).length === 0) { throw new Error('No data to export.'); }

        const exportData = (Object.values(data) as StoredUserData[]).flatMap(user => 
            Object.entries(user.testHistory || {}).flatMap(([level, results]) => 
                (Array.isArray(results) ? results : [results]).map((result: TestResult) => ({
                    'User ID': user.userId, 'Name': user.name, 'Email': user.email, 'Phone': user.phone || 'N/A', 'Goal': user.goal || 'N/A',
                    'Test Level': level, 'Score': result.score, 'Total Questions': result.totalQuestions, 'Percentage': result.percentage, 'Status': result.passed ? 'Passed' : 'Failed',
                    'Date Taken': new Date(result.timestamp).toLocaleString(),
                }))
            )
        );

        if (exportData.length === 0) { throw new Error('No test results found to export.'); }

        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Test Results');
        XLSX.writeFile(workbook, 'english-level-up-export.xlsx');
        setFeedback({ type: 'success', message: 'Data exported successfully as XLSX.' });
    } catch (error: any) {
        setFeedback({ type: 'error', message: `Export failed: ${error.message}` });
    }
  };


  // --- Direct Rendering Logic ---
  
  // 1. Show a spinner during the initial authentication check.
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex justify-center items-center">
        <Spinner />
      </div>
    );
  }

  // 2. If no user is authenticated, render the admin login screen.
  if (!authUser) {
    return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-900">
          <main className="container mx-auto px-4 py-8">
            <AuthScreen onAuthSuccess={handleAuthSuccess} />
          </main>
        </div>
    );
  }

  // 3. If authenticated, but the user's profile data is still loading, show a spinner.
  if (!currentUserData) {
      return (
          <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex justify-center items-center">
              <Spinner />
          </div>
      );
  }

  // 4. If the authenticated user is NOT an admin, show the clear "Access Denied" screen.
  if (!currentUserData.isAdmin) {
      return <AdminAccessDenied />;
  }

  // 5. If all checks pass, the user is a verified admin. Render the main admin panel content.
  const renderAdminContent = () => {
      if (view === 'review') {
          return (
            <ReviewScreen 
              answers={userAnswers}
              onBack={handleBackFromReview}
            />
          );
      }

      const commonContentProps = {
          isSidebarVisible,
          onToggleSidebar: handleToggleSidebar,
      };
      
      const mainContent = () => {
        switch(view) {
            case 'users':
            case 'admins':
            case 'tests':
                return <AdminScreen viewMode={view} onReviewTest={handleAdminReviewTest} {...commonContentProps} />;
            case 'codes':
                return <CodeGeneratorScreen {...commonContentProps} />;
            default:
                return null;
        }
      };

      return (
          <div className="max-w-7xl mx-auto animate-fade-in">
              {feedback && (<div className={`p-4 mb-4 rounded-lg text-center ${feedback.type === 'success' ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200' : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200'}`} role="alert">{feedback.message}</div>)}
              <div className="flex flex-col md:flex-row gap-6 md:gap-8">
                  <Sidebar 
                      activeView={view} 
                      setActiveView={setView} 
                      isSidebarVisible={isSidebarVisible}
                      onExportXlsx={handleExportXlsx}
                  />
                  <main className="flex-1 min-w-0">
                    {mainContent()}
                  </main>
              </div>
          </div>
      );
  };

  // Render the admin panel within the standard layout.
  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans">
      <main className="container mx-auto px-4 py-8">
        {renderAdminContent()}
      </main>
    </div>
  );
}