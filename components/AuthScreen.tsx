
import React, { useState } from 'react';
import * as authService from '../services/firebaseService';
import { Spinner } from './Spinner';
import { FirebaseUser } from '../types';

interface AuthScreenProps {
    onAuthSuccess: (user: FirebaseUser) => void;
}

export default function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
    const [isLoginView, setIsLoginView] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const isAdminLogin = window.location.hash.startsWith('#/admin');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
            let user: FirebaseUser;
            if (isLoginView) {
                user = await authService.signIn(email, password);
            } else {
                user = await authService.signUp(email, password, name);
            }
            onAuthSuccess(user);
        } catch (err: any) {
            setError(err.message || 'Authentication failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950">
            <div className="w-full max-w-md space-y-8 bg-white dark:bg-slate-900 p-8 md:p-12 rounded-[2.5rem] shadow-2xl shadow-brand-500/10 border border-slate-100 dark:border-slate-800">
                <div className="text-center space-y-3">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-brand-600 rounded-3xl shadow-xl shadow-brand-500/30 mb-4 rotate-3">
                         <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                        {isAdminLogin ? 'Ascend Admin' : (isLoginView ? 'Welcome Back' : 'Join Ascend')}
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm">
                        {isLoginView ? 'Unlock your potential today' : 'Create your assessment profile'}
                    </p>
                </div>

                {error && (
                    <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-2xl text-center text-xs font-bold animate-shake" role="alert">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    {!isLoginView && (
                        <div>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-brand-500 rounded-2xl outline-none transition-all dark:text-white"
                                placeholder="Full Name"
                                required
                            />
                        </div>
                    )}
                    <div>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-brand-500 rounded-2xl outline-none transition-all dark:text-white"
                            placeholder="Email Address"
                            required
                        />
                    </div>
                    <div>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-brand-500 rounded-2xl outline-none transition-all dark:text-white"
                            placeholder="Password"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 bg-brand-600 hover:bg-brand-700 text-white font-black rounded-2xl shadow-lg shadow-brand-500/30 transition-all active:scale-[0.98] flex items-center justify-center"
                    >
                        {loading ? <Spinner /> : (isLoginView ? 'Sign In' : 'Get Started')}
                    </button>
                </form>

                <div className="pt-6 text-center">
                    <button onClick={() => setIsLoginView(!isLoginView)} className="text-sm font-bold text-brand-600 hover:underline">
                        {isLoginView ? "New here? Create an account" : "Already have an account? Sign in"}
                    </button>
                </div>

                <div className="pt-8 border-t border-slate-100 dark:border-slate-800 text-center flex flex-col gap-2">
                    <button onClick={() => window.location.hash = isAdminLogin ? '#/' : '#/admin'} className="text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors uppercase tracking-widest">
                        {isAdminLogin ? 'Switch to User App' : 'Access Admin Dashboard'}
                    </button>
                </div>
            </div>
        </div>
    );
}
