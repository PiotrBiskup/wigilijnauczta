import { initializeApp } from 'firebase/app';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';

// Public web config (safe to ship; access is controlled by Firestore rules).
const app = initializeApp({
  apiKey: 'AIzaSyDsRbAmOUDvQ_9qFN5RNATwlVgxppeRTL0',
  authDomain: 'wigilijna-uczta-2026.firebaseapp.com',
  projectId: 'wigilijna-uczta-2026',
  storageBucket: 'wigilijna-uczta-2026.firebasestorage.app',
  messagingSenderId: '1087532181425',
  appId: '1:1087532181425:web:6fb46283ab5869fbcfff90',
});

export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});
