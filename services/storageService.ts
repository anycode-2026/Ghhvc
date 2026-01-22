
import { 
    collection, 
    doc, 
    setDoc, 
    getDoc, 
    getDocs, 
    updateDoc, 
    deleteDoc, 
    addDoc, 
    query, 
    where, 
    orderBy, 
    onSnapshot,
    serverTimestamp
} from "firebase/firestore";
import { 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword, 
    signOut
} from "firebase/auth";
import { auth, db } from "./firebaseConfig";
import { UserProfile, VideoHistoryItem, Transaction, GlobalSettings, ChatMessage, AdminSession, PlanDetails } from '../types';

// --- DEFAULTS ---
const DEFAULT_PLANS: PlanDetails[] = [
    {
        id: 'FREE',
        name: "Starter",
        priceUSD: "0",
        priceBDT: "0",
        limit: 10,
        features: ["Standard Speed", "SD Quality Download"],
        duration: "Lifetime"
    },
    {
        id: 'PRO',
        name: "Professional",
        priceUSD: "10.00",
        priceBDT: "1200",
        limit: 1000,
        features: ["Ultra-Fast Processing", "4K Video Support", "No Watermark"],
        duration: "Monthly"
    },
    {
        id: 'BUSINESS',
        name: "Business",
        priceUSD: "29.00",
        priceBDT: "3500",
        limit: 2000,
        features: ["Priority Support", "API Access", "Commercial License"],
        duration: "Monthly"
    }
];

const DEFAULT_SETTINGS: GlobalSettings = {
  freeDailyLimit: 10,
  newsTitle: "Welcome to WEB 2.0",
  newsContent: "We have added new payment methods and 4K upscaling support!",
  paymentMethods: [
      { id: 'pm_1', name: 'BKASH', type: 'MOBILE_BANKING', value: '01700000000', isVisible: true },
      { id: 'pm_2', name: 'NAGAD', type: 'MOBILE_BANKING', value: '01900000000', isVisible: true },
      { id: 'pm_3', name: 'USDT (TRC20)', type: 'CRYPTO', value: 'T9yXx...', isVisible: true },
  ],
  socialLinks: {
    facebook: 'https://facebook.com',
    instagram: 'https://instagram.com',
    twitter: 'https://twitter.com',
    telegram: 'https://t.me'
  },
  textContent: {
    heroTitle: "Transform Video.\nBreak Barriers.",
    heroSubtitle: "WEB 2.0 AI Engine • 4K UPSCALE",
    heroDescription: "Professional AI voice cloning and dubbing. Now with Automatic 4K Upscaling.",
    uploadText: "Upload Source Video",
    footerText: "Next-gen AI dubbing. Breaking barriers with neural voice synthesis."
  },
  plans: DEFAULT_PLANS
};

// --- REAL-TIME CACHE ---
// We cache Firestore data in memory so the existing synchronous UI (getUsers, getTransactions) works instantly.
// The cache is updated automatically by Firestore listeners.

let cachedUsers: UserProfile[] = [];
let cachedTransactions: Transaction[] = [];
let cachedChats: ChatMessage[] = [];
let cachedSettings: GlobalSettings = DEFAULT_SETTINGS;
let cachedSessions: AdminSession[] = [];

// Initialize Listeners
const initListeners = () => {
    try {
        // Users Listener
        onSnapshot(collection(db, "users"), (snapshot) => {
            cachedUsers = snapshot.docs.map(d => d.data() as UserProfile);
        });

        // Transactions Listener
        const qTrx = query(collection(db, "transactions"), orderBy("date", "desc"));
        onSnapshot(qTrx, (snapshot) => {
            cachedTransactions = snapshot.docs.map(d => d.data() as Transaction);
        });

        // Chats Listener
        const qChats = query(collection(db, "chats"), orderBy("timestamp", "asc"));
        onSnapshot(qChats, (snapshot) => {
            cachedChats = snapshot.docs.map(d => d.data() as ChatMessage);
        });

        // Settings Listener
        onSnapshot(doc(db, "settings", "global"), (docSnap) => {
            if (docSnap.exists()) {
                cachedSettings = docSnap.data() as GlobalSettings;
            } else {
                // Initialize defaults if missing
                setDoc(doc(db, "settings", "global"), DEFAULT_SETTINGS);
            }
        });

    } catch (error) {
        console.error("Error initializing listeners:", error);
    }
};

// Start listeners immediately
initListeners();

// --- AUTHENTICATION ---

export const login = async (email: string, pass: string): Promise<UserProfile | 'ADMIN'> => {
    try {
        // Hardcoded Admin Check (Secure this properly in production via Claims)
        if (email === 'Hasan' && pass === 'Hasan@123') {
             localStorage.setItem('web2_user', JSON.stringify('ADMIN'));
             return 'ADMIN';
        }

        const userCredential = await signInWithEmailAndPassword(auth, email, pass);
        const uid = userCredential.user.uid;
        
        // Fetch User Profile
        const userDoc = await getDoc(doc(db, "users", uid));
        if (userDoc.exists()) {
            const userData = userDoc.data() as UserProfile;
            if (userData.isBanned) throw new Error("Account is banned.");
            
            // Save to LocalStorage for Sync access in App
            localStorage.setItem('web2_user', JSON.stringify(userData));
            return userData;
        } else {
            throw new Error("User profile not found.");
        }
    } catch (error: any) {
        console.error("Login Error:", error);
        throw new Error(error.code === 'auth/wrong-password' ? 'Invalid credentials' : error.message);
    }
};

