// Import necessary libraries, components, and types.
import React from 'react';
import { Level, StoredUserData, TestResult } from '../types';

// =================================================================================
// --- Local Sub-Components ---
// =================================================================================

// Sub-component to display a test result in the admin table.
const ResultCell: React.FC<{ result: TestResult | undefined, attemptCount: number, onClick?: () => void }> = ({ result, attemptCount, onClick }) => {
    if (!result) { return <span className="text-slate-500">N/A</span>; }
    const statusColor = result.passed ? 'text-green-500' : 'text-red-500';
    const bgColor = result.passed ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30';
    const content = (
        <>
            <p className={`font-bold ${statusColor}`}>{result.passed ? 'Passed' : 'Failed'}</p>
            <p className="text-sm text-slate-700 dark:text-slate-300">Score: {result.score}/{result.totalQuestions} ({result.percentage}%)</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
                {new Date(result.timestamp).toLocaleDateString()}
                {attemptCount > 0 && ` (${attemptCount} attempts)`}
            </p>
        </>
    );
    if (onClick && attemptCount > 0) {
        return <button onClick={onClick} className={`p-2 rounded-md ${bgColor} w-full text-start transition-all hover:ring-2 ring-blue-500 dark:ring-blue-400 focus:outline-none focus:ring-2 ring-blue-500 dark:ring-blue-400`} aria-label={`View ${attemptCount} attempts`}>{content}</button>;
    }
    return <div className={`p-2 rounded-md ${bgColor}`}>{content}</div>;
};

// Sub-component to display a single row in the user table.
const UserTableRow: React.FC<{
    user: StoredUserData;
    isEditing: boolean;
    editedData: Partial<StoredUserData>;
    userType: 'users' | 'administrators'; // Prop to control column visibility
    onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onSave: () => void;
    onCancel: () => void;
    onEdit: (user: StoredUserData) => void;
    onDelete: () => void;
    onViewAttempts: (user: StoredUserData, level: Level, results: TestResult[]) => void;
    onToggleAdminStatus: () => void;
}> = ({ user, isEditing, editedData, userType, onInputChange, onSave, onCancel, onEdit, onDelete, onViewAttempts, onToggleAdminStatus }) => {
    
    const inputClass = "w-full text-sm px-2 py-1 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500";
    
    const getCodes = (u: Partial<StoredUserData>): string[] => u.registrationCodes || [];
    
    const getLatestResult = (results: TestResult[] | undefined): TestResult | undefined => {
        if (!results || results.length === 0) return undefined;
        return [...results].sort((a, b) => b.timestamp - a.timestamp)[0];
    };
    
    const isPrimaryAdmin = user.email.toLowerCase() === 'admin@englishlevelup.com';
    const beginnerResults = user.testHistory?.[Level.Beginner] || [];
    const intermediateResults = user.testHistory?.[Level.Intermediate] || [];
    const advancedResults = user.testHistory?.[Level.Advanced] || [];
    const latestBeginner = getLatestResult(beginnerResults);
    const latestIntermediate = getLatestResult(intermediateResults);
    const latestAdvanced = getLatestResult(advancedResults);
    const userCodes = getCodes(user);
    const editedCodes = getCodes(editedData);

    if (isEditing) {
        return (
            <tr className="bg-blue-50 dark:bg-blue-900/20 border-b dark:border-slate-700">
                <td className="px-6 py-4 font-mono text-slate-500 dark:text-slate-400">{editedData.userId}</td>
                <td className="px-6 py-4"><input name="name" value={editedData.name || ''} onChange={onInputChange} className={inputClass} /></td>
                <td className="px-6 py-4"><input name="email" value={editedData.email || ''} onChange={onInputChange} className={inputClass} /></td>
                {userType === 'users' && (
                  <>
                    <td className="px-6 py-4"><ResultCell result={latestBeginner} attemptCount={beginnerResults.length} /></td>
                    <td className="px-6 py-4"><ResultCell result={latestIntermediate} attemptCount={intermediateResults.length} /></td>
                    <td className="px-6 py-4"><ResultCell result={latestAdvanced} attemptCount={advancedResults.length} /></td>
                    <td className="px-6 py-4"><input name="goal" value={editedData.goal || ''} onChange={onInputChange} className={inputClass} /></td>
                  </>
                )}
                <td className="px-6 py-4"><input name="phone" value={editedData.phone || ''} onChange={onInputChange} className={inputClass} /></td>
                <td className="px-6 py-4">{editedCodes.length > 0 ? (<div className="flex flex-col gap-1 items-start">{editedCodes.map(code => (<span key={code} className="font-mono text-xs bg-slate-200 dark:bg-slate-600 px-2 py-0.5 rounded-md text-slate-500 dark:text-slate-400">{code}</span>))}</div>) : (<span className="text-slate-500">N/A</span>)}</td>
                <td className="px-6 py-4"><div className="flex flex-col sm:flex-row gap-2">
                    <button onClick={onSave} className="inline-flex items-center gap-1 text-xs bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 font-semibold py-1 px-3 rounded-md transition-colors hover:bg-green-200 dark:hover:bg-green-800/60"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>Save</button>
                    <button onClick={onCancel} className="inline-flex items-center gap-1 text-xs bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold py-1 px-3 rounded-md transition-colors hover:bg-slate-300 dark:hover:bg-slate-600"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>Cancel</button>
                </div></td>
            </tr>
        );
    }

    return (
        <tr className="bg-white dark:bg-slate-800 border-b dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600/20">
            <td className="px-6 py-4 font-mono text-slate-700 dark:text-slate-300">{user.userId}</td>
            <th scope="row" className="px-6 py-4 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                <div className="flex items-center gap-2">
                   <span>{user.name}</span>
                   {user.isAdmin && (
                        <span className="text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300 px-2.5 py-0.5 rounded-full">Admin</span>
                   )}
                </div>
            </th>
            <td className="px-6 py-4">{user.email}</td>
            {userType === 'users' && (
                <>
                    <td className="px-6 py-4"><ResultCell result={latestBeginner} attemptCount={beginnerResults.length} onClick={() => onViewAttempts(user, Level.Beginner, beginnerResults)} /></td>
                    <td className="px-6 py-4"><ResultCell result={latestIntermediate} attemptCount={intermediateResults.length} onClick={() => onViewAttempts(user, Level.Intermediate, intermediateResults)} /></td>
                    <td className="px-6 py-4"><ResultCell result={latestAdvanced} attemptCount={advancedResults.length} onClick={() => onViewAttempts(user, Level.Advanced, advancedResults)} /></td>
                    <td className="px-6 py-4">{user.goal || 'N/A'}</td>
                </>
            )}
            <td className="px-6 py-4">{user.phone || 'N/A'}</td>
            <td className="px-6 py-4">{userCodes.length > 0 ? (<div className="flex flex-col gap-1 items-start">{userCodes.map(code => (<span key={code} className="font-mono text-xs bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-md">{code}</span>))}</div>) : 'N/A'}</td>
            <td className="px-6 py-4"><div className="flex flex-col sm:flex-row gap-2">
                <button onClick={() => onEdit(user)} className="inline-flex items-center gap-1 text-xs bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-semibold py-1 px-3 rounded-md transition-colors hover:bg-blue-200 dark:hover:bg-blue-800/60"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>Edit</button>
                <button onClick={onDelete} disabled={isPrimaryAdmin} className="inline-flex items-center gap-1 text-xs bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 font-semibold py-1 px-3 rounded-md transition-colors hover:bg-red-200 dark:hover:bg-red-800/60 disabled:opacity-50 disabled:cursor-not-allowed"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>Delete</button>
                <button onClick={onToggleAdminStatus} disabled={isPrimaryAdmin} className="inline-flex items-center gap-1 text-xs bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 font-semibold py-1 px-3 rounded-md transition-colors hover:bg-indigo-200 dark:hover:bg-indigo-800/60 disabled:opacity-50 disabled:cursor-not-allowed">
                    {user.isAdmin ? 'Remove Admin' : 'Make Admin'}
                </button>
            </div></td>
        </tr>
    );
};

