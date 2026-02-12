// Import necessary libraries and types.
import React, { useState } from 'react';
import { UserAnswer } from '../types';
import { playAudio } from '../services/audioService';

// Interface for the props that the ReviewQuestion component receives.
interface ReviewQuestionProps {
  userAnswer: UserAnswer; // The user's answer object
  questionNumber: number; // The question number
}

// Component to display a single answered question on the review screen.
export const ReviewQuestion: React.FC<ReviewQuestionProps> = ({ userAnswer, questionNumber }) => {
    const [isAudioPlaying, setIsAudioPlaying] = useState(false);
    const { question } = userAnswer;
    
    const handlePlayAudio = async () => {
        if (!question.audioBase64 || isAudioPlaying) return;
        
        setIsAudioPlaying(true);
        
        try {
            await playAudio(question.audioBase64);
        } catch(e) {
            console.error("Failed to play audio", e);
        } finally {
            setIsAudioPlaying(false);
        }
    };

    // Function to determine the CSS class for options based on whether they are correct, incorrect, or unselected.
    const getOptionClass = (option: string) => {
        const { selectedAnswer, isCorrect } = userAnswer;
        const { correctAnswer } = question;

        // If the option is the correct answer, color it green.
        if (option === correctAnswer) {
            return "bg-green-100 dark:bg-green-900/40 border-green-500 text-green-800 dark:text-green-300 ring-2 ring-green-500";
        }
        // If the option was selected and is incorrect, color it red.
        if (option === selectedAnswer && !isCorrect) {
            return "bg-red-100 dark:bg-red-900/40 border-red-500 text-red-800 dark:text-red-300";
        }
        // Other options have a normal color.
        return "bg-slate-50 dark:bg-slate-700/50 border-slate-300 dark:border-slate-600";
    };

    // The JSX that is rendered for the component.
    return (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6">
            {question.questionType === 'listening' && question.audioBase64 && (
                <div className="mb-4">
                    <button 
                      onClick={handlePlayAudio} 
                      disabled={isAudioPlaying}
                      className="inline-flex items-center gap-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold py-2 px-4 rounded-lg transition-transform duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:opacity-70 disabled:cursor-wait"
                      aria-label={isAudioPlaying ? 'Playing audio clip' : 'Play audio clip for review'}
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.879 7.519A1 1 0 008 8.481V11.52a1 1 0 001.879.497l2.25-1.5a1 1 0 000-1.994l-2.25-1.5z" />
                        </svg>
                        {isAudioPlaying ? 'Playing...' : 'Play Audio Clip'}
                    </button>
                </div>
            )}
            {/* Display the question number and text */}
            <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-200">
                <span className="font-bold text-blue-600 dark:text-blue-400">Question {questionNumber}:</span> {question.questionText}
            </h3>
            {/* Display the options with appropriate formatting */}
            <div className="space-y-3">
                {question.options.map((option, index) => (
                    <div
                        key={index}
                        className={`w-full p-3 rounded-lg border text-start text-base transition-colors duration-300 ${getOptionClass(option)}`}
                    >
                        {option}
                    </div>
                ))}
            </div>
        </div>
    );
};