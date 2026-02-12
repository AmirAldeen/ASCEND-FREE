// Import necessary libraries and types.
import React from 'react';
import { Level, UserAnswer, StoredUserData, TestResult } from '../types';

// Interface for the props that the AttemptDetailsModal component receives.
interface AttemptDetailsModalProps {
    user: StoredUserData; // User data
    level: Level; // The level whose attempts are being displayed
    results: TestResult[]; // A list of all result attempts for this level
    onClose: () => void; // Function to close the modal
    onReviewTest: (answers: UserAnswer[]) => void; // Function to start reviewing a specific attempt
}

const levelTranslations: Record<Level, string> = {
  [Level.Beginner]: 'Beginner',
  [Level.Intermediate]: 'Intermediate',
  [Level.Advanced]: 'Advanced',
};


// Component to display a modal with details of a user's attempts.
export const AttemptDetailsModal: React.FC<AttemptDetailsModalProps> = ({ user, level, results, onClose, onReviewTest }) => {

    return (
        // The semi-transparent background for the modal
        <div 
            className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 animate-fade-in p-4"
            onClick={onClose} // Close the modal when clicking on the background
            role="dialog"
            aria-modal="true"
            aria-labelledby="attempt-details-title"
        >
            {/* The modal content */}
            <div 
                className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl p-6 md:p-8 max-w-3xl w-full"
                onClick={(e) => e.stopPropagation()} // Prevent closing the modal when clicking inside it
            >
                {/* Modal Header */}
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 id="attempt-details-title" className="text-2xl font-bold text-slate-900 dark:text-white">Review {levelTranslations[level]} Level Attempts</h2>
                        <p className="text-slate-500 dark:text-slate-400">Viewing test history for {user.name}</p>
                    </div>
                    {/* Close Button */}
                    <button 
                        onClick={onClose} 
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded-full p-2"
                        aria-label="Close"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>
                </div>
                {/* Scrollable Modal Body */}
                <div className="max-h-[60vh] overflow-y-auto pr-2 -mr-2">
                    {results.length > 0 ? (
                         <div className="space-y-4">
                            {/* Sort attempts to show the most recent first */}
                            {results
                                .sort((a, b) => b.timestamp - a.timestamp)
                                .map((result, index) => {
                                    const statusColor = result.passed ? 'text-green-500' : 'text-red-500';
                                    return (
                                        // Card for each attempt
                                        <div key={result.timestamp + '-' + index} className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4 animate-fade-in">
                                            <div className="flex-1 text-center sm:text-start">
                                                <p className="text-slate-800 dark:text-slate-100 font-semibold">
                                                    Attempted on {new Date(result.timestamp).toLocaleString()}
                                                </p>
                                                <p className="text-sm text-slate-600 dark:text-slate-400">
                                                    Score: {result.score}/{result.totalQuestions}
                                                </p>
                                            </div>
                                            <div className="text-center">
                                                <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{result.percentage}%</p>
                                                <p className={`${statusColor} font-semibold`}>{result.passed ? 'Passed' : 'Failed'}</p>
                                            </div>
                                            <div className="flex-shrink-0">
                                                {/* Button to review the answers for this attempt */}
                                                <button 
                                                    onClick={() => {
                                                        onReviewTest(result.answers);
                                                        onClose(); // Close the modal after starting the review
                                                    }}
                                                    className="inline-flex items-center justify-center gap-2 bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 text-slate-800 dark:text-slate-100 font-semibold py-2 px-5 rounded-lg transition-colors shadow-md hover:shadow-lg"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                                                    </svg>
                                                    Review Answers
                                                </button>
                                            </div>
                                        </div>
                                    )
                                })
                            }
                        </div>
                    ) : (
                        // Message for when there are no attempts
                        <p className="text-center text-slate-500 dark:text-slate-400 py-10">No attempts found for this level.</p>
                    )}
                </div>
            </div>
        </div>
    );
};