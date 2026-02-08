// Firebase Authentication Service
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    signInWithPopup,
    sendPasswordResetEmail,
    updateProfile,
    onAuthStateChanged
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../config/firebase';

/**
 * Sign in with email and password
 */
export const loginWithEmail = async (email, password) => {
    if (!isFirebaseConfigured()) {
        throw new Error('Firebase not configured');
    }

    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        return userCredential.user;
    } catch (error) {
        console.error('Login error:', error);
        throw error;
    }
};

/**
 * Register new user with email and password
 */
export const registerWithEmail = async (email, password, displayName) => {
    if (!isFirebaseConfigured()) {
        throw new Error('Firebase not configured');
    }

    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);

        // Update profile with display name
        if (displayName) {
            await updateProfile(userCredential.user, { displayName });
        }

        return userCredential.user;
    } catch (error) {
        console.error('Registration error:', error);
        throw error;
    }
};

/**
 * Sign in with Google
 */
export const loginWithGoogle = async () => {
    if (!isFirebaseConfigured()) {
        throw new Error('Firebase not configured');
    }

    try {
        const result = await signInWithPopup(auth, googleProvider);
        return result.user;
    } catch (error) {
        console.error('Google login error:', error);
        throw error;
    }
};

/**
 * Sign out current user
 */
export const logout = async () => {
    if (!isFirebaseConfigured()) {
        return;
    }

    try {
        await signOut(auth);
    } catch (error) {
        console.error('Logout error:', error);
        throw error;
    }
};

/**
 * Send password reset email
 */
export const resetPassword = async (email) => {
    if (!isFirebaseConfigured()) {
        throw new Error('Firebase not configured');
    }

    try {
        await sendPasswordResetEmail(auth, email);
    } catch (error) {
        console.error('Password reset error:', error);
        throw error;
    }
};

/**
 * Subscribe to authentication state changes
 */
export const onAuthChange = (callback) => {
    if (!isFirebaseConfigured()) {
        callback(null);
        return () => { };
    }

    return onAuthStateChanged(auth, callback);
};

/**
 * Get current user
 */
export const getCurrentUser = () => {
    if (!isFirebaseConfigured()) {
        return null;
    }

    return auth.currentUser;
};
