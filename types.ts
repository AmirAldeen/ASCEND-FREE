// Define an `enum` for test levels to ensure consistent values are used throughout the application.
export enum Level {
  Beginner = 'Beginner',     // The beginner level
  Intermediate = 'Intermediate', // The intermediate level
  Advanced = 'Advanced',   // The advanced level
}

// Interface to define the structure of user data input in forms.
export interface User {
  name: string;             // User's name
  email: string;            // User's email
  phone?: string;           // User's phone number (optional)
  goal?: string;            // User's language learning goal (optional)
  registrationCode?: string; // Registration code used for the test (optional)
}

// Interface to define the structure of a single question in the test.
export interface Question {
  questionText: string;     // The text of the question
  options: string[];        // An array of available options
  correctAnswer: string;    // The correct answer
  questionType?: 'grammar' | 'vocabulary' | 'reading' | 'listening'; // The type of question (optional)
  audioBase64?: string; // A base64 encoded audio clip (optional for listening questions)
}

// Interface to define the structure of a user's answer to a specific question.
export interface UserAnswer {
  question: Question;       // The question that was answered
  selectedAnswer: string;   // The answer selected by the user
  isCorrect: boolean;       // Whether the answer is correct or not
}

// Custom type to represent the different screens in the application.
// This type is now for the user-facing application only.
export type AppView = 'welcome' | 'testing' | 'results' | 'review' | 'profile';

// --- Data Storage & Results (Moved from geminiService) ---

export interface TestResult {
  level: Level;
  score: number;
  totalQuestions: number;
  answers: UserAnswer[];
  passed: boolean;
  percentage: number;
  timestamp: number;
}

export interface StoredUserData {
  uid: string; // Will now be the firebase UID
  userId: number;
  name: string;
  email: string;
  phone?: string;
  goal?: string;
  registrationCodes?: string[];
  testHistory: Partial<Record<Level, TestResult[]>>;
  isAdmin?: boolean; // Flag to identify administrators
}

export interface RegistrationCodes {
  available: string[];
  used: Record<string, string>; // code -> user uid
}

// --- Authentication ---

export interface FirebaseUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}