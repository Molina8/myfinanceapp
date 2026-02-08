// Firebase API - Replacement for localApi with Firebase backend
import { getCurrentUser } from '../services/authService';
import {
    getUser,
    setUser,
    getTransactions,
    createTransaction,
    deleteTransaction
} from '../services/firestoreService';
import { uploadFile } from '../services/storageService';
import { isFirebaseConfigured } from '../config/firebase';

// Helper: Simulate delay for consistency with localApi
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const firebaseApi = {
    auth: {
        me: async () => {
            await delay(300);

            const user = getCurrentUser();
            if (!user) {
                throw new Error('No authenticated user');
            }

            // Get user data from Firestore
            const userData = await getUser(user.uid);

            if (userData) {
                return {
                    id: user.uid,
                    email: user.email,
                    full_name: user.displayName || userData.full_name || 'User',
                    savings_goal: userData.savings_goal || 0,
                    ...userData
                };
            }

            // If no user data in Firestore, create default
            const defaultUserData = {
                email: user.email,
                full_name: user.displayName || 'User',
                savings_goal: 1000
            };

            await setUser(user.uid, defaultUserData);

            return {
                id: user.uid,
                ...defaultUserData
            };
        },

        updateMe: async (updates) => {
            await delay(300);

            const user = getCurrentUser();
            if (!user) {
                throw new Error('No authenticated user');
            }

            await setUser(user.uid, updates);

            return {
                id: user.uid,
                ...updates
            };
        },

        logout: async () => {
            await delay(200);
            const { logout } = await import('../services/authService');
            await logout();
        }
    },

    entities: {
        Transaction: {
            list: async (sort = 'created_at', limitCount = 50) => {
                await delay(300);

                const user = getCurrentUser();
                if (!user) {
                    throw new Error('No authenticated user');
                }

                const transactions = await getTransactions(user.uid, sort, limitCount);
                return transactions;
            },

            create: async (data) => {
                await delay(300);

                const user = getCurrentUser();
                if (!user) {
                    throw new Error('No authenticated user');
                }

                const transaction = await createTransaction(user.uid, data);
                return transaction;
            },

            delete: async (id) => {
                await delay(300);

                const user = getCurrentUser();
                if (!user) {
                    throw new Error('No authenticated user');
                }

                await deleteTransaction(id);
                return { success: true };
            }
        }
    },

    integrations: {
        Core: {
            UploadFile: async ({ file }) => {
                await delay(500);

                const user = getCurrentUser();
                if (!user) {
                    throw new Error('No authenticated user');
                }

                const result = await uploadFile(user.uid, file);
                return result;
            },

            InvokeLLM: async ({ prompt }) => {
                await delay(2000);

                // Mock LLM logic (same as localApi)
                if (prompt.includes('audio')) {
                    return {
                        amount: 25.50,
                        type: 'expense',
                        category: 'food',
                        description: 'Comida (transcripción simulada)'
                    };
                }

                return {
                    amount: 42.00,
                    category: 'shopping',
                    description: 'Compra (análisis de imagen simulado)'
                };
            }
        }
    }
};

/**
 * Get the appropriate API based on Firebase configuration
 * Falls back to localApi if Firebase is not configured
 */
export const getApi = () => {
    if (isFirebaseConfigured() && getCurrentUser()) {
        return firebaseApi;
    }

    // Fallback to localApi
    const { localApi } = require('./localApi');
    return localApi;
};
