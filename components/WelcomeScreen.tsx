
import React, { useState, useEffect } from 'react';
import { Level, UserAnswer, StoredUserData, TestResult } from '../types';
import { validateRegistrationCode } from '../services/firebaseService';

interface WelcomeScreenProps {
  userData: StoredUserData;
  onStartTest: (level: Level, registrationCode: string) => void;
  onReviewPastTest: (answers: UserAnswer[]) => void;
  onViewPastResult: (result: TestResult) => void;
}

const LevelButton: React.FC<{ level: Level; onClick: (level: Level) => void; color: string; disabled: boolean; completed: boolean; }> = ({ level, onClick, color, disabled, completed }) => {
    return (
        <button
            onClick={() => onClick(level)}
            disabled={disabled}
            className={`group relative overflow-hidden w-full text-white font-bold py-6 px-8 rounded-2xl shadow-xl transition-all duration-300 transform hover:-translate-y-1 hover:shadow-2xl active:scale-95 ${color} disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none`}
        >
            <div className="relative z-10 flex flex-col items-center">
                <span className="text-2xl tracking-wide">{level}</span>
                {completed && (
                    <span className="mt-2 text-xs bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
                        Level Completed
                    </span>
                )}
            </div>
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                 <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            </div>
        </button>
    );
};

const PastResultCard: React.FC<{result: TestResult, onReview: (answers: UserAnswer[]) => void, onViewResult: (result: TestResult) => void}> = ({result, onReview, onViewResult}) => {
    const levelColors: Record<Level, string> = {
        [Level.Beginner]: 'border-beginner',
        [Level.Intermediate]: 'border-intermediate',
        [Level.Advanced]: 'border-advanced'
    };
    return (
        <div className={`bg-white dark:bg-slate-800 p-5 rounded-2xl border-s-4 shadow-sm border ${levelColors[result.level]} flex flex-col md:flex-row items-center justify-between gap-4 transition-all hover:shadow-md animate-slide-up`}>
            <div className="flex-1">
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">{result.level} Assessment</h3>
                <p className="text-slate-500 text-xs mt-1">{new Date(result.timestamp).toLocaleString()}</p>
            </div>
            <div className="text-center px-4">
                <div className={`text-2xl font-black ${result.passed ? 'text-green-500' : 'text-red-500'}`}>{result.percentage}%</div>
                <div className="text-[10px] uppercase tracking-widest font-bold opacity-60">{result.passed ? 'Passed' : 'Try Again'}</div>
            </div>
            <div className="flex gap-2">
                 <button onClick={() => onViewResult(result)} className="p-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-xl text-slate-700 dark:text-slate-300 transition-colors" title="Summary">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                </button>
                 <button onClick={() => onReview(result.answers)} className="p-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-xl text-slate-700 dark:text-slate-300 transition-colors" title="Review">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"/></svg>
                </button>
            </div>
        </div>
    );
};

