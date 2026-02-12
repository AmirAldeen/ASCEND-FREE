// Import necessary libraries and types.
import React from 'react';
import { Level } from '../types';

// Interface for the props that the ResultsScreen component receives.
interface ResultsScreenProps {
  score: number; // The score the user achieved
  totalQuestions: number; // The total number of questions
  level: Level; // The test level
  onNextLevel: () => void; // Function to proceed to the next level
  onStartOver: () => void; // Function to start the test over
  onReview: () => void; // Function to review the answers
}

// Fallback value for the number of questions.
const MAX_QUESTIONS = 30;
// Required pass threshold (80%).
const PASS_THRESHOLD = 0.8;

const levelTranslations: Record<Level, string> = {
  [Level.Beginner]: 'Beginner',
  [Level.Intermediate]: 'Intermediate',
  [Level.Advanced]: 'Advanced',
};

// Component for displaying the results screen.
export default function ResultsScreen({ score, totalQuestions = MAX_QUESTIONS, level, onNextLevel, onStartOver, onReview }: ResultsScreenProps) {
  // Calculate the percentage score.
  const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
  // Check if the user passed.
  const passed = percentage >= PASS_THRESHOLD * 100;

  // Function to get a dynamic title based on the score and level.
  const getTitle = () => {
    if (passed) {
      if (level === Level.Advanced) return "Congratulations! You've mastered all levels!";
      return "Great work! You're ready for the next level.";
    }
    if (percentage > 60) return "Well done! You're close to the goal.";
    return "Don't give up! Keep practicing.";
  };

  // Function to get a dynamic message based on the result.
  const getMessage = () => {
    if (passed) {
      return `You have successfully passed the ${levelTranslations[level]} level test. Keep up the great progress!`;
    }
    return `Unfortunately, you did not pass the ${levelTranslations[level]} level test. The required passing score is ${PASS_THRESHOLD * 100}%.`;
  };

  const statusColor = passed ? 'text-green-500' : 'text-red-500';
  const bgColor = passed ? 'bg-green-100 dark:bg-green-900/20' : 'bg-red-100 dark:bg-red-900/20';
  const borderColor = passed ? 'border-green-500' : 'border-red-500';

  // The JSX that is rendered for the component.
  return (
    <div className="max-w-3xl mx-auto text-center animate-fade-in">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 md:p-12">
        <div className={`inline-block px-6 py-2 mb-6 text-lg font-semibold rounded-full ${bgColor} ${statusColor}`}>
          {passed ? 'Passed' : 'Failed'}
        </div>
        <h1 className="text-4xl md:text-5xl font-bold mb-4 text-slate-900 dark:text-white">
          {getTitle()}
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mb-8 text-lg">
          {getMessage()}
        </p>

        <div className={`relative w-48 h-48 mx-auto flex items-center justify-center rounded-full border-8 ${borderColor}`}>
          <p className="text-5xl font-bold text-slate-800 dark:text-slate-100">{percentage}%</p>
        </div>
        <p className="text-xl font-semibold mt-4 text-slate-700 dark:text-slate-300">
          Your Score: {score} / {totalQuestions}
        </p>

        <div className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row justify-center items-center gap-4 flex-wrap">
          <button
            onClick={onReview}
            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 text-slate-800 dark:text-slate-100 font-bold py-3 px-8 rounded-lg transition-colors text-lg"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
               <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
            </svg>
            Review Answers
          </button>
          
          {passed && level !== Level.Advanced && (
            <button
              onClick={onNextLevel}
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition-colors text-lg"
            >
              Next Level
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          )}

          {!passed && (
             <button
                onClick={onStartOver}
                className="inline-flex items-center justify-center gap-2 w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition-colors text-lg"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 110 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                </svg>
                Try Again
            </button>
          )}
          
          {(level === Level.Advanced || !passed) && (
             <button
                onClick={onStartOver}
                className="w-full sm:w-auto text-blue-600 dark:text-blue-400 hover:underline text-lg"
            >
                Back to Home
            </button>
          )}

        </div>
      </div>
    </div>
  );
}