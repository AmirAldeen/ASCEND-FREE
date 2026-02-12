// Import necessary libraries, components, and types.
import React from 'react';
import { UserAnswer } from '../types';
import { ReviewQuestion } from './ReviewQuestion';

// Interface for the props that the ReviewScreen component receives.
interface ReviewScreenProps {
    answers: UserAnswer[]; // Array of user's answers
    onBack: () => void; // Function to go back to the previous screen
}

// Component to display the answer review screen.
export default function ReviewScreen({ answers, onBack }: ReviewScreenProps) {
    return (
        <div className="max-w-4xl mx-auto animate-fade-in">
            <div className="flex justify-between items-center mb-8">
                {/* Page Title */}
                <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">Review Your Answers</h1>
                {/* Back Button */}
                <button
                    onClick={onBack}
                    className="inline-flex items-center gap-2 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold py-2 px-6 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10.293 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
                    </svg>
                    Back
                </button>
            </div>
            {/* Display the list of answered questions */}
            <div className="space-y-6">
                {/* Iterate over each answer and display a ReviewQuestion component for it */}
                {answers.map((answer, index) => (
                    <ReviewQuestion 
                        key={index}
                        userAnswer={answer}
                        questionNumber={index + 1}
                    />
                ))}
            </div>
        </div>
    );
}