interface UserTableProps {
    users: StoredUserData[];
    editingUid: string | null;
    editedData: Partial<StoredUserData>;
    searchQuery: string;
    userType: 'users' | 'administrators';
    onEdit: (user: StoredUserData) => void;
    onCancel: () => void;
    onSave: () => void;
    onDelete: (email: string) => void;
    onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onViewAttempts: (user: StoredUserData, level: Level, results: TestResult[]) => void;
    onToggleAdminStatus: (uid: string) => void;
}

export const UserTable: React.FC<UserTableProps> = ({ users, searchQuery, userType, ...props }) => {
    if (users.length === 0) {
        return (
            <p className="text-center text-slate-500 dark:text-slate-400 py-10">
                {searchQuery ? `No ${userType} found matching "${searchQuery}".` : `No ${userType} have been recorded yet.`}
            </p>
        );
    }
    
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-start text-slate-500 dark:text-slate-400">
                <thead className="text-xs text-slate-700 uppercase bg-slate-100 dark:bg-slate-700 dark:text-slate-300">
                    <tr>
                        <th scope="col" className="px-6 py-3">ID</th>
                        <th scope="col" className="px-6 py-3">Name</th>
                        <th scope="col" className="px-6 py-3">Email</th>
                        {userType === 'users' && (
                            <>
                                <th scope="col" className="px-6 py-3 min-w-[170px]">Beginner</th>
                                <th scope="col" className="px-6 py-3 min-w-[170px]">Intermediate</th>
                                <th scope="col" className="px-6 py-3 min-w-[170px]">Advanced</th>
                                <th scope="col" className="px-6 py-3">Goal</th>
                            </>
                        )}
                        <th scope="col" className="px-6 py-3">Phone</th>
                        <th scope="col" className="px-6 py-3">Used Codes</th>
                        <th scope="col" className="px-6 py-3 min-w-[280px]">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map((user) => (
                        <UserTableRow
                            key={user.uid}
                            user={user}
                            isEditing={props.editingUid === user.uid}
                            editedData={props.editedData}
                            onInputChange={props.onInputChange}
                            onSave={props.onSave}
                            onCancel={props.onCancel}
                            onEdit={props.onEdit}
                            onDelete={() => props.onDelete(user.email)}
                            onToggleAdminStatus={() => props.onToggleAdminStatus(user.uid)}
                            onViewAttempts={props.onViewAttempts}
                            userType={userType}
                        />
                    ))}
                </tbody>
            </table>
        </div>
    );
};