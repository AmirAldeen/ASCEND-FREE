
import { Level, User, TestResult, StoredUserData, RegistrationCodes, FirebaseUser } from '../types';

const DB_KEY = 'ascend_english_storage_v1';
const AUTH_SESSION_KEY = 'ascend_english_session';

interface AppStorage {
  users: { [uid: string]: StoredUserData };
  codes: RegistrationCodes;
}

const getDb = (): AppStorage => {
  const data = localStorage.getItem(DB_KEY);
  if (data) return JSON.parse(data);
  
  const adminUid = `admin_root`;
  const newDb: AppStorage = {
    users: {
      [adminUid]: {
        uid: adminUid,
        userId: 0,
        name: 'Super Admin',
        email: 'admin@ascendenglish.com',
        isAdmin: true,
        testHistory: {},
      }
    },
    codes: { available: ['PREMIUM-2025', 'ASCEND-FREE'], used: {} },
  };
  localStorage.setItem(DB_KEY, JSON.stringify(newDb));
  return newDb;
};

const saveDb = (db: AppStorage) => localStorage.setItem(DB_KEY, JSON.stringify(db));

const getNextUserId = (db: AppStorage): number => {
    const ids = Object.values(db.users).map(u => u.userId);
    return ids.length > 0 ? Math.max(...ids) + 1 : 1;
};

export const signUp = async (email: string, password: string, name: string): Promise<FirebaseUser> => {
    const db = getDb();
    if (Object.values(db.users).some(u => u.email.toLowerCase() === email.toLowerCase())) {
        throw new Error("This email is already registered.");
    }
    const uid = `u_${Date.now()}`;
    const newUser: StoredUserData = {
        uid,
        userId: getNextUserId(db),
        name,
        email,
        testHistory: {},
        isAdmin: false,
    };
    db.users[uid] = newUser;
    saveDb(db);
    const user: FirebaseUser = { uid, email, displayName: name };
    sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
    return user;
};

export const signIn = async (email: string, password: string): Promise<FirebaseUser> => {
    const db = getDb();
    const user = Object.values(db.users).find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) throw new Error("No account found with this email.");
    
    if (user.email === 'admin@ascendenglish.com' && password !== '777858') {
        throw new Error("Incorrect administrator password.");
    }

    const firebaseUser: FirebaseUser = { uid: user.uid, email: user.email, displayName: user.name };
    sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(firebaseUser));
    return firebaseUser;
};

export const signOut = () => sessionStorage.removeItem(AUTH_SESSION_KEY);
export const getCurrentUser = (): FirebaseUser | null => {
    const s = sessionStorage.getItem(AUTH_SESSION_KEY);
    return s ? JSON.parse(s) : null;
};

export const getUserData = async (uid: string) => getDb().users[uid] || null;
export const getAllUsersData = async () => getDb().users;
export const updateUserData = async (uid: string, updates: Partial<StoredUserData>) => {
    const db = getDb();
    if (!db.users[uid]) return;
    db.users[uid] = { ...db.users[uid], ...updates };
    saveDb(db);
};

export const deleteUserData = async (email: string) => {
    if (email === 'admin@ascendenglish.com') throw new Error("Cannot delete primary admin.");
    const db = getDb();
    const target = Object.values(db.users).find(u => u.email === email);
    if (target) {
        delete db.users[target.uid];
        saveDb(db);
    }
};

export const saveUserResult = async (uid: string, user: User, level: Level, score: number, answers: any[], total: number) => {
    const db = getDb();
    const userData = db.users[uid];
    if (!userData) return;

    const percentage = Math.round((score / total) * 100);
    const result: TestResult = {
        level, score, totalQuestions: total, answers,
        passed: percentage >= 80, percentage, timestamp: Date.now()
    };

    if (!userData.testHistory[level]) userData.testHistory[level] = [];
    userData.testHistory[level]!.push(result);

    if (user.registrationCode) {
        const code = user.registrationCode;
        if (db.codes.available.includes(code)) {
            db.codes.available = db.codes.available.filter(c => c !== code);
            db.codes.used[code] = uid;
            if (!userData.registrationCodes) userData.registrationCodes = [];
            userData.registrationCodes.push(code);
        }
    }
    saveDb(db);
};

export const toggleUserAdminStatus = async (uid: string) => {
    const db = getDb();
    if (db.users[uid].email === 'admin@ascendenglish.com') throw new Error("Primary admin rights are locked.");
    db.users[uid].isAdmin = !db.users[uid].isAdmin;
    saveDb(db);
};

export const validateRegistrationCode = async (code: string) => {
    const db = getDb();
    if (db.codes.used[code]) return { isValid: false, message: "Code already used." };
    if (db.codes.available.includes(code)) return { isValid: true, message: "Code activated." };
    return { isValid: false, message: "Invalid code." };
};

export const generateAndSaveCodes = async (count: number) => {
    const db = getDb();
    for (let i = 0; i < count; i++) {
        db.codes.available.push(Math.random().toString(36).substring(2, 8).toUpperCase());
    }
    saveDb(db);
};

export const getAvailableCodes = async () => getDb().codes.available;
export const deleteAvailableCode = async (code: string) => {
    const db = getDb();
    db.codes.available = db.codes.available.filter(c => c !== code);
    saveDb(db);
};
