'use server';

import { initializeApp, getApps, App, cert } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

// IMPORTANT: DO NOT MODIFY THIS FILE
// This file is used to initialize the Firebase Admin SDK on the server-side.
// It is configured to work with the Firebase Emulator Suite by default.

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
  : undefined;

let app: App | undefined;
let firestore: Firestore | undefined;

function initializeFirebaseAdmin() {
  if (!getApps().length) {
    // Only initialize if serviceAccount is available.
    if (serviceAccount) {
      app = initializeApp({
        credential: cert(serviceAccount),
      });
      firestore = getFirestore(app);
    } else {
      // This case is for local development or environments where server-side actions
      // might be called without full admin credentials.
      // The client-side will handle all Firebase interactions.
      console.warn('FIREBASE_SERVICE_ACCOUNT not found. Firebase Admin SDK not initialized on the server. Client-side Firebase will still operate.');
    }
  } else {
    app = getApps()[0];
    if (app) {
      firestore = getFirestore(app);
    }
  }
}

initializeFirebaseAdmin();

// Export a getter function to ensure SDK is initialized before use.
export async function getFirebaseAdmin() {
  if (!firestore) {
    // This provides a fallback and a clearer error if something tries to use
    // the uninitialized admin SDK.
    throw new Error('Firebase Admin SDK is not initialized. Ensure FIREBASE_SERVICE_ACCOUNT is set for server-side operations.');
  }
  return { firestore };
}
