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

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoadingAuth, setIsLoadingAuth] = useState(true);
    const [authError, setAuthError] = useState(null);

    useEffect(() => {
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
    }, []);

    const login = async (email, password) => {

        try {
            setAuthError(null);
            await loginWithEmail(email, password);
        } catch (error) {
            setAuthError(error.message);
            throw error;
        }
    };

    const loginGoogle = async () => {

        try {
            setAuthError(null);
            await loginWithGoogle();
        } catch (error) {
            setAuthError(error.message);
            throw error;
        }
    };

    const register = async (email, password, displayName) => {

        try {
            setAuthError(null);
            await registerWithEmail(email, password, displayName);
        } catch (error) {
            setAuthError(error.message);
            throw error;
        }
    };

    const logout = async () => {

        try {
            await firebaseLogout();
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const navigateToLogin = () => {
        if (!isAuthenticated) {
            window.location.href = '/login';
        }
    };

    return (
        <AuthContext.Provider value={{
            user,
            isAuthenticated,
            isLoadingAuth,
            authError,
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
