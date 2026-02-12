// Import necessary libraries, components, and types.
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { generateQuestions } from '../services/geminiService';
import { Level, Question, UserAnswer } from '../types';
import { QuestionCard } from './QuestionCard';
import { ProgressBar } from './ProgressBar';
import { Spinner } from './Spinner';

// Interface for the props that the TestScreen component receives.
interface TestScreenProps {
  level: Level; // The current test level
  onComplete: (score: number, answers: UserAnswer[], totalQuestions: number) => void; // Function to be called when the test is completed
}

// Maximum number of questions in the test.
const MAX_QUESTIONS = 30;

// Test durations in seconds for each level.
const TEST_DURATIONS: Record<Level, number> = {
  [Level.Beginner]: 25 * 60, // 25 minutes
  [Level.Intermediate]: 20 * 60, // 20 minutes
  [Level.Advanced]: 15 * 60, // 15 minutes
};

const levelTranslations: Record<Level, string> = {
  [Level.Beginner]: 'Beginner',
  [Level.Intermediate]: 'Intermediate',
  [Level.Advanced]: 'Advanced',
};

// Helper function to format time from total seconds to MM:SS format.
const formatTime = (totalSeconds: number): string => {
  if (totalSeconds < 0) totalSeconds = 0;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

// The main test screen component.
export default function TestScreen({ level, onComplete }: TestScreenProps) {
  // `useState` to manage state for questions, loading, errors, etc.
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<UserAnswer[]>([]);
  const [isConfirmingEndTest, setIsConfirmingEndTest] = useState(false);
  
  // State to store the displayed time left.
  const [timeLeft, setTimeLeft] = useState<number>(TEST_DURATIONS[level]);

  // Use refs to store values that should remain constant across renders and be available in closures.
  // This prevents stale data issues within setInterval.
  const endTimeRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);
  const scoreRef = useRef(score);
  const answersRef = useRef(answers);
  const questionsRef = useRef(questions);

  // Always update refs with the latest prop and state values.
  useEffect(() => { onCompleteRef.current = onComplete; });
  useEffect(() => { scoreRef.current = score; });
  useEffect(() => { answersRef.current = answers; });
  useEffect(() => { questionsRef.current = questions; });

  // Function to fetch questions from the service, wrapped in `useCallback` for performance.
  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    setError(null);
    setTimeLeft(TEST_DURATIONS[level]); // Reset timer display
    endTimeRef.current = null; // Reset end time to ensure a new timer starts
    try {
      const fetchedQuestions = await generateQuestions(level);
      setQuestions(fetchedQuestions.slice(0, MAX_QUESTIONS));
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred.');
    } finally {
      setLoading(false);
    }
  }, [level]);

  // `useEffect` to fetch questions when the component mounts or when `fetchQuestions` changes.
  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  // The single, robust effect for managing the entire timer lifecycle.
  useEffect(() => {
    // The timer should not run if questions are loading, failed, or the test is paused.
    if (loading || questions.length === 0 || isConfirmingEndTest) {
      return;
    }

    // Initialize the end time only once when the timer starts.
    if (endTimeRef.current === null) {
      endTimeRef.current = Date.now() + TEST_DURATIONS[level] * 1000;
    }

    const timerId = setInterval(() => {
      // Always calculate the remaining time based on the fixed end time.
      const remaining = Math.round((endTimeRef.current! - Date.now()) / 1000);

      if (remaining <= 0) {
        setTimeLeft(0);
        clearInterval(timerId);
        
        // Use refs to access the latest data when completing the test.
        const total = questionsRef.current.length > 0 ? questionsRef.current.length : MAX_QUESTIONS;
        onCompleteRef.current(scoreRef.current, answersRef.current, total);
      } else {
        setTimeLeft(remaining);
      }
    }, 1000);

    // Cleanup function to clear the timer on component unmount or dependency change.
    return () => clearInterval(timerId);
  }, [loading, questions.length, level, isConfirmingEndTest]);


  // Function to handle the user's answer.
  const handleAnswer = useCallback((selectedOption: string, isCorrect: boolean) => {
    // Increment score if the answer is correct.
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
    
    // Create a new answer object and update the answers array.
    const newAnswer: UserAnswer = {
        question: questions[currentQuestionIndex],
        selectedAnswer: selectedOption,
        isCorrect: isCorrect,
    };
    const updatedAnswers = [...answers, newAnswer];
    setAnswers(updatedAnswers);
    
    // Delay moving to the next question to give the user time to see feedback.
    setTimeout(() => {
      const totalQuestions = questions.length > 0 ? questions.length : MAX_QUESTIONS;
      if (currentQuestionIndex < totalQuestions - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
      } else {
        // If it's the last question, end the test.
        onComplete(score + (isCorrect ? 1 : 0), updatedAnswers, totalQuestions);
      }
    }, 1200);
  }, [currentQuestionIndex, onComplete, score, questions, answers]);

  // Function to show the end test confirmation dialog.
  const handleEndTestClick = () => {
    setIsConfirmingEndTest(true);
  };

  // Function to confirm ending the test.
  const confirmEndTest = () => {
    onComplete(score, answers, questions.length > 0 ? questions.length : MAX_QUESTIONS);
  };

  // Function to cancel ending the test and go back.
  const cancelEndTest = () => {
    setIsConfirmingEndTest(false);
  };


  // Display a loading indicator while fetching questions.
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <Spinner />
        <p className="mt-4 text-xl text-slate-600 dark:text-slate-400 text-center">
            Generating your {levelTranslations[level]} level test...<br/>
            <span className="text-sm">This may take a moment, especially for audio questions.</span>
        </p>
      </div>
    );
  }

  // Display an error message if fetching questions fails.
  if (error) {
    return (
      <div className="text-center text-red-500 bg-red-100 dark:bg-red-900/20 p-8 rounded-lg">
        <h2 className="text-2xl font-bold mb-4">Oops! Something went wrong.</h2>
        <p className="mb-6">{error}</p>
        <button
          onClick={fetchQuestions}
          className="bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const totalQuestions = questions.length > 0 ? questions.length : MAX_QUESTIONS;
  
  // Define background colors based on the test level.
  const levelColors: Record<Level, string> = {
    [Level.Beginner]: 'bg-beginner',
    [Level.Intermediate]: 'bg-intermediate',
    [Level.Advanced]: 'bg-advanced'
  };

  // The JSX that is rendered for the test screen.
  return (
    <div className="max-w-4xl mx-auto prevent-select">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6 md:p-10 min-h-[30rem] flex flex-col justify-center">
        {isConfirmingEndTest ? (
          // Display the end confirmation dialog.
          <div className="text-center p-4 animate-fade-in">
            <h3 className="text-2xl font-bold mb-4 text-slate-800 dark:text-slate-200">End Test?</h3>
            <p className="text-slate-600 dark:text-slate-400 mb-8 max-w-md mx-auto">
              Are you sure you want to end the test? Your score will be calculated based on the questions you've answered so far.
            </p>
            <div className="flex justify-center gap-4 flex-wrap">
              <button
                onClick={cancelEndTest}
                className="bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold py-3 px-8 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmEndTest}
                className="bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-8 rounded-lg transition-colors"
              >
                Confirm & End
              </button>
            </div>
          </div>
        ) : (
          // Display the main test interface.
          <>
            <div className="mb-6">
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-4">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{levelTranslations[level]} Level Test</h2>
                <div className="flex items-center flex-wrap justify-start md:justify-end gap-4">
                    <span className="text-lg font-semibold text-slate-600 dark:text-slate-300">
                    Question {currentQuestionIndex + 1} <span className="text-slate-400">/ {totalQuestions}</span>
                    </span>
                    {/* Display the timer if it has been initialized. */}
                    {timeLeft !== null && (
                        <div className={`flex items-center gap-2 font-mono text-lg font-bold px-3 py-1.5 rounded-md transition-colors ${
                            // Change timer color to red when time is running out.
                            timeLeft < 120 ? 'text-red-500 bg-red-100 dark:bg-red-900/30 animate-pulse' : 'text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700'
                        }`}>
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.414-1.415L11 9.586V6z" clipRule="evenodd" />
                            </svg>
                            <span>{formatTime(timeLeft)}</span>
                        </div>
                    )}
                    <button
                        onClick={handleEndTestClick}
                        className="inline-flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white text-sm font-bold py-2 px-4 rounded-lg transition-colors"
                        aria-label="End Test"
                        title="End Test"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                           <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        End Test
                    </button>
                </div>
              </div>
              {/* Display the progress bar. */}
              <ProgressBar
                current={currentQuestionIndex + 1}
                total={totalQuestions}
                colorClass={levelColors[level]}
              />
            </div>
            {/* Display the current question card. */}
            {currentQuestion && (
                <QuestionCard 
                    key={currentQuestionIndex} 
                    question={currentQuestion} 
                    onAnswer={handleAnswer} 
                />
            )}
          </>
        )}
      </div>
    </div>
  );
}