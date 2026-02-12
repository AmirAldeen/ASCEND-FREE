import React, { useState, useEffect } from 'react';
import { useAppContext } from '../contexts/AppContext';
import * as dbService from '../services/firebaseService';
import { Spinner } from './Spinner';
import { StoredUserData } from '../types';

interface ProfileScreenProps {
    onNavigateHome: () => void;
}

export default function ProfileScreen({ onNavigateHome }: ProfileScreenProps) {
    const { currentUserData, refreshCurrentUser } = useAppContext();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({ name: '', phone: '', goal: '' });
    const [loading, setLoading] = useState(false);
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    useEffect(() => {
        if (currentUserData) {
            setFormData({
                name: currentUserData.name || '',
                phone: currentUserData.phone || '',
                goal: currentUserData.goal || '',
            });
        }
    }, [currentUserData]);
    
    useEffect(() => {
        if (feedback) {
            const timer = setTimeout(() => setFeedback(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [feedback]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        if (!currentUserData) return;
        if (!formData.name.trim()) {
            setFeedback({ type: 'error', message: 'Name cannot be empty.' });
            return;
        }
        
        setLoading(true);
        setFeedback(null);
        
        try {
            const updates: Partial<StoredUserData> = {
                name: formData.name.trim(),
                phone: formData.phone.trim(),
                goal: formData.goal.trim(),
            };
            await dbService.updateUserData(currentUserData.uid, updates);
            await refreshCurrentUser(); // Refresh global state
            setFeedback({ type: 'success', message: 'Profile updated successfully!' });
            setIsEditing(false);
        } catch (error: any) {
            setFeedback({ type: 'error', message: `Update failed: ${error.message}` });
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        if (currentUserData) {
             setFormData({
                name: currentUserData.name || '',
                phone: currentUserData.phone || '',
                goal: currentUserData.goal || '',
            });
        }
        setIsEditing(false);
        setFeedback(null);
    };

    if (!currentUserData) {
        return <div className="flex justify-center items-center h-96"><Spinner /></div>;
    }

    const renderField = (label: string, name: 'name' | 'phone' | 'goal', value: string, readOnlyValue: string, isTextarea: boolean = false) => (
         <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2" htmlFor={name}>{label}</label>
            {isEditing ? (
                isTextarea ? (
                     <textarea id={name} name={name} value={value} onChange={handleInputChange} rows={3} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                ) : (
                     <input id={name} name={name} type={name === 'phone' ? 'tel' : 'text'} value={value} onChange={handleInputChange} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                )
            ) : (
                <p className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-700/50 rounded-lg min-h-[50px] whitespace-pre-wrap">{readOnlyValue || <span className="text-slate-400">Not set</span>}</p>
            )}
        </div>
    );

    return (
        <div className="max-w-2xl mx-auto animate-fade-in">
             <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 md:p-12">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">My Profile</h1>
                    {!isEditing && (
                        <button onClick={() => setIsEditing(true)} className="inline-flex items-center gap-2 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-bold py-2 px-5 rounded-lg transition-colors hover:bg-blue-200 dark:hover:bg-blue-800/60">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                            <span>Edit Profile</span>
                        </button>
                    )}
                </div>

                {feedback && (
                    <div className={`p-3 mb-6 rounded-lg text-center ${feedback.type === 'success' ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200' : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200'}`} role="alert">
                        {feedback.message}
                    </div>
                )}

                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Email Address</label>
                        <p className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-700/50 rounded-lg text-slate-500 dark:text-slate-400">{currentUserData.email}</p>
                    </div>
                    
                    {renderField('Full Name', 'name', formData.name, currentUserData.name)}
                    {renderField('Phone Number', 'phone', formData.phone, currentUserData.phone ?? '')}
                    {renderField('Learning Goal', 'goal', formData.goal, currentUserData.goal ?? '', true)}

                    {isEditing && (
                        <div className="flex flex-col sm:flex-row justify-end gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                            <button onClick={handleCancel} className="bg-slate-200 dark:bg-slate-600 text-slate-800 dark:text-slate-200 font-bold py-3 px-6 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-500 transition-colors">Cancel</button>
                            <button onClick={handleSave} disabled={loading} className="flex justify-center items-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:opacity-70 min-w-[150px]">
                                {loading ? <Spinner /> : 'Save Changes'}
                            </button>
                        </div>
                    )}
                </div>
                <div className="mt-8 text-center">
                     <button onClick={onNavigateHome} className="text-sm text-blue-600 dark:text-blue-400 hover:underline">Back to Home</button>
                </div>
            </div>
        </div>
    );
}
