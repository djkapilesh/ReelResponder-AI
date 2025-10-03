import { initializeApp, getApps, getApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// IMPORTANT: DO NOT MODIFY THIS FILE
// This file is used to initialize the Firebase Admin SDK on the server-side.
// It is configured to work with the Firebase Emulator Suite by default.

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
  : undefined;

export function initializeFirebase() {
  if (!getApps().length) {
    initializeApp({
      credential: serviceAccount ? cert(serviceAccount) : undefined,
    });
  }

  return {
    firestore: getFirestore(),
  };
}
