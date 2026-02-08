// Firebase Storage Service
import {
    ref,
    uploadBytes,
    getDownloadURL,
    deleteObject
} from 'firebase/storage';
import { storage, isFirebaseConfigured } from '../config/firebase';

/**
 * Upload a file to Firebase Storage
 */
export const uploadFile = async (userId, file, folder = 'receipts') => {
    if (!isFirebaseConfigured()) {
        throw new Error('Firebase not configured');
    }

    try {
        // Create a unique filename
        const timestamp = Date.now();
        const filename = `${timestamp}_${file.name}`;
        const filePath = `users/${userId}/${folder}/${filename}`;

        // Create storage reference
        const storageRef = ref(storage, filePath);

        // Upload file
        const snapshot = await uploadBytes(storageRef, file);

        // Get download URL
        const downloadURL = await getDownloadURL(snapshot.ref);

        return {
            file_url: downloadURL,
            file_path: filePath,
            file_name: file.name,
            file_size: file.size,
            file_type: file.type
        };
    } catch (error) {
        console.error('Error uploading file:', error);
        throw error;
    }
};

/**
 * Delete a file from Firebase Storage
 */
export const deleteFile = async (filePath) => {
    if (!isFirebaseConfigured()) {
        throw new Error('Firebase not configured');
    }

    try {
        const fileRef = ref(storage, filePath);
        await deleteObject(fileRef);
        return { success: true };
    } catch (error) {
        console.error('Error deleting file:', error);
        throw error;
    }
};

/**
 * Get download URL for a file
 */
export const getFileURL = async (filePath) => {
    if (!isFirebaseConfigured()) {
        throw new Error('Firebase not configured');
    }

    try {
        const fileRef = ref(storage, filePath);
        const url = await getDownloadURL(fileRef);
        return url;
    } catch (error) {
        console.error('Error getting file URL:', error);
        throw error;
    }
};
