// Import necessary libraries and services.
import React, { useState, useEffect } from 'react';
import { generateAndSaveCodes, getAvailableCodes, deleteAvailableCode } from '../services/firebaseService';
import { AdminHeader } from './AdminHeader';

interface CodeGeneratorScreenProps {
    isSidebarVisible: boolean;
    onToggleSidebar: () => void;
}

// Component to manage (generate, view, delete) registration codes.
export default function CodeGeneratorScreen({ isSidebarVisible, onToggleSidebar }: CodeGeneratorScreenProps) {
    // `useState` to manage component states.
    const [numCodesToGenerate, setNumCodesToGenerate] = useState('10'); // Number of codes to generate
    const [availableCodes, setAvailableCodes] = useState<string[]>([]); // List of available codes
    const [feedback, setFeedback] = useState<{type: 'success' | 'error', message: string} | null>(null); // Feedback messages

    // Function to refresh the list of available codes from the source.
    const refreshCodes = async () => {
        try {
            const codes = await getAvailableCodes();
            setAvailableCodes(codes.sort()); // Sort codes alphabetically
        } catch (e) {
            setFeedback({ type: 'error', message: 'Failed to load codes.' });
        }
    };
    
    // `useEffect` to load codes when the component first mounts.
    useEffect(() => {
        refreshCodes();
    }, []);

    // `useEffect` to automatically hide the feedback message after a period.
    useEffect(() => {
        if (feedback) {
            const timer = setTimeout(() => {
                setFeedback(null);
            }, 3000); // Hide the message after 3 seconds

            // Cleanup function to clear the timer on state change or component unmount.
            return () => clearTimeout(timer);
        }
    }, [feedback]);


    // Function to handle the request to generate new codes.
    const handleGenerateCodes = async () => {
        const count = parseInt(numCodesToGenerate, 10);
        // Validate that the input number is valid.
        if (isNaN(count) || count <= 0 || count > 100) {
            setFeedback({ type: 'error', message: 'Please enter a valid number between 1 and 100.' });
            return;
        }

        try {
            await generateAndSaveCodes(count);
            setFeedback({ type: 'success', message: `Successfully generated and saved ${count} new codes.` });
            await refreshCodes(); // Refresh the list to show the new codes
        } catch (e) {
             setFeedback({ type: 'error', message: 'An error occurred while generating codes.' });
             console.error(e);
        }
    };

    // Function to handle the request to delete a specific code.
    const handleDeleteCode = async (codeToDelete: string) => {
        try {
            await deleteAvailableCode(codeToDelete);
            setFeedback({ type: 'success', message: `Code "${codeToDelete}" was deleted.` });
            await refreshCodes(); // Refresh the list after deletion
        } catch(e) {
            setFeedback({ type: 'error', message: 'Failed to delete the code.' });
            console.error(e);
        }
    };
    
    // Function to copy a single code to the clipboard.
    const handleCopyCode = (codeToCopy: string) => {
        if (!navigator.clipboard) {
            setFeedback({ type: 'error', message: 'Clipboard API not available.' });
            return;
        }
        navigator.clipboard.writeText(codeToCopy).then(() => {
            setFeedback({ type: 'success', message: `Code "${codeToCopy}" copied to clipboard!` });
        }).catch(err => {
            console.error('Failed to copy: ', err);
            setFeedback({ type: 'error', message: 'Failed to copy code.' });
        });
    };

    // Function to copy all available codes to the clipboard.
    const handleCopyCodes = () => {
        if (availableCodes.length === 0) return;
        const codesString = availableCodes.join('\n');
        navigator.clipboard.writeText(codesString).then(() => {
            setFeedback({ type: 'success', message: `Copied ${availableCodes.length} codes to clipboard!` });
        }).catch(() => {
            setFeedback({ type: 'error', message: 'Failed to copy codes.' });
        });
    };

    // The JSX that is rendered for the component.
    return (
        <div>
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6 md:p-8">
                <AdminHeader 
                    title="Registration Code Manager"
                    isSidebarVisible={isSidebarVisible} 
                    onToggleSidebar={onToggleSidebar}
                />
                
                {/* Display feedback messages */}
                {feedback && (
                    <div className={`p-4 mb-4 rounded-lg text-center ${feedback.type === 'success' ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200' : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200'}`}
                        role="alert"
                    >
                        {feedback.message}
                    </div>
                )}
                
                {/* Section to generate new codes */}
                <div className="p-6 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800/50 mb-8">
                    <p className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">Generate New Codes</p>
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                        <div className="flex-grow w-full sm:w-auto">
                            <label htmlFor="num-codes" className="sr-only">Number of codes</label>
                            <input
                                id="num-codes"
                                type="number"
                                value={numCodesToGenerate}
                                onChange={(e) => setNumCodesToGenerate(e.target.value)}
                                className="w-full px-4 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="e.g., 10"
                                min="1"
                                max="100"
                            />
                        </div>
                        <button
                            onClick={handleGenerateCodes}
                            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-colors"
                        >
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                            </svg>
                            Generate Codes
                        </button>
                    </div>
                </div>

                {/* Section to display available codes */}
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-200">Available Codes ({availableCodes.length})</h2>
                        {availableCodes.length > 0 && (
                             <button
                                onClick={handleCopyCodes}
                                className="inline-flex items-center gap-2 text-sm bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 text-slate-800 dark:text-slate-200 font-bold py-2 px-4 rounded-lg transition-colors"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                  <path d="M8 2a1 1 0 000 2h2a1 1 0 100-2H8z" />
                                  <path d="M3 5a2 2 0 012-2h1.172a2 2 0 011.414.586l1.414 1.414A2 2 0 019.172 6H11a2 2 0 012 2v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5z" />
                                </svg>
                                Copy All
                            </button>
                        )}
                    </div>
                   
                    {availableCodes.length > 0 ? (
                        <div className="max-h-80 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-lg p-2 bg-slate-50 dark:bg-slate-900/50">
                            <ul className="space-y-1">
                                {availableCodes.map(code => (
                                    <li key={code} className="flex justify-between items-center p-2 bg-white dark:bg-slate-800 rounded-md animate-fade-in group">
                                        <span className="font-mono text-sm text-slate-700 dark:text-slate-300 text-left" dir="ltr">{code}</span>
                                        <div className="flex items-center gap-2">
                                            <button 
                                                onClick={() => handleCopyCode(code)} 
                                                className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 p-1 rounded-md transition-colors hover:bg-slate-200 dark:hover:bg-slate-600"
                                                aria-label={`Copy code ${code}`}
                                                title={`Copy code ${code}`}
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                                  <path d="M7 9a2 2 0 012-2h6a2 2 0 012 2v6a2 2 0 01-2 2H9a2 2 0 01-2-2V9z" />
                                                  <path d="M4 3a2 2 0 00-2 2v6a2 2 0 002 2V5h6a2 2 0 00-2-2H4z" />
                                                </svg>
                                            </button>
                                            <button 
                                                onClick={() => handleDeleteCode(code)} 
                                                className="bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-300 p-1 rounded-md transition-colors hover:bg-red-200 dark:hover:bg-red-800/50"
                                                aria-label={`Delete code ${code}`}
                                                title={`Delete code ${code}`}
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                                  <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                                </svg>
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ) : (
                        <div className="text-center text-slate-500 dark:text-slate-400 py-10 border border-dashed border-slate-300 dark:border-slate-700 rounded-lg">
                            <p>No available codes.</p>
                            <p className="text-sm">Use the generator above to create new registration codes.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}