export default function WelcomeScreen({ userData, onStartTest, onReviewPastTest, onViewPastResult }: WelcomeScreenProps) {
  const [registrationCode, setRegistrationCode] = useState('');
  const [error, setError] = useState('');
  const [codeStatus, setCodeStatus] = useState<{ isValid: boolean; message: string } | null>(null);
  const [isCheckingCode, setIsCheckingCode] = useState(false);

  useEffect(() => {
    const code = registrationCode.trim();
    if (!code) { setCodeStatus(null); return; }
    setIsCheckingCode(true);
    const handler = setTimeout(async () => {
        const res = await validateRegistrationCode(code);
        setCodeStatus(res);
        setIsCheckingCode(false);
    }, 400);
    return () => clearTimeout(handler);
  }, [registrationCode]);

  const handleLevelSelect = (level: Level) => {
    if (!codeStatus?.isValid) {
        setError('Please enter a valid activation code to start.');
        return;
    }
    onStartTest(level, registrationCode);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-16 animate-fade-in pb-20">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tight">
          Hello, <span className="text-brand-600">{userData.name.split(' ')[0]}</span>.
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Welcome to <span className="font-bold text-slate-800 dark:text-slate-200">Ascend English</span>. High-precision proficiency testing powered by AI, designed to measure your true linguistic potential.
        </p>
      </div>

      {/* Main Activation Card */}
      <div className="glass-card p-8 md:p-12 rounded-[2.5rem] border border-white/20 shadow-2xl space-y-10">
        <div className="max-w-md mx-auto">
            <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4 text-center">Activation Code</label>
            <div className="relative group">
                <input
                    type="text"
                    value={registrationCode}
                    onChange={(e) => setRegistrationCode(e.target.value.toUpperCase())}
                    className="w-full text-center text-3xl font-mono tracking-[0.3em] py-5 bg-white/50 dark:bg-slate-900/50 border-2 border-slate-200 dark:border-slate-700 rounded-3xl focus:ring-8 focus:ring-brand-500/10 focus:border-brand-500 outline-none transition-all uppercase placeholder:opacity-20"
                    placeholder="XXXXXX"
                />
                <div className="absolute inset-y-0 right-6 flex items-center">
                    {isCheckingCode && <div className="w-6 h-6 border-3 border-brand-500 border-t-transparent rounded-full animate-spin"></div>}
                </div>
            </div>
            {codeStatus && (
                <p className={`text-center text-sm mt-4 font-bold ${codeStatus.isValid ? 'text-green-500' : 'text-red-500'}`}>
                    {codeStatus.message}
                </p>
            )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
           <LevelButton level={Level.Beginner} onClick={handleLevelSelect} color="bg-gradient-to-br from-blue-400 to-blue-600" disabled={!codeStatus?.isValid} completed={!!userData.testHistory?.[Level.Beginner]?.length} />
           <LevelButton level={Level.Intermediate} onClick={handleLevelSelect} color="bg-gradient-to-br from-brand-500 to-brand-700" disabled={!codeStatus?.isValid} completed={!!userData.testHistory?.[Level.Intermediate]?.length} />
           <LevelButton level={Level.Advanced} onClick={handleLevelSelect} color="bg-gradient-to-br from-indigo-800 to-slate-900" disabled={!codeStatus?.isValid} completed={!!userData.testHistory?.[Level.Advanced]?.length} />
        </div>
        {error && <p className="text-red-500 text-center font-bold text-sm bg-red-50 dark:bg-red-900/20 py-2 rounded-xl">{error}</p>}
      </div>

      {/* About & Features Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8">
        <div className="space-y-3 p-6 bg-white dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white">AI-Powered</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Dynamic test generation using Gemini 3 Flash for non-repetitive, accurate evaluation.</p>
        </div>
        <div className="space-y-3 p-6 bg-white dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800">
            <div className="w-12 h-12 bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 rounded-2xl flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white">CEFR Aligned</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Strictly mapped to international standards from A1 to C2 for reliable proficiency scoring.</p>
        </div>
        <div className="space-y-3 p-6 bg-white dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800">
            <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.636 5.636a9 9 0 0112.728 0M8.464 15.536a5 5 0 010-7.072"/></svg>
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white">Immersive Audio</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Advanced listening comprehension modules with realistic text-to-speech rendering.</p>
        </div>
      </div>

      {/* History Section */}
      {userData.testHistory && Object.keys(userData.testHistory).length > 0 && (
          <div className="space-y-6 pt-4">
              <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 flex items-center gap-3">
                  <div className="w-1 h-8 bg-brand-500 rounded-full"></div>
                  Recent Assessments
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {Object.values(userData.testHistory).flat().sort((a,b) => b.timestamp - a.timestamp).slice(0, 4).map((r, i) => (
                      <PastResultCard key={i} result={r} onReview={onReviewPastTest} onViewResult={onViewPastResult} />
                  ))}
              </div>
          </div>
      )}
    </div>
  );
}
