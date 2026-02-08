import React, { createContext, useState, useContext, useEffect } from 'react';
import {
    loginWithEmail,
    loginWithGoogle,
    registerWithEmail,
    logout as firebaseLogout,
    onAuthChange,
    getCurrentUser
} from '../services/authService';
import { isFirebaseConfigured } from '../config/firebase';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoadingAuth, setIsLoadingAuth] = useState(true);
    const [authError, setAuthError] = useState(null);

    // Check if Firebase is configured
    const firebaseEnabled = isFirebaseConfigured();

    useEffect(() => {
        if (!firebaseEnabled) {
            // Fallback to local mode - set mock user
            setUser({
                id: 'local-user',
                email: 'demo@example.com',
                name: 'Demo User (Local Mode)',
                displayName: 'Demo User'
            });
            setIsAuthenticated(true);
            setIsLoadingAuth(false);
            console.log('🔧 Running in LOCAL MODE (Firebase not configured)');
            return;
        }

        // Firebase mode - listen to auth state changes
        console.log('🔥 Running in FIREBASE MODE');
        const unsubscribe = onAuthChange((firebaseUser) => {
            if (firebaseUser) {
                setUser({
                    id: firebaseUser.uid,
                    email: firebaseUser.email,
                    name: firebaseUser.displayName || firebaseUser.email,
                    displayName: firebaseUser.displayName,
                    photoURL: firebaseUser.photoURL
                });
                setIsAuthenticated(true);
            } else {
                setUser(null);
                setIsAuthenticated(false);
            }
            setIsLoadingAuth(false);
        });

        return () => unsubscribe();
    }, [firebaseEnabled]);

    const login = async (email, password) => {
        if (!firebaseEnabled) {
            throw new Error('Firebase not configured');
        }

        try {
            setAuthError(null);
            await loginWithEmail(email, password);
        } catch (error) {
            setAuthError(error.message);
            throw error;
        }
    };

    const loginGoogle = async () => {
        if (!firebaseEnabled) {
            throw new Error('Firebase not configured');
        }

        try {
            setAuthError(null);
            await loginWithGoogle();
        } catch (error) {
            setAuthError(error.message);
            throw error;
        }
    };

    const register = async (email, password, displayName) => {
        if (!firebaseEnabled) {
            throw new Error('Firebase not configured');
        }

        try {
            setAuthError(null);
            await registerWithEmail(email, password, displayName);
        } catch (error) {
            setAuthError(error.message);
            throw error;
        }
    };

    const logout = async () => {
        if (!firebaseEnabled) {
            // In local mode, just reload
            window.location.reload();
            return;
        }

        try {
            await firebaseLogout();
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const navigateToLogin = () => {
        if (firebaseEnabled && !isAuthenticated) {
            window.location.href = '/login';
        }
    };

    return (
        <AuthContext.Provider value={{
            user,
            isAuthenticated,
            isLoadingAuth,
            authError,
            firebaseEnabled,
            login,
            loginGoogle,
            register,
            logout,
            navigateToLogin
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
