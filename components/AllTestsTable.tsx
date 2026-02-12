import React from 'react';
import { UserAnswer, TestResult } from '../types';

interface TestResultItem {
    userId: number;
    userName: string;
    userEmail: string;
    result: TestResult;
}

interface AllTestsTableProps {
    results: TestResultItem[];
    onReviewTest: (answers: UserAnswer[]) => void;
}

export const AllTestsTable: React.FC<AllTestsTableProps> = ({ results, onReviewTest }) => {
    if (results.length === 0) {
        return (
            <p className="text-center text-slate-500 dark:text-slate-400 py-10">
                No tests have been taken yet.
            </p>
        );
    }
    
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-start text-slate-500 dark:text-slate-400">
                <thead className="text-xs text-slate-700 uppercase bg-slate-100 dark:bg-slate-700 dark:text-slate-300">
                    <tr>
                        <th scope="col" className="px-6 py-3">ID</th>
                        <th scope="col" className="px-6 py-3">Student Name</th>
                        <th scope="col" className="px-6 py-3">Level</th>
                        <th scope="col" className="px-6 py-3">Result</th>
                        <th scope="col" className="px-6 py-3">Date Taken</th>
                        <th scope="col" className="px-6 py-3">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {results.map(({ userId, userName, userEmail, result }, index) => (
                        <tr key={`${userEmail}-${result.timestamp}-${index}`} className="bg-white dark:bg-slate-800 border-b dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600/20">
                            <td className="px-6 py-4 font-mono text-slate-700 dark:text-slate-300">{userId}</td>
                            <th scope="row" className="px-6 py-4 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                                {userName}
                                <span className="block text-xs font-normal text-slate-500">{userEmail}</span>
                            </th>
                            <td className="px-6 py-4">{result.level}</td>
                            <td className="px-6 py-4">
                                <span className={`font-semibold ${result.passed ? 'text-green-600' : 'text-red-600'}`}>
                                    {result.passed ? 'Passed' : 'Failed'}
                                </span>
                                <span className="block text-xs text-slate-500">
                                    {result.score}/{result.totalQuestions} ({result.percentage}%)
                                </span>
                            </td>
                            <td className="px-6 py-4">{new Date(result.timestamp).toLocaleString()}</td>
                            <td className="px-6 py-4">
                                <button
                                    onClick={() => onReviewTest(result.answers)}
                                    className="inline-flex items-center gap-1 text-xs bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-semibold py-1 px-3 rounded-md transition-colors hover:bg-blue-200 dark:hover:bg-blue-800/60"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                                        <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.022 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                                    </svg>
                                    Review
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};
