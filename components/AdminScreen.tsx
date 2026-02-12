// Import necessary libraries, components, and types.
import React, { useState, useEffect, useMemo } from 'react';
import * as dbService from '../services/firebaseService';
import { Level, UserAnswer, StoredUserData, TestResult } from '../types';
import { Spinner } from './Spinner';
import { AttemptDetailsModal } from './AttemptDetailsModal';
import { AdminHeader } from './AdminHeader';
import { UserTable } from './UserTable';
import { AllTestsTable } from './AllTestsTable';

// Interface for the props that the AdminScreen component receives.
interface AdminScreenProps {
    viewMode: 'users' | 'admins' | 'tests';
    onReviewTest: (answers: UserAnswer[]) => void;
    isSidebarVisible: boolean;
    onToggleSidebar: () => void;
}

// Sub-component for the delete confirmation modal.
const ConfirmDeleteModal: React.FC<{ email: string; onConfirm: () => void; onCancel: () => void; }> = ({ email, onConfirm, onCancel }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fade-in">
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl p-8 max-w-md w-full text-center">
            <h2 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Confirm Deletion</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-8">Are you sure you want to permanently delete the user record for <span className="font-bold">{email}</span>? This action cannot be undone.</p>
            <div className="flex justify-center gap-4">
                <button onClick={onCancel} className="bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold py-3 px-8 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors">Cancel</button>
                <button onClick={onConfirm} className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-lg transition-colors">Delete User</button>
            </div>
        </div>
    </div>
);


// =================================================================================
// --- AdminScreen Main Component ---
// =================================================================================

