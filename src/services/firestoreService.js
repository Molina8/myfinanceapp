// Firebase Firestore Service
import {
    collection,
    doc,
    getDoc,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    limit as firestoreLimit,
    serverTimestamp
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';

/**
 * Get user document by ID
 */
export const getUser = async (userId) => {
    if (!isFirebaseConfigured()) {
        throw new Error('Firebase not configured');
    }

    try {
        const userDoc = await getDoc(doc(db, 'users', userId));

        if (userDoc.exists()) {
            return { id: userDoc.id, ...userDoc.data() };
        }

        return null;
    } catch (error) {
        console.error('Error getting user:', error);
        throw error;
    }
};

/**
 * Create or update user document
 */
export const setUser = async (userId, userData) => {
    if (!isFirebaseConfigured()) {
        throw new Error('Firebase not configured');
    }

    try {
        const userRef = doc(db, 'users', userId);
        const userDoc = await getDoc(userRef);

        if (userDoc.exists()) {
            // Update existing user
            await updateDoc(userRef, {
                ...userData,
                updated_at: serverTimestamp()
            });
        } else {
            // Create new user
            await updateDoc(userRef, {
                ...userData,
                created_at: serverTimestamp(),
                updated_at: serverTimestamp()
            });
        }

        return { id: userId, ...userData };
    } catch (error) {
        console.error('Error setting user:', error);
        throw error;
    }
};

/**
 * Get transactions for a user
 */
export const getTransactions = async (userId, sortField = 'created_at', limitCount = 50) => {
    if (!isFirebaseConfigured()) {
        throw new Error('Firebase not configured');
    }

    try {
        const transactionsRef = collection(db, 'transactions');
        const q = query(
            transactionsRef,
            where('userId', '==', userId),
            orderBy(sortField, 'desc'),
            firestoreLimit(limitCount)
        );

        const querySnapshot = await getDocs(q);
        const transactions = [];

        querySnapshot.forEach((doc) => {
            transactions.push({
                id: doc.id,
                ...doc.data()
            });
        });

        return transactions;
    } catch (error) {
        console.error('Error getting transactions:', error);
        throw error;
    }
};

/**
 * Create a new transaction
 */
export const createTransaction = async (userId, transactionData) => {
    if (!isFirebaseConfigured()) {
        throw new Error('Firebase not configured');
    }

    try {
        const transactionsRef = collection(db, 'transactions');
        const docRef = await addDoc(transactionsRef, {
            ...transactionData,
            userId,
            created_at: serverTimestamp()
        });

        return {
            id: docRef.id,
            ...transactionData,
            userId,
            created_at: new Date().toISOString()
        };
    } catch (error) {
        console.error('Error creating transaction:', error);
        throw error;
    }
};

/**
 * Update a transaction
 */
export const updateTransaction = async (transactionId, updates) => {
    if (!isFirebaseConfigured()) {
        throw new Error('Firebase not configured');
    }

    try {
        const transactionRef = doc(db, 'transactions', transactionId);
        await updateDoc(transactionRef, {
            ...updates,
            updated_at: serverTimestamp()
        });

        return { id: transactionId, ...updates };
    } catch (error) {
        console.error('Error updating transaction:', error);
        throw error;
    }
};

/**
 * Delete a transaction
 */
export const deleteTransaction = async (transactionId) => {
    if (!isFirebaseConfigured()) {
        throw new Error('Firebase not configured');
    }

    try {
        await deleteDoc(doc(db, 'transactions', transactionId));
        return { success: true };
    } catch (error) {
        console.error('Error deleting transaction:', error);
        throw error;
    }
};