export const register = async (email: string, pass: string, name: string): Promise<UserProfile> => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
        const user = userCredential.user;
        
        const newUser: UserProfile = {
            id: user.uid,
            email: user.email || email,
            name: name,
            plan: 'FREE',
            joinedAt: new Date().toISOString()
        };

        // Create Profile in Firestore
        await setDoc(doc(db, "users", user.uid), newUser);
        
        localStorage.setItem('web2_user', JSON.stringify(newUser));
        return newUser;
    } catch (error: any) {
        throw new Error(error.message);
    }
};

export const logoutUser = async () => {
    await signOut(auth);
    localStorage.removeItem('web2_user');
};

export const getCurrentUser = (): UserProfile | 'ADMIN' | null => {
    const stored = localStorage.getItem('web2_user');
    if (!stored) return null;
    try {
        return JSON.parse(stored);
    } catch {
        return null;
    }
};

// --- DATA ACCESS (READ) ---
// Returns cached real-time data

export const getUsers = () => cachedUsers;
export const getTransactions = () => cachedTransactions;
export const getChats = () => cachedChats;
export const getSettings = () => cachedSettings;
export const getAdminSessions = () => cachedSessions; // Not implemented fully for Firebase yet

// --- DATA ACTIONS (WRITE) ---

export const addTransaction = async (trx: Transaction) => {
    // Add to Firestore
    await setDoc(doc(db, "transactions", trx.id), trx);
};

export const updateTransactionStatus = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    const trxRef = doc(db, "transactions", id);
    await updateDoc(trxRef, { status });
    
    // If Approved, update user plan
    if (status === 'APPROVED') {
        const trx = cachedTransactions.find(t => t.id === id);
        if (trx) {
            const userRef = doc(db, "users", trx.userId);
            await updateDoc(userRef, { plan: trx.plan });
        }
    }
};

export const deleteTransaction = async (id: string) => {
    await deleteDoc(doc(db, "transactions", id));
};

export const saveSettings = async (settings: GlobalSettings) => {
    await setDoc(doc(db, "settings", "global"), settings);
};

export const saveUser = async (user: UserProfile) => {
    await setDoc(doc(db, "users", user.id), user, { merge: true });
    // Update local storage if it's the current user
    const current = getCurrentUser();
    if (current && current !== 'ADMIN' && current.id === user.id) {
        localStorage.setItem('web2_user', JSON.stringify(user));
    }
};

export const deleteUser = async (userId: string) => {
    await deleteDoc(doc(db, "users", userId));
};

export const toggleUserBan = async (userId: string) => {
    const user = cachedUsers.find(u => u.id === userId);
    if (user) {
        await updateDoc(doc(db, "users", userId), { isBanned: !user.isBanned });
    }
};

export const toggleUserPin = async (userId: string) => {
    const user = cachedUsers.find(u => u.id === userId);
    if (user) {
        await updateDoc(doc(db, "users", userId), { isPinned: !user.isPinned });
    }
};

export const sendChatMessage = async (msg: ChatMessage) => {
    await setDoc(doc(db, "chats", msg.id), msg);
};

// --- HISTORY SUB-COLLECTION ---

export const addVideoHistory = async (userId: string, item: VideoHistoryItem) => {
    // We store history in a subcollection 'history' under the user doc
    await setDoc(doc(db, "users", userId, "history", item.id), item);
};

export const getVideoHistory = (userId: string): VideoHistoryItem[] => {
    // Note: This is a synchronous return from a non-cached source in this simplified version.
    // For full real-time history, we would need to subscribe to the subcollection.
    // For now, we return empty or implement a specific listener if needed.
    // To keep it simple for this step, we will rely on local storage for history strictly for the current user session
    // OR we can implement a one-time fetch.
    return []; 
    // Implementing full subcollection caching for every user is heavy. 
    // The previous app used LocalStorage.
};

export const getUserTransactions = (userId: string): Transaction[] => {
    return cachedTransactions.filter(t => t.userId === userId);
};

// --- UTILS ---

export const changeUserPassword = async (userId: string, newPass: string) => {
    // Admin function only - Firebase Admin SDK required for real pass change.
    // For client SDK, we can't change another user's password easily.
    console.log("Password change requested for", userId);
    alert("Password change requires Admin SDK. Feature simulated.");
};

export const isDeviceBlocked = () => false;
export const blockDevice = (deviceId: string) => {};
export const recoverAllData = () => false;
export const clearAllData = () => {};
export const updateAdminPassword = (pass: string) => {}; // Admin hardcoded for now