export default function AdminScreen({ viewMode, onReviewTest, isSidebarVisible, onToggleSidebar }: AdminScreenProps) {
    const [allUserData, setAllUserData] = useState<StoredUserData[]>([]);
    const [loading, setLoading] = useState(true);
    const [feedback, setFeedback] = useState<{type: 'success' | 'error', message: string} | null>(null);
    const [editingUid, setEditingUid] = useState<string | null>(null);
    const [editedData, setEditedData] = useState<Partial<StoredUserData>>({});
    const [deletingEmail, setDeletingEmail] = useState<string | null>(null);
    const [viewingAttempts, setViewingAttempts] = useState<{ user: StoredUserData; level: Level; results: TestResult[] } | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const refreshUserData = async () => {
        try {
            const data = await dbService.getAllUsersData();
            setAllUserData((Object.values(data) as StoredUserData[]).sort((a,b) => a.userId - b.userId));
        } catch(e: any) {
            setFeedback({ type: 'error', message: 'Failed to refresh user data.' });
        }
    };

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            await refreshUserData();
            setLoading(false);
        };
        loadData();
    }, []);

    const { regularUsers, administrators, allTestResults } = useMemo(() => {
        const users: StoredUserData[] = [];
        const admins: StoredUserData[] = [];
        allUserData.forEach(user => {
            if (user.isAdmin) {
                admins.push(user);
            } else {
                users.push(user);
            }
        });
        const tests = allUserData.flatMap(user => 
            Object.values(user.testHistory).flat().map(result => ({
                userId: user.userId, userName: user.name, userEmail: user.email, result
            }))
        ).sort((a, b) => b.result.timestamp - a.result.timestamp);

        return { regularUsers: users, administrators: admins, allTestResults: tests };
    }, [allUserData]);
    
    const filteredData = useMemo(() => {
        const dataToFilter = viewMode === 'users' ? regularUsers : administrators;
        if (!searchQuery.trim()) return dataToFilter;
        const q = searchQuery.toLowerCase().trim();
        return dataToFilter.filter(user => 
            user.userId.toString().includes(q) ||
            user.name.toLowerCase().includes(q) ||
            user.email.toLowerCase().includes(q) ||
            (user.phone && user.phone.replace(/\D/g, '').includes(q.replace(/\D/g, '')))
        );
    }, [regularUsers, administrators, searchQuery, viewMode]);

    const handleEdit = (user: StoredUserData) => {
        setEditingUid(user.uid);
        setEditedData({ ...user });
    };

    const handleCancelEdit = () => {
        setEditingUid(null);
        setEditedData({});
    };

    const handleSave = async () => {
        if (!editingUid || !editedData.email || !editedData.name) {
             setFeedback({ type: 'error', message: 'Name and Email cannot be empty.' });
            return;
        }
        try {
            await dbService.updateUserData(editingUid, editedData);
            setFeedback({ type: 'success', message: 'User data updated successfully.' });
            handleCancelEdit();
            await refreshUserData();
        } catch (e: any) {
             setFeedback({ type: 'error', message: `Update failed: ${e.message}` });
        }
    };
    
    const handleConfirmDelete = async () => {
        if (!deletingEmail) return;
        try {
            await dbService.deleteUserData(deletingEmail);
            setFeedback({ type: 'success', message: 'User deleted successfully.' });
            setDeletingEmail(null);
            await refreshUserData();
        } catch (e: any) {
             setFeedback({ type: 'error', message: `Failed to delete user: ${e.message}` });
        }
    };
    
    const handleToggleAdminStatus = async (uid: string) => {
        try {
            await dbService.toggleUserAdminStatus(uid);
            setFeedback({ type: 'success', message: 'Admin status updated successfully.' });
            await refreshUserData();
        } catch (e: any) {
            setFeedback({ type: 'error', message: `Update failed: ${e.message}` });
        }
    };

    const getTitle = () => {
        switch(viewMode) {
            case 'users': return 'User Management';
            case 'admins': return 'Administrators';
            case 'tests': return 'All Test Results';
            default: return 'Admin Panel';
        }
    };

    if (loading) {
        return <div className="flex flex-col items-center justify-center h-96"><Spinner /><p className="mt-4 text-xl text-slate-600 dark:text-slate-400">Loading admin data...</p></div>;
    }

    const renderContent = () => {
        if (viewMode === 'tests') {
            return (
                <AllTestsTable 
                    results={allTestResults} 
                    onReviewTest={onReviewTest} 
                />
            );
        }

        const userType = viewMode === 'users' ? 'users' : 'administrators';
        return (
            <>
                <div className="mb-4 relative">
                    <div className="absolute inset-y-0 start-0 ps-3 flex items-center pointer-events-none"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400" viewBox="http://www.w3.org/2000/svg" fill="currentColor"><path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" /></svg></div>
                    <input type="text" id="user-search" placeholder={`Search by ID, Name, Email, or Phone...`} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full max-w-lg ps-10 pe-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" aria-label="Search users" />
                </div>
                <UserTable
                    users={filteredData}
                    userType={userType}
                    editingUid={editingUid}
                    editedData={editedData}
                    onEdit={handleEdit}
                    onCancel={handleCancelEdit}
                    onSave={handleSave}
                    onDelete={(email) => setDeletingEmail(email)}
                    onInputChange={(e) => setEditedData(prev => ({ ...prev, [e.target.name]: e.target.value }))}
                    onViewAttempts={(user, level, results) => setViewingAttempts({user, level, results})}
                    onToggleAdminStatus={handleToggleAdminStatus}
                    searchQuery={searchQuery}
                />
            </>
        );
    };

    return (
        <div>
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6 md:p-8">
                <AdminHeader title={getTitle()} isSidebarVisible={isSidebarVisible} onToggleSidebar={onToggleSidebar} />

                {feedback && (<div className={`p-4 mb-4 rounded-lg text-center ${feedback.type === 'success' ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200' : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200'}`} role="alert">{feedback.message}</div>)}
                
                {renderContent()}
            </div>

            {viewingAttempts && (<AttemptDetailsModal user={viewingAttempts.user} level={viewingAttempts.level} results={viewingAttempts.results} onClose={() => setViewingAttempts(null)} onReviewTest={onReviewTest} />)}
            {deletingEmail && (<ConfirmDeleteModal email={deletingEmail} onConfirm={handleConfirmDelete} onCancel={() => setDeletingEmail(null)} />)}
        </div>
    );
}
