// Import necessary libraries and types.
import React, { useState } from 'react';
import { Question } from '../types';
import { playAudio } from '../services/audioService';

// Interface for the props that the QuestionCard component receives.
interface QuestionCardProps {
  question: Question;
  onAnswer: (selectedAnswer: string, isCorrect: boolean) => void;
}

// Component to display a single question with its options.
export const QuestionCard: React.FC<QuestionCardProps> = ({ question, onAnswer }) => {
  // `useState` to track the answer selected by the user.
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  // `useState` to track if the question has been answered to prevent changes.
  const [isAnswered, setIsAnswered] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [playCount, setPlayCount] = useState(0);
  const MAX_PLAYS = 2;


  const handlePlayAudio = async () => {
    if (!question.audioBase64 || isAudioPlaying || playCount >= MAX_PLAYS) return;
    
    setPlayCount(prev => prev + 1);
    setIsAudioPlaying(true);
    
    try {
        await playAudio(question.audioBase64);
    } catch(e) {
        console.error("Failed to play audio", e);
        setPlayCount(prev => prev - 1); // Revert count on failure
    } finally {
        setIsAudioPlaying(false);
    }
  };

  // Function to handle clicking on an option.
  const handleOptionClick = (option: string) => {
    // If the question has already been answered, do nothing.
    if (isAnswered) return;
    
    // Update state with the selected answer and set `isAnswered` to `true`.
    setSelectedAnswer(option);
    setIsAnswered(true);
    // Check if the answer is correct.
    const isCorrect = option === question.correctAnswer;
    // Call the `onAnswer` function from the parent component, passing the selected answer and its result.
    onAnswer(option, isCorrect);
  };
  
  // Function to determine the CSS class for a button based on its answer state.
  const getButtonClass = (option: string) => {
    // Before answering, the background is normal.
    if (!isAnswered) {
      return "bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600";
    }
    // If the option is the correct answer, color it green.
    if (option === question.correctAnswer) {
      return "bg-green-500 text-white";
    }
    // If the option is the selected, incorrect answer, color it red.
    if (option === selectedAnswer) {
      return "bg-red-500 text-white";
    }
    // Other unselected options are faded.
    return "bg-slate-100 dark:bg-slate-700 opacity-60";
  };

  // The JSX that is rendered for the component.
  return (
    <div className="p-4 animate-fade-in">
       {question.questionType === 'listening' && question.audioBase64 && (
        <div className="mb-6 text-center">
            <button 
              onClick={handlePlayAudio} 
              disabled={isAudioPlaying || playCount >= MAX_PLAYS}
              className="inline-flex items-center gap-3 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-bold py-3 px-8 rounded-full shadow-md transition-transform duration-200 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-500/50 disabled:opacity-70 disabled:cursor-wait"
              aria-label={isAudioPlaying ? 'Playing audio' : `Play audio question (${MAX_PLAYS - playCount} plays remaining)`}
            >
                {isAudioPlaying ? (
                  <>
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.636 5.636a9 9 0 0112.728 0M8.464 15.536a5 5 0 010-7.072" />
                    </svg>
                    <span>Playing...</span>
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                    </svg>
                    <span>Play Audio</span>
                  </>
                )}
            </button>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2" aria-live="polite">
                {playCount < MAX_PLAYS 
                    ? `You can play the audio ${MAX_PLAYS - playCount} more time(s).`
                    : "You have used all your plays for this question."
                }
            </p>
        </div>
      )}

      {/* Display the question text */}
      <h3 className="text-xl md:text-2xl font-semibold mb-8 text-slate-900 dark:text-slate-100 text-center">
        {question.questionText}
      </h3>
      {/* Display the options as buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {question.options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleOptionClick(option)}
            disabled={isAnswered} // Disable the button after an answer is given
            className={`w-full p-4 rounded-lg text-start text-lg transition-all duration-300 transform ${getButtonClass(option)} ${!isAnswered ? 'hover:scale-105' : ''} ${isAnswered ? 'cursor-not-allowed' : ''}`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